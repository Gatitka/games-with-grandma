// Шестерёнки: ставим шестерёнки на гвоздики, крутим ручку — должна закрутиться карусель.
import { INK, svgWrap, card, area, task, bigButton, smallButton, onClick, dragGhost, banner } from './mech.js';

export const meta = { id: 'gears', title: 'Шестерёнки', icon: 'gears' };

const R = { S: 55, M: 85, L: 115 };
const COLORS = { S: '#f6c445', M: '#6cc070', L: '#5aa9e6' };
const NAMES = { S: 'Маленькая', M: 'Средняя', L: 'Большая' };

// Уровень: ручка, цепочка (угол, размер) и шестерёнка карусели; extra — лишние гвоздики.
const DEFS = [
  { start: [640, 680, 'M'], steps: [[0, 'M']], target: [0, 'M'], tray: { S: 1, M: 1 }, extra: [] },
  { start: [640, 720, 'L'], steps: [[-25, 'S']], target: [15, 'M'], tray: { S: 1, M: 1, L: 1 }, extra: [] },
  { start: [600, 700, 'M'], steps: [[10, 'L'], [-30, 'S']], target: [10, 'M'], tray: { S: 1, M: 1, L: 1 }, extra: [[760, 520]] },
  { start: [580, 760, 'S'], steps: [[-35, 'M'], [15, 'M'], [-15, 'S']], target: [20, 'L'], tray: { S: 1, M: 2, L: 1 }, extra: [[820, 900]] },
  { start: [590, 700, 'L'], steps: [[-20, 'S'], [25, 'M'], [-10, 'S']], target: [0, 'M'], tray: { S: 2, M: 1, L: 1 }, extra: [[700, 500], [960, 870]] },
  { start: [570, 640, 'S'], steps: [[30, 'S'], [-20, 'L'], [20, 'S'], [-15, 'M']], target: [0, 'S'], tray: { S: 2, M: 1, L: 1 }, extra: [[760, 860], [1000, 870]] },
];

export const LEVELS = DEFS.map((d) => {
  let [x, y, r] = d.start;
  const pts = [];
  for (const [a, s] of [...d.steps, d.target]) {
    const dist = R[r] + R[s];
    x += dist * Math.cos((a * Math.PI) / 180);
    y += dist * Math.sin((a * Math.PI) / 180);
    pts.push([Math.round(x), Math.round(y), s]);
    r = s;
  }
  const target = pts.pop();
  const pegs = [...pts.map(([px, py]) => [px, py]), ...d.extra];
  return { crank: d.start, target, pegs, tray: d.tray };
});

export function initialState() {
  return newLevel(0);
}
function newLevel(lv) {
  return { lv, on: {}, spin: null, solved: false };
}
export function needsRestart(st) {
  return !LEVELS[st.lv];
}

// Все шестерёнки уровня: [x, y, размер, роль]
function allGears(L, on) {
  const g = [{ x: L.crank[0], y: L.crank[1], s: L.crank[2], role: 'crank' }];
  // Ключи p0, p1…: с числовыми ключами Firebase превращает объект в массив.
  Object.entries(on || {}).forEach(([k, s]) => {
    const i = Number(String(k).replace('p', ''));
    if (!s || !L.pegs[i]) return;
    const [x, y] = L.pegs[i];
    g.push({ x, y, s, role: 'peg', peg: k });
  });
  g.push({ x: L.target[0], y: L.target[1], s: L.target[2], role: 'target' });
  return g;
}

// Кто крутится и в какую сторону; заело ли.
export function solve(L, on) {
  const g = allGears(L, on);
  const n = g.length;
  const mesh = Array.from({ length: n }, () => []);
  const jammedPairs = [];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const d = Math.hypot(g[i].x - g[j].x, g[i].y - g[j].y);
      const sum = R[g[i].s] + R[g[j].s];
      if (Math.abs(d - sum) <= 12) {
        mesh[i].push(j);
        mesh[j].push(i);
      } else if (d < sum - 12) jammedPairs.push([i, j]);
    }
  const dir = new Array(n).fill(0);
  dir[0] = 1;
  const q = [0];
  let jam = jammedPairs.some(([i, j]) => i === 0 || j === 0) ? new Set([0]) : null;
  while (q.length) {
    const i = q.shift();
    for (const j of mesh[i]) {
      if (!dir[j]) {
        dir[j] = -dir[i];
        q.push(j);
      } else if (dir[j] === dir[i]) {
        jam = jam || new Set();
        jam.add(i).add(j);
      }
    }
  }
  // Упёрлись друг в друга шестерёнки, которые крутятся.
  for (const [i, j] of jammedPairs)
    if (dir[i] || dir[j]) {
      jam = jam || new Set();
      jam.add(i).add(j);
    }
  return { g, dir: jam ? new Array(n).fill(0) : dir, jam, win: !jam && !!dir[n - 1] };
}

export function gearPath(r, color) {
  const n = Math.max(8, Math.round(r / 9));
  const ro = r + 12;
  const ri = r - 6;
  let p = '';
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    const w = Math.PI / n;
    [
      [ri, a - w * 0.55],
      [ro, a - w * 0.35],
      [ro, a + w * 0.35],
      [ri, a + w * 0.55],
    ].forEach(([rr, aa], k) => {
      p += `${i || k ? 'L' : 'M'}${(Math.cos(aa) * rr).toFixed(1)} ${(Math.sin(aa) * rr).toFixed(1)}`;
    });
  }
  return `<path d="${p}Z" fill="${color}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <circle r="${r * 0.32}" fill="#fff" stroke="${INK}" stroke-width="5"/><circle r="8" fill="${INK}"/>
    <path d="M${-r * 0.55} 0 A${r * 0.55} ${r * 0.55} 0 0 1 ${r * 0.55} 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`;
}

function gearSvg(gr, dir, jam, extra = '', cls = '') {
  const r = R[gr.s];
  const spin = dir
    ? `<animateTransform attributeName="transform" type="rotate" from="0" to="${dir * 360}" dur="${(r / 85) * 3}s" repeatCount="indefinite"/>`
    : '';
  return `<g class="${cls} ${jam ? 'jam' : ''}" ${gr.peg !== undefined ? `data-peg="${gr.peg}"` : ''} transform="translate(${gr.x},${gr.y})">
    <g>${gearPath(r, gr.role === 'crank' ? '#ef7b5a' : COLORS[gr.s])}${spin}${extra}</g></g>`;
}

function carousel(x, y, spinning) {
  // Карусель стоит на шестерёнке: столб вверх, крыша, лошадки бегают по кругу.
  const top = y - 430;
  const horse = (c) => `<g><ellipse rx="36" ry="22" fill="${c}" stroke="${INK}" stroke-width="5"/><circle cx="32" cy="-20" r="15" fill="${c}" stroke="${INK}" stroke-width="5"/><path d="M-24 18 v24 M24 18 v24" stroke="${INK}" stroke-width="6"/></g>`;
  const orbit = `M${x - 150} ${top + 230} A150 34 0 1 0 ${x + 150} ${top + 230} A150 34 0 1 0 ${x - 150} ${top + 230}`;
  const horses = [
    ['#fff', 0],
    ['#ffd0e0', 0.5],
  ]
    .map(
      ([c, ph]) =>
        `<g>${horse(c)}${spinning ? `<animateMotion dur="3s" repeatCount="indefinite" begin="-${ph * 3}s" path="${orbit}"/>` : ''}</g>`,
    )
    .join('');
  const still = spinning ? '' : `<g transform="translate(${x - 130},${top + 240})">${horse('#fff')}</g><g transform="translate(${x + 130},${top + 240})">${horse('#ffd0e0')}</g>`;
  return `<rect x="${x - 8}" y="${top + 90}" width="16" height="${y - top - 90}" fill="#8a5a2b"/>
    <path d="M${x - 190} ${top + 140} L${x} ${top} L${x + 190} ${top + 140} Z" fill="#ff8fb1" stroke="#c2456c" stroke-width="6" stroke-linejoin="round"/>
    <path d="M${x} ${top} L${x - 120} ${top + 140} M${x} ${top} L${x - 55} ${top + 140} M${x} ${top} L${x + 55} ${top + 140} M${x} ${top} L${x + 120} ${top + 140}" stroke="#fff" stroke-width="10"/>
    <path d="M${x - 190} ${top + 140} ${Array.from({ length: 6 }, () => 'q31.7 30 63.3 0').join(' ')}" fill="#ffd54a" stroke="#c99a00" stroke-width="5"/>
    <circle cx="${x}" cy="${top - 8}" r="14" fill="#ffd54a" stroke="#c99a00" stroke-width="4"/>
    ${spinning ? horses : still}`;
}

export function render(el, st, ctx) {
  const L = LEVELS[st.lv] || LEVELS[0];
  const on = st.on || {};
  const res = solve(L, on);
  const spinning = !!st.spin;
  const used = {};
  Object.values(on).forEach((s) => s && (used[s] = (used[s] || 0) + 1));

  let b = area('#fdf0e2') + task('Поставь шестерёнки,', 'закрути карусель', '🎠');
  DEFS.forEach((_, i) => {
    b += smallButton(40 + i * 64, 222, 56, 64, String(i + 1), `lvl lvl-${i}`, { active: i === st.lv, fs: 28 });
  });
  const kinds = Object.keys(L.tray);
  const top = 312;
  b += card(40, top, 380, 50 + kinds.length * 120);
  b += `<text x="230" y="${top + 36}" font-size="24" fill="#9a8a78" text-anchor="middle" class="t" style="fill:#9a8a78">Тяни на гвоздик</text>`;
  kinds.forEach((s, i) => {
    const y = top + 52 + i * 120;
    const left = L.tray[s] - (used[s] || 0);
    // Один масштаб для всех: маленькая и большая шестерёнки и в коробке видны разного размера.
    const k = 0.42;
    b += `<g class="tray-item ${left > 0 ? 'can' : 'empty'}" data-s="${s}">
      <rect x="60" y="${y}" width="340" height="108" rx="18" fill="#fffaf2" stroke="#ecd9bb" stroke-width="3"/>
      <g transform="translate(125,${y + 54}) scale(${k})" opacity="${left > 0 ? 1 : 0.3}">${gearPath(R[s], COLORS[s])}</g>
      <text x="196" y="${y + 63}" font-size="25" class="t" style="fill:${left > 0 ? INK : '#b9a990'}">${NAMES[s]}</text>
      <circle cx="362" cy="${y + 54}" r="25" fill="${left > 0 ? '#ffd54a' : '#eee2cf'}"/><text x="362" y="${y + 64}" font-size="28" text-anchor="middle" class="t">${left}</text></g>`;
  });
  b += st.solved ? bigButton('Дальше ▶', 'next') : bigButton(spinning ? '■  Стоп' : '↻  Крутить', spinning ? 'stop' : 'go');

  // Гвоздики
  L.pegs.forEach(([x, y], i) => {
    if (on[`p${i}`]) return;
    b += `<g class="peg"><circle cx="${x}" cy="${y}" r="26" fill="#fff" stroke="#d9c3a2" stroke-width="4" stroke-dasharray="8 6"/><circle cx="${x}" cy="${y}" r="9" fill="#a08f7c"/></g>`;
  });
  // Карусель над своей шестерёнкой
  const t = res.g[res.g.length - 1];
  const dir = spinning ? res.dir : res.g.map(() => 0);
  b += carousel(t.x, t.y, spinning && res.win);
  res.g.forEach((gr, i) => {
    const jam = spinning && res.jam?.has(i);
    const handle =
      gr.role === 'crank'
        ? `<path d="M0 0 L${-R[gr.s] * 0.55} ${R[gr.s] * 0.75}" stroke="#8a5a2b" stroke-width="16" stroke-linecap="round"/><circle cx="${-R[gr.s] * 0.55}" cy="${R[gr.s] * 0.75}" r="22" fill="#ffd54a" stroke="${INK}" stroke-width="5"/>`
        : '';
    b += gearSvg(gr, dir[i], jam, handle, gr.role === 'peg' ? 'placed' : gr.role === 'crank' ? 'crank tap' : '');
  });
  // Столб карусели поверх её шестерёнки
  b += `<rect x="${t.x - 8}" y="${t.y - 300}" width="16" height="300" fill="#8a5a2b"/><circle cx="${t.x}" cy="${t.y}" r="12" fill="${INK}"/>`;
  if (spinning && res.win) b += banner('Ура! Карусель крутится!');
  else if (spinning && res.jam) b += banner('Ой, заело! Шестерёнки упёрлись', '#e8743b');
  else if (spinning) b += banner('Карусель стоит — нужны ещё шестерёнки', '#e8743b');

  el.innerHTML = svgWrap(b, 'gears');
  const svg = el.querySelector('svg');

  onClick(el, '.lvl', (g) => ctx.set('gears', newLevel(Number(g.getAttribute('class').match(/lvl-(\d+)/)[1]))));
  onClick(el, '.next', () => ctx.set('gears', newLevel(Math.min(st.lv + 1, LEVELS.length - 1))));
  onClick(el, '.stop', () => ctx.set('gears/spin', null));
  const go = () => {
    const cur = ctx.state.gears || st;
    const r = solve(L, cur.on);
    ctx.set('gears', { ...cur, spin: { n: Math.random(), by: ctx.who }, solved: cur.solved || r.win });
    if (r.win && !cur.solved) {
      ctx.celebrate();
      ctx.addStar();
      ctx.say('Ура! Карусель крутится!', 'all');
    }
  };
  onClick(el, '.go', go);
  onClick(el, '.crank', () => (st.spin ? ctx.set('gears/spin', null) : go()));

  const pegAt = (p, free) => {
    let best = -1;
    let bd = 90;
    L.pegs.forEach(([x, y], i) => {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bd && (!free[`p${i}`] || free[`p${i}`] === 'self')) {
        bd = d;
        best = i;
      }
    });
    return best;
  };
  if (st.solved) return;
  el.querySelectorAll('.tray-item.can').forEach((it) =>
    it.addEventListener('pointerdown', (e) => {
      const s = it.dataset.s;
      dragGhost(svg, e, `<g opacity=".85">${gearPath(R[s], COLORS[s])}</g>`, (p, cancel) => {
        if (cancel) return;
        const cur = ctx.state.gears || st;
        const i = pegAt(p, cur.on || {});
        if (i < 0) return;
        ctx.set('gears', { ...cur, spin: null, on: { ...(cur.on || {}), [`p${i}`]: s } });
      });
    }),
  );
  el.querySelectorAll('.placed').forEach((g) =>
    g.addEventListener('pointerdown', (e) => {
      const from = g.dataset.peg;
      const s = on[from];
      dragGhost(svg, e, `<g opacity=".85">${gearPath(R[s], COLORS[s])}</g>`, (p, cancel) => {
        if (cancel) return;
        const cur = ctx.state.gears || st;
        const next = { ...(cur.on || {}) };
        if (next[from] !== s) return;
        delete next[from];
        const i = pegAt(p, { ...next, [from]: 'self' });
        if (i >= 0 && `p${i}` !== from) next[`p${i}`] = s;
        ctx.set('gears', { ...cur, spin: null, on: next });
      });
    }),
  );
}
