// Фигурки для крестиков-ноликов.
// Стёпина фигурка всегда на зелёном крестике, бабушкина — в фиолетовом нолике:
// их видно издалека и не перепутать, какой бы костюм ни выпал.
const INK = '#3b2a20';
const svg = (body) => `<svg viewBox="0 0 100 100" width="100%" height="100%">${body}</svg>`;

const CROSS = `<path d="M15 15 L85 85 M85 15 L15 85" stroke="#1d6e36" stroke-width="22" stroke-linecap="round"/>
  <path d="M15 15 L85 85 M85 15 L15 85" stroke="#4cc26a" stroke-width="15" stroke-linecap="round"/>`;
const RING = `<circle cx="50" cy="50" r="40" fill="#f3eafc" stroke="#553285" stroke-width="16"/>
  <circle cx="50" cy="50" r="40" fill="none" stroke="#a578dc" stroke-width="10"/>`;

/* ---------- лица ---------- */
const eyes = (y = 57) => `<circle cx="42" cy="${y}" r="3.6" fill="${INK}"/><circle cx="43.2" cy="${y - 1.2}" r="1.2" fill="#fff"/>
  <circle cx="58" cy="${y}" r="3.6" fill="${INK}"/><circle cx="59.2" cy="${y - 1.2}" r="1.2" fill="#fff"/>`;
const cheeks = `<circle cx="35" cy="65" r="3.8" fill="#f4a0a0" opacity=".65"/><circle cx="65" cy="65" r="3.8" fill="#f4a0a0" opacity=".65"/>`;
const smile = `<path d="M42 66 Q50 76 58 66 Z" fill="#fff" stroke="#9c3d3d" stroke-width="2" stroke-linejoin="round"/>`;

function styopa({ back = '', face = eyes(), hat = '', curls = true }) {
  const c = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f1d488" stroke="#c9a54e" stroke-width="1.6"/>`;
  const hair = [[27, 58], [26, 49], [30, 41], [37, 35], [46, 32], [55, 32], [64, 35], [70, 41], [74, 49], [73, 58]];
  return svg(`${CROSS}${back}${curls ? hair.map(([x, y]) => c(x, y)).join('') : ''}
    <circle cx="50" cy="58" r="22" fill="#ffe2c8" stroke="#c48a62" stroke-width="2.4"/>
    ${curls ? [[37, 42], [46, 38], [55, 38], [63, 42]].map(([x, y]) => c(x, y, 5.4)).join('') : ''}
    ${cheeks}${smile}${face}${hat}`);
}

function babushka({ back = '', face, hat = '' }) {
  const kind = `<path d="M37 58 q5 -5 10 0 M53 58 q5 -5 10 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
  return svg(`${RING}${back}
    <path d="M25 74 Q18 32 50 30 Q82 32 75 74 Q69 80 64 74 L64 58 L36 58 L36 74 Q31 80 25 74 Z" fill="#d9b27a" stroke="#a57c45" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="50" cy="58" r="22" fill="#f8d6b8" stroke="#b9805e" stroke-width="2.4"/>
    <path d="M28 57 Q28 36 50 34 Q71 36 72 53 Q64 43 51 45 Q39 48 33 43 Q32 51 28 57 Z" fill="#d9b27a" stroke="#a57c45" stroke-width="2" stroke-linejoin="round"/>
    ${cheeks}${smile}${face || kind}${hat}`);
}

const starPath = (cx, cy, r) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.45 : r;
    return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}`;
  }).join('') + 'Z';

/* ---------- живые крестики и нолики ---------- */
function crossMonster(c, line, face) {
  return svg(`<path d="M22 22 L78 78 M78 22 L22 78" stroke="${line}" stroke-width="36" stroke-linecap="round"/>
    <path d="M22 22 L78 78 M78 22 L22 78" stroke="${c}" stroke-width="29" stroke-linecap="round"/>
    <circle cx="17" cy="19" r="4" fill="#fff" opacity=".45"/><circle cx="73" cy="19" r="4" fill="#fff" opacity=".45"/>${face}`);
}
function ringMonster(c, line, face) {
  const sprinkles = [[50, 9, 0], [20, 22, 50], [80, 22, 130], [9, 52, 90], [91, 52, 90], [22, 80, 130], [78, 80, 40], [50, 92, 0]]
    .map(([x, y, a], i) => `<rect x="-5" y="-1.8" width="10" height="3.6" rx="1.8" transform="translate(${x},${y}) rotate(${a})" fill="${['#ffd54a', '#7be0ff', '#fff'][i % 3]}"/>`)
    .join('');
  return svg(`<circle cx="50" cy="50" r="32" fill="none" stroke="${line}" stroke-width="32"/>
    <circle cx="50" cy="50" r="32" fill="none" stroke="${c}" stroke-width="25"/>${sprinkles}${face}`);
}
const bigEye = (x, y, r, dx = 0, dy = 0) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="2.4"/><circle cx="${x + dx}" cy="${y + dy}" r="${r * 0.45}" fill="${INK}"/>`;

export const TTT_PIECES = {
  // Стёпа в костюмах
  sPirate: styopa({
    face: `<circle cx="42" cy="57" r="3.6" fill="${INK}"/><path d="M30 46 L72 56" stroke="${INK}" stroke-width="2.2"/><ellipse cx="59" cy="57" rx="7" ry="6.4" fill="${INK}"/>`,
    hat: `<path d="M26 47 Q28 24 50 24 Q72 24 74 47 Q50 37 26 47 Z" fill="#e74c3c" stroke="#8e2a20" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M73 45 l13 -5 l-5 9 l7 6 l-15 -3 z" fill="#e74c3c" stroke="#8e2a20" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="40" cy="34" r="2.6" fill="#fff"/><circle cx="51" cy="30" r="2.6" fill="#fff"/><circle cx="62" cy="35" r="2.6" fill="#fff"/>`,
  }),
  sAstro: styopa({
    back: '<circle cx="50" cy="55" r="34" fill="#f4f7fb" stroke="#6b7a8f" stroke-width="3"/><circle cx="50" cy="56" r="27" fill="#2c4a73"/>',
    hat: `<circle cx="50" cy="56" r="27" fill="#9fd4ff" opacity=".22"/><path d="M31 46 Q35 36 45 33" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M50 21 V10" stroke="#6b7a8f" stroke-width="3"/><circle cx="50" cy="8" r="4.5" fill="#e74c3c" stroke="#8e2a20" stroke-width="1.8"/>
      <rect x="11" y="48" width="9" height="16" rx="4" fill="#f39c12" stroke="#8a5a00" stroke-width="2"/><rect x="80" y="48" width="9" height="16" rx="4" fill="#f39c12" stroke="#8a5a00" stroke-width="2"/>`,
  }),
  sHero: styopa({
    back: '<path d="M22 96 Q28 74 50 76 Q72 74 78 96 Z" fill="#e74c3c" stroke="#8e2a20" stroke-width="2.4"/>',
    face: `<path d="M27 54 Q38 45 50 52 Q62 45 73 54 Q70 66 59 64 Q53 63 50 58 Q47 63 41 64 Q30 66 27 54 Z" fill="#2f6fe0" stroke="#17397a" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="41" cy="57" rx="5.6" ry="4.4" fill="#fff"/><ellipse cx="59" cy="57" rx="5.6" ry="4.4" fill="#fff"/><circle cx="42" cy="57" r="2.6" fill="${INK}"/><circle cx="60" cy="57" r="2.6" fill="${INK}"/>`,
    hat: `<path d="${starPath(50, 90, 9)}" fill="#ffd54a" stroke="#a87a00" stroke-width="1.6"/>`,
  }),
  sDino: styopa({
    curls: false,
    back: `<path d="M50 6 l8 13 l-16 0 z M28 13 l13 9 l-15 7 z M72 13 l-13 9 l15 7 z" fill="#ffb300" stroke="#8a5a00" stroke-width="2" stroke-linejoin="round"/>
      <path d="M18 62 Q14 18 50 17 Q86 18 82 62 Q80 88 50 88 Q20 88 18 62 Z" fill="#35b3a0" stroke="#14594f" stroke-width="2.8"/>`,
    hat: `<path d="M29 50 Q30 35 50 34 Q70 35 71 50 L66 44 L61 50 L55 43 L50 49 L45 43 L39 50 L34 44 Z" fill="#fff" stroke="#14594f" stroke-width="1.8" stroke-linejoin="round"/>
      ${bigEye(35, 27, 6, 1, 1)}${bigEye(65, 27, 6, -1, 1)}`,
  }),
  sKnight: styopa({
    curls: false,
    back: '<path d="M50 24 Q42 4 62 5 Q80 7 76 24 Q66 14 50 24 Z" fill="#e74c3c" stroke="#8e2a20" stroke-width="2.2"/><path d="M22 60 Q20 22 50 21 Q80 22 78 60 L76 84 L24 84 Z" fill="#b9c4d0" stroke="#4e5a68" stroke-width="2.8" stroke-linejoin="round"/>',
    hat: `<path d="M26 52 Q26 30 50 30 Q74 30 74 52 Q62 44 50 44 Q38 44 26 52 Z" fill="#dbe3ec" stroke="#4e5a68" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M36 40 h28 M50 31 v12" stroke="#4e5a68" stroke-width="2.4" stroke-linecap="round"/>`,
  }),
  // Бабушка в костюмах
  bQueen: babushka({
    hat: `<path d="M29 40 L25 14 L38 26 L50 9 L62 26 L75 14 L71 40 Q50 32 29 40 Z" fill="#ffd54a" stroke="#a87a00" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cx="50" cy="26" r="4" fill="#e74c3c"/><circle cx="36" cy="31" r="3" fill="#3fa9f5"/><circle cx="64" cy="31" r="3" fill="#3fa9f5"/>
      <circle cx="25" cy="13" r="3.4" fill="#fff" stroke="#a87a00" stroke-width="1.6"/><circle cx="50" cy="8" r="3.4" fill="#fff" stroke="#a87a00" stroke-width="1.6"/><circle cx="75" cy="13" r="3.4" fill="#fff" stroke="#a87a00" stroke-width="1.6"/>`,
  }),
  bWizard: babushka({
    hat: `<path d="M30 38 Q42 28 46 6 Q60 12 58 20 Q62 32 72 38 Z" fill="#2f55c4" stroke="#152a6b" stroke-width="2.6" stroke-linejoin="round"/>
      <ellipse cx="50" cy="39" rx="32" ry="6.5" fill="#2f55c4" stroke="#152a6b" stroke-width="2.6"/>
      <path d="${starPath(50, 27, 6)} ${starPath(62, 34, 3.4)} ${starPath(39, 34, 3)}" fill="#ffd54a"/>`,
  }),
  bChef: babushka({
    hat: `<path d="M33 40 L32 27 Q20 22 27 13 Q34 6 41 11 Q50 1 59 11 Q67 6 73 13 Q80 22 68 27 L67 40 Q50 34 33 40 Z" fill="#fff" stroke="#8a8f98" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M43 25 v8 M50 23 v9 M57 25 v8" stroke="#c3c8d0" stroke-width="2.2" stroke-linecap="round"/>`,
  }),
  bSnow: babushka({
    hat: `<path d="M22 46 Q28 10 50 6 Q72 10 78 46 Q50 30 22 46 Z" fill="#58c0f0" stroke="#1b6a94" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M50 13 V31 M42 17 L58 27 M58 17 L42 27" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="34" cy="32" r="2.8" fill="#fff"/><circle cx="66" cy="32" r="2.8" fill="#fff"/><path d="M24 44 Q50 30 76 44" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="1 5" stroke-linecap="round"/>`,
  }),
  bRock: babushka({
    face: `<path d="${starPath(40, 57, 11)} ${starPath(60, 57, 11)}" fill="#ff3d8b" stroke="#8a1246" stroke-width="2" stroke-linejoin="round"/><path d="M37 54 l3 3 M57 54 l3 3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
    hat: `<path d="M24 56 Q22 24 50 23 Q78 24 76 56" fill="none" stroke="#2b2b33" stroke-width="5"/>
      <rect x="17" y="50" width="12" height="20" rx="6" fill="#ffd54a" stroke="#2b2b33" stroke-width="2.6"/><rect x="71" y="50" width="12" height="20" rx="6" fill="#ffd54a" stroke="#2b2b33" stroke-width="2.6"/>`,
  }),
  // Живые крестики: оранжевые, красные, зелёные — рожица в середине
  xOne: crossMonster('#ff8a3d', '#9c4310', `${bigEye(50, 43, 12, 2, 2)}<path d="M38 60 Q50 74 62 60 Z" fill="#7a1f2a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M44 61 l3 5 l3 -5 M51 61 l3 5 l3 -5" fill="#fff"/>`),
  xTwins: crossMonster('#4cc26a', '#1d6e36', `${bigEye(41, 44, 8.5, 2, 2)}${bigEye(59, 44, 8.5, -2, 2)}<path d="M41 60 h18" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M47 60 h9 v7 a4.5 4.5 0 0 1 -9 0 z" fill="#f2788a" stroke="#b04a5a" stroke-width="1.8"/>`),
  xNinja: crossMonster('#f05545', '#8a1f14', `<path d="M27 38 h46 v16 h-46 z" fill="#2b2b33"/><path d="M34 44 l12 4 l-12 4 z M66 44 l-12 4 l12 4 z" fill="#fff"/><path d="M42 64 q8 5 16 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`),
  xThree: crossMonster('#f5c21b', '#8a6500', `${bigEye(35, 45, 6.5, 1, 1)}${bigEye(50, 38, 6.5, 0, 1)}${bigEye(65, 45, 6.5, -1, 1)}<path d="M38 58 q12 13 24 0" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`),
  // Живые нолики-пончики: розовые, голубые, фиолетовые — рожица выглядывает в дырку
  oSweet: ringMonster('#ff8fc0', '#a1306a', `<path d="M36 47 q5 -7 10 0 M54 47 q5 -7 10 0" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M42 56 q8 9 16 0" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`),
  oWow: ringMonster('#5fb8f5', '#1c5c94', `${bigEye(42, 45, 7.5, 0, 1)}${bigEye(58, 45, 7.5, 0, 1)}<ellipse cx="50" cy="60" rx="4" ry="5" fill="#7a1f2a" stroke="${INK}" stroke-width="2"/>`),
  oCool: ringMonster('#a578dc', '#553285', `<path d="M31 41 h38 v3 a9 8 0 0 1 -17 3 h-4 a9 8 0 0 1 -17 -3 z" fill="#1d1d1d"/><path d="M36 44 l5 -1 M56 44 l5 -1" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M42 59 q9 6 16 -2" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`),
  oSleepy: ringMonster('#8a93f0', '#373f9c', `<path d="M35 46 q6 5 11 0 M54 46 q6 5 11 0" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="50" cy="58" rx="4.5" ry="3.4" fill="#7a1f2a"/>`),
};

export const COSTUMES_S = ['sPirate', 'sAstro', 'sHero', 'sDino', 'sKnight'];
export const COSTUMES_B = ['bQueen', 'bWizard', 'bChef', 'bSnow', 'bRock'];
export const CROSSES = ['xOne', 'xTwins', 'xNinja', 'xThree'];
export const RINGS = ['oSweet', 'oWow', 'oCool', 'oSleepy'];
