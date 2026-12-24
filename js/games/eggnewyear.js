// Новогодний пакет для «Яйца-сюрприза»: игрушки, наклейки и фантики.
// Устроено так же, как обычные игрушки в egg.js: to — куда встаёт деталь, порядок — порядок слоёв.
import { INK, star } from './mech.js';

const o = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;
const dot = (x, y, r = 6, c = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const smile = (x, y, w = 20) => `<path d="M${x - w / 2} ${y} q${w / 2} ${w / 2} ${w} 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const ball = (x, y, c, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="3"/>`;

export const NY_TOYS = {
  snowman: {
    name: 'Снеговик',
    parts: [
      { id: 'armL', to: [-88, 0], svg: `<path d="M30 14 L-34 -22 M-14 -11 l-6 -22 M-20 -14 l-20 6" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round" fill="none"/>` },
      { id: 'armR', to: [88, 0], svg: `<path d="M-30 14 L34 -22 M14 -11 l6 -22 M20 -14 l20 6" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round" fill="none"/>` },
      { id: 'bottom', to: [0, 82], svg: `<circle r="66" fill="#fff" ${o}/>${dot(0, -18, 7)}${dot(0, 12, 7)}` },
      { id: 'middle', to: [0, 0], svg: `<circle r="50" fill="#fff" ${o}/>${dot(0, 0, 7)}${dot(0, 24, 7)}` },
      { id: 'head', to: [0, -70], svg: `<circle r="40" fill="#fff" ${o}/>${dot(-14, -8)}${dot(14, -8)}<path d="M-2 0 L34 8 L-2 14 Z" fill="#f39c12" ${o}/>${smile(-4, 20, 18)}` },
      { id: 'scarf', to: [0, -36], svg: `<path d="M20 4 L42 56 L16 60 L4 8 Z" fill="#c0392b" ${o}/><rect x="-44" y="-12" width="88" height="24" rx="12" fill="#e74c3c" ${o}/>` },
      { id: 'hat', to: [0, -120], svg: `<rect x="-30" y="-44" width="60" height="50" rx="6" fill="#5d4aa8" ${o}/><rect x="-30" y="-12" width="60" height="14" fill="#ffd54a"/><rect x="-48" y="2" width="96" height="16" rx="8" fill="#5d4aa8" ${o}/>` },
    ],
  },
  tree: {
    name: 'Ёлочка',
    parts: [
      { id: 'pot', to: [0, 122], svg: `<rect x="-14" y="-42" width="28" height="34" fill="#8a5a2b" ${o}/><path d="M-42 -12 H42 L32 32 H-32 Z" fill="#e74c3c" ${o}/>` },
      { id: 'low', to: [0, 52], svg: `<path d="M0 -58 L104 44 Q52 58 0 44 Q-52 58 -104 44 Z" fill="#2e9d4f" ${o}/>${ball(-52, 26, '#ffd54a')}${ball(4, 22, '#ff6b4a')}${ball(54, 26, '#5aa9e6')}` },
      { id: 'mid', to: [0, -18], svg: `<path d="M0 -56 L82 36 Q40 50 0 36 Q-40 50 -82 36 Z" fill="#3fb564" ${o}/>${ball(-34, 20, '#ff8fb1')}${ball(30, 18, '#ffd54a')}` },
      { id: 'top', to: [0, -82], svg: `<path d="M0 -50 L60 28 Q30 40 0 28 Q-30 40 -60 28 Z" fill="#5acb7e" ${o}/>${ball(0, 8, '#ff6b4a')}` },
      { id: 'star', to: [0, -138], svg: star(34) },
    ],
  },
  santa: {
    name: 'Дед Мороз',
    parts: [
      { id: 'boots', to: [0, 128], svg: `<rect x="-46" y="-22" width="38" height="38" rx="12" fill="#f5f5f5" ${o}/><rect x="8" y="-22" width="38" height="38" rx="12" fill="#f5f5f5" ${o}/>` },
      { id: 'coat', to: [0, 50], svg: `<path d="M-46 -62 H46 L82 58 H-82 Z" fill="#d63a3a" ${o}/><path d="M-84 44 H84 V66 H-84 Z" fill="#fff" ${o}/><rect x="-10" y="-60" width="20" height="104" fill="#fff"/><path d="M-62 2 H62" stroke="#ffd54a" stroke-width="14"/>` },
      { id: 'staff', to: [100, 24], svg: `<path d="M0 112 V-92" stroke="#5aa9e6" stroke-width="11" stroke-linecap="round"/><g transform="translate(0,-104)">${star(28, '#cfe8ff', '#2b6ca3')}</g><circle cy="6" r="17" fill="#2b6ca3" ${o}/>` },
      { id: 'bag', to: [-98, 74], svg: `<path d="M-14 -44 Q-62 10 -40 48 Q0 62 40 48 Q60 8 14 -44 Z" fill="#8a5cc2" ${o}/><path d="M-22 -44 H22" stroke="#ffd54a" stroke-width="11" stroke-linecap="round"/>` },
      { id: 'head', to: [0, -46], svg: `<circle r="42" fill="#f6d1b0" ${o}/><path d="M-44 4 Q-52 88 0 100 Q52 88 44 4 Q24 26 0 18 Q-24 26 -44 4 Z" fill="#fff" ${o}/>${dot(-15, -8)}${dot(15, -8)}<circle cy="8" r="9" fill="#ff8a65" stroke="${INK}" stroke-width="3"/>${smile(0, 34, 18)}` },
      { id: 'hat', to: [0, -96], svg: `<path d="M-42 12 Q-36 -48 0 -52 Q36 -48 42 12 Z" fill="#d63a3a" ${o}/><rect x="-52" y="4" width="104" height="26" rx="13" fill="#fff" ${o}/><circle cy="-54" r="13" fill="#fff" ${o}/>` },
    ],
  },
  deer: {
    name: 'Оленёнок',
    parts: [
      { id: 'legs', to: [0, 108], svg: `${[-56, -28, 28, 56].map((x) => `<rect x="${x - 9}" y="-34" width="18" height="64" rx="8" fill="#a86b33" ${o}/><rect x="${x - 9}" y="16" width="18" height="16" rx="5" fill="${INK}"/>`).join('')}` },
      { id: 'body', to: [0, 44], svg: `<ellipse rx="86" ry="46" fill="#c8894a" ${o}/><circle cx="-88" cy="-12" r="13" fill="#fff" ${o}/>${dot(-34, -14, 7, '#fbe3c8')}${dot(-8, -24, 7, '#fbe3c8')}${dot(-50, 8, 7, '#fbe3c8')}` },
      { id: 'antlers', to: [66, -112], svg: `<path d="M-20 34 Q-46 0 -40 -34 M-34 4 L-60 -10 M20 34 Q46 0 40 -34 M34 4 L60 -10" stroke="#7a4f22" stroke-width="11" fill="none" stroke-linecap="round"/>` },
      { id: 'head', to: [66, -40], svg: `<path d="M-20 30 L-26 74 L22 70 L18 30 Z" fill="#c8894a" ${o}/><ellipse cx="-44" cy="-16" rx="20" ry="11" transform="rotate(20 -44 -16)" fill="#c8894a" ${o}/><ellipse cx="44" cy="-16" rx="20" ry="11" transform="rotate(-20 44 -16)" fill="#c8894a" ${o}/><ellipse rx="38" ry="44" fill="#c8894a" ${o}/><ellipse cy="20" rx="27" ry="21" fill="#fbe3c8"/>${dot(-14, -10)}${dot(14, -10)}<circle cy="12" r="12" fill="#e74c3c" ${o}/>${smile(0, 28, 16)}` },
      { id: 'scarf', to: [64, 20], svg: `<path d="M14 6 L30 52 L6 54 L0 8 Z" fill="#2e9d4f" ${o}/><rect x="-38" y="-12" width="76" height="24" rx="12" fill="#3fb564" ${o}/>` },
    ],
  },
  gingerbread: {
    name: 'Пряничный человечек',
    parts: [
      { id: 'legs', to: [0, 98], svg: `<path d="M-6 -38 L-44 44 M6 -38 L44 44" stroke="${INK}" stroke-width="50" stroke-linecap="round"/><path d="M-6 -38 L-44 44 M6 -38 L44 44" stroke="#c8894a" stroke-width="40" stroke-linecap="round"/><path d="M-56 26 q12 12 24 8 M56 26 q-12 12 -24 8" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>` },
      { id: 'armL', to: [-66, 8], svg: `<path d="M34 8 L-28 -8" stroke="${INK}" stroke-width="48" stroke-linecap="round"/><path d="M34 8 L-28 -8" stroke="#c8894a" stroke-width="38" stroke-linecap="round"/><path d="M-20 -22 q-8 14 -2 28" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>` },
      { id: 'armR', to: [66, 8], svg: `<path d="M-34 8 L28 -8" stroke="${INK}" stroke-width="48" stroke-linecap="round"/><path d="M-34 8 L28 -8" stroke="#c8894a" stroke-width="38" stroke-linecap="round"/><path d="M20 -22 q8 14 2 28" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>` },
      { id: 'body', to: [0, 28], svg: `<ellipse rx="48" ry="58" fill="#c8894a" ${o}/>${ball(0, -4, '#e74c3c')}${ball(0, 26, '#3fb564')}` },
      { id: 'head', to: [0, -74], svg: `<circle r="54" fill="#c8894a" ${o}/>${dot(-19, -8, 7)}${dot(19, -8, 7)}<path d="M-22 14 q22 24 44 0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-30 -36 q10 10 20 0 q10 -10 20 0 q10 10 20 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>` },
      { id: 'bow', to: [0, -22], svg: `<path d="M0 0 L-30 -17 L-30 17 Z M0 0 L30 -17 L30 17 Z" fill="#e74c3c" ${o}/><circle r="9" fill="#ffd54a" ${o}/>` },
    ],
  },
  sleigh: {
    name: 'Сани с подарками',
    parts: [
      { id: 'runners', to: [0, 98], svg: `<path d="M-108 0 H96 Q134 0 126 -34" stroke="${INK}" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M-108 0 H96 Q134 0 126 -34" stroke="#ffd54a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-62 -4 V-38 M56 -4 V-38" stroke="${INK}" stroke-width="10"/>` },
      { id: 'gift1', to: [-46, -34], svg: `<rect x="-38" y="-36" width="76" height="82" rx="8" fill="#5aa9e6" ${o}/><path d="M0 -36 V46 M-38 0 H38" stroke="#fff" stroke-width="11"/><path d="M0 -38 q-32 -32 -34 -6 q4 12 34 6 q32 -32 34 -6 q-4 12 -34 6" fill="#fff" ${o}/>` },
      { id: 'gift2', to: [34, -22], svg: `<rect x="-32" y="-28" width="64" height="66" rx="8" fill="#3fb564" ${o}/><path d="M0 -28 V38 M-32 4 H32" stroke="#ffd54a" stroke-width="10"/><path d="M0 -30 q-26 -28 -28 -6 q4 10 28 6 q26 -28 28 -6 q-4 10 -28 6" fill="#ffd54a" ${o}/>` },
      { id: 'body', to: [0, 34], svg: `<path d="M-116 -66 Q-86 -62 -80 -20 H66 Q92 -20 96 -48 Q124 -42 112 0 Q100 36 60 36 H-66 Q-112 36 -116 -66 Z" fill="#d63a3a" ${o}/><path d="M-84 10 H86" stroke="#ffd54a" stroke-width="8" stroke-linecap="round"/>` },
    ],
  },
};

const flake = [0, 60, 120]
  .map((a) => `<path d="M0 -33 V33 M-9 -26 L0 -17 L9 -26 M-9 26 L0 17 L9 26" transform="rotate(${a})"/>`)
  .join('');

export const NY_STICKERS = {
  nyflake: `<g fill="none" stroke="#2b6ca3" stroke-width="13" stroke-linecap="round" stroke-linejoin="round">${flake}</g><g fill="none" stroke="#bfe4ff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${flake}</g>`,
  nyball: `<circle cy="6" r="28" fill="#e74c3c" stroke="#8e2a20" stroke-width="5"/><path d="M-26 0 Q0 16 26 0" stroke="#ffd54a" stroke-width="7" fill="none"/><rect x="-8" y="-32" width="16" height="12" rx="3" fill="#ffd54a" stroke="#c99a00" stroke-width="4"/>`,
  nycane: `<g fill="none" stroke-linecap="round"><path d="M-10 34 V-12 Q-10 -32 8 -32 Q24 -32 24 -14" stroke="#8e2a20" stroke-width="21"/><path d="M-10 34 V-12 Q-10 -32 8 -32 Q24 -32 24 -14" stroke="#fff" stroke-width="13"/><path d="M-10 34 V-12 Q-10 -32 8 -32 Q24 -32 24 -14" stroke="#e74c3c" stroke-width="13" stroke-dasharray="9 16"/></g>`,
  nytree: `<path d="M0 -36 L18 -10 H10 L26 12 H-26 L-10 -10 H-18 Z" fill="#3fb564" stroke="#1e6b36" stroke-width="5" stroke-linejoin="round"/><rect x="-7" y="14" width="14" height="16" fill="#8a5a2b" stroke="#5d3a1a" stroke-width="4"/><circle cx="-6" cy="4" r="4" fill="#ffd54a"/><circle cx="8" cy="2" r="4" fill="#ff6b4a"/>`,
  nygift: `<rect x="-28" y="-16" width="56" height="48" rx="6" fill="#8a5cc2" stroke="#5d3a8a" stroke-width="5"/><path d="M0 -16 V32 M-28 6 H28" stroke="#ffd54a" stroke-width="8"/><path d="M0 -18 q-26 -24 -26 -4 q6 10 26 4 q26 -24 26 -4 q-6 10 -26 4" fill="#ffd54a" stroke="#c99a00" stroke-width="4"/>`,
  nystar: star(34, '#ffcc00'),
};

// Фантики новогодних яиц: [фон, волна].
export const NY_FOILS = [
  ['#d63a3a', '#fff'],
  ['#2e9d4f', '#ffd54a'],
  ['#3a7bd5', '#cfe8ff'],
];
