// Шарик и цепочка: ставим горки, батуты и домино, жмём «Старт» —
// шарик катится, домино падают, качели подкидывают мячик, звенит звонок.
import { simulate, canPlace } from './ballsim.js';
import { LEVELS } from './balllevels.js';
import { INK, svgWrap, card, area, task, bigButton, smallButton, onClick, dragGhost, ballArt, banner } from './mech.js';

export const meta = { id: 'ball', title: 'Шарик и цепочка', icon: 'ball' };

const X0 = 455;
const Y0 = 60;
const C = 110;
const TICK = 170; // мс на один шаг шарика
const cx = (x) => X0 + x * C + C / 2;
const cy = (y) => Y0 + y * C + C / 2;

export function initialState() {
  return newLevel(0);
}

function newLevel(i) {
  return { level: i, placed: {}, run: null, result: null };
}

export function needsRestart(st) {
  return !LEVELS[st.level];
}

// ---------- рисунки деталей (центр клетки в 0,0)
const plank = (ang) => `<g transform="rotate(${ang})"><rect x="-68" y="-13" width="136" height="26" rx="10" fill="#d99a55" stroke="#8a5a2b" stroke-width="5"/>
  <path d="M-45 0 h90" stroke="#b97a3b" stroke-width="4" stroke-dasharray="18 12"/></g>`;
const PIECE_ART = {
  r: plank(35),
  l: plank(-35),
  T: `<g transform="translate(0,24)"><path d="M-36 0 l-12 28 M36 0 l12 28" stroke="#c0392b" stroke-width="8" stroke-linecap="round"/>
    <rect x="-48" y="-10" width="96" height="18" rx="9" fill="#e74c3c" stroke="#8e2a20" stroke-width="5"/>
    <path d="M-36 -2 Q0 18 36 -2" fill="#333" stroke="#111" stroke-width="4"/></g>`,
  D: domino(0, '#5aa9e6'),
};
const PIECE_NAME = { r: 'Горка ↘', l: 'Горка ↙', T: 'Батут', D: 'Домино' };

function domino(angle, color = '#5aa9e6') {
  // Стоит на дне клетки; angle — наклон при падении (90 — лёг вправо).
  const px = angle >= 0 ? 14 : -14;
  return `<g transform="translate(0,${C / 2 - 4}) rotate(${angle} ${px} 0)">
    <rect x="-14" y="-92" width="28" height="92" rx="6" fill="${color}" stroke="${INK}" stroke-width="5"/>
    <circle cy="-64" r="5" fill="#fff"/><circle cy="-28" r="5" fill="#fff"/></g>`;
}
const brick = () => `<rect x="${-C / 2 + 2}" y="${-C / 2 + 2}" width="${C - 4}" height="${C - 4}" rx="8" fill="#d9776a" stroke="#9b4b40" stroke-width="4"/>
  <path d="M${-C / 2 + 4} -2 H${C / 2 - 4} M0 ${-C / 2 + 4} V-2 M-25 -2 V${C / 2 - 4} M25 -2 V${C / 2 - 4}" stroke="#b9584c" stroke-width="4"/>`;
const basket = () => `<g transform="translate(0,22) scale(.55)"><path d="M-90 -40 L90 -40 L70 70 L-70 70 Z" fill="#c8894a" stroke="#7a4f22" stroke-width="8" stroke-linejoin="round"/>
  <path d="M-80 -5 H80 M-75 30 H75 M-40 -40 L-35 70 M0 -40 V70 M40 -40 L35 70" stroke="#8f5c2a" stroke-width="6"/>
  <rect x="-100" y="-56" width="200" height="24" rx="12" fill="#a86b33" stroke="#7a4f22" stroke-width="7"/></g>`;
const bell = (ring, t = 0) => `<g transform="translate(0,-40)"><path d="M-40 -14 H40" stroke="#8a5a2b" stroke-width="10" stroke-linecap="round"/><path d="M0 -14 V4" stroke="${INK}" stroke-width="5"/>
  <g transform="rotate(${ring ? Math.sin(t / 60) * 18 : 0} 0 4)"><path d="M-36 62 Q-36 4 0 4 Q36 4 36 62 Z" fill="#ffcc00" stroke="#a87a00" stroke-width="5" stroke-linejoin="round"/>
  <rect x="-44" y="58" width="88" height="12" rx="6" fill="#e0a800" stroke="#a87a00" stroke-width="4"/><circle cy="76" r="9" fill="#a87a00"/></g>
  ${ring ? `<path d="M-52 10 q-12 20 0 40 M52 10 q12 20 0 40 M-64 0 q-20 30 0 60 M64 0 q20 30 0 60" stroke="#e8743b" stroke-width="5" fill="none" stroke-linecap="round"/>` : ''}</g>`;
function lever(x, y, tilted, k = 1) {
  // Доска на две клетки, опора посередине. До удара опущен правый конец (там мячик).
  const a = tilted ? -14 * k + 14 * (1 - k) : 14;
  const mx = X0 + (x + 1) * C;
  const my = Y0 + y * C + C - 40;
  return `<g transform="translate(${mx},${my})"><path d="M0 0 L-26 38 L26 38 Z" fill="#7f8c8d" stroke="${INK}" stroke-width="5"/>
    <g transform="rotate(${-a})"><rect x="-${C - 6}" y="-10" width="${2 * C - 12}" height="20" rx="8" fill="#d99a55" stroke="#8a5a2b" stroke-width="5"/></g></g>`;
}

// ---------- поле
function staticLayer(L, placed) {
  let s = '';
  L.map.forEach((row, y) =>
    row.split('').forEach((c, x) => {
      const t = placed[`${x},${y}`];
      const tr = `transform="translate(${cx(x)},${cy(y)})"`;
      if (c === '.' && !t) s += `<rect class="bcell" data-x="${x}" data-y="${y}" x="${X0 + x * C + 3}" y="${Y0 + y * C + 3}" width="${C - 6}" height="${C - 6}" rx="12" fill="#fff" opacity=".35"/>`;
      if (c === '#') s += `<g ${tr}>${brick()}</g>`;
      if (c === 'U') s += `<g ${tr}>${basket()}</g>`;
      if (t && t !== 'D') s += `<g class="placed" data-k="${x},${y}" ${tr}><rect x="${-C / 2}" y="${-C / 2}" width="${C}" height="${C}" fill="transparent"/>${PIECE_ART[t]}</g>`;
    }),
  );
  return s;
}

// Подвижное: шарики, домино, качели, звонок. f — кадр расчёта, nf — следующий, k — доля пути между ними.
function dynLayer(L, placed, f, nf, k, t, f0 = f) {
  let s = '';
  const map = L.map;
  map.forEach((row, y) =>
    row.split('').forEach((c, x) => {
      const key = `${x},${y}`;
      const tr = `transform="translate(${cx(x)},${cy(y)})"`;
      const isD = c === 'd' || placed[key] === 'D';
      if (isD) {
        const d1 = f.fallen[key];
        const d2 = nf.fallen[key];
        const ang = d1 ? d1 * 80 : d2 ? d2 * 80 * k : 0;
        const inner = domino(ang, c === 'd' ? '#9b7bd0' : '#5aa9e6');
        s += placed[key] ? `<g class="placed" data-k="${key}" ${tr}><rect x="${-C / 2}" y="${-C / 2}" width="${C}" height="${C}" fill="transparent"/>${inner}</g>` : `<g ${tr}>${inner}</g>`;
      }
      if (c === 'L') {
        const was = f.tilted[key];
        const now = nf.tilted[key];
        s += lever(x, y, was || now, was ? 1 : k);
      }
      if (c === 'B') s += `<g ${tr}>${bell(nf.ring && k > 0.2 || f.ring, t)}</g>`;
    }),
  );
  f.balls.forEach((b, i) => {
    const n = nf.balls[i] || b;
    if (b.lost) return;
    const x = cx(b.x) + (cx(n.x) - cx(b.x)) * k;
    const yy = (q) => Y0 + q.y * C + C - (q.small ? 26 : 36);
    const y = yy(b) + (yy(n) - yy(b)) * k;
    const rot = (x - cx((f0.balls[i] || b).x)) * 1.6;
    s += `<g transform="translate(${x},${y}) rotate(${rot})">${b.small ? ballArt(24, '#ffd54a', '#a87a00') : ballArt(34)}</g>`;
  });
  return s;
}

// ---------- анимация запуска (живёт вне перерисовок экрана)
let anim = null;

function frameAt(now) {
  const pos = (now - anim.start) / TICK;
  const i = Math.min(anim.frames.length - 1, Math.floor(pos));
  const j = Math.min(anim.frames.length - 1, i + 1);
  return { f: anim.frames[i], nf: anim.frames[j], k: i === j ? 0 : pos - i, done: pos >= anim.frames.length - 1 };
}

function loop() {
  if (!anim) return;
  const layer = document.querySelector('#ball-dyn');
  const now = performance.now();
  const { f, nf, k, done } = frameAt(now);
  if (layer) layer.innerHTML = dynLayer(anim.L, anim.placed, f, nf, k, now, anim.f0);
  if (done && !anim.reported) {
    anim.reported = true;
    anim.onDone?.();
  }
  if (!done || now - anim.start < anim.frames.length * TICK + 1500) requestAnimationFrame(loop);
}

export function render(el, st, ctx) {
  const L = LEVELS[st.level] || LEVELS[0];
  const placed = st.placed || {};
  const running = !!st.run && !st.result;

  // Новый запуск: считаем и показываем.
  if (st.run && (!anim || anim.n !== st.run.n)) {
    const sim = simulate(L.map, placed, L.dir);
    anim = { n: st.run.n, frames: sim.frames, L, placed, f0: sim.frames[0], start: performance.now(), win: sim.win };
    anim.onDone = () => {
      if (st.run.by !== ctx.who) return; // итог записывает тот, кто нажал «Старт»
      const cur = ctx.state.ball;
      if (!cur?.run || cur.run.n !== anim.n) return;
      ctx.set('ball/result', anim.win ? 'win' : 'fail');
      if (anim.win) {
        ctx.celebrate();
        ctx.addStar();
        ctx.say('Ура! Получилось!', 'all');
      }
    };
    requestAnimationFrame(loop);
  }
  if (!st.run) anim = null;

  const used = {};
  Object.values(placed).forEach((t) => (used[t] = (used[t] || 0) + 1));
  const isBell = L.map.some((r) => r.includes('B'));

  // Панель слева
  let s = area(isBell ? '#f1ecff' : '#e9f5ff');
  s += task(isBell ? 'Сделай так, чтобы' : 'Помоги шарику', isBell ? 'звонок зазвенел' : 'попасть в корзину', isBell ? '🔔' : '🎯');
  LEVELS.forEach((lv, i) => {
    const row = Math.floor(i / 4);
    const col = i % 4;
    s += smallButton(40 + col * 98, 222 + row * 76, 86, 64, String(i + 1), `lvl lvl-${i}`, { active: i === st.level });
  });
  const kinds = Object.keys(L.tray);
  const top = 385;
  s += card(40, top, 380, 50 + kinds.length * 100);
  s += `<text x="230" y="${top + 36}" font-size="24" text-anchor="middle" class="t" style="fill:#9a8a78">Детали — тяни на поле</text>`;
  kinds.forEach((t, i) => {
    const y = top + 52 + i * 100;
    const left = L.tray[t] - (used[t] || 0);
    s += `<g class="tray-item ${left > 0 && !running ? 'can' : 'empty'}" data-t="${t}">
      <rect x="60" y="${y}" width="340" height="88" rx="18" fill="#fffaf2" stroke="#ecd9bb" stroke-width="3"/>
      <g transform="translate(125,${y + 44}) scale(.72)" opacity="${left > 0 ? 1 : 0.3}">${PIECE_ART[t]}</g>
      <text x="190" y="${y + 54}" font-size="24" class="t" style="fill:${left > 0 ? INK : '#b9a990'}">${PIECE_NAME[t]}</text>
      <circle cx="362" cy="${y + 44}" r="25" fill="${left > 0 ? '#ffd54a' : '#eee2cf'}"/><text x="362" y="${y + 54}" font-size="28" text-anchor="middle" class="t">${left}</text></g>`;
  });
  if (st.result === 'win') s += bigButton(st.level < LEVELS.length - 1 ? 'Дальше ▶' : 'Ещё раз ↺', 'next');
  else if (running) s += bigButton('■  Стоп', 'stop');
  else s += bigButton('▶  Старт', 'start');

  // Поле
  s += `<rect x="${X0 - 5}" y="${Y0 + 8 * C}" width="${10 * C + 10}" height="20" rx="6" fill="#9ccc65"/>`;
  s += staticLayer(L, running || st.result ? { ...placed } : placed);
  let dyn;
  if (anim && st.run && st.result !== 'fail') {
    const { f, nf, k } = frameAt(performance.now());
    dyn = dynLayer(L, placed, f, nf, k, performance.now(), anim.f0);
  } else {
    const first = simulate(L.map, placed, L.dir, 0).frames[0];
    dyn = dynLayer(L, placed, first, first, 0, 0);
  }
  s += `<g id="ball-dyn">${dyn}</g>`;
  if (st.result === 'win') s += banner(isBell ? 'Дзынь! Получилось!' : 'Ура! Шарик в корзине!');
  if (st.result === 'fail') s += banner('Почти! Попробуй по-другому', '#e8743b');

  el.innerHTML = svgWrap(s);
  const svg = el.querySelector('svg');

  onClick(el, '.lvl', (b) => {
    const i = Number(b.getAttribute('class').match(/lvl-(\d+)/)[1]);
    ctx.set('ball', newLevel(i));
  });
  onClick(el, '.start', () => ctx.set('ball', { ...st, run: { n: Math.random(), by: ctx.who }, result: null }));
  onClick(el, '.stop', () => ctx.set('ball', { ...st, run: null, result: null }));
  onClick(el, '.next', () => ctx.set('ball', newLevel(st.level < LEVELS.length - 1 ? st.level + 1 : st.level)));

  const cellAt = (p) => {
    const x = Math.floor((p.x - X0) / C);
    const y = Math.floor((p.y - Y0) / C);
    return x >= 0 && y >= 0 && x < 10 && y < 8 ? [x, y] : null;
  };

  el.querySelectorAll('.tray-item.can').forEach((it) =>
    it.addEventListener('pointerdown', (e) => {
      const t = it.dataset.t;
      dragGhost(svg, e, `<g opacity=".85">${PIECE_ART[t]}</g>`, (p, cancel) => {
        const c = cellAt(p);
        if (cancel || !c) return;
        const cur = ctx.state.ball || st;
        const pl = cur.placed || {};
        if (!canPlace(L.map, pl, c[0], c[1], t)) return;
        ctx.set('ball', { ...cur, run: null, result: null, placed: { ...pl, [`${c[0]},${c[1]}`]: t } });
      });
    }),
  );
  if (!running) {
    el.querySelectorAll('.placed').forEach((g) =>
      g.addEventListener('pointerdown', (e) => {
        const k = g.dataset.k;
        const t = placed[k];
        dragGhost(svg, e, `<g opacity=".85">${PIECE_ART[t]}</g>`, (p, cancel) => {
          if (cancel) return;
          const cur = ctx.state.ball || st;
          const pl = { ...(cur.placed || {}) };
          if (pl[k] !== t) return;
          delete pl[k];
          const c = cellAt(p);
          const same = c && `${c[0]},${c[1]}` === k;
          // Нажал и отпустил на месте — деталь возвращается в коробку; перетащил — переезжает.
          if (c && !same && canPlace(L.map, pl, c[0], c[1], t)) pl[`${c[0]},${c[1]}`] = t;
          ctx.set('ball', { ...cur, run: null, result: null, placed: pl });
        });
      }),
    );
  }
}
