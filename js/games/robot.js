// Робот-программист: складываем из стрелок программу и жмём «Поехали!» —
// робот едет по шагам к яблоку. Стрелки Стёпы в зелёной рамке, бабушкины — в фиолетовой.
import { shuffle } from '../util.js';
import { INK, svgWrap, card, area, task, bigButton, smallButton, onClick, banner } from './mech.js';

export const meta = { id: 'robot', title: 'Робот', icon: 'robot' };

const LEVELS = [
  { w: 5, h: 4, rocks: 3, min: 4, max: 6 },
  { w: 6, h: 5, rocks: 6, min: 5, max: 8 },
  { w: 7, h: 5, rocks: 9, min: 7, max: 10 },
  { w: 7, h: 6, rocks: 13, min: 8, max: 12 },
];
const MAX_PROG = 14;
const STEP = 520;
const DIRS = { U: [0, -1], R: [1, 0], D: [0, 1], L: [-1, 0] };
const ARROW_COLORS = { U: '#5aa9e6', R: '#6cc070', D: '#e86a8a', L: '#f39c12' };
const ARROW = {
  U: 'M0 -28 L26 4 H10 V28 H-10 V4 H-26 Z',
  R: 'M28 0 L-4 26 V10 H-28 V-10 H-4 V-26 Z',
  L: 'M-28 0 L4 26 V10 H28 V-10 H4 V-26 Z',
  D: 'M0 28 L26 -4 H10 V-28 H-10 V-4 H-26 Z',
};
// Поле слева от программы
const GRID = { x: 470, y: 60, w: 800, h: 880 };

// st.hide — дорожка робота спрятана (общая настройка для обоих, сохраняется между полями).
const fresh = (lv, st) => ({ ...newField(lv), hide: !!st?.hide });

export function initialState() {
  return newField(0);
}
export function needsRestart(st) {
  return !LEVELS[st.lv];
}

function bfs(w, h, rocks, a, b) {
  const dist = new Map([[a, 0]]);
  const q = [a];
  while (q.length) {
    const c = q.shift();
    if (c === b) return dist.get(c);
    const x = c % w;
    const y = Math.floor(c / w);
    for (const [dx, dy] of Object.values(DIRS)) {
      const nx = x + dx;
      const ny = y + dy;
      const n = ny * w + nx;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || rocks.has(n) || dist.has(n)) continue;
      dist.set(n, dist.get(c) + 1);
      q.push(n);
    }
  }
  return -1;
}

export function newField(lv) {
  const L = LEVELS[lv] || LEVELS[0];
  const { w, h } = L;
  for (let tries = 0; tries < 2000; tries++) {
    const cells = shuffle([...Array(w * h).keys()]);
    const start = cells[0];
    const apple = cells[1];
    const rocks = new Set(cells.slice(2, 2 + L.rocks));
    const d = bfs(w, h, rocks, start, apple);
    if (d >= L.min && d <= L.max)
      return { lv, w, h, start, apple, rocks: [...rocks].join(','), prog: '', run: null, result: null };
  }
  return { lv, w, h, start: 0, apple: w * h - 1, rocks: '', prog: '', run: null, result: null };
}

// Программа хранится строкой пар «стрелка + кто»: "UsRb…"
const parseProg = (p) => (p || '').match(/../g) || [];

// Шаги робота: позиции после каждой команды; bump — упёрся.
function runProgram(st) {
  const rocks = new Set(st.rocks ? st.rocks.split(',').map(Number) : []);
  let pos = st.start;
  const steps = [{ pos, i: -1 }];
  for (const [i, cmd] of parseProg(st.prog).entries()) {
    const [dx, dy] = DIRS[cmd[0]];
    const x = (pos % st.w) + dx;
    const y = Math.floor(pos / st.w) + dy;
    const n = y * st.w + x;
    if (x < 0 || y < 0 || x >= st.w || y >= st.h || rocks.has(n)) {
      steps.push({ pos, i, bump: [dx, dy] });
      return { steps, win: false, bump: true };
    }
    pos = n;
    steps.push({ pos, i });
    if (pos === st.apple) return { steps, win: true };
  }
  return { steps, win: false };
}

function geom(st) {
  const s = Math.floor(Math.min(GRID.w / st.w, GRID.h / st.h, 175));
  const gx = GRID.x + (GRID.w - s * st.w) / 2;
  const gy = GRID.y + (GRID.h - s * st.h) / 2;
  const at = (i) => [gx + (i % st.w) * s + s / 2, gy + Math.floor(i / st.w) * s + s / 2];
  return { s, gx, gy, at };
}

export const robotArt = (sad = false) => `<g><path d="M0 -58 V-40" stroke="${INK}" stroke-width="5"/><circle cy="-62" r="8" fill="#ff6b4a" stroke="${INK}" stroke-width="4"/>
  <rect x="-40" y="-42" width="80" height="62" rx="14" fill="#9fb6c8" stroke="${INK}" stroke-width="5"/><rect x="-28" y="-32" width="56" height="36" rx="8" fill="#2c3e50"/>
  <circle cx="-12" cy="-16" r="6" fill="#7cf0a5"/><circle cx="12" cy="-16" r="6" fill="#7cf0a5"/>
  <path d="${sad ? 'M-10 0 q10 -7 20 0' : 'M-10 -4 q10 7 20 0'}" stroke="#7cf0a5" stroke-width="3" fill="none"/>
  <rect x="-30" y="22" width="60" height="22" rx="8" fill="#7f8c8d" stroke="${INK}" stroke-width="4"/><circle cx="-18" cy="46" r="9" fill="${INK}"/><circle cx="18" cy="46" r="9" fill="${INK}"/></g>`;
export const appleArt = () => `<g><path d="M0 -26 Q-34 -40 -36 -2 Q-34 34 0 30 Q34 34 36 -2 Q34 -40 0 -26 Z" fill="#e74c3c" stroke="#8e2a20" stroke-width="5"/>
  <path d="M0 -26 q2 -12 8 -18" stroke="#6b3e1f" stroke-width="5" fill="none"/><path d="M6 -36 q18 -14 26 -2 q-14 10 -26 2" fill="#6cc070" stroke="#2e7d32" stroke-width="3"/><circle cx="-14" cy="-12" r="6" fill="#fff" opacity=".6"/></g>`;
const rockArt = () => `<path d="M-40 26 L-34 -12 L-10 -34 L22 -28 L40 0 L36 26 Z" fill="#a9a29a" stroke="#6b645c" stroke-width="5" stroke-linejoin="round"/>`;

function arrowBtn(x, y, d, sz, border, cls = '') {
  return `<g class="${cls}" ${cls ? 'role="button"' : ''}><rect x="${x - sz / 2}" y="${y - sz / 2}" width="${sz}" height="${sz}" rx="${sz * 0.2}" fill="${ARROW_COLORS[d]}" stroke="${border || 'none'}" stroke-width="${border ? 7 : 0}" style="filter:drop-shadow(0 4px 0 rgba(0,0,0,.18))"/>
  <path d="${ARROW[d]}" transform="translate(${x},${y}) scale(${sz / 90})" fill="#fff"/></g>`;
}

let anim = null;

function robotPos(st, now) {
  const { at, s } = geom(st);
  if (!anim) {
    const [x, y] = at(st.start);
    return { x, y, step: -1, done: true };
  }
  const t = (now - anim.start) / STEP;
  const i = Math.min(anim.steps.length - 1, Math.floor(t));
  const k = Math.min(1, t - i);
  const cur = anim.steps[i];
  const nxt = anim.steps[Math.min(anim.steps.length - 1, i + 1)];
  let [x, y] = at(cur.pos);
  if (nxt !== cur) {
    if (nxt.bump) {
      const b = Math.sin(k * Math.PI) * 0.3 * s;
      x += nxt.bump[0] * b;
      y += nxt.bump[1] * b;
    } else {
      const [x2, y2] = at(nxt.pos);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      x += (x2 - x) * e;
      y += (y2 - y) * e;
    }
  }
  return { x, y, step: nxt.i, done: t >= anim.steps.length - 1 };
}

function dynSvg(st, now) {
  const { x, y, step, done } = robotPos(st, now);
  const { s } = geom(st);
  const sad = done && anim && !anim.win;
  let out = `<g transform="translate(${x},${y + s * 0.04}) scale(${s / 150})">${robotArt(sad)}</g>`;
  // Подсветка текущей стрелки программы
  if (anim && step >= 0 && !done) {
    const [px, py] = slotXY(step);
    out += `<rect x="${px - 56}" y="${py - 56}" width="112" height="112" rx="24" fill="none" stroke="#ffcc00" stroke-width="8"/>`;
  }
  return out;
}

function slotXY(i) {
  return [1355 + (i % 2) * 120, 200 + Math.floor(i / 2) * 110];
}

function loop() {
  if (!anim) return;
  const st = anim.st;
  const now = performance.now();
  const layer = document.querySelector('#robot-dyn');
  if (layer) layer.innerHTML = dynSvg(st, now);
  const { done } = robotPos(st, now);
  if (done && !anim.reported) {
    anim.reported = true;
    anim.onDone?.();
  }
  if (!done) requestAnimationFrame(loop);
  else if (layer) layer.innerHTML = dynSvg(st, now);
}

export function render(el, st, ctx) {
  const prog = parseProg(st.prog);
  const running = !!st.run && !st.result;
  if (st.run && (!anim || anim.n !== st.run.n)) {
    const r = runProgram(st);
    anim = { n: st.run.n, steps: r.steps, win: r.win, st, start: performance.now() };
    anim.onDone = () => {
      if (st.run.by !== ctx.who) return;
      const cur = ctx.state.robot;
      if (!cur?.run || cur.run.n !== anim.n) return;
      ctx.set('robot/result', anim.win ? 'win' : 'fail');
      if (anim.win) {
        ctx.celebrate();
        ctx.addStar();
        ctx.say('Ура! Робот нашёл яблоко!', 'all');
      }
    };
    requestAnimationFrame(loop);
  }
  if (!st.run) anim = null;
  if (anim) anim.st = st;

  const { s, gx, gy, at } = geom(st);
  let b = area('#eef7e2') + task('Проложи путь', 'роботу к яблоку', '🤖');
  // Стрелки
  b += card(40, 222, 380, 330);
  b += arrowBtn(230, 300, 'U', 100, null, 'add add-U') + arrowBtn(118, 410, 'L', 100, null, 'add add-L') + arrowBtn(342, 410, 'R', 100, null, 'add add-R') + arrowBtn(230, 480, 'D', 100, null, 'add add-D');
  b += smallButton(40, 566, 180, 76, '⌫ Убрать', 'undo', { fs: 28 });
  b += smallButton(240, 566, 180, 76, '🧽 Всё', 'wipe', { fs: 28 });
  b += smallButton(40, 656, 380, 76, st.hide ? '🙈 Дорожка спрятана' : '👀 Дорожка видна', 'track', { fs: 28, active: !!st.hide });
  LEVELS.forEach((_, i) => {
    b += smallButton(40 + i * 75, 746, 64, 64, String(i + 1), `lvl lvl-${i}`, { active: i === st.lv, fs: 28 });
  });
  b += smallButton(340, 746, 80, 64, '🔄', 'fresh', { fs: 30 });
  if (st.result === 'win') b += bigButton('Дальше ▶', 'next', { y: 830, h: 110 });
  else if (running) b += bigButton('■  Стоп', 'stop', { y: 830, h: 110 });
  else b += bigButton('▶  Поехали!', 'go', { y: 830, h: 110, disabled: !prog.length });

  // Поле
  const rocks = new Set(st.rocks ? st.rocks.split(',').map(Number) : []);
  for (let i = 0; i < st.w * st.h; i++) {
    const x = gx + (i % st.w) * s;
    const y = gy + Math.floor(i / st.w) * s;
    const odd = ((i % st.w) + Math.floor(i / st.w)) % 2;
    b += `<rect x="${x + 4}" y="${y + 4}" width="${s - 8}" height="${s - 8}" rx="${s * 0.12}" fill="${odd ? '#d7ecbf' : '#e3f2cf'}"/>`;
    if (rocks.has(i)) b += `<g transform="translate(${x + s / 2},${y + s / 2}) scale(${s / 120})">${rockArt()}</g>`;
  }
  // Путь программы пунктиром. Если дорожку спрятали, путь надо держать в голове;
  // после победы показываем его в любом случае.
  let pos = st.start;
  const pts = [at(pos)];
  for (const cmd of prog) {
    const [dx, dy] = DIRS[cmd[0]];
    const x = (pos % st.w) + dx;
    const y = Math.floor(pos / st.w) + dy;
    if (x < 0 || y < 0 || x >= st.w || y >= st.h) break;
    pos = y * st.w + x;
    pts.push(at(pos));
    if (rocks.has(pos)) break;
  }
  if (pts.length > 1 && (!st.hide || st.result === 'win')) b += `<path d="M${pts.map((p) => p.join(' ')).join(' L')}" fill="none" stroke="#e8743b" stroke-width="7" stroke-dasharray="2 18" stroke-linecap="round"/>`;
  {
    const [x, y] = at(st.apple);
    b += `<g transform="translate(${x},${y}) scale(${s / 110})">${appleArt()}</g>`;
  }
  b += `<g id="robot-dyn">${dynSvg(st, performance.now())}</g>`;

  // Программа
  b += `<rect x="1290" y="60" width="250" height="880" rx="22" fill="#fff" style="filter:drop-shadow(0 5px 0 #ecd9bb)"/>
    <text x="1415" y="112" font-size="26" fill="#9a8a78" text-anchor="middle" class="t" style="fill:#9a8a78">Программа</text>`;
  for (let i = 0; i < MAX_PROG; i++) {
    const [x, y] = slotXY(i);
    const c = prog[i];
    b += c
      ? arrowBtn(x, y, c[0], 96, c[1] === 's' ? '#2e9d4f' : '#8a5cc2') + `<text x="${x - 58}" y="${y - 38}" font-size="18" class="t" style="fill:#9a8a78">${i + 1}</text>`
      : `<rect x="${x - 46}" y="${y - 46}" width="92" height="92" rx="20" fill="none" stroke="#d9c7ad" stroke-width="5" stroke-dasharray="12 10"/>`;
  }
  if (st.result === 'win') b += banner('Ура! Робот нашёл яблоко!');
  if (st.result === 'fail') b += banner(anim?.steps?.at(-1)?.bump ? 'Бум! Попробуй другой путь' : 'Не доехал. Добавь стрелки', '#e8743b');

  el.innerHTML = svgWrap(b, 'robot');

  const edit = (fn) => {
    const cur = ctx.state.robot || st;
    if (cur.run && !cur.result) return;
    ctx.set('robot', { ...cur, prog: fn(cur.prog || ''), run: null, result: null });
  };
  onClick(el, '.add', (g) => {
    const d = g.getAttribute('class').match(/add-(\w)/)[1];
    edit((p) => (parseProg(p).length < MAX_PROG ? p + d + ctx.mark : p));
  });
  onClick(el, '.undo', () => edit((p) => p.slice(0, -2)));
  onClick(el, '.wipe', () => edit(() => ''));
  onClick(el, '.lvl', (g) => ctx.set('robot', fresh(Number(g.getAttribute('class').match(/lvl-(\d+)/)[1]), ctx.state.robot)));
  onClick(el, '.track', () => ctx.set('robot/hide', !ctx.state.robot?.hide));
  onClick(el, '.fresh', () => ctx.set('robot', fresh(st.lv, ctx.state.robot)));
  onClick(el, '.next', () => ctx.set('robot', fresh(Math.min(st.lv + 1, LEVELS.length - 1), ctx.state.robot)));
  onClick(el, '.go', () => ctx.set('robot', { ...st, run: { n: Math.random(), by: ctx.who }, result: null }));
  onClick(el, '.stop', () => ctx.set('robot', { ...st, run: null, result: null }));
}
