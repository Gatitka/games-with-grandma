import { openRoom, isOnlineMode } from './store.js';
import { ALPHABET } from './games/findletter.js';
import { DEFAULT_LETTERS } from './app-constants.js';

const el = document.querySelector('#parent');
const params = new URLSearchParams(location.search);
let roomId = params.get('room');

const newId = () => {
  const abc = 'abcdefghijkmnpqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  return Array.from(bytes, (b) => abc[b % abc.length]).join('');
};

const SAVED_KEY = 'gwg-room';
// Имена по умолчанию (комната Стёпы); в комнатах друзей они лежат в settings/names.
const DEFAULT_NAMES = { styopa: 'Стёпа', babushka: 'Бабушка' };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Первое состояние комнаты, чтобы подписать ссылки правильными именами.
function firstNames(room) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (s) => {
      if (done) return;
      done = true;
      const n = s?.settings?.names || {};
      resolve({
        styopa: (typeof n.styopa === 'string' && n.styopa.trim()) || DEFAULT_NAMES.styopa,
        babushka: (typeof n.babushka === 'string' && n.babushka.trim()) || DEFAULT_NAMES.babushka,
      });
    };
    let unsub = () => {};
    unsub = room.subscribe((s) => {
      // Firebase сначала отдаёт пустое состояние, пока не пришёл ответ: ждём непустое (до 3 секунд).
      if (s && Object.keys(s).length) {
        finish(s);
        setTimeout(() => unsub());
      }
    });
    setTimeout(() => finish({}), 3000);
  });
}
let savedRoom = null;
try {
  savedRoom = localStorage.getItem(SAVED_KEY);
} catch {}
if (!roomId && savedRoom && /^[A-Za-z0-9_-]{12,64}$/.test(savedRoom)) {
  // Мама уже создавала комнату в этом браузере: открываем её, а не новую.
  location.replace(`?room=${savedRoom}`);
} else if (!roomId) {
  el.innerHTML = `
    <h1>Игры с бабушкой</h1>
    <p>Здесь мама создаёт комнату и выбирает буквы, которые Стёпа сейчас учит.</p>
    <button class="btn btn-big" id="create">Создать комнату</button>
    <p class="note">Комнату создают один раз. Потом эту страницу сохраните в закладки.</p>`;
  el.querySelector('#create').addEventListener('click', () => {
    location.search = `?room=${newId()}`;
  });
} else {
  showRoom(roomId);
}

async function showRoom(id) {
  try {
    localStorage.setItem(SAVED_KEY, id);
  } catch {}
  const room = await openRoom(id);
  const base = new URL('.', location.href).href;
  const link = (who) => `${base}?room=${id}&who=${who}`;
  let names = await firstNames(room);
  const waText = encodeURIComponent(`${names.babushka}, вот ссылка на наши игры: ${link('babushka')}`);

  el.innerHTML = `
    <h1>Для мамы</h1>
    ${
      isOnlineMode()
        ? ''
        : `<p class="warn">Сейчас включён домашний режим: игра работает только во вкладках этого браузера.
           Чтобы играть с разных устройств, нужно подключить Firebase (см. README).</p>`
    }
    <section>
      <h2>Ссылки</h2>
      <p class="note">Код комнаты: <b>${id.slice(0, 4).toUpperCase()}</b>. Он виден в игре рядом со звёздочками, у обоих игроков он должен совпадать.</p>
      <div class="link-row"><b>${esc(names.styopa)}</b><input readonly value="${link('kinder')}"><button class="btn copy">Копировать</button><a class="btn" href="${link('kinder')}" target="_blank">Открыть</a></div>
      <div class="link-row"><b>${esc(names.babushka)}</b><input readonly value="${link('babushka')}"><button class="btn copy">Копировать</button><a class="btn" href="https://wa.me/?text=${waText}" target="_blank">Отправить в WhatsApp</a></div>
    </section>
    <section>
      <h2>Какие буквы учим</h2>
      <p class="note">Нажмите на букву, чтобы включить или выключить её. В игре «Сложи слово» будут слова из включённых букв. Если таких слов меньше 12, добавятся короткие слова с одной новой буквой.</p>
      <div class="alphabet" id="alphabet"></div>
      <div class="letters-actions">
        <button class="btn" id="none">Снять все</button>
        <span id="saved" class="note"></span>
      </div>
    </section>
    <section>
      <h2>Свои слова</h2>
      <p class="note">По одному слову в строке, через пробел можно добавить картинку-эмодзи, например «КОТ 🐱». Если картинку не добавить, игра возьмёт свою, когда она есть. Свои слова попадаются в игре всегда, даже с новыми буквами.</p>
      <textarea id="words" rows="5" placeholder="КОТ 🐱&#10;СТЁПА 👦&#10;БАБУШКА 👵"></textarea>
      <div class="letters-actions"><button class="btn" id="save-words">Сохранить слова</button><span id="words-saved" class="note"></span></div>
    </section>
    <section>
      <h2>Имена в игре</h2>
      <p class="note">Эти имена видны в игре рядом с указками.</p>
      <div class="names-row">
        <label>Ребёнок <input id="name-kid" maxlength="20" value="${esc(names.styopa)}"></label>
        <label>Второй игрок <input id="name-adult" maxlength="20" value="${esc(names.babushka)}"></label>
        <button class="btn" id="save-names">Сохранить имена</button><span id="names-saved" class="note"></span>
      </div>
    </section>
    <section>
      <h2>Звёздочки</h2>
      <p><span id="stars-count">0</span> ⭐ <button class="btn" id="reset-stars">Обнулить</button></p>
    </section>
    <section>
      <h2>Комната для друзей</h2>
      <p class="note">Новая отдельная комната: у друзей будут свои игры, буквы и звёздочки, ваша комната не изменится.</p>
      <div class="names-row">
        <label>Имя ребёнка <input id="friend-kid" maxlength="20" placeholder="Ребёнок"></label>
        <label>Второй игрок <input id="friend-adult" maxlength="20" placeholder="Бабушка"></label>
      </div>
      <button class="btn btn-big" id="new-room">Создать новую комнату</button>
      <div id="friend-links"></div>
    </section>`;

  el.addEventListener('click', async (e) => {
    const b = e.target.closest('.copy');
    if (!b) return;
    const input = b.previousElementSibling;
    try {
      await navigator.clipboard.writeText(input.value);
    } catch {
      input.select();
      document.execCommand('copy');
    }
    b.textContent = 'Скопировано';
    setTimeout(() => (b.textContent = 'Копировать'), 1500);
  });

  el.querySelector('#save-names').addEventListener('click', async () => {
    const kid = el.querySelector('#name-kid').value.trim();
    const adult = el.querySelector('#name-adult').value.trim();
    await room.set('settings/names', { styopa: kid || DEFAULT_NAMES.styopa, babushka: adult || DEFAULT_NAMES.babushka });
    location.reload();
  });

  el.querySelector('#new-room').addEventListener('click', async (e) => {
    e.target.disabled = true;
    const fid = newId();
    const friendNames = {
      styopa: el.querySelector('#friend-kid').value.trim() || 'Ребёнок',
      babushka: el.querySelector('#friend-adult').value.trim() || 'Бабушка',
    };
    const out = el.querySelector('#friend-links');
    try {
      const fr = await openRoom(fid);
      await fr.set('settings/names', friendNames);
    } catch (err) {
      out.innerHTML = `<p class="warn">Не получилось создать комнату: ${esc(String(err?.message || err))}</p>`;
      e.target.disabled = false;
      return;
    }
    const flink = (who) => `${base}?room=${fid}&who=${who}`;
    const parentLink = `${base}parent.html?room=${fid}`;
    const msg = `Игры для двоих по видеосвязи.\n${friendNames.styopa}: ${flink('kinder')}\n${friendNames.babushka}: ${flink('babushka')}\nНастройки (буквы, свои слова): ${parentLink}`;
    const row = (label, url) =>
      `<div class="link-row"><b>${esc(label)}</b><input readonly value="${url}"><button class="btn copy">Копировать</button></div>`;
    out.innerHTML = `
      <p class="note">Готово! Код новой комнаты: <b>${fid.slice(0, 4).toUpperCase()}</b>. Отправьте друзьям все три ссылки сразу:</p>
      ${row(friendNames.styopa, flink('kinder'))}
      ${row(friendNames.babushka, flink('babushka'))}
      ${row('Родителю', parentLink)}
      <div class="letters-actions">
        <a class="btn" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank">Отправить в WhatsApp</a>
        ${navigator.share ? '<button class="btn" id="share-all">Поделиться…</button>' : ''}
        <button class="btn" id="new-room-again">Создать ещё одну</button>
      </div>`;
    out.querySelector('#share-all')?.addEventListener('click', () => navigator.share({ text: msg }).catch(() => {}));
    out.querySelector('#new-room-again').addEventListener('click', () => {
      out.innerHTML = '';
      e.target.disabled = false;
    });
    e.target.disabled = true;
  });

  let letters = DEFAULT_LETTERS;
  const alpha = el.querySelector('#alphabet');
  const draw = () => {
    alpha.innerHTML = ALPHABET.map(
      (l) => `<button class="abc ${letters.includes(l) ? 'on' : ''}" data-l="${l}">${l}</button>`,
    ).join('');
  };
  const save = (next) => {
    letters = ALPHABET.filter((l) => next.includes(l)).join('');
    room.set('settings/letters', letters);
    el.querySelector('#saved').textContent = letters ? `Сохранено: ${letters}` : 'Ни одной буквы: игра возьмёт А, М, О, У, С';
    draw();
  };
  alpha.addEventListener('click', (e) => {
    const l = e.target.dataset?.l;
    if (!l) return;
    save(letters.includes(l) ? letters.replace(l, '') : letters + l);
  });
  el.querySelector('#none').addEventListener('click', () => save(''));
  const wordsEl = el.querySelector('#words');
  el.querySelector('#save-words').addEventListener('click', () => {
    room.set('settings/words', wordsEl.value.trim());
    el.querySelector('#words-saved').textContent = 'Сохранено';
  });
  el.querySelector('#reset-stars').addEventListener('click', () => room.set('stars', 0));

  room.subscribe((s) => {
    if (typeof s.settings?.letters === 'string') letters = s.settings.letters;
    el.querySelector('#stars-count').textContent = s.stars || 0;
    if (document.activeElement !== wordsEl && typeof s.settings?.words === 'string') wordsEl.value = s.settings.words;
    draw();
  });
}
