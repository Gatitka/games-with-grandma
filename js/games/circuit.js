// Электрическая цепь: доложи провода и включи выключатели — загорится лампочка.
// Выключатель Стёпы нажимает только Стёпа, бабушкин — только бабушка: без обоих свет не загорится.
import { INK, svgWrap, card, area, task, bigButton, smallButton, onClick, banner } from './mech.js';

export const meta = { id: 'circuit', title: 'Лампочка', icon: 'circuit' };

// Узлы — точки сетки (столбец, строка). Описание уровня — отрезки:
//   'w 0,2 0,0 1,0'  провод по ломаной;   'gap 3,4 4,4'  место для провода;
//   'bat 0,2 0,3' батарейка (+ сверху/слева);   'bulb', 'bell', 'fan' — потребители;
//   'swS' / 'swB' — выключатели Стёпы и бабушки.
const LEVELS = [
  {
    tray: 1,
    parts: ['bat 0,2 0,3', 'w 0,2 0,0 1,0', 'swS 1,0 2,0', 'w 2,0 3,0', 'bulb 3,0 4,0', 'w 4,0 6,0 6,1', 'swB 6,1 6,2', 'w 6,2 6,4 4,4', 'gap 4,4 3,4', 'w 3,4 0,4 0,3'],
  },
  {
    tray: 2,
    parts: ['bat 0,2 0,3', 'w 0,2 0,0 1,0', 'gap 1,0 2,0', 'swS 2,0 3,0', 'bulb 3,0 4,0', 'w 4,0 6,0 6,1', 'swB 6,1 6,2', 'w 6,2 6,4 5,4', 'gap 5,4 4,4', 'w 4,4 0,4 0,3', 'w 3,2 4,2', 'gap 4,2 5,2'],
  },
  {
    tray: 2,
    parts: ['bat 0,2 0,3', 'w 0,2 0,0 1,0', 'swS 1,0 2,0', 'bulb 2,0 3,0', 'w 3,0 4,0', 'gap 4,0 5,0', 'w 5,0 6,0 6,1', 'swB 6,1 6,2', 'w 6,2 6,3', 'bell 6,3 6,4', 'w 6,4 4,4', 'gap 4,4 3,4', 'w 3,4 0,4 0,3'],
  },
  {
    tray: 2,
    parts: ['bat 0,2 0,3', 'w 0,2 0,0 1,0', 'swS 1,0 2,0', 'w 2,0 3,0', 'bulb 3,0 4,0', 'w 4,0 6,0 6,1', 'swB 6,1 6,2', 'w 6,2 6,4 5,4', 'fan 5,4 4,4', 'w 4,4 3,4', 'gap 3,4 2,4', 'w 2,4 0,4 0,3', 'w 3,0 3,1', 'gap 3,1 3,2', 'w 3,2 3,4'],
  },
  {
    // Лампочка и звонок рядом (параллельно): каждому нужен свой провод.
    tray: 3,
    parts: ['bat 0,2 0,3', 'w 0,2 0,0 1,0', 'swS 1,0 2,0', 'w 2,0 6,0', 'w 3,0 3,1', 'bulb 3,1 3,2', 'gap 3,2 3,3', 'w 3,3 3,4', 'w 6,0 6,1', 'gap 6,1 6,2', 'bell 6,2 6,3', 'w 6,3 6,4', 'w 6,4 2,4', 'swB 2,4 1,4', 'w 1,4 0,4 0,3', 'w 4,4 4,3', 'gap 4,3 4,2', 'w 4,2 4,1 3,1'],
  },
];

const X0 = 560;
const Y0 = 190;
const SP = 160;
const P = (n) => {
  const [c, r] = n.split(',').map(Number);
  return [X0 + c * SP, Y0 + r * SP];
};
const key = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

// Разворачиваем описание в рёбра длиной в одну клетку.
function edges(L) {
  const out = [];
  for (const part of L.parts) {
    const [type, ...pts] = part.split(' ');
    for (let i = 0; i < pts.length - 1; i++) {
      let [c1, r1] = pts[i].split(',').map(Number);
      const [c2, r2] = pts[i + 1].split(',').map(Number);
      const dc = Math.sign(c2 - c1);
      const dr = Math.sign(r2 - r1);
      while (c1 !== c2 || r1 !== r2) {
        const a = `${c1},${r1}`;
        c1 += dc;
        r1 += dr;
        const b = `${c1},${r1}`;
        out.push({ type, a, b, k: key(a, b) });
      }
    }
  }
  return out;
}

const LOADS = ['bulb', 'bell', 'fan'];

export function analyze(L, wires, sw) {
  const E = edges(L);
  const bat = E.find((e) => e.type === 'bat');
  const conducts = (e) =>
    e.type === 'w' || LOADS.includes(e.type) || (e.type === 'gap' && wires[e.k]) || (e.type === 'swS' && sw.S) || (e.type === 'swB' && sw.B);
  const adj = {};
  E.forEach((e, i) => {
    if (e === bat || !conducts(e)) return;
    (adj[e.a] = adj[e.a] || []).push([e.b, i]);
    (adj[e.b] = adj[e.b] || []).push([e.a, i]);
  });
  const works = new Set();
  let short = false;
  // Все простые пути от «+» к «−».
  const seen = new Set([bat.a]);
  const path = [];
  (function dfs(n) {
    if (n === bat.b) {
      const loads = path.filter((i) => LOADS.includes(E[i].type));
      if (!loads.length) short = true;
      loads.forEach((i) => works.add(i));
      return;
    }
    for (const [m, i] of adj[n] || []) {
      if (seen.has(m)) continue;
      seen.add(m);
      path.push(i);
      dfs(m);
      path.pop();
      seen.delete(m);
    }
  })(bat.a);
  const devices = E.map((e, i) => i).filter((i) => LOADS.includes(E[i].type));
  if (short) works.clear();
  return { E, works, short, win: !short && devices.every((i) => works.has(i)) };
}

export function initialState() {
  return newLevel(0);
}
function newLevel(lv) {
  return { lv, wires: {}, sw: { S: false, B: false }, solved: false };
}
export function needsRestart(st) {
  return !LEVELS[st.lv];
}

// ---------- рисунки (на ребре: центр, горизонтально или вертикально)
const wireLine = (x1, y1, x2, y2, c = '#e74c3c') =>
  `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#7a2a20" stroke-width="26" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c}" stroke-width="16" stroke-linecap="round"/>`;

function part(e, on, st, ctx) {
  const [x1, y1] = P(e.a);
  const [x2, y2] = P(e.b);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const vert = x1 === x2;
  const rot = vert ? 90 : 0;
  const stubs = wireLine(x1, y1, x1 + (x2 - x1) * 0.22, y1 + (y2 - y1) * 0.22) + wireLine(x2, y2, x2 - (x2 - x1) * 0.22, y2 - (y2 - y1) * 0.22);
  const at = (inner, r = 0) => `<g transform="translate(${mx},${my}) rotate(${r})">${inner}</g>`;
  switch (e.type) {
    case 'w':
      return wireLine(x1, y1, x2, y2);
    case 'gap':
      if (st.wires[e.k]) return `<g class="tap wire" data-k="${e.k}">${wireLine(x1, y1, x2, y2, '#ff8a65')}<path d="M${x1} ${y1} L${x2} ${y2}" stroke="transparent" stroke-width="70"/></g>`;
      return `<g class="tap gap" data-k="${e.k}">${at(`<rect x="-62" y="-30" width="124" height="60" rx="30" fill="#fff" fill-opacity=".6" stroke="#8a5cc2" stroke-width="5" stroke-dasharray="14 10"/><text y="12" font-size="34" text-anchor="middle" fill="#8a5cc2" class="t" style="fill:#8a5cc2">+</text>`, rot)}</g>`;
    case 'bat':
      return at(`<rect x="-52" y="-84" width="104" height="168" rx="16" fill="#2c3e50" stroke="${INK}" stroke-width="6"/><rect x="-52" y="-84" width="104" height="58" rx="16" fill="#f39c12"/><rect x="-20" y="-100" width="40" height="18" rx="5" fill="#bdc3c7" stroke="${INK}" stroke-width="4"/>
        <text y="-40" font-size="40" fill="#fff" text-anchor="middle" class="t" style="fill:#fff">+</text><text y="70" font-size="40" fill="#fff" text-anchor="middle" class="t" style="fill:#fff">–</text><text y="20" font-size="36" text-anchor="middle">⚡</text>`, vert ? 0 : -90);
    case 'bulb': {
      const lit = on;
      const rays = lit
        ? [-150, -110, -70, -30, 10, -190].map((a) => `<path d="M${Math.cos((a * Math.PI) / 180) * 70} ${-50 + Math.sin((a * Math.PI) / 180) * 70} l${Math.cos((a * Math.PI) / 180) * 26} ${Math.sin((a * Math.PI) / 180) * 26}" stroke="#ffb300" stroke-width="8" stroke-linecap="round"/>`).join('')
        : '';
      return stubs + at(`${lit ? '<circle cy="-50" r="80" fill="#fff59d" opacity=".55"/>' : ''}<circle cy="-50" r="52" fill="${lit ? '#ffe066' : '#f3f0e0'}" stroke="${lit ? '#c99a00' : '#9a9070'}" stroke-width="6"/>
        <path d="M-16 -36 q16 -34 32 0" stroke="${lit ? '#e65100' : '#9a9070'}" stroke-width="5" fill="none"/>${rays}
        <rect x="-28" y="-4" width="56" height="34" rx="8" fill="#bdc3c7" stroke="${INK}" stroke-width="5"/><path d="M-28 12 H28" stroke="${INK}" stroke-width="4"/>`);
    }
    case 'bell':
      return stubs + at(`<g ${on ? 'class="wobble"' : ''}><path d="M-40 26 Q-40 -50 0 -50 Q40 -50 40 26 Z" fill="#ffcc00" stroke="#a87a00" stroke-width="6" stroke-linejoin="round"/>
        <rect x="-48" y="22" width="96" height="14" rx="7" fill="#e0a800" stroke="#a87a00" stroke-width="5"/><circle cy="44" r="9" fill="#a87a00"/></g>
        ${on ? '<path d="M-60 -30 q-14 22 0 44 M60 -30 q14 22 0 44" stroke="#e8743b" stroke-width="6" fill="none" stroke-linecap="round"/>' : ''}`);
    case 'fan': {
      const blades = [0, 120, 240].map((a) => `<ellipse cx="0" cy="-26" rx="13" ry="26" transform="rotate(${a})" fill="#5aa9e6" stroke="#2b6ca3" stroke-width="4"/>`).join('');
      return stubs + at(`<circle r="48" fill="#fff" stroke="${INK}" stroke-width="5"/><g>${blades}${on ? '<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur=".6s" repeatCount="indefinite"/>' : ''}</g><circle r="9" fill="${INK}"/>`);
    }
    case 'swS':
    case 'swB': {
      const who = e.type === 'swS' ? 'S' : 'B';
      const col = who === 'S' ? '#2e9d4f' : '#8a5cc2';
      const closed = st.sw[who];
      const mine = (who === 'S') === (ctx.who === 'styopa');
      const label = who === 'S' ? 'Стёпа' : 'Бабушка';
      const lw = label.length * 15 + 28;
      const lx = vert ? -lw - 70 : -lw / 2;
      const ly = vert ? -17 : 56;
      return stubs + `<g class="${mine ? 'tap' : ''} switch sw-${who}">` + at(`<rect x="-74" y="-46" width="148" height="92" rx="22" fill="#fff" stroke="${col}" stroke-width="7" ${mine ? 'style="filter:drop-shadow(0 4px 0 rgba(0,0,0,.15))"' : ''}/>
        <circle cx="-44" r="12" fill="#d4943a" stroke="${INK}" stroke-width="4"/><circle cx="44" r="12" fill="#d4943a" stroke="${INK}" stroke-width="4"/>
        <path d="M-44 0 L${closed ? '44 0' : '30 -38'}" stroke="#7f8c8d" stroke-width="13" stroke-linecap="round"/>`, rot) +
        `<g transform="translate(${mx},${my})"><rect x="${lx}" y="${ly}" width="${lw}" height="34" rx="17" fill="${col}"/><text x="${lx + lw / 2}" y="${ly + 24}" font-size="19" text-anchor="middle" class="t" style="fill:#fff">${label}</text></g></g>`;
    }
    default:
      return '';
  }
}

export function render(el, st, ctx) {
  const L = LEVELS[st.lv] || LEVELS[0];
  const wires = st.wires || {};
  const sw = st.sw || { S: false, B: false };
  const view = { ...st, wires, sw };
  const res = analyze(L, wires, sw);
  const left = L.tray - Object.values(wires).filter(Boolean).length;

  let b = area('#eef1f8') + task('Собери цепь,', 'зажги лампочку', '💡');
  LEVELS.forEach((_, i) => {
    b += smallButton(40 + i * 78, 222, 66, 64, String(i + 1), `lvl lvl-${i}`, { active: i === st.lv, fs: 28 });
  });
  b += card(40, 310, 380, 150);
  b += `<g transform="translate(120,375)">${wireLine(-45, 0, 45, 0)}</g>
    <text x="190" y="385" font-size="28" class="t">Провода</text>
    <circle cx="362" cy="385" r="28" fill="${left > 0 ? '#ffd54a' : '#eee2cf'}"/><text x="362" y="396" font-size="30" text-anchor="middle" class="t">${left}</text>
    <text x="230" y="438" font-size="21" text-anchor="middle" class="t" style="fill:#9a8a78">Нажми на пунктир — будет провод</text>`;
  b += card(40, 480, 380, 150);
  b += `<text x="230" y="530" font-size="22" text-anchor="middle" class="t" style="fill:#9a8a78">Свет загорится, когда</text>
    <text x="230" y="562" font-size="22" text-anchor="middle" class="t" style="fill:#9a8a78">Стёпа и бабушка включат</text>
    <text x="230" y="594" font-size="22" text-anchor="middle" class="t" style="fill:#9a8a78">каждый свой выключатель</text>`;
  if (st.solved) b += bigButton('Дальше ▶', 'next');
  else b += bigButton('🧽  Убрать провода', 'wipe', { disabled: left === L.tray });

  // Сначала провода, потом детали поверх.
  const parts = res.E.map((e, i) => ({ e, i }));
  parts.filter(({ e }) => e.type === 'w').forEach(({ e, i }) => (b += part(e, res.works.has(i), view, ctx)));
  // Узлы-кнопочки на стыках
  const deg = {};
  res.E.forEach((e) => {
    deg[e.a] = (deg[e.a] || 0) + 1;
    deg[e.b] = (deg[e.b] || 0) + 1;
  });
  parts.filter(({ e }) => e.type !== 'w').forEach(({ e, i }) => (b += part(e, res.works.has(i), view, ctx)));
  Object.entries(deg).forEach(([n, d]) => {
    if (d >= 3) {
      const [x, y] = P(n);
      b += `<circle cx="${x}" cy="${y}" r="14" fill="#d4943a" stroke="${INK}" stroke-width="4"/>`;
    }
  });
  if (res.short) b += banner('Ой! Короткое замыкание ⚡ Убери лишний провод', '#e8743b', 400);
  else if (st.solved) b += banner('Ура! Свет горит!', '#2e9d4f', 400);

  el.innerHTML = svgWrap(b, 'circuit');

  onClick(el, '.lvl', (g) => ctx.set('circuit', newLevel(Number(g.getAttribute('class').match(/lvl-(\d+)/)[1]))));
  onClick(el, '.next', () => ctx.set('circuit', newLevel(Math.min(st.lv + 1, LEVELS.length - 1))));
  onClick(el, '.wipe', () => ctx.set('circuit', { ...st, wires: {}, solved: false }));
  const commit = (next) => {
    const r = analyze(L, next.wires || {}, next.sw);
    if (r.win && !next.solved) {
      next.solved = true;
      ctx.celebrate();
      ctx.addStar();
      ctx.say('Ура! Лампочка горит!', 'all');
    }
    ctx.set('circuit', next);
  };
  const cur = () => {
    const c = ctx.state.circuit || st;
    return { ...c, wires: { ...(c.wires || {}) }, sw: { S: false, B: false, ...(c.sw || {}) } };
  };
  onClick(el, '.gap', (g) => {
    const c = cur();
    if (c.solved) return;
    const used = Object.values(c.wires).filter(Boolean).length;
    if (used >= L.tray) {
      ctx.say('Провода закончились. Убери лишний.', ctx.who);
      return;
    }
    c.wires[g.dataset.k] = 1;
    commit(c);
  });
  onClick(el, '.wire', (g) => {
    const c = cur();
    if (c.solved) return;
    delete c.wires[g.dataset.k];
    commit(c);
  });
  onClick(el, '.switch.tap', (g) => {
    const c = cur();
    const who = g.getAttribute('class').includes('sw-S') ? 'S' : 'B';
    c.sw[who] = !c.sw[who];
    commit(c);
  });
}
