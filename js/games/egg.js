// Яйцо-сюрприз: разбиваем яйцо, вместе собираем игрушку из деталей,
// клеим наклейки и ставим игрушку на свою полку. Полка копится.
import { INK, svgWrap, card, area, task, bigButton, onClick, dragGhost, star, banner } from './mech.js';
import { NY_TOYS, NY_STICKERS, NY_FOILS } from './eggnewyear.js';

export const meta = { id: 'egg', title: 'Яйцо-сюрприз', icon: 'egg' };

const TAPS = 6;
// Стол для сборки и коробка с деталями
const TOY = { x: 790, y: 445, k: 1.45 };
const SPOTS = [
  [1240, 270],
  [1440, 270],
  [1240, 440],
  [1440, 440],
  [1240, 610],
  [1440, 610],
];
const FOILS = [
  ['#5aa9e6', '#ffd54a'],
  ['#ff8fb1', '#fff'],
  ['#6cc070', '#ffd54a'],
  ['#9b7bd0', '#ffcc00'],
  ['#ef7b5a', '#fff3b0'],
];

// Новогодние фантики лежат в том же списке после обычных.
const PLAIN_FOILS = FOILS.length;
FOILS.push(...NY_FOILS);

// ---------- игрушки: детали рисуются вокруг своей точки, to — куда встаёт деталь
const o = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;
const eye = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${o}/><circle cx="${x + 2}" cy="${y}" r="${r * 0.5}" fill="${INK}"/>`;
const wheel = `<circle r="30" fill="#555" ${o}/><circle r="12" fill="#ffd54a" ${o}/>`;

const PLAIN_TOYS = {
  dino: {
    name: 'Динозаврик',
    parts: [
      { id: 'tail', to: [-105, 0], svg: `<path d="M20 -10 L-60 -40 L10 30 Z" fill="#6cc070" ${o}/>` },
      { id: 'body', to: [0, 0], svg: `<path d="M-90 30 Q-100 -40 -20 -50 Q60 -55 80 10 L80 30 Z" fill="#6cc070" ${o}/><path d="M-50 -46 l10 -20 l10 18 M-20 -50 l10 -22 l10 20 M10 -50 l10 -20 l10 18" fill="#ffd54a" ${o}/>` },
      { id: 'head', to: [95, -50], svg: `<path d="M-40 20 Q-40 -30 10 -30 Q60 -28 60 10 Q60 40 10 40 L-30 40 Z" fill="#6cc070" ${o}/>${eye(20, -4, 10)}<path d="M20 26 q15 6 30 -4" stroke="${INK}" stroke-width="4" fill="none"/>` },
      { id: 'w1', to: [-45, 45], svg: wheel },
      { id: 'w2', to: [45, 45], svg: wheel },
    ],
  },
  robot: {
    name: 'Робот',
    parts: [
      { id: 'legs', to: [0, 100], svg: `<rect x="-38" y="-24" width="22" height="44" rx="6" fill="#7f8c8d" ${o}/><rect x="16" y="-24" width="22" height="44" rx="6" fill="#7f8c8d" ${o}/><rect x="-48" y="16" width="38" height="16" rx="8" fill="${INK}"/><rect x="10" y="16" width="38" height="16" rx="8" fill="${INK}"/>` },
      { id: 'armL', to: [-78, 15], svg: `<rect x="-14" y="-40" width="28" height="80" rx="14" fill="#9fb6c8" ${o}/><circle cy="44" r="14" fill="#ffd54a" ${o}/>` },
      { id: 'armR', to: [78, 15], svg: `<rect x="-14" y="-40" width="28" height="80" rx="14" fill="#9fb6c8" ${o}/><circle cy="44" r="14" fill="#ffd54a" ${o}/>` },
      { id: 'body', to: [0, 20], svg: `<rect x="-60" y="-55" width="120" height="110" rx="18" fill="#5aa9e6" ${o}/><circle cx="-22" cy="-10" r="11" fill="#ff6b4a" ${o}/><circle cx="22" cy="-10" r="11" fill="#6cc070" ${o}/><rect x="-30" y="18" width="60" height="14" rx="7" fill="#fff" ${o}/>` },
      { id: 'head', to: [0, -80], svg: `<path d="M0 -50 V-34" stroke="${INK}" stroke-width="5"/><circle cy="-54" r="9" fill="#ff6b4a" ${o}/><rect x="-48" y="-34" width="96" height="70" rx="16" fill="#9fb6c8" ${o}/><rect x="-34" y="-22" width="68" height="40" rx="9" fill="#2c3e50"/><circle cx="-14" cy="-4" r="7" fill="#7cf0a5"/><circle cx="14" cy="-4" r="7" fill="#7cf0a5"/>` },
    ],
  },
  rocket: {
    name: 'Ракета',
    parts: [
      { id: 'flame', to: [0, 128], svg: `<path d="M-26 -20 Q-30 20 0 46 Q30 20 26 -20 Z" fill="#ff9f43" ${o}/><path d="M-12 -16 Q-12 10 0 26 Q12 10 12 -16 Z" fill="#ffd54a"/>` },
      { id: 'finL', to: [-58, 70], svg: `<path d="M24 -40 L-30 20 L-30 44 L24 20 Z" fill="#e74c3c" ${o}/>` },
      { id: 'finR', to: [58, 70], svg: `<path d="M-24 -40 L30 20 L30 44 L-24 20 Z" fill="#e74c3c" ${o}/>` },
      { id: 'body', to: [0, 10], svg: `<rect x="-44" y="-90" width="88" height="186" rx="40" fill="#f6f1e6" ${o}/><circle cy="-30" r="24" fill="#5aa9e6" ${o}/><circle cx="-8" cy="-38" r="7" fill="#fff" opacity=".8"/><path d="M-44 50 H44" stroke="${INK}" stroke-width="4"/>` },
      { id: 'nose', to: [0, -112], svg: `<path d="M-42 26 Q-30 -30 0 -50 Q30 -30 42 26 Z" fill="#e74c3c" ${o}/>` },
    ],
  },
  cat: {
    name: 'Котик',
    parts: [
      { id: 'tail', to: [92, 40], svg: `<path d="M-20 40 Q40 40 30 -10 Q24 -40 46 -50" stroke="${INK}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M-20 40 Q40 40 30 -10 Q24 -40 46 -50" stroke="#f39c12" stroke-width="16" fill="none" stroke-linecap="round"/>` },
      { id: 'body', to: [0, 50], svg: `<ellipse rx="72" ry="62" fill="#f39c12" ${o}/><ellipse cy="14" rx="40" ry="40" fill="#fff3d6"/><ellipse cx="-34" cy="56" rx="22" ry="12" fill="#f39c12" ${o}/><ellipse cx="34" cy="56" rx="22" ry="12" fill="#f39c12" ${o}/>` },
      { id: 'head', to: [0, -55], svg: `<path d="M-56 -20 L-50 -72 L-16 -46 Z M56 -20 L50 -72 L16 -46 Z" fill="#f39c12" ${o}/><circle r="58" fill="#f39c12" ${o}/>${eye(-20, -6, 11)}${eye(20, -6, 11)}<path d="M-6 14 h12 l-6 8 z" fill="#e86a8a"/><path d="M0 22 q-10 12 -20 4 M0 22 q10 12 20 4" stroke="${INK}" stroke-width="4" fill="none"/>` },
      { id: 'bow', to: [0, 4], svg: `<path d="M0 0 L-32 -18 L-32 18 Z M0 0 L32 -18 L32 18 Z" fill="#e74c3c" ${o}/><circle r="10" fill="#c0392b" ${o}/>` },
    ],
  },
  fish: {
    name: 'Рыбка',
    parts: [
      { id: 'tail', to: [-118, 0], svg: `<path d="M40 0 L-30 -50 Q-14 0 -30 50 Z" fill="#ff8fb1" ${o}/>` },
      { id: 'fin1', to: [0, -64], svg: `<path d="M-50 24 Q-10 -40 50 24 Z" fill="#ff8fb1" ${o}/>` },
      { id: 'fin2', to: [6, 62], svg: `<path d="M-30 -20 Q0 40 30 -20 Z" fill="#ff8fb1" ${o}/>` },
      { id: 'body', to: [0, 0], svg: `<ellipse rx="100" ry="66" fill="#5aa9e6" ${o}/><path d="M-20 -56 Q-40 0 -20 56 M10 -64 Q-10 0 10 64" stroke="#3a86c8" stroke-width="5" fill="none"/>${eye(50, -12, 14)}<path d="M76 20 q-12 8 -22 0" stroke="${INK}" stroke-width="4" fill="none"/>` },
    ],
  },
  car: {
    name: 'Машинка',
    parts: [
      { id: 'cabin', to: [-6, -48], svg: `<path d="M-60 30 L-40 -30 L50 -30 L70 30 Z" fill="#ffd54a" ${o}/><path d="M-30 20 L-18 -18 L6 -18 L6 20 Z M18 20 L18 -18 L40 -18 L52 20 Z" fill="#cfe8ff" ${o}/>` },
      { id: 'body', to: [0, 12], svg: `<rect x="-120" y="-34" width="240" height="68" rx="24" fill="#e74c3c" ${o}/><circle cx="104" cy="-6" r="10" fill="#fff59d" ${o}/><rect x="-118" y="-10" width="20" height="14" rx="4" fill="#ff8a65"/>` },
      { id: 'w1', to: [-62, 50], svg: wheel },
      { id: 'w2', to: [62, 50], svg: wheel },
    ],
  },
  owl: {
    name: 'Совушка',
    parts: [
      { id: 'feet', to: [0, 106], svg: `<path d="M-30 -6 l-10 16 M-30 -6 l0 18 M-30 -6 l10 16 M30 -6 l-10 16 M30 -6 l0 18 M30 -6 l10 16" stroke="#f39c12" stroke-width="8" stroke-linecap="round"/>` },
      { id: 'wingL', to: [-72, 30], svg: `<path d="M20 -50 Q-30 -20 -16 50 Q10 30 20 -50 Z" fill="#8a5a2b" ${o}/>` },
      { id: 'wingR', to: [72, 30], svg: `<path d="M-20 -50 Q30 -20 16 50 Q-10 30 -20 -50 Z" fill="#8a5a2b" ${o}/>` },
      { id: 'body', to: [0, 10], svg: `<path d="M-70 -80 L-50 -40 Q-80 40 -40 90 Q0 110 40 90 Q80 40 50 -40 L70 -80 L30 -60 Q0 -70 -30 -60 Z" fill="#b97a3b" ${o}/><ellipse cy="40" rx="38" ry="46" fill="#f6dcb5"/><path d="M-20 20 q6 6 12 0 M8 20 q6 6 12 0 M-20 44 q6 6 12 0 M8 44 q6 6 12 0" stroke="#b97a3b" stroke-width="4" fill="none"/>` },
      { id: 'eyes', to: [0, -36], svg: `<circle cx="-28" r="26" fill="#fff" ${o}/><circle cx="28" r="26" fill="#fff" ${o}/><circle cx="-24" cy="2" r="12" fill="${INK}"/><circle cx="24" cy="2" r="12" fill="${INK}"/><path d="M-8 22 L8 22 L0 38 Z" fill="#f39c12" ${o}/>` },
    ],
  },
};
export const TOYS = { ...PLAIN_TOYS, ...NY_TOYS };

const PLAIN_STICKERS = {
  star: star(34, '#ffcc00'),
  pink: star(34, '#ff8fb1', '#c2456c'),
  heart: `<path d="M0 30 C-60 -10 -30 -50 0 -20 C30 -50 60 -10 0 30Z" fill="#e74c3c" stroke="#8e2a20" stroke-width="5"/>`,
  dot: `<circle r="30" fill="#5aa9e6" stroke="#2b6ca3" stroke-width="5"/><path d="M-12 -2 l9 11 l18 -18" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  bolt: `<path d="M8 -36 L-22 6 H0 L-8 36 L22 -6 H0 Z" fill="#ffd54a" stroke="#c99a00" stroke-width="5" stroke-linejoin="round"/>`,
  flower: `${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-17" r="14" transform="rotate(${a})" fill="#fff" stroke="#c2456c" stroke-width="4"/>`).join('')}<circle r="12" fill="#ffd54a" stroke="#c99a00" stroke-width="4"/>`,
};

const STICKERS = { ...PLAIN_STICKERS, ...NY_STICKERS };

// Пакеты с яйцами: из какого пакета яйцо, выбирают, пока оно целое.
const PACKS = {
  plain: { name: 'Обычные', toys: Object.keys(PLAIN_TOYS), stickers: PLAIN_STICKERS, foils: [0, PLAIN_FOILS], bg: '#fff0f5', icon: '🥚' },
  newyear: { name: 'Новый год', toys: Object.keys(NY_TOYS), stickers: NY_STICKERS, foils: [PLAIN_FOILS, NY_FOILS.length], bg: '#e6f1fb', icon: '🎄' },
};
const packOf = (st) => PACKS[st?.pack] || PACKS.plain;

export function initialState() {
  return { ...newEgg([], 'plain'), shelf: [] };
}

function newEgg(shelf, pack) {
  const P = PACKS[pack] || PACKS.plain;
  const have = new Set((shelf || []).map((t) => t.toy));
  const fresh = P.toys.filter((t) => !have.has(t));
  const pool = fresh.length ? fresh : P.toys;
  return {
    pack: PACKS[pack] ? pack : 'plain',
    phase: 'egg',
    taps: 0,
    toy: pool[Math.floor(Math.random() * pool.length)],
    foil: P.foils[0] + Math.floor(Math.random() * P.foils[1]),
    put: {},
    stickers: [],
  };
}

export function needsRestart(st) {
  return !TOYS[st.toy];
}

// Готовая игрушка (детали на местах + наклейки) вокруг (0,0)
export function toySvg(toyId, stickers = [], put = null) {
  const T = TOYS[toyId];
  let s = '';
  T.parts.forEach((p) => {
    if (put && !put[p.id]) return;
    s += `<g transform="translate(${p.to[0]},${p.to[1]})">${p.svg}</g>`;
  });
  (stickers || []).forEach((q) => {
    if (q && STICKERS[q.s]) s += `<g transform="translate(${q.x},${q.y}) scale(.7)">${STICKERS[q.s]}</g>`;
  });
  return s;
}

function eggSvg(foil, taps, big = true, uid = '') {
  const [c1, c2] = FOILS[foil] || FOILS[0];
  const id = `foil${uid}${foil}`;
  const cracks = [
    'M-20 -40 l20 30 l-14 20',
    'M40 10 l-24 14 l10 24',
    'M-60 30 l26 -6 l6 26',
    'M10 -90 l-8 26 l18 14',
    'M60 -40 l-20 10 l4 24',
    'M-40 -80 l16 22 l-12 18',
  ]
    .slice(0, taps)
    .map((d) => `<path d="${d}" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)
    .join('');
  return `<defs><pattern id="${id}" width="70" height="70" patternUnits="userSpaceOnUse"><rect width="70" height="70" fill="${c1}"/>
    <path d="M0 35 Q17 18 35 35 T70 35" stroke="${c2}" stroke-width="9" fill="none"/><circle cx="52" cy="12" r="6" fill="#fff"/></pattern></defs>
    <g transform="scale(${big ? 1 : 0.4})"><path d="M0 -170 C110 -170 150 0 140 60 C130 150 70 180 0 180 C-70 180 -130 150 -140 60 C-150 0 -110 -170 0 -170 Z" fill="url(#${id})" stroke="${INK}" stroke-width="7"/>
    <path d="M-70 -120 q-30 40 -36 90" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" opacity=".5"/>${cracks}</g>`;
}

function halvesSvg(foil) {
  const [c1, c2] = FOILS[foil] || FOILS[0];
  const id = `foilh${foil}`;
  return `<defs><pattern id="${id}" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${c1}"/><path d="M0 30 Q15 15 30 30 T60 30" stroke="${c2}" stroke-width="8" fill="none"/></pattern></defs>
  <g transform="translate(-10,-80) rotate(-14)"><path d="M-110 10 Q-110 -140 0 -150 Q110 -140 110 10 L80 -10 L50 20 L20 -12 L-10 18 L-40 -14 L-70 16 Z" fill="url(#${id})" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/></g>
  <g transform="translate(0,90)"><path d="M-110 -40 L-80 -10 L-50 -40 L-20 -8 L10 -38 L40 -6 L70 -36 L110 -40 Q110 110 0 120 Q-110 110 -110 -40 Z" fill="url(#${id})" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  <ellipse cx="0" cy="-30" rx="58" ry="40" fill="#ffd54a" stroke="#c99a00" stroke-width="6"/><path d="M-58 -30 H58" stroke="#c99a00" stroke-width="5"/></g>`;
}

function steps(phase) {
  const names = [
    ['egg', '🥚 Разбей'],
    ['build', '🧩 Собери'],
    ['stickers', '⭐ Наклей'],
    ['done', '🏆 На полку'],
  ];
  const cur = names.findIndex(([p]) => p === phase);
  return names
    .map(([, t], i) => {
      const x = 475 + i * 268;
      const fill = i === cur ? '#ffd54a' : i < cur ? '#d7f2dc' : '#fff';
      return `<rect x="${x}" y="58" width="250" height="66" rx="33" fill="${fill}" stroke="${i === cur ? '#c9a200' : '#ecd9bb'}" stroke-width="4"/>
      <text x="${x + 125}" y="102" font-size="27" text-anchor="middle" class="t">${i < cur ? '✓ ' : ''}${t}</text>`;
    })
    .join('');
}

function shelfSvg(shelf, highlightLast) {
  const list = (shelf || []).filter(Boolean);
  const show = list.slice(-7);
  let s = `<rect x="470" y="910" width="1070" height="26" rx="8" fill="#a86b33" stroke="#7a4f22" stroke-width="5"/>
    <rect x="470" y="780" width="1070" height="130" rx="14" fill="#fbe3c8" opacity=".6"/>
    <text x="1530" y="770" font-size="24" text-anchor="end" class="t" style="fill:#9a8a78">Моя полка${list.length ? `: ${list.length}` : ''}</text>`;
  for (let i = 0; i < 7; i++) {
    const x = 545 + i * 150;
    const t = show[i];
    if (t && TOYS[t.toy]) {
      if (highlightLast && i === show.length - 1) s += `<circle cx="${x}" cy="850" r="70" fill="#fff59d" opacity=".8"/>`;
      s += `<g transform="translate(${x},852) scale(.4)">${toySvg(t.toy, t.st)}</g>`;
    } else s += `<rect x="${x - 50}" y="800" width="100" height="96" rx="16" fill="none" stroke="#e0bfa0" stroke-width="4" stroke-dasharray="10 8"/><text x="${x}" y="862" font-size="40" text-anchor="middle" style="fill:#e0bfa0" class="t">?</text>`;
  }
  return s;
}

export function render(el, st, ctx) {
  const T = TOYS[st.toy] || TOYS.dino;
  const put = st.put || {};
  const stickers = (st.stickers || []).filter(Boolean);
  const pack = packOf(st);
  let b = area(pack.bg) + steps(st.phase) + shelfSvg(st.shelf, st.phase === 'done');

  // Панель слева
  if (st.phase === 'egg') {
    b += task('Разбей яйцо —', 'там сюрприз!', '🥚', '#ffe3ee');
    b += card(40, 222, 380, 230);
    b += `<text x="230" y="290" font-size="27" text-anchor="middle" class="t">Стучите по яйцу</text><text x="230" y="330" font-size="27" text-anchor="middle" class="t">по очереди!</text>
      <text x="230" y="400" font-size="40" text-anchor="middle">${'🔨'.repeat(Math.max(0, TAPS - st.taps)) || '💥'}</text>`;
    b += `<text x="230" y="510" font-size="27" text-anchor="middle" class="t">Из какого пакета яйцо?</text>`;
    Object.entries(PACKS).forEach(([id, P], i) => {
      const on = P === pack;
      const left = P.toys.filter((t) => !(st.shelf || []).some((q) => q?.toy === t)).length;
      b += `<g transform="translate(${40 + i * 195},535)"><g class="mbtn pack" data-pack="${id}" role="button">
        <rect width="185" height="290" rx="22" fill="${on ? '#f3eafc' : '#fff'}" stroke="${on ? '#6b4b8a' : '#ecd9bb'}" stroke-width="${on ? 6 : 3}"/>
        <g transform="translate(92,108) scale(.48)">${eggSvg(P.foils[0], 0, true, `p${i}`)}</g>
        <text x="146" y="62" font-size="40" text-anchor="middle">${P.icon}</text>
        <text x="92" y="236" font-size="27" text-anchor="middle" class="t">${P.name}</text>
        <text x="92" y="268" font-size="20" text-anchor="middle" class="t" style="fill:#9a8a78">${left ? `новых: ${left}` : 'все собраны ✓'}</text></g></g>`;
    });
  } else {
    b += task(st.phase === 'build' ? 'Собери игрушку' : st.phase === 'stickers' ? 'Наклей наклейки' : 'Ура! Готово!', st.phase === 'build' ? 'из деталей' : st.phase === 'stickers' ? 'куда хочешь' : T.name + ' на полке', st.phase === 'done' ? '🏆' : '🧩', '#ffe3ee');
    b += card(40, 222, 380, 470);
    b += `<g transform="translate(230,430) scale(.9)">${halvesSvg(st.foil)}</g>`;
    b += `<text x="230" y="660" font-size="${T.name.length > 16 ? 21 : 26}" text-anchor="middle" class="t" style="fill:#9a8a78">Внутри: ${T.name}</text>`;
  }
  if (st.phase === 'stickers') b += bigButton('✓  Готово, на полку!', 'done');
  else if (st.phase === 'done') b += bigButton('🥚  Новое яйцо', 'again');

  // Поле
  if (st.phase === 'egg') {
    b += `<g class="tap egg" transform="translate(1005,440) rotate(${st.taps % 2 ? 4 : -4})">${eggSvg(st.foil, st.taps)}</g>`;
  } else {
    b += `<rect x="480" y="150" width="${st.phase === 'done' ? 1060 : 630}" height="590" rx="26" fill="#fff" stroke="#f3c6d6" stroke-width="5"/>`;
    const tx = st.phase === 'done' ? 1005 : TOY.x;
    if (st.phase === 'build') {
      // Тени деталей — куда ставить
      T.parts.forEach((p) => {
        if (put[p.id]) return;
        b += `<g transform="translate(${TOY.x + p.to[0] * TOY.k},${TOY.y + p.to[1] * TOY.k}) scale(${TOY.k})" opacity=".16">${p.svg}</g>`;
      });
    }
    b += `<g class="toy-on-table" transform="translate(${tx},${TOY.y}) scale(${TOY.k})">${toySvg(st.toy, stickers, st.phase === 'build' ? put : null)}</g>`;
    if (st.phase === 'build' || st.phase === 'stickers') {
      b += `<rect x="1130" y="150" width="410" height="590" rx="26" fill="#fff" stroke="#f3c6d6" stroke-width="5"/>
        <text x="1335" y="196" font-size="26" text-anchor="middle" class="t" style="fill:#9a8a78">${st.phase === 'build' ? 'Детали — тяни на место' : 'Наклейки — тяни на игрушку'}</text>`;
    }
    if (st.phase === 'build') {
      T.parts.forEach((p, i) => {
        if (put[p.id]) return;
        const [x, y] = SPOTS[i % SPOTS.length];
        b += `<g class="loose" data-p="${p.id}" transform="translate(${x},${y + 20}) scale(.9)"><rect x="-100" y="-80" width="200" height="160" fill="transparent"/>${p.svg}</g>`;
      });
    }
    if (st.phase === 'stickers') {
      Object.entries(pack.stickers).forEach(([id, svg], i) => {
        const [x, y] = SPOTS[i];
        b += `<g class="sticker" data-s="${id}" transform="translate(${x},${y + 20}) scale(1.3)"><circle r="46" fill="transparent"/>${svg}</g>`;
      });
    }
    if (st.phase === 'done') b += banner(`Ура! ${T.name} на полке!`);
  }

  el.innerHTML = svgWrap(b, 'egg');
  const svg = el.querySelector('svg');

  onClick(el, '.pack', (g) => {
    const cur = ctx.state.egg || st;
    if (cur.phase !== 'egg' || packOf(cur) === PACKS[g.dataset.pack]) return;
    ctx.set('egg', { ...newEgg(cur.shelf, g.dataset.pack), shelf: cur.shelf || [] });
  });
  // Именно .tap.egg: у самого поля тоже класс egg, и иначе одно нажатие считалось дважды.
  onClick(el, '.tap.egg', () => {
    const cur = ctx.state.egg || st;
    if (cur.phase !== 'egg') return;
    const taps = (cur.taps || 0) + 1;
    if (taps >= TAPS) {
      ctx.set('egg', { ...cur, taps, phase: 'build', put: {} });
      ctx.say(`Ого! Там ${TOYS[cur.toy].name.toLowerCase()}! Давай соберём!`, 'all');
    } else ctx.set('egg/taps', taps);
  });
  onClick(el, '.done', () => {
    const cur = ctx.state.egg || st;
    if (cur.phase !== 'stickers') return;
    const shelf = [...(cur.shelf || []).filter(Boolean), { toy: cur.toy, st: (cur.stickers || []).filter(Boolean) }];
    ctx.set('egg', { ...cur, phase: 'done', shelf });
    ctx.celebrate();
    ctx.addStar();
    ctx.say(`Ура! ${TOYS[cur.toy].name} на полке!`, 'all');
  });
  onClick(el, '.again', () => {
    const cur = ctx.state.egg || st;
    ctx.set('egg', { ...newEgg(cur.shelf, cur.pack), shelf: cur.shelf || [] });
  });

  const toLocal = (p) => ({ x: (p.x - TOY.x) / TOY.k, y: (p.y - TOY.y) / TOY.k });
  el.querySelectorAll('.loose').forEach((g) =>
    g.addEventListener('pointerdown', (e) => {
      const part = T.parts.find((p) => p.id === g.dataset.p);
      dragGhost(svg, e, `<g transform="scale(${TOY.k})">${part.svg}</g>`, (p, cancel) => {
        if (cancel) return;
        const cur = ctx.state.egg || st;
        if (cur.phase !== 'build') return;
        const q = toLocal(p);
        if (Math.hypot(q.x - part.to[0], q.y - part.to[1]) > 75) return;
        const nextPut = { ...(cur.put || {}), [part.id]: 1 };
        const all = T.parts.every((x) => nextPut[x.id]);
        ctx.set('egg', { ...cur, put: nextPut, phase: all ? 'stickers' : 'build' });
        if (all) ctx.say('Собрали! Теперь наклейки!', 'all');
      });
    }),
  );
  el.querySelectorAll('.sticker').forEach((g) =>
    g.addEventListener('pointerdown', (e) => {
      const s = g.dataset.s;
      dragGhost(svg, e, `<g transform="scale(${TOY.k * 0.7})">${STICKERS[s]}</g>`, (p, cancel) => {
        if (cancel) return;
        const cur = ctx.state.egg || st;
        if (cur.phase !== 'stickers') return;
        if (p.x < 480 || p.x > 1110 || p.y < 150 || p.y > 740) return;
        const q = toLocal(p);
        const list = (cur.stickers || []).filter(Boolean).slice(-11);
        ctx.set('egg/stickers', [...list, { s, x: Math.round(q.x), y: Math.round(q.y) }]);
      });
    }),
  );
}
