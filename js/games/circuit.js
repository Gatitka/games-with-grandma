// Электрическая цепь: доложи провода и включи выключатели — загорится лампочка.
// Выключателей два, нажимать может каждый любой из них.
// Схемка слева показывает, куда добежал ток; кнопка «Подсказка» — что сделать дальше.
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
  const loop = new Set(); // рёбра замкнутого круга: по ним ток возвращается в батарейку
  let short = false;
  // Все простые пути от «+» к «−».
  const seen = new Set([bat.a]);
  const path = [];
  (function dfs(n) {
    if (n === bat.b) {
      const loads = path.filter((i) => LOADS.includes(E[i].type));
      if (!loads.length) short = true;
      loads.forEach((i) => works.add(i));
      path.forEach((i) => loop.add(i));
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
  // Куда ток добегает от «+», даже если круг ещё не замкнут.
  const reach = new Set();
  const nodes = new Set([bat.a]);
  const queue = [bat.a];
  while (queue.length) {
    const n = queue.shift();
    if (n === bat.b) continue;
    for (const [m, i] of adj[n] || []) {
      reach.add(i);
      if (nodes.has(m)) continue;
      nodes.add(m);
      queue.push(m);
    }
  }
  return { E, works, short, loop, reach, win: !short && devices.every((i) => works.has(i)) };
}

// Все способы собрать уровень (какие провода поставить).
const solutions = new Map();
export function solve(lv) {
  if (solutions.has(lv)) return solutions.get(lv);
  const L = LEVELS[lv];
  const gaps = edges(L).filter((e) => e.type === 'gap').map((e) => e.k);
  const out = [];
  for (let m = 0; m < 1 << gaps.length; m++) {
    const set = gaps.filter((_, i) => m & (1 << i));
    if (set.length > L.tray) continue;
    if (analyze(L, Object.fromEntries(set.map((k) => [k, 1])), { S: true, B: true }).win) out.push(set);
  }
  solutions.set(lv, out);
  return out;
}

// Следующий шаг: какую деталь потрогать (ребро) и что с ней сделать.
export function nextStep(lv, wires, sw) {
  const L = LEVELS[lv];
  const on = Object.keys(wires).filter((k) => wires[k]);
  const extra = (set) => on.filter((k) => !set.includes(k)).length;
  const best = [...solve(lv)].sort((a, b) => extra(a) - extra(b) || a.length - b.length)[0];
  if (!best) return null;
  const E = edges(L);
  const wrong = on.find((k) => !best.includes(k));
  if (wrong) return { k: wrong, line1: 'Этот провод лишний.', line2: 'Нажми — он уберётся' };
  // Идём от «+» по правильной цепи до первого места, где ток не пройдёт.
  const bat = E.find((e) => e.type === 'bat');
  const seen = new Set([bat.a]);
  const queue = [bat.a];
  while (queue.length) {
    const n = queue.shift();
    for (const e of E) {
      if (e === bat || (e.a !== n && e.b !== n) || (e.type === 'gap' && !best.includes(e.k))) continue;
      if (e.type === 'gap' && !wires[e.k]) return { k: e.k, line1: 'Здесь дырка.', line2: 'Нажми — будет провод' };
      if (e.type === 'swS' && !sw.S) return { k: e.k, line1: 'Ток упёрся.', line2: 'Включи зелёный' };
      if (e.type === 'swB' && !sw.B) return { k: e.k, line1: 'Ток упёрся.', line2: 'Включи фиолетовый' };
      const m = e.a === n ? e.b : e.a;
      if (seen.has(m)) continue;
      seen.add(m);
      queue.push(m);
    }
  }
  return null;
}

export function initialState() {
  return newLevel(0);
}
// hint — включена ли подсказка (одна на двоих, остаётся и на следующем уровне).
function newLevel(lv, hint = false) {
  return { lv, wires: {}, sw: { S: false, B: false }, solved: false, hint: !!hint };
}
export function needsRestart(st) {
  return !LEVELS[st.lv];
}

// Маленькая схема: серое — тока нет, жёлтое — ток добежал, зелёное — круг замкнулся, красное — замыкание.
function miniScheme(res, sw, wires) {
  const Q = (n) => {
    const [c, r] = n.split(',').map(Number);
    return [80 + c * 50, 600 + r * 43];
  };
  const colorOf = (i) => (res.loop.has(i) ? '#2e9d4f' : res.reach.has(i) ? '#ffb300' : '#cfc6ba');
  const line = (e, col, w = 11) => {
    const [x1, y1] = Q(e.a);
    const [x2, y2] = Q(e.b);
    return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  const mid = (e) => {
    const [x1, y1] = Q(e.a);
    const [x2, y2] = Q(e.b);
    return [(x1 + x2) / 2, (y1 + y2) / 2];
  };
  let lines = '';
  let marks = '';
  // При коротком замыкании красным — весь путь, где ток проскочил мимо лампочки.
  const wireColor = (i) => (res.short && res.reach.has(i) ? '#e53935' : colorOf(i));
  res.E.forEach((e, i) => {
    const [x, y] = mid(e);
    const open = (e.type === 'gap' && !wires[e.k]) || (e.type === 'swS' && !sw.S) || (e.type === 'swB' && !sw.B);
    if (e.type === 'bat') marks += `<rect x="${x - 15}" y="${y - 21}" width="30" height="42" rx="6" fill="#2c3e50"/><text x="${x}" y="${y + 8}" font-size="21" text-anchor="middle">⚡</text>`;
    else if (open) {
      if (e.type === 'gap') lines += `<g stroke-dasharray="1 13">${line(e, '#b9a7d6', 7)}</g>`;
      else marks += `<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="${e.type === 'swS' ? '#2e9d4f' : '#8a5cc2'}" stroke-width="5"/>`;
    } else {
      lines += line(e, wireColor(i));
      if (LOADS.includes(e.type)) {
        const lit = res.works.has(i);
        marks += `<circle cx="${x}" cy="${y}" r="19" fill="${lit ? '#ffe066' : '#fff'}" stroke="${lit ? '#c99a00' : '#b5aa9c'}" stroke-width="4"/><text x="${x}" y="${y + 8}" font-size="21" text-anchor="middle">${{ bulb: '💡', bell: '🔔', fan: '🌀' }[e.type]}</text>`;
      } else if (e.type !== 'w' && e.type !== 'gap') marks += `<circle cx="${x}" cy="${y}" r="13" fill="${e.type === 'swS' ? '#2e9d4f' : '#8a5cc2'}" stroke="#fff" stroke-width="4"/>`;
    }
  });
  const text = res.short ? ['Ток бежит мимо лампочки!', '#e53935'] : res.win ? ['Круг замкнут, всё работает!', '#2e9d4f'] : res.loop.size ? ['Круг есть, но не всё горит', '#2e9d4f'] : ['Круг ещё не замкнут', '#c77f00'];
  return `<text x="230" y="557" font-size="22" text-anchor="middle" class="t" style="fill:${text[1]}">${text[0]}</text>${lines}${marks}`;
}

// Огоньки тока на поле: бегут от «+» до места, где цепь разорвана (или по кругу).
function sparks(res) {
  const bat = res.E.find((e) => e.type === 'bat');
  const use = res.loop.size ? res.loop : res.reach;
  const dist = { [bat.a]: 0 };
  const queue = [bat.a];
  let out = '';
  const done = new Set();
  while (queue.length) {
    const n = queue.shift();
    res.E.forEach((e, i) => {
      if (!use.has(i) || done.has(i) || (e.a !== n && e.b !== n)) return;
      done.add(i);
      const m = e.a === n ? e.b : e.a;
      const [x1, y1] = P(n);
      const [x2, y2] = P(m);
      out += `<circle r="11" fill="#fff59d" stroke="#ff8f00" stroke-width="5"><animateMotion dur=".7s" repeatCount="indefinite" path="M${x1} ${y1} L${x2} ${y2}"/></circle>`;
      if (m in dist) return;
      dist[m] = dist[n] + 1;
      queue.push(m);
    });
  }
  return `<g pointer-events="none">${out}</g>`;
}

// ---------- рисунки (на ребре: центр, горизонтально или вертикально)
const wireLine = (x1, y1, x2, y2, c = '#e74c3c') =>
  `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#7a2a20" stroke-width="26" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c}" stroke-width="16" stroke-linecap="round"/>`;

function part(e, on, st) {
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
      const label = who === 'S' ? 'Стёпа' : 'Бабушка';
      const lw = label.length * 15 + 28;
      const lx = vert ? -lw - 70 : -lw / 2;
      const ly = vert ? -17 : 56;
      return stubs + `<g class="tap switch sw-${who}">` + at(`<rect x="-74" y="-46" width="148" height="92" rx="22" fill="#fff" stroke="${col}" stroke-width="7" style="filter:drop-shadow(0 4px 0 rgba(0,0,0,.15))"/>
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
  b += card(40, 298, 380, 116);
  b += `<g transform="translate(120,340)">${wireLine(-45, 0, 45, 0)}</g>
    <text x="182" y="350" font-size="28" class="t">Провода</text>
    <circle cx="372" cy="340" r="26" fill="${left > 0 ? '#ffd54a' : '#eee2cf'}"/><text x="372" y="351" font-size="30" text-anchor="middle" class="t">${left}</text>
    <text x="230" y="394" font-size="20" text-anchor="middle" class="t" style="fill:#9a8a78">Нажми на пунктир — будет провод</text>`;
  const step = st.hint && !st.solved ? nextStep(L === LEVELS[st.lv] ? st.lv : 0, wires, sw) : null;
  b += smallButton(40, 428, 380, 76, st.hint ? '💡 Убрать подсказку' : '💡 Подсказка', 'hint', { active: !!st.hint, fs: 30 });
  b += card(40, 520, 380, 312) + miniScheme(res, sw, wires);
  if (st.solved) b += bigButton('Дальше ▶', 'next');
  else b += bigButton('🧽  Убрать провода', 'wipe', { disabled: left === L.tray });

  // Сначала провода, потом детали поверх.
  const parts = res.E.map((e, i) => ({ e, i }));
  parts.filter(({ e }) => e.type === 'w').forEach(({ e, i }) => (b += part(e, res.works.has(i), view)));
  // Узлы-кнопочки на стыках
  const deg = {};
  res.E.forEach((e) => {
    deg[e.a] = (deg[e.a] || 0) + 1;
    deg[e.b] = (deg[e.b] || 0) + 1;
  });
  parts.filter(({ e }) => e.type !== 'w').forEach(({ e, i }) => (b += part(e, res.works.has(i), view)));
  Object.entries(deg).forEach(([n, d]) => {
    if (d >= 3) {
      const [x, y] = P(n);
      b += `<circle cx="${x}" cy="${y}" r="14" fill="#d4943a" stroke="${INK}" stroke-width="4"/>`;
    }
  });
  if (st.hint || st.solved) b += sparks(res);
  if (step) {
    // Кружок и подпись у детали, которую надо нажать.
    const e = res.E.find((q) => q.k === step.k);
    const [x, y] = [0, 1].map((i) => (P(e.a)[i] + P(e.b)[i]) / 2);
    const w = Math.max(step.line1.length, step.line2.length) * 15 + 40;
    // Подпись внутрь поля: от верхнего края вниз, от нижнего вверх, от правого влево.
    const vert = e.a[0] === e.b[0];
    const bx = vert ? (x > 1000 ? x - w - 100 : x + 100) : Math.min(1540 - w, Math.max(470, x - w / 2));
    const by = vert ? y - 130 : y < 300 ? y + 104 : y - 190;
    b += `<g pointer-events="none"><circle cx="${x}" cy="${y}" r="90" fill="none" stroke="#e8743b" stroke-width="9" stroke-dasharray="20 14"><animate attributeName="r" values="84;98;84" dur="1.1s" repeatCount="indefinite"/></circle>
      <rect x="${bx}" y="${by}" width="${w}" height="88" rx="20" fill="#fff" stroke="#e8743b" stroke-width="5"/>
      <text x="${bx + w / 2}" y="${by + 37}" font-size="25" text-anchor="middle" class="t">${step.line1}</text>
      <text x="${bx + w / 2}" y="${by + 69}" font-size="25" text-anchor="middle" class="t" style="fill:#c2561f">${step.line2}</text></g>`;
  }
  if (res.short) b += banner('Ой! Короткое замыкание ⚡ Убери лишний провод', '#e8743b', 400);
  else if (st.solved) b += banner('Ура! Свет горит!', '#2e9d4f', 400);

  el.innerHTML = svgWrap(b, 'circuit');

  onClick(el, '.lvl', (g) => ctx.set('circuit', newLevel(Number(g.getAttribute('class').match(/lvl-(\d+)/)[1]), ctx.state.circuit?.hint)));
  onClick(el, '.next', () => ctx.set('circuit', newLevel(Math.min(st.lv + 1, LEVELS.length - 1), ctx.state.circuit?.hint)));
  onClick(el, '.wipe', () => ctx.set('circuit', { ...st, wires: {}, solved: false }));
  onClick(el, '.hint', () => ctx.set('circuit/hint', !ctx.state.circuit?.hint));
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
