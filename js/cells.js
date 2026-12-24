// Клетки для «Закономерностей». Клетка — простой объект, чтобы его можно было хранить в комнате.
// Без поля t это обычная фигура из figures.js, остальные виды описаны ниже.
import { COLORS, figureSvg } from './figures.js';
import { picture } from './pictures.js';

const LINE = '#4a3527';
const svg = (body, box = '0 0 100 100') => `<svg viewBox="${box}" width="100%" height="100%">${body}</svg>`;
const outlined = (body) => svg(`<g stroke="${LINE}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g>`);

const LETTER = { r: COLORS.red, b: COLORS.blue, g: COLORS.green, y: COLORS.yellow, p: COLORS.purple };

/* ---------- коврики: рисунок на всё поле 160×100 ---------- */
export const RUG_HOLE = { x: 96, y: 40, s: 40 };
const steps = (from, to, by) => Array.from({ length: Math.ceil((to - from) / by) }, (_, i) => from + i * by);
const RUGS = {
  v: () => steps(0, 160, 20).map((x) => `<rect x="${x}" width="10" height="100"/>`).join(''),
  h: () => steps(0, 100, 20).map((y) => `<rect y="${y}" width="160" height="10"/>`).join(''),
  d: () => steps(-120, 180, 24).map((x) => `<path d="M${x} 100 l100 -100 h12 l-100 100 Z"/>`).join(''),
  u: () => steps(-120, 180, 24).map((x) => `<path d="M${x} 0 l100 100 h12 l-100 -100 Z"/>`).join(''),
  c: () => steps(0, 160, 20).flatMap((x) => steps(0, 100, 20).map((y) => `<rect x="${x + ((y / 20) % 2) * 10 - 0}" y="${y}" width="10" height="10"/><rect x="${x + 10 - ((y / 20) % 2) * 10}" y="${y + 10}" width="10" height="10"/>`)).join(''),
  o: () => steps(8, 160, 20).flatMap((x) => steps(10, 100, 20).map((y) => `<circle cx="${x}" cy="${y}" r="6"/>`)).join(''),
  z: () => steps(-10, 110, 20).map((y) => `<path d="M-4 ${y} ${steps(0, 9, 1).map((i) => `l10 10 l10 -10`).join(' ')}" fill="none" class="z"/>`).join(''),
  r: () => steps(10, 190, 20).reverse().map((q) => `<circle cx="60" cy="100" r="${q}" fill="none" class="z"/>`).join(''),
};
export const RUG_KINDS = Object.keys(RUGS);
export function rugSvg(c, whole) {
  const body = `<rect width="160" height="100" fill="${COLORS[c.c1]}" fill-opacity=".28"/><rect width="160" height="100" fill="#fff" fill-opacity=".4"/>
    <g fill="${COLORS[c.c2]}" class="rug-ink" style="--ink:${COLORS[c.c2]}">${RUGS[c.k]()}</g>`;
  const h = RUG_HOLE;
  return svg(body, whole ? '0 0 160 100' : `${h.x} ${h.y} ${h.s} ${h.s}`);
}

/* ---------- картинки, которые достраиваются по частям ---------- */
const HOUSE = {
  w: '<rect x="22" y="46" width="56" height="46" fill="#ffe2ae"/>',
  c: '<rect x="62" y="12" width="11" height="24" fill="#b5543c"/>',
  r: '<path d="M10 48 L50 14 L90 48 Z" fill="#e0503c"/>',
  d: '<rect x="54" y="62" width="16" height="30" fill="#8a5a34"/>',
  o: '<rect x="30" y="58" width="17" height="17" fill="#9cd0f5"/><path d="M38.5 58 V75 M30 66.5 H47" fill="none"/>',
};
const FACE = {
  h: '<circle cx="50" cy="56" r="36" fill="#ffd93b"/>',
  e: '<g stroke="none" fill="#2b1d14"><circle cx="37" cy="50" r="5"/><circle cx="63" cy="50" r="5"/></g>',
  n: '<circle cx="50" cy="61" r="4.5" fill="#f08a3c"/>',
  m: '<path d="M33 70 Q50 88 67 70" fill="none"/>',
  k: '<path d="M22 26 H78 M34 26 L37 5 H63 L66 26 Z" fill="#5aa9e6"/>',
};
const parts = (set, s) => outlined(Object.keys(set).filter((k) => s.includes(k)).map((k) => set[k]).join(''));

/* ---------- истории: что было сначала, что потом ---------- */
const crown = (fill, extra = '') => `<path d="M43 94 Q46 74 45 56 H55 Q54 74 57 94 Z" fill="#8a5a34"/>${fill ? `<circle cx="50" cy="36" r="30" fill="${fill}"/>` : '<path d="M50 60 L50 14 M50 48 L28 26 M50 42 L72 20 M39 37 L38 18 M61 31 L76 36" fill="none" stroke="#8a5a34" stroke-width="5"/>'}${extra}`;
const spots = (color, r = 4) => [[36, 26], [56, 20], [66, 38], [46, 42], [32, 44], [56, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke-width="1.5"/>`).join('');
const SCENES = {
  // свеча: n — сколько осталось (4…1)
  candle: (n) => {
    const top = 88 - n * 14;
    return `<path d="M50 ${top} V${top - 7}" fill="none"/><path d="M50 ${top - 26} Q60 ${top - 13} 50 ${top - 6} Q40 ${top - 13} 50 ${top - 26} Z" fill="#ffb02e"/><rect x="39" y="${top}" width="22" height="${88 - top}" fill="#fff3dd"/><ellipse cx="50" cy="89" rx="28" ry="6" fill="#5aa9e6"/>`;
  },
  // стакан сока: n — сколько налито (0…4)
  glass: (n) => `<path d="M24 12 H76 L70 92 H30 Z" fill="#fff"/>${n ? `<path d="M${30 - (n * 18 * 6) / 80} ${92 - n * 18} H${70 + (n * 18 * 6) / 80} L70 92 H30 Z" fill="#ffa22e"/>` : ''}`,
  // дерево: зима, весна, лето, осень
  tree: (n) => [
    crown('', '<path d="M8 94 Q30 84 50 92 Q72 84 92 94 Z" fill="#fff"/>'),
    crown('#b7e08a', spots('#ffb3cf', 5)),
    crown('#3f9e4d', spots('#e8402f')),
    crown('#f0912f', '<path d="M22 92 l6 -4 l5 5 Z M70 90 l7 -3 l3 6 Z" fill="#f0912f" stroke-width="1.5"/>'),
  ][n],
  // цветок растёт: зёрнышко, росток, бутон, цветок
  plant: (n) =>
    `<path d="M10 78 Q50 68 90 78 V94 H10 Z" fill="#8a5a34"/>${n === 0 ? '<ellipse cx="50" cy="84" rx="7" ry="4.5" fill="#ffd54a"/>' : ''}
    ${n > 0 ? `<path d="M50 76 V${[0, 58, 42, 34][n]}" fill="none" stroke="#3f8f4d" stroke-width="5"/><path d="M50 66 Q34 64 30 52 Q46 52 50 66 Q54 52 70 52 Q66 64 50 66 Z" fill="#58b368"/>` : ''}
    ${n === 2 ? '<path d="M50 44 Q36 32 50 18 Q64 32 50 44 Z" fill="#e63f74"/>' : ''}
    ${n === 3 ? `${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="50" cy="14" rx="8" ry="11" fill="#f2708f" transform="rotate(${a} 50 28)"/>`).join('')}<circle cx="50" cy="28" r="8" fill="#ffd54a"/>` : ''}`,
};

/* ---------- линии, которые накладываются друг на друга ---------- */
const GLYPHS = {
  o: '<circle cx="50" cy="50" r="36"/>',
  s: '<rect x="30" y="30" width="40" height="40"/>',
  v: '<path d="M50 6 V94"/>',
  h: '<path d="M6 50 H94"/>',
  x: '<path d="M16 16 L84 84"/>',
  y: '<path d="M84 16 L16 84"/>',
  t: '<circle cx="50" cy="50" r="7" fill="#6b4b8a"/>',
};
export const GLYPH_KEYS = Object.keys(GLYPHS);

const polygon = (n, color) => {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (n % 2 ? 0 : Math.PI / n) + (i * 2 * Math.PI) / n;
    return `${(50 + 42 * Math.cos(a)).toFixed(1)},${(50 + 42 * Math.sin(a)).toFixed(1)}`;
  });
  return `<polygon points="${pts.join(' ')}" fill="${COLORS[color]}" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>`;
};

const DRAW = {
  // картинка к слову: half — только левая или правая половина, sil — тень, flip — зеркально
  pic: (c) => `<div class="cell-pic ${c.sil ? 'sil' : ''} ${c.half ? `half-${c.half}` : ''} ${c.flip ? 'flip' : ''}">${picture(c.w) || ''}</div>`,
  // сетка n×n, d — буквы цветов по клеткам, точка — пусто
  grid: (c) => {
    const s = 96 / c.n;
    return svg(c.d.split('').map((l, i) => `<rect x="${2 + (i % c.n) * s}" y="${2 + Math.floor(i / c.n) * s}" width="${s}" height="${s}" fill="${LETTER[l] || '#fff'}" stroke="#b9a88f" stroke-width="2"/>`).join(''));
  },
  // фигура в фигуре
  nest: (c) => `<div class="cell-nest">${figureSvg({ shape: c.a, color: c.ca, fill: 'empty' })}<div>${figureSvg({ shape: c.b, color: c.cb })}</div></div>`,
  house: (c) => parts(HOUSE, c.s),
  face: (c) => parts(FACE, c.s),
  scene: (c) => outlined(SCENES[c.k](c.n)),
  over: (c) => svg(`<g fill="none" stroke="#6b4b8a" stroke-width="8" stroke-linecap="round">${c.s.split('').map((k) => GLYPHS[k]).join('')}</g>`),
  poly: (c) => svg(polygon(c.n, c.color)),
  rug: (c) => rugSvg(c, false),
};

export const cellHtml = (c) => (c.t ? DRAW[c.t]?.(c) || '' : figureSvg(c));

// Одинаковые клетки дают одинаковую строку, в каком бы порядке ни шли поля.
export const cellKey = (c) => JSON.stringify(Object.keys(c).sort().map((k) => [k, c[k]]));
