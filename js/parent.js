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
  const waText = encodeURIComponent(`Бабушка, вот ссылка на наши игры со Стёпой: ${link('babushka')}`);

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
      <p class="note">Код комнаты: <b>${id.slice(0, 4).toUpperCase()}</b>. Он виден в игре рядом со звёздочками, у Стёпы и у бабушки он должен совпадать.</p>
      <div class="link-row"><b>Стёпе</b><input readonly value="${link('styopa')}"><button class="btn copy">Копировать</button><a class="btn" href="${link('styopa')}" target="_blank">Открыть</a></div>
      <div class="link-row"><b>Бабушке</b><input readonly value="${link('babushka')}"><button class="btn copy">Копировать</button><a class="btn" href="https://wa.me/?text=${waText}" target="_blank">Отправить в WhatsApp</a></div>
    </section>
    <section>
      <h2>Какие буквы учим</h2>
      <p class="note">Нажмите на букву, чтобы включить или выключить её. В игре «Сложи слово» будут слова только из включённых букв.</p>
      <div class="alphabet" id="alphabet"></div>
      <div class="letters-actions">
        <button class="btn" id="none">Снять все</button>
        <span id="saved" class="note"></span>
      </div>
    </section>
    <section>
      <h2>Свои слова</h2>
      <p class="note">По одному слову в строке, через пробел можно добавить картинку-эмодзи, например «КОТ 🐱». Свои слова попадаются в игре всегда, даже с новыми буквами.</p>
      <textarea id="words" rows="5" placeholder="КОТ 🐱&#10;СТЁПА 👦&#10;БАБУШКА 👵"></textarea>
      <div class="letters-actions"><button class="btn" id="save-words">Сохранить слова</button><span id="words-saved" class="note"></span></div>
    </section>
    <section>
      <h2>Звёздочки</h2>
      <p><span id="stars-count">0</span> ⭐ <button class="btn" id="reset-stars">Обнулить</button></p>
    </section>`;

  el.querySelectorAll('.copy').forEach((b) =>
    b.addEventListener('click', async () => {
      const input = b.previousElementSibling;
      try {
        await navigator.clipboard.writeText(input.value);
      } catch {
        input.select();
        document.execCommand('copy');
      }
      b.textContent = 'Скопировано';
      setTimeout(() => (b.textContent = 'Копировать'), 1500);
    }),
  );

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
