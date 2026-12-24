// Пианино зверей: восемь клавиш, каждую ноту поёт выбранный зверь (или «все звери» по очереди).
// Три занятия: играть просто так, повторить за пианино, сыграть песенку по подсказкам.
// Стёпа и бабушка могут всё одинаково: любую клавишу, любого зверя, любую песенку.
import { range } from '../util.js';
import { INK, AREA, svgWrap, card, area, bigButton, smallButton, star } from './mech.js';
import { faceArt } from './musicart.js';
import { SONGS } from './musicsongs.js';
import { playNote, soundOn, wake } from './musicsound.js';

export const meta = { id: 'music', title: 'Пианино зверей', icon: 'music' };

const NOTE_NAMES = ['до', 'ре', 'ми', 'фа', 'соль', 'ля', 'си'];
const NOTE_COLORS = ['#ef5350', '#ff9d3c', '#ffd23f', '#6cc070', '#4fc3d9', '#5a86e6', '#a77bd6'];
// В «хоре» у каждой ноты свой зверь.
const CHOIR = ['cow', 'pig', 'dog', 'frog', 'duck', 'cat', 'bird'];
const VOICES = {
  piano: { say: '♪' }, cat: { say: 'Мяу!' }, dog: { say: 'Гав!' },
  cow: { say: 'Му-у!' }, duck: { say: 'Кря!' }, frog: { say: 'Ква!' },
  pig: { say: 'Хрю!' }, bird: { say: 'Чирик!' }, all: {},
};
const VOICE_LIST = Object.keys(VOICES);
const MODES = [
  ['free', '🎹', 'Играем'],
  ['echo', '👂', 'Повтори'],
  ['song', '🎵', 'Песенка'],
];
// «Повтори»: какие клавиши участвуют и до скольких нот растёт мелодия.
const ECHO = [
  { keys: [0, 2, 4], goal: 3 },
  { keys: [0, 1, 2, 3, 4], goal: 4 },
  { keys: range(8), goal: 5 },
];
const ECHO_BEAT = 650;
const RING = { s: '#2e9d4f', b: '#8a5cc2' };
const KEY = { x: 476, y: 500, w: 132.25, h: 436 };

const mod7 = (n) => ((n % 7) + 7) % 7;
const parseSeq = (s) => (s ? String(s).split(',').map(Number) : []);
const loOf = (st) => (st.mode === 'song' ? SONGS[st.song].lo : 0);
const flat = (song) => song.lines.flat();
const singer = (v, deg) => (v === 'all' ? CHOIR[mod7(deg)] : v);

// Что нужно сыграть по порядку (в свободной игре — ничего).
function target(st) {
  if (st.mode === 'echo') return parseSeq(st.seq);
  if (st.mode === 'song') return flat(SONGS[st.song]).map((n) => n.k);
  return [];
}

export function initialState() {
  return { mode: 'free', v: 'cat', song: 0, lv: 0, seq: '', done: '', errs: 0, won: false, msg: '', demo: null, tap: null };
}
export function needsRestart(st) {
  return !VOICES[st.v] || !SONGS[st.song] || !ECHO[st.lv];
}

const newDemo = (by, wait = 300) => ({ n: Math.random(), by, wait });

// Новая нота для «Повтори»: не та же самая, что прошлая.
function addNote(seq, lv) {
  const keys = ECHO[lv].keys.filter((k) => k !== seq[seq.length - 1]);
  return [...seq, keys[Math.floor(Math.random() * keys.length)]];
}
const startOf = (mode, st, who) => ({
  ...st, mode, done: '', errs: 0, won: false, msg: '',
  seq: mode === 'echo' ? addNote(addNote([], st.lv), st.lv).join(',') : '',
  demo: mode === 'echo' ? newDemo(who) : null,
});

/* ---------- Всё, что живёт только на этом экране ---------- */
let ctxNow = null;
let seenTaps = null; // последние услышанные нажатия {s, b}
let seenDemo = null;
let demo = null; // {timers, i} — пианино сейчас само показывает мелодию
let last = null; // кто пел последним: {deg, v}
let trail = []; // последние ноты свободной игры
const live = () => document.querySelector('#screen svg.music');
const state = () => ctxNow.state.music;

function flash(el, cls, ms) {
  if (!el) return;
  clearTimeout(el[`t_${cls}`]);
  el.classList.remove(cls);
  el.getBoundingClientRect(); // чтобы анимация началась заново
  el.classList.add(cls);
  el[`t_${cls}`] = setTimeout(() => el.classList.remove(cls), ms);
}

// Нота звучит, клавиша нажимается, зверь поёт.
function hit(k, st, by) {
  const deg = k + loOf(st);
  playNote(singer(st.v, deg), deg);
  last = { deg, v: singer(st.v, deg) };
  if (st.mode === 'free' && by) trail = [...trail, { k, by }].slice(-9);
  draw();
  flash(live()?.querySelector(`.key-${k}`), 'down', 260);
  flash(live()?.querySelector('#mu-singer'), 'sing', 420);
}

function stopDemo() {
  demo?.timers.forEach(clearTimeout);
  demo = null;
}
function startDemo(st) {
  stopDemo();
  const notes = st.mode === 'song'
    ? flat(SONGS[st.song]).map((n) => ({ k: n.k, ms: n.d * SONGS[st.song].beat }))
    : parseSeq(st.seq).map((k) => ({ k, ms: ECHO_BEAT }));
  const me = { timers: [], i: -1 };
  demo = me;
  let t = st.demo.wait || 300;
  notes.forEach(({ k, ms }, i) => {
    me.timers.push(setTimeout(() => {
      if (!live()) return stopDemo();
      me.i = i;
      hit(k, state());
    }, t));
    t += ms;
  });
  me.timers.push(setTimeout(() => {
    stopDemo();
    if (live()) draw();
  }, t));
}

/* ---------- Нажатие клавиши ---------- */
function press(k) {
  const ctx = ctxNow;
  const st = state();
  if (st.mode === 'echo' && (demo || !ECHO[st.lv].keys.includes(k))) return;
  if (demo) {
    // Песенку перебили: дальше играем сами.
    stopDemo();
    ctx.set('music/demo', null);
  }
  const n = Math.random();
  seenTaps = { ...seenTaps, [ctx.mark]: n };
  hit(k, st, ctx.mark);
  ctx.set(`music/tap/${ctx.mark}`, { k, n });
  const goal = target(st);
  const pos = (st.done || '').length;
  if (st.mode === 'free' || st.won || pos >= goal.length) return;
  if (k !== goal[pos]) {
    flash(live()?.querySelector(`.key-${k}`), 'oops', 450);
    ctx.set('music/errs', (st.errs || 0) + 1);
    if (st.mode === 'echo') {
      ctx.set('music/done', '');
      ctx.set('music/msg', 'again');
      ctx.set('music/demo', newDemo(ctx.who, 1100));
    }
    return;
  }
  const done = (st.done || '') + ctx.mark;
  if (done.length < goal.length) {
    ctx.set('music/done', done);
    return;
  }
  if (st.mode === 'echo' && goal.length < ECHO[st.lv].goal) {
    // Повторили — мелодия становится на одну ноту длиннее.
    ctx.set('music', { ...state(), seq: addNote(goal, st.lv).join(','), done: '', errs: 0, msg: 'more', demo: newDemo(ctx.who, 1400) });
    return;
  }
  ctx.set('music', { ...state(), done, won: true, msg: '', demo: null });
  ctx.celebrate();
  ctx.addStar();
}

/* ---------- Рисование ---------- */
function taskLines(st) {
  if (st.mode === 'free') return ['Нажимай клавиши:', 'звери поют!', '🎶'];
  if (st.won) return ['Ура!', 'Получилось!', '🎉'];
  if (st.mode === 'song') return demo ? ['Слушай песенку', '', '👂'] : ['Нажимай клавишу,', 'где палец', '👇'];
  if (demo) return [{ again: 'Послушай ещё раз', more: 'Ещё одна нота!' }[st.msg] || 'Слушай…', 'и запоминай', '👂'];
  return ['Теперь ты!', 'Повтори', '🎹'];
}

function panel(st) {
  const [l1, l2, icon] = taskLines(st);
  let b = `${card(40, 40, 380, 130, '#fff3b0')}<text x="62" y="124" font-size="52">${icon}</text>
    <text x="142" y="${l2 ? 96 : 116}" font-size="27" class="t">${l1}</text><text x="142" y="136" font-size="27" class="t">${l2}</text>`;
  MODES.forEach(([id, ico, name], i) => {
    const on = st.mode === id;
    b += `<g class="mbtn" role="button" data-mode="${id}"><rect x="${40 + i * 130}" y="194" width="120" height="126" rx="22" fill="${on ? '#f3eafc' : '#fff'}" stroke="${on ? '#6b4b8a' : '#ecd9bb'}" stroke-width="${on ? 6 : 3}" style="filter:drop-shadow(0 4px 0 #ecd9bb)"/>
      <text x="${100 + i * 130}" y="258" font-size="50" text-anchor="middle">${ico}</text><text x="${100 + i * 130}" y="303" font-size="24" text-anchor="middle" class="t">${name}</text></g>`;
  });
  const free = st.mode === 'free';
  const h = free ? 194 : 154;
  VOICE_LIST.forEach((v, i) => {
    const x = 40 + (i % 3) * 130;
    const y = 344 + Math.floor(i / 3) * (h + 14);
    const on = st.v === v;
    const s = free ? 106 : 100;
    const cx = x + 60;
    const cy = y + h / 2;
    const pic = v === 'all'
      ? [['cat', -26, -24], ['cow', 26, -24], ['frog', -26, 26], ['duck', 26, 26]].map(([a, dx, dy]) => `<g transform="translate(${cx + dx},${cy + dy})">${faceArt(a, 50)}</g>`).join('')
      : `<g transform="translate(${cx},${cy})">${faceArt(v, s)}</g>`;
    b += `<g class="mbtn" role="button" data-v="${v}"><rect x="${x}" y="${y}" width="120" height="${h}" rx="22" fill="${on ? '#fff3b0' : '#fff'}" stroke="${on ? '#c9a200' : '#ecd9bb'}" stroke-width="${on ? 7 : 3}" style="filter:drop-shadow(0 4px 0 #ecd9bb)"/>${pic}</g>`;
  });
  if (!free) b += st.won
    ? bigButton('Дальше ▶', 'act-next', { y: 856 })
    : bigButton(demo ? 'Слушаем…' : '👂 Послушать', 'act-listen', { y: 856, disabled: !!demo && st.mode === 'echo' });
  return b;
}

// Кружок-нота. Обводка — кто сыграл: зелёная Стёпа, фиолетовая бабушка.
function noteDot(x, y, k, lo, { r = 37, by = '', now = false, hidden = false, dim = false } = {}) {
  const i = mod7(k + lo);
  const fs = NOTE_NAMES[i].length > 2 ? r * 0.62 : r * 0.8;
  return `<g transform="translate(${x},${y})" opacity="${dim ? 0.55 : 1}">
    ${now ? `<circle r="${r + 13}" fill="#ffcc00" opacity=".45" class="mu-now"/>` : ''}
    <circle r="${r}" fill="${hidden ? '#fff' : NOTE_COLORS[i]}" stroke="${by ? RING[by] : hidden ? '#c9b8a0' : INK}" stroke-width="${by ? 9 : 4}" ${hidden ? 'stroke-dasharray="10 8"' : ''}/>
    <text y="${fs * 0.34}" font-size="${fs}" text-anchor="middle" class="t">${hidden ? '?' : NOTE_NAMES[i]}</text></g>`;
}

function strip(st) {
  const lo = loOf(st);
  const x0 = 740;
  const yOf = (k) => 402 - k * 22;
  if (st.mode === 'free') return trail.map((n, i) => noteDot(x0 + 40 + i * 88, yOf(n.k) - 50, n.k, lo, { by: n.by })).join('');
  const done = st.done || '';
  if (st.mode === 'echo') {
    const seq = parseSeq(st.seq);
    let b = seq.map((k, i) => {
      const shown = demo ? i <= demo.i : i < done.length;
      return noteDot(x0 + 60 + i * 120, shown ? yOf(k) - 30 : 295, k, lo, { r: 46, hidden: !shown, by: demo ? '' : done[i], now: demo ? i === demo.i : i === done.length && !st.won });
    }).join('');
    // Сколько ещё подрастёт мелодия: звёздочки справа вверху.
    range(ECHO[st.lv].goal - 1).forEach((i) => {
      const got = st.won || i < seq.length - 2;
      b += `<g transform="translate(${1510 - (ECHO[st.lv].goal - 2 - i) * 62},102)">${star(25, got ? '#ffcc00' : '#fff', got ? '#c99a00' : '#c9b8a0')}</g>`;
    });
    return b;
  }
  // Песенка: видна одна строчка, под ней точки — сколько строчек всего.
  const { lines } = SONGS[st.song];
  const total = lines.flat().length;
  const pos = Math.min(demo ? Math.max(demo.i, 0) : done.length, total - 1);
  let li = 0;
  let from = 0;
  while (pos >= from + lines[li].length) from += lines[li++].length;
  let b = lines[li].map(({ k }, i) => {
    const n = from + i;
    const played = demo ? n < demo.i : n < done.length;
    return noteDot(x0 + 45 + i * 100, yOf(k), k, lo, { by: demo ? '' : done[n], now: !st.won && n === pos, dim: played && !st.won });
  }).join('');
  lines.forEach((_, i) => {
    b += `<circle cx="${1145 + (i - (lines.length - 1) / 2) * 30}" cy="462" r="9" fill="${i < li || st.won ? '#6cc070' : i === li ? '#ffcc00' : '#d5e3ee'}"/>`;
  });
  return b;
}

function pickers(st) {
  if (st.mode === 'echo') {
    return ECHO.map((_, i) => smallButton(724 + i * 122, 64, 110, 76, '★'.repeat(i + 1), '', { active: i === st.lv, fs: 30 }).replace('<g ', `<g data-lv="${i}" `)).join('');
  }
  if (st.mode === 'song') {
    return SONGS.map((s, i) => {
      const on = i === st.song;
      const x = 716 + i * 166;
      return `<g class="mbtn" role="button" data-song="${i}"><rect x="${x}" y="58" width="156" height="104" rx="20" fill="${on ? '#f3eafc' : '#fff'}" stroke="${on ? '#6b4b8a' : '#ecd9bb'}" stroke-width="${on ? 6 : 3}" style="filter:drop-shadow(0 4px 0 #cfdfeb)"/>
        ${s.art ? `<g transform="translate(${x + 78},92)">${faceArt(s.art, 52)}</g>` : `<text x="${x + 78}" y="110" font-size="46" text-anchor="middle">${s.icon}</text>`}
        <text x="${x + 78}" y="149" font-size="23" text-anchor="middle" class="t">${s.name}</text></g>`;
    }).join('');
  }
  return '';
}

function singerSvg(st) {
  const v = last?.v && (st.v === 'all' || last.v === st.v) ? last.v : singer(st.v, 0);
  return `<g transform="translate(588,300)">${faceArt(v, 210)}</g>
    <g class="mu-say"><path d="M610 150 l-14 34 l44 -26 z" fill="#fff"/><rect x="500" y="66" width="190" height="92" rx="40" fill="#fff"/>
    <text x="595" y="127" font-size="42" text-anchor="middle" class="t">${VOICES[v].say}</text></g>`;
}

function keys(st) {
  const lo = loOf(st);
  return range(8).map((k) => {
    const deg = k + lo;
    const i = mod7(deg);
    const x = KEY.x + k * KEY.w;
    const cx = x + KEY.w / 2;
    const off = st.mode === 'echo' && !ECHO[st.lv].keys.includes(k);
    const v = singer(st.v, deg);
    // Чем выше нота, тем меньше зверь.
    return `<g class="key key-${k} ${off ? 'off' : ''}" data-k="${k}" role="button">
      <rect class="cap" x="${x + 4}" y="${KEY.y}" width="${KEY.w - 8}" height="${KEY.h}" rx="22" fill="#fff" stroke="${INK}" stroke-width="4"/>
      <rect x="${x + 16}" y="${KEY.y + 14}" width="${KEY.w - 32}" height="${KEY.h - 150}" rx="16" fill="${NOTE_COLORS[i]}"/>
      <g class="mu-face" transform="translate(${cx},${KEY.y + 212})">${st.v === 'piano' ? '' : faceArt(v, 112 - k * 5)}</g>
      <text x="${cx}" y="${KEY.y + 388}" font-size="42" text-anchor="middle" class="t">${NOTE_NAMES[i]}</text></g>`;
  }).join('');
}

// Какую клавишу подсказать: в песенке — всегда следующую, в «Повтори» — только если уже дважды ошиблись.
function hintKey(st) {
  if (demo || st.won || !(st.mode === 'song' || (st.mode === 'echo' && st.errs >= 2))) return undefined;
  return target(st)[(st.done || '').length];
}

// Каждый слой перерисовывается, только если изменился: иначе сбивались бы анимации.
function draw() {
  const svg = live();
  const st = state();
  if (!svg || !st) return;
  const hint = hintKey(st);
  const layers = {
    panel: panel(st),
    pickers: pickers(st),
    strip: strip(st),
    singer: singerSvg(st),
    keys: keys(st),
    finger: hint === undefined ? '' : `<text class="mu-finger" x="${KEY.x + (hint + 0.5) * KEY.w}" y="${KEY.y + 118}" font-size="92" text-anchor="middle">👇</text>`,
    mute: soundOn() ? '' : `<g class="mbtn" role="button"><rect x="780" y="190" width="730" height="92" rx="46" fill="#fff" stroke="#e8743b" stroke-width="6"/>
      <text x="1145" y="251" font-size="38" text-anchor="middle" class="t">🔊 Нажми сюда — будет звук</text></g>`,
  };
  for (const [id, html] of Object.entries(layers)) {
    const g = svg.querySelector(`#mu-${id}`);
    if (g.html === html) continue;
    g.html = html;
    g.innerHTML = html;
  }
  range(8).forEach((k) => svg.querySelector(`.key-${k}`).classList.toggle('hint', k === hint));
}

function onButton(e) {
  const ctx = ctxNow;
  const st = state();
  const b = e.target.closest('[data-mode],[data-v],[data-song],[data-lv],.act-next,.act-listen');
  if (!b || !st) return;
  const d = b.dataset;
  if (d.v) ctx.set('music/v', d.v);
  else if (d.mode) ctx.set('music', startOf(d.mode, st, ctx.who));
  else if (d.song) ctx.set('music', startOf('song', { ...st, song: Number(d.song) }, ctx.who));
  else if (d.lv) ctx.set('music', startOf('echo', { ...st, lv: Number(d.lv) }, ctx.who));
  else if (b.classList.contains('act-next')) {
    const more = st.mode === 'song' ? { song: (st.song + 1) % SONGS.length } : { lv: Math.min(st.lv + 1, ECHO.length - 1) };
    ctx.set('music', startOf(st.mode, { ...st, ...more }, ctx.who));
  } else if (demo) {
    ctx.set('music/demo', null);
  } else {
    // Слушаем сначала: и сыгранное начинаем сначала.
    ctx.set('music', { ...st, done: '', msg: '', demo: newDemo(ctx.who) });
  }
}

export function render(el, st, ctx) {
  ctxNow = ctx;
  if (!el.querySelector('svg.music')) {
    el.innerHTML = svgWrap(`${area('#dff0fb')}
      <g id="mu-panel"></g><g id="mu-pickers"></g><g id="mu-strip"></g><g id="mu-singer"></g><g id="mu-keys"></g><g id="mu-finger"></g><g id="mu-mute"></g>`, 'music');
    const svg = el.querySelector('svg.music');
    svg.addEventListener('pointerdown', (e) => {
      const key = e.target.closest('.key');
      if (key) press(Number(key.dataset.k));
    });
    svg.addEventListener('click', onButton);
    wake();
  }
  // Звуки второго игрока. При входе в комнату старые нажатия не проигрываем.
  const taps = st.tap || {};
  const fresh = ['s', 'b'].filter((m) => seenTaps && taps[m] && taps[m].n !== seenTaps[m]);
  const firstTime = !seenTaps;
  seenTaps = { s: taps.s?.n, b: taps.b?.n };
  // Мелодию показываем на обоих экранах сразу.
  const n = st.demo?.n ?? null;
  if (n !== seenDemo) {
    seenDemo = n;
    stopDemo();
    if (n && !firstTime) startDemo(st);
  }
  if (st.mode !== 'free') trail = [];
  draw();
  fresh.forEach((m) => hit(taps[m].k, st, m));
}

// Пока звук спит, любое касание его будит; потом убираем подсказку «нажми сюда».
if (typeof document !== 'undefined') {
  ['pointerdown', 'pointerup', 'click', 'keydown'].forEach((ev) =>
    document.addEventListener(ev, () => {
      if (soundOn()) return;
      wake();
      setTimeout(() => ctxNow && live() && draw(), 150);
    }, true));
}
