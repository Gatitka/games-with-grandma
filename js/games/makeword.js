import { WORDS, parseCustomWords, wordPicture } from '../words.js';
import { shuffle, pick } from '../util.js';

export const meta = { id: 'makeword', title: 'Сложи слово', icon: 'makeword' };

const COLORS = ['#ffd54a', '#8fd18f', '#9cc7f5', '#f5a9b8', '#c9a7f0', '#ffb36b', '#9fe0d8'];
// Сколько слов в одной игре; 0 — без конца.
const TOTALS = [3, 5, 10, 0];
const DEFAULT_TOTAL = 5;
// Столько последних слов стараемся не повторять, даже в новой игре.
const REMEMBER = 15;
// Если из знакомых букв получается меньше слов, добавляем слова с одной новой буквой.
const ENOUGH = 12;

const list = (s) => String(s || '').split(',').filter(Boolean);

// Какие слова сейчас можно: свои слова мамы всегда, встроенные — только из выбранных букв.
export function wordPool(ctx) {
  const known = ctx.letters();
  const customText = ctx.state.settings?.words || '';
  const custom = parseCustomWords(customText).map(([w]) => w);
  const isNew = (l) => !known.includes(l) && !(l === 'Ё' && known.includes('Е'));
  const newLetters = (w) => w.split('').filter(isNew).length;
  let pool = [...custom, ...WORDS.filter((w) => newLetters(w) === 0)];
  let limited = false;
  if (pool.length < ENOUGH) {
    // Знакомых букв пока мало, слова бы повторялись: добавляем короткие слова, где не больше одной новой буквы.
    pool = [...pool, ...WORDS.filter((w) => w.length <= 4 && newLetters(w) <= 1)];
    limited = true;
  }
  return { pool: [...new Set(pool)], limited, key: known.join('') + '|' + customText };
}

function pickWord(pool, done, recent, prevWord) {
  const free = pool.filter((w) => !done.includes(w));
  for (const words of [free.filter((w) => !recent.includes(w)), free, pool.filter((w) => w !== prevWord), pool]) {
    if (words.length) return pick(words);
  }
  return 'МАМА';
}

// Следующее слово. done — слова, уже собранные в этой игре.
export function newRound(ctx, prev, { total = prev?.total ?? DEFAULT_TOTAL, done = [] } = {}) {
  const { pool, key } = wordPool(ctx);
  const recent = list(prev?.recent);
  const word = pickWord(pool, done, recent, prev?.word);
  let order = shuffle(word.split('').map((_, i) => i));
  if (word.length > 1 && order.map((i) => word[i]).join('') === word) order = order.reverse();
  return {
    word,
    tiles: order.map((i) => word[i]).join(''),
    wrong: '',
    key,
    total,
    done: done.join(','),
    recent: [...recent.filter((w) => w !== word), word].slice(-REMEMBER).join(','),
    finished: false,
    round: (prev?.round || 0) + 1,
  };
}

export function initialState(ctx) {
  return newRound(ctx, null);
}

export function needsRestart(st, ctx) {
  // Без total — слово из старой версии игры.
  return st.total === undefined || st.key !== wordPool(ctx).key;
}

// at: в какой клетке какая плитка. Каждая клетка записывается отдельно, поэтому Стёпа и бабушка
// могут ставить буквы одновременно и не стирают ход друг друга.
const placedTiles = (st) => st.word.split('').map((_, i) => st.at?.[i] ?? null);

export function render(el, st, ctx) {
  const isKid = ctx.who === 'styopa';
  if (needsRestart(st, ctx)) {
    // Мама сменила буквы. Новое слово загадывает одно устройство: Стёпино, а если его нет — бабушкино.
    const kidHere = Math.abs(Date.now() - (ctx.state.presence?.styopa || 0)) < 15000;
    if (isKid || !kidHere) {
      ctx.set('makeword', newRound(ctx, st));
      return;
    }
  }
  const total = st.total ?? DEFAULT_TOTAL;
  const at = placedTiles(st);
  const solved = at.every((t) => t !== null);
  const done = list(st.done);
  const collected = solved ? [...done, st.word] : done;
  const last = total > 0 && collected.length >= total;
  const customText = ctx.state.settings?.words;
  const pic = (w) => wordPicture(w, customText);
  const wrong = String(st.wrong || '').split(':')[0];
  const { limited } = wordPool(ctx);

  const counts = `<div class="mw-count"><span>Сколько слов:</span>${TOTALS.map(
    (n) => `<button class="btn ${n === total ? 'active' : ''}" data-total="${n}" title="${n ? `${n} слов` : 'без конца'}">${n || '∞'}</button>`,
  ).join('')}</div>`;

  const startGame = (n) => ctx.set('makeword', newRound(ctx, st, { total: n }));
  const wireCounts = () =>
    el.querySelectorAll('[data-total]').forEach((b) => b.addEventListener('click', () => startGame(Number(b.dataset.total))));

  if (st.finished) {
    el.innerHTML = `
      <div class="mw mw-finish">
        ${counts}
        <div class="mw-title">Все слова собраны! 🎉</div>
        <div class="mw-album ${done.length > 5 ? 'many' : ''}">
          ${done.map((w) => `<div class="mw-card"><div class="mw-card-pic">${pic(w)}</div><b>${w}</b></div>`).join('')}
        </div>
        <button class="btn btn-big again">Ещё раз</button>
      </div>`;
    wireCounts();
    el.querySelector('.again').addEventListener('click', () => startGame(total));
    return;
  }

  // Полоска собранных слов: сколько уже есть и сколько осталось. Без конца — последние десять.
  const strip = total > 0
    ? Array.from({ length: total }, (_, i) => collected[i])
    : collected.slice(-10);

  el.innerHTML = `
    <div class="mw">
      ${counts}
      <div class="mw-strip">${strip.map((w) => `<div class="mw-got ${w ? 'on' : ''}">${w ? pic(w) : ''}</div>`).join('')}</div>
      <div class="mw-top">
        <div class="mw-pic ${solved ? 'pop' : ''}">${pic(st.word)}</div>
        <div class="mw-hint-word">${st.word}</div>
      </div>
      <div class="mw-slots ${st.word.length > 7 ? 'long' : ''}">
        ${at.map((t, i) => `<div class="slot ${t !== null ? 'filled' : ''} ${t === null && i === at.indexOf(null) ? 'current' : ''}" data-slot="${i}">${t !== null ? st.word[i] : ''}</div>`).join('')}
      </div>
      <div class="mw-tiles ${st.word.length > 7 ? 'long' : ''}">
        ${st.tiles
          .split('')
          .map((l, i) => {
            const used = at.includes(i);
            return `<button class="tile mw-tile ${used ? 'used' : ''} ${!used && wrong === String(i) ? 'wrong-once' : ''}"
              data-i="${i}" style="--c:${COLORS[i % COLORS.length]}" ${used ? 'disabled' : ''}>${l}</button>`;
          })
          .join('')}
      </div>
      <div class="fl-foot">
        ${
          solved
            ? `<button class="btn btn-big next">${last ? 'Посмотреть все слова' : 'Дальше'}</button>`
            : `<button class="btn ib skip"><span class="ib-ico">🔄</span><span class="ib-txt">Другое слово</span></button>`
        }
      </div>
      ${!isKid && limited ? '<div class="hint-text">Знакомых букв пока мало, попадаются слова с новой буквой</div>' : ''}
    </div>`;

  wireCounts();
  el.querySelector('.skip')?.addEventListener('click', () => ctx.set('makeword', newRound(ctx, st, { done })));
  el.querySelector('.next')?.addEventListener('click', () => {
    if (last) ctx.set('makeword', { ...st, done: collected.join(','), finished: true });
    else ctx.set('makeword', newRound(ctx, st, { done: collected }));
  });

  // Поставить плитку i в клетку slot (без slot — в первую пустую).
  const place = (i, slot = at.indexOf(null)) => {
    if (solved || at[slot] !== null || at.includes(i)) return;
    if (st.tiles[i] !== st.word[slot]) {
      // Число после двоеточия меняется, чтобы плитка качнулась и при повторной ошибке.
      ctx.set('makeword/wrong', `${i}:${Math.random()}`);
      return;
    }
    const wins = at.filter((t) => t === null).length === 1;
    ctx.set(`makeword/at/${slot}`, i);
    if (wins) {
      ctx.addStar();
      ctx.celebrate();
    }
  };

  el.querySelectorAll('.mw-tile:not(.used)').forEach((t) => wireTile(t, el, (slot) => place(Number(t.dataset.i), slot)));
}

// Плитку можно нажать или перетащить мышкой либо пальцем в клетку.
function wireTile(tile, el, place) {
  let start = null;
  let dragged = false;
  tile.addEventListener('pointerdown', (e) => {
    start = { x: e.clientX, y: e.clientY };
    dragged = false;
    tile.setPointerCapture(e.pointerId);
  });
  tile.addEventListener('pointermove', (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!dragged && Math.hypot(dx, dy) < 10) return;
    dragged = true;
    tile.classList.add('dragging');
    tile.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`;
  });
  const drop = () => {
    start = null;
    tile.classList.remove('dragging');
    tile.style.transform = '';
  };
  tile.addEventListener('pointerup', () => {
    if (!start) return;
    const r = tile.getBoundingClientRect();
    drop();
    if (dragged) {
      const slot = nearestSlot(el, r);
      if (slot !== null) place(slot);
    }
  });
  tile.addEventListener('pointercancel', drop);
  tile.addEventListener('click', () => {
    // После перетаскивания браузер тоже присылает click: его пропускаем.
    if (!dragged) place();
    dragged = false;
  });
}

// Пустая клетка, над которой отпустили плитку (с запасом: детям трудно попасть точно).
function nearestSlot(el, tileRect) {
  const x = tileRect.left + tileRect.width / 2;
  const y = tileRect.top + tileRect.height / 2;
  let best = null;
  let bestDist = tileRect.width * 0.95;
  el.querySelectorAll('.slot:not(.filled)').forEach((s) => {
    const r = s.getBoundingClientRect();
    const d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y);
    if (d < bestDist) {
      bestDist = d;
      best = Number(s.dataset.slot);
    }
  });
  return best;
}
