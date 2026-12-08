// Все картинки нарисованы здесь же в SVG, без внешних файлов.

const OUT = '#3b2a20';

function hand(skin, line, sleeve, sleeveLine) {
  // Кончик пальца в точке (4,4): именно туда показывает указка.
  return `
  <g transform="translate(4,4) rotate(-45)">
    <rect x="-6" y="-2" width="12" height="36" rx="6" fill="${skin}" stroke="${line}" stroke-width="2.5"/>
  </g>
  <ellipse cx="34" cy="34" rx="15" ry="13" transform="rotate(45 34 34)" fill="${skin}" stroke="${line}" stroke-width="2.5"/>
  <path d="M40 24 q8 2 6 10 M28 42 q4 8 12 6" fill="none" stroke="${line}" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M38 50 l14 -14 l12 12 l-14 14 z" fill="${sleeve}" stroke="${sleeveLine}" stroke-width="2.5" stroke-linejoin="round"/>`;
}

export function grandmaPointer() {
  // Бабушка по фото: светлое каре с чёлкой набок, широкая улыбка, светлая кофта.
  const hair = '#d9b27a';
  const hairLine = '#a57c45';
  return `
<svg viewBox="0 0 120 125" width="100%" height="100%" aria-hidden="true">
  ${hand('#f6d0b1', '#b9805e', '#f6f1e6', '#b5ab98')}
  <path d="M47 104 Q38 48 80 44 Q122 48 113 104 Q106 112 99 104 L99 84 L61 84 L61 104 Q54 112 47 104 Z" fill="${hair}" stroke="${hairLine}" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="80" cy="84" r="29" fill="#f8d6b8" stroke="#b9805e" stroke-width="3"/>
  <path d="M51 84 Q50 56 80 53 Q108 55 110 78 Q100 64 82 67 Q66 70 58 64 Q56 74 51 84 Z" fill="${hair}" stroke="${hairLine}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M64 87 q6 -6 12 0 M84 87 q6 -6 12 0" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
  <path d="M63 79 q6 -3 12 -1 M85 78 q6 -2 12 1" fill="none" stroke="${hairLine}" stroke-width="2" stroke-linecap="round"/>
  <path d="M79 90 q2 4 -1 6" fill="none" stroke="#c98b6a" stroke-width="2" stroke-linecap="round"/>
  <circle cx="61" cy="97" r="5" fill="#f4a0a0" opacity="0.6"/>
  <circle cx="99" cy="97" r="5" fill="#f4a0a0" opacity="0.6"/>
  <path d="M67 99 Q80 114 93 99 Z" fill="#fff" stroke="#9c3d3d" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M69 101 Q80 104 91 101" fill="none" stroke="#e9b2b2" stroke-width="1.5"/>
</svg>`;
}

export function kidPointer() {
  // Стёпа по фото: светлые кудряшки, большие глаза, улыбка, полосатая футболка.
  const hair = '#f1d488';
  const hairLine = '#c9a54e';
  const curl = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hair}" stroke="${hairLine}" stroke-width="2"/>`;
  const back = [[55,86],[53,74],[57,62],[65,53],[76,48],[88,48],[99,53],[107,62],[111,74],[109,86]];
  const front = [[64,66,7],[75,61,7],[87,61,7],[98,66,7]];
  return `
<svg viewBox="0 0 120 125" width="100%" height="100%" aria-hidden="true">
  ${hand('#ffdcc0', '#c48a62', '#fff3b8', '#d9b84a')}
  <path d="M44 52 l8 -8 M48 56 l8 -8" stroke="#e8c84a" stroke-width="3"/>
  ${back.map(([x, y]) => curl(x, y)).join('')}
  <circle cx="82" cy="88" r="27" fill="#ffe2c8" stroke="#c48a62" stroke-width="3"/>
  ${front.map(([x, y, r]) => curl(x, y, r)).join('')}
  <circle cx="72" cy="88" r="4.5" fill="${OUT}"/><circle cx="73.5" cy="86.5" r="1.6" fill="#fff"/>
  <circle cx="92" cy="88" r="4.5" fill="${OUT}"/><circle cx="93.5" cy="86.5" r="1.6" fill="#fff"/>
  <circle cx="64" cy="98" r="4.5" fill="#f4a0a0" opacity="0.6"/>
  <circle cx="100" cy="98" r="4.5" fill="#f4a0a0" opacity="0.6"/>
  <path d="M72 100 Q82 112 92 100 Z" fill="#fff" stroke="#9c3d3d" stroke-width="2.5" stroke-linejoin="round"/>
</svg>`;
}

function catBase(fur, inner, stroke, face) {
  return `
<svg viewBox="0 0 100 100" width="100%" height="100%">
  <path d="M18 44 L26 10 L46 30 Z" fill="${fur}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M82 44 L74 10 L54 30 Z" fill="${fur}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M25 36 L28 20 L38 30 Z M75 36 L72 20 L62 30 Z" fill="${inner}"/>
  <ellipse cx="50" cy="60" rx="38" ry="32" fill="${fur}" stroke="${stroke}" stroke-width="3"/>
  <path d="M10 64 h18 M12 72 h16 M90 64 h-18 M88 72 h-16" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>
  ${face}
</svg>`;
}

const PIECES = {
  // «Кот в шоке»: огромные глаза, крошечные зрачки, рот буквой О, лапки у щёк.
  catShock: catBase('#f4a340', '#ffd2a8', '#8a4b12', `
    <circle cx="36" cy="52" r="13" fill="#fff" stroke="#8a4b12" stroke-width="3"/>
    <circle cx="64" cy="52" r="13" fill="#fff" stroke="#8a4b12" stroke-width="3"/>
    <circle cx="36" cy="52" r="3" fill="${OUT}"/>
    <circle cx="64" cy="52" r="3" fill="${OUT}"/>
    <ellipse cx="50" cy="66" rx="4" ry="3" fill="#e86a7a"/>
    <ellipse cx="50" cy="80" rx="6" ry="8" fill="#5a1f1f"/>
    <ellipse cx="17" cy="82" rx="9" ry="7" fill="#ffd2a8" stroke="#8a4b12" stroke-width="2.5"/>
    <ellipse cx="83" cy="82" rx="9" ry="7" fill="#ffd2a8" stroke="#8a4b12" stroke-width="2.5"/>`),
  // «Ворчливый кот»: прикрытые глаза, брови домиком вниз, рот подковой.
  catGrumpy: catBase('#b8b8c6', '#e6d3dc', '#4d4d5c', `
    <path d="M24 42 L44 50 M76 42 L56 50" stroke="#4d4d5c" stroke-width="4" stroke-linecap="round"/>
    <path d="M28 56 a9 9 0 0 0 18 0 z" fill="#fff" stroke="#4d4d5c" stroke-width="2.5"/>
    <path d="M54 56 a9 9 0 0 0 18 0 z" fill="#fff" stroke="#4d4d5c" stroke-width="2.5"/>
    <circle cx="37" cy="59" r="3" fill="${OUT}"/>
    <circle cx="63" cy="59" r="3" fill="${OUT}"/>
    <ellipse cx="50" cy="68" rx="4" ry="3" fill="#d46a8a"/>
    <path d="M38 84 Q50 72 62 84" fill="none" stroke="${OUT}" stroke-width="3.5" stroke-linecap="round"/>`),
  // Довольный кот: глаза-дужки, улыбка «w», румянец.
  catHappy: catBase('#f6e2b8', '#f7c6c6', '#8c6d3f', `
    <path d="M28 56 q8 -10 16 0 M56 56 q8 -10 16 0" fill="none" stroke="${OUT}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="26" cy="68" r="5" fill="#f4a0a0" opacity="0.7"/>
    <circle cx="74" cy="68" r="5" fill="#f4a0a0" opacity="0.7"/>
    <ellipse cx="50" cy="66" rx="4" ry="3" fill="#e86a7a"/>
    <path d="M40 74 q5 7 10 0 q5 7 10 0" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`),
  dog: `
<svg viewBox="0 0 100 100" width="100%" height="100%">
  <ellipse cx="18" cy="46" rx="11" ry="24" transform="rotate(18 18 46)" fill="#7a4a24" stroke="#4a2a10" stroke-width="3"/>
  <ellipse cx="82" cy="46" rx="11" ry="24" transform="rotate(-18 82 46)" fill="#7a4a24" stroke="#4a2a10" stroke-width="3"/>
  <ellipse cx="50" cy="54" rx="32" ry="34" fill="#c58b4e" stroke="#4a2a10" stroke-width="3"/>
  <ellipse cx="50" cy="72" rx="18" ry="14" fill="#f1d3ae"/>
  <circle cx="38" cy="50" r="5" fill="${OUT}"/><circle cx="39.5" cy="48.5" r="1.6" fill="#fff"/>
  <circle cx="62" cy="50" r="5" fill="${OUT}"/><circle cx="63.5" cy="48.5" r="1.6" fill="#fff"/>
  <ellipse cx="50" cy="64" rx="7" ry="5" fill="${OUT}"/>
  <path d="M42 74 q8 6 16 0" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
  <path d="M47 76 h8 v8 a4 4 0 0 1 -8 0 z" fill="#f2788a" stroke="#b04a5a" stroke-width="2"/>
</svg>`,
  // Хохочет до слёз.
  catLaugh: catBase('#f2b766', '#ffd9b0', '#8a5212', `
    <path d="M26 54 l10 -6 l-10 -6 M74 54 l-10 -6 l10 -6" fill="none" stroke="${OUT}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M22 58 q-4 10 0 14 q4 -4 0 -14 z M78 58 q-4 10 0 14 q4 -4 0 -14 z" fill="#7cc6ff" stroke="#3a8ad0" stroke-width="1.5"/>
    <ellipse cx="50" cy="62" rx="4" ry="3" fill="#e86a7a"/>
    <path d="M32 68 Q50 96 68 68 Z" fill="#7a1f2a" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M40 84 q10 8 20 0" fill="#f2788a"/>`),
  // Влюблённый: глаза-сердечки.
  catLove: catBase('#ffffff', '#ffc6d6', '#8a7080', `
    <path d="M36 60 l-9 -9 a5 5 0 0 1 9 -6 a5 5 0 0 1 9 6 z" fill="#ff3d6e" stroke="#a8123c" stroke-width="2"/>
    <path d="M64 60 l-9 -9 a5 5 0 0 1 9 -6 a5 5 0 0 1 9 6 z" fill="#ff3d6e" stroke="#a8123c" stroke-width="2"/>
    <circle cx="24" cy="70" r="5" fill="#ff9ab4" opacity="0.8"/><circle cx="76" cy="70" r="5" fill="#ff9ab4" opacity="0.8"/>
    <ellipse cx="50" cy="66" rx="4" ry="3" fill="#ff7a9a"/>
    <path d="M42 74 q8 8 16 0" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`),
  // Хитрый: полуприкрытые глаза, одна бровь вверх, ухмылка.
  catSly: catBase('#e8833a', '#ffc9a0', '#7a3a0a', `
    <path d="M26 44 L44 48 M56 42 L74 38" stroke="#7a3a0a" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M28 56 h16 a8 6 0 0 1 -16 0 z" fill="#c8f05a" stroke="#7a3a0a" stroke-width="2.5"/>
    <path d="M56 54 h16 a8 7 0 0 1 -16 0 z" fill="#c8f05a" stroke="#7a3a0a" stroke-width="2.5"/>
    <rect x="35" y="55" width="2.5" height="6" fill="${OUT}"/><rect x="63" y="53" width="2.5" height="7" fill="${OUT}"/>
    <ellipse cx="50" cy="66" rx="4" ry="3" fill="#d4566a"/>
    <path d="M38 76 Q54 82 64 70" fill="none" stroke="${OUT}" stroke-width="3.5" stroke-linecap="round"/>`),
  // Умоляющий: огромные блестящие глаза.
  catPlead: catBase('#9a9aa8', '#e8cfd8', '#40404c', `
    <circle cx="35" cy="56" r="12" fill="${OUT}"/><circle cx="65" cy="56" r="12" fill="${OUT}"/>
    <circle cx="39" cy="51" r="4.5" fill="#fff"/><circle cx="69" cy="51" r="4.5" fill="#fff"/>
    <circle cx="31" cy="61" r="2" fill="#fff"/><circle cx="61" cy="61" r="2" fill="#fff"/>
    <path d="M24 40 L42 44 M76 40 L58 44" stroke="#40404c" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="50" cy="70" rx="4" ry="3" fill="#e07a9a"/>
    <path d="M44 80 q6 -4 12 0" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`),
  // Сердитый: шипит, клыки.
  catAngry: catBase('#3d3d44', '#8a6a7a', '#111', `
    <path d="M24 44 L44 54 M76 44 L56 54" stroke="#ffd23d" stroke-width="4" stroke-linecap="round"/>
    <path d="M28 56 l14 4 l-14 4 z M72 56 l-14 4 l14 4 z" fill="#ffd23d"/>
    <ellipse cx="50" cy="68" rx="4" ry="3" fill="#e86a7a"/>
    <path d="M34 76 Q50 70 66 76 Q50 92 34 76 Z" fill="#7a1f2a" stroke="#111" stroke-width="2.5"/>
    <path d="M40 75 l3 7 l3 -7 M54 75 l3 7 l3 -7" fill="#fff"/>`),
  // Сонный: глаза-чёрточки и «Z».
  catSleepy: catBase('#f6d7a6', '#f7c6c6', '#8c6d3f', `
    <path d="M28 58 q8 5 16 0 M56 58 q8 5 16 0" fill="none" stroke="${OUT}" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="50" cy="66" rx="4" ry="3" fill="#e86a7a"/>
    <ellipse cx="50" cy="79" rx="4" ry="3" fill="#5a1f1f"/>
    <text x="70" y="22" font-size="18" font-weight="900" fill="#4a7ad0" font-family="sans-serif">Z</text>
    <text x="84" y="10" font-size="12" font-weight="900" fill="#4a7ad0" font-family="sans-serif">z</text>`),
  // Крутой: тёмные очки.
  catCool: catBase('#c9c9c9', '#f0d0d8', '#505050', `
    <path d="M22 50 h56 v4 h-2 a12 10 0 0 1 -24 0 h-4 a12 10 0 0 1 -24 0 h-2 z" fill="#1a1a1a"/>
    <path d="M30 52 l8 -2 M58 52 l8 -2" stroke="#fff" stroke-width="2" opacity="0.7"/>
    <ellipse cx="50" cy="68" rx="4" ry="3" fill="#e86a7a"/>
    <path d="M40 78 Q52 84 62 74" fill="none" stroke="${OUT}" stroke-width="3.5" stroke-linecap="round"/>`),
  // Дразнится: язык.
  catTongue: catBase('#f4a340', '#ffd2a8', '#8a4b12', `
    <path d="M28 54 l8 -6 l8 6" fill="none" stroke="${OUT}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="64" cy="52" r="6" fill="${OUT}"/><circle cx="66" cy="50" r="2" fill="#fff"/>
    <ellipse cx="50" cy="66" rx="4" ry="3" fill="#e86a7a"/>
    <path d="M38 74 h24" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
    <path d="M44 74 h12 v8 a6 6 0 0 1 -12 0 z" fill="#f2788a" stroke="#b04a5a" stroke-width="2"/>`),
  robotGreen: robot('#4cc26a', '#1d5a2c', `
    <path d="M30 50 q7 -10 14 0 M56 50 q7 -10 14 0" fill="none" stroke="${OUT}" stroke-width="4"/>
    <rect x="30" y="62" width="40" height="10" fill="#fff" stroke="#1d5a2c" stroke-width="2"/>
    <path d="M30 62 h40 v4 h-40 z" fill="#ffd54a"/>`),
  robotPurple: robot('#9b6ad6', '#3e2066', `
    <path d="M28 40 L44 46 M72 40 L56 46" stroke="#3e2066" stroke-width="4"/>
    <rect x="30" y="48" width="14" height="10" fill="#ff4d4d"/><rect x="56" y="48" width="14" height="10" fill="#ff4d4d"/>
    <path d="M34 72 h32" stroke="#3e2066" stroke-width="4"/><path d="M38 68 v8 M46 68 v8 M54 68 v8 M62 68 v8" stroke="#3e2066" stroke-width="2"/>`),
  robotGold: robot('#f2c230', '#7a5a00', `
    <circle cx="37" cy="50" r="9" fill="#fff" stroke="#7a5a00" stroke-width="2.5"/><circle cx="63" cy="50" r="9" fill="#fff" stroke="#7a5a00" stroke-width="2.5"/>
    <circle cx="37" cy="50" r="2" fill="${OUT}"/><circle cx="63" cy="50" r="2" fill="${OUT}"/>
    <ellipse cx="50" cy="72" rx="6" ry="6" fill="#5a1f1f"/>`),
  robotBlue: robot('#4a90e2', '#1f3f6b', `
    <rect x="30" y="42" width="14" height="14" fill="#fff"/><rect x="56" y="42" width="14" height="14" fill="#fff"/>
    <rect x="36" y="46" width="6" height="6" fill="${OUT}"/><rect x="58" y="46" width="6" height="6" fill="${OUT}"/>
    <rect x="34" y="64" width="32" height="6" fill="#ffd54a"/>
    <rect x="38" y="64" width="4" height="6" fill="#1f3f6b"/><rect x="48" y="64" width="4" height="6" fill="#1f3f6b"/><rect x="58" y="64" width="4" height="6" fill="#1f3f6b"/>`),
  robotOrange: robot('#f08a24', '#7a3c00', `
    <rect x="30" y="38" width="22" height="22" fill="#fff"/>
    <rect x="38" y="46" width="8" height="8" fill="${OUT}"/>
    <rect x="58" y="44" width="12" height="8" fill="#fff"/>
    <rect x="62" y="46" width="4" height="4" fill="${OUT}"/>
    <rect x="32" y="66" width="36" height="5" fill="#7a3c00"/>
    <rect x="32" y="62" width="5" height="5" fill="#7a3c00"/><rect x="63" y="62" width="5" height="5" fill="#7a3c00"/>`),
};

function robot(body, stroke, face) {
  return `
<svg viewBox="0 0 100 100" width="100%" height="100%">
  <line x1="50" y1="24" x2="50" y2="10" stroke="${stroke}" stroke-width="4"/>
  <rect x="44" y="4" width="12" height="10" fill="#e74c3c" stroke="${stroke}" stroke-width="2.5"/>
  <rect x="10" y="42" width="10" height="20" fill="${body}" stroke="${stroke}" stroke-width="3"/>
  <rect x="80" y="42" width="10" height="20" fill="${body}" stroke="${stroke}" stroke-width="3"/>
  <rect x="18" y="24" width="64" height="62" fill="${body}" stroke="${stroke}" stroke-width="3.5"/>
  <rect x="24" y="30" width="52" height="50" fill="none" stroke="${stroke}" stroke-width="1.5" opacity="0.35"/>
  ${face}
</svg>`;
}


/* ---------- Кубические герои (в духе игр из кубиков, рисунок свой) ---------- */
// Голова из пикселей 10×10. Буквы — цвета из палитры, точка — пусто.
function pixels(rows, pal) {
  let out = '';
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (pal[ch]) out += `<rect x="${x * 10}" y="${y * 10}" width="10.4" height="10.4" fill="${pal[ch]}"/>`;
    }),
  );
  return `<svg viewBox="-4 -4 108 108" width="100%" height="100%" shape-rendering="crispEdges">
  <rect x="-3" y="-3" width="106" height="106" fill="#3b2a20" opacity=".85"/>${out}
  <rect x="0" y="0" width="100" height="100" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2"/></svg>`;
}
// Лица: строки 4–9 головы (глаза, нос, щёки, рот).
const HERO_FACES = {
  smile: ['wb....bw', '...nn...', 'p......p', '.m....m.', '..mmmm..'],
  laugh: ['wb....bw', '...nn...', 'p.mmmm.p', '.mttttm.', '..mmmm..'],
  wink: ['wb....ee', '...nn...', 'p......p', '.m....m.', '..mmmm..'],
  wow: ['bw....wb', '...nn...', 'p..mm..p', '...mm...', '........'],
  cool: ['gggggggg', 'g.gn.g..', 'p......p', '..mmmm..', '........'],
};
const skin = { k: '#f6cba4', n: '#e2a982', p: '#f2a09a', w: '#ffffff', b: '#3d7ad6', e: '#3b2a20', m: '#8f3a2a', t: '#ffffff', g: '#1d1d1d' };
// Стёпа: светлые кудряшки — светлые и тёмные пиксели вперемешку.
function heroStyopa(face) {
  const top = ['hHhHHhHhHh', 'HhHhHHhHhH', 'hHkHhkHkHh', 'Hkkkkkkkkh'];
  const rows = top.concat(HERO_FACES[face].map((r) => 'k' + r + 'k'));
  rows.push('kkkkkkkkkk');
  rows[4] = 'h' + rows[4].slice(1, 9) + 'H';
  return pixels(rows.map((r) => r.replace(/\./g, 'k')), { ...skin, H: '#f6dc84', h: '#d8b24a' });
}
// Бабушка: каре светло-русое, чёлка набок, волосы до подбородка.
function heroBabushka(face) {
  const top = ['.HHHHHHHH.', 'HHHHHHHHhH', 'HhHHHHkkkH', 'Hkkkkkkkkh'];
  const rows = top.concat(HERO_FACES[face].map((r) => 'k' + r + 'k'));
  rows.push('.kkkkkkkk.');
  for (let y = 4; y <= 8; y++) rows[y] = (y % 2 ? 'h' : 'H') + rows[y].slice(1, 9) + (y % 2 ? 'H' : 'h');
  return pixels(rows.map((r) => r.replace(/\./g, 'k')).map((r, y) => (y === 0 || y === 9 ? '.' + r.slice(1, 9) + '.' : r)), {
    ...skin, H: '#cfa56b', h: '#a97c44',
  });
}
export const HERO_S = Object.keys(HERO_FACES).map((f) => `heroS_${f}`);
export const HERO_B = Object.keys(HERO_FACES).map((f) => `heroB_${f}`);
Object.keys(HERO_FACES).forEach((f) => {
  PIECES[`heroS_${f}`] = heroStyopa(f);
  PIECES[`heroB_${f}`] = heroBabushka(f);
});

export const CATS = ['catShock', 'catGrumpy', 'catHappy', 'catLaugh', 'catLove', 'catSly', 'catPlead', 'catAngry', 'catSleepy', 'catCool', 'catTongue'];
export const ROBOTS = ['robotBlue', 'robotOrange', 'robotGreen', 'robotPurple', 'robotGold'];
// Режимы: каждый новый раунд берём новую пару рожиц из пула.
export const PIECE_SETS = {
  memecats: { name: 'Коты', s: 'catShock', b: 'catGrumpy' },
  heroes: { name: 'Стёпа и бабушка из кубиков', s: 'heroS_smile', b: 'heroB_smile' },
  robots: { name: 'Роботы', s: 'robotGreen', b: 'robotPurple' },
};

export function piece(name) {
  return PIECES[name] || '';
}

export const ICONS = {
  ttt: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <path d="M36 10 V90 M64 10 V90 M10 36 H90 M10 64 H90" stroke="#6b4b8a" stroke-width="5" stroke-linecap="round"/>
    <g transform="translate(10,10) scale(0.24)">${inner(PIECES.catShock)}</g>
    <g transform="translate(38,38) scale(0.24)">${inner(PIECES.dog)}</g>
    <g transform="translate(66,66) scale(0.24)">${inner(PIECES.catShock)}</g>
    <g transform="translate(66,10) scale(0.24)">${inner(PIECES.robotBlue)}</g>
  </svg>`,
  letters: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <rect x="8" y="12" width="38" height="38" rx="8" fill="#ffd54a" stroke="#b38b00" stroke-width="3"/>
    <rect x="54" y="12" width="38" height="38" rx="8" fill="#8fd18f" stroke="#2e7d32" stroke-width="3"/>
    <rect x="8" y="56" width="38" height="38" rx="8" fill="#9cc7f5" stroke="#1f5fa8" stroke-width="3"/>
    <rect x="54" y="56" width="38" height="38" rx="8" fill="#f5a9b8" stroke="#a83a52" stroke-width="3"/>
    <text x="27" y="42" font-size="28" font-weight="800" text-anchor="middle" fill="#3b2a20" font-family="Arial">А</text>
    <text x="73" y="42" font-size="28" font-weight="800" text-anchor="middle" fill="#3b2a20" font-family="Arial">М</text>
    <text x="27" y="86" font-size="28" font-weight="800" text-anchor="middle" fill="#3b2a20" font-family="Arial">О</text>
    <text x="73" y="86" font-size="28" font-weight="800" text-anchor="middle" fill="#3b2a20" font-family="Arial">С</text>
  </svg>`,
  makeword: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <text x="50" y="44" font-size="38" text-anchor="middle">🐱</text>
    <rect x="8" y="58" width="26" height="30" rx="6" fill="#ffd54a" stroke="#b38b00" stroke-width="3"/>
    <rect x="37" y="58" width="26" height="30" rx="6" fill="#8fd18f" stroke="#2e7d32" stroke-width="3"/>
    <rect x="66" y="58" width="26" height="30" rx="6" fill="#9cc7f5" stroke="#1f5fa8" stroke-width="3"/>
    <text x="21" y="81" font-size="20" font-weight="800" text-anchor="middle" fill="#3b2a20" font-family="Arial">К</text>
    <text x="50" y="81" font-size="20" font-weight="800" text-anchor="middle" fill="#3b2a20" font-family="Arial">О</text>
    <text x="79" y="81" font-size="20" font-weight="800" text-anchor="middle" fill="#3b2a20" font-family="Arial">Т</text>
  </svg>`,
  sea: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <rect x="8" y="8" width="84" height="84" rx="8" fill="#cfe8ff" stroke="#1f5fa8" stroke-width="3"/>
    <path d="M36 8 V92 M64 8 V92 M8 36 H92 M8 64 H92" stroke="#1f5fa8" stroke-width="2" opacity=".5"/>
    <rect x="12" y="40" width="48" height="20" rx="9" fill="#6b7a8f" stroke="#3b4658" stroke-width="3"/>
    <text x="78" y="28" font-size="20" text-anchor="middle">💥</text>
    <circle cx="78" cy="78" r="4" fill="#1f5fa8"/>
  </svg>`,
  maze: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <rect x="10" y="10" width="80" height="80" fill="#fffdf6" stroke="#6b4b8a" stroke-width="4"/>
    <path d="M30 10 V70 M50 30 V90 M70 10 V70 M10 50 H30 M70 50 H90" stroke="#6b4b8a" stroke-width="4" fill="none"/>
    <polyline points="20,20 20,80 40,80 40,20 60,20 60,80 80,80" fill="none" stroke="#2e9d4f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>
  </svg>`,
  sudoku: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <rect x="10" y="10" width="80" height="80" rx="6" fill="#fff" stroke="#6b4b8a" stroke-width="4"/>
    <path d="M30 10 V90 M70 10 V90 M10 30 H90 M10 70 H90" stroke="#c9b8dd" stroke-width="2"/>
    <path d="M50 10 V90 M10 50 H90" stroke="#6b4b8a" stroke-width="4"/>
    <g font-family="Arial" font-weight="800" font-size="15" text-anchor="middle" fill="#3b2a20">
      <text x="20" y="26">1</text><text x="60" y="26">3</text><text x="40" y="46">4</text><text x="80" y="66">2</text><text x="20" y="86" fill="#3b82f6">2</text><text x="60" y="86">4</text>
    </g>
  </svg>`,
  patterns: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <g transform="translate(18 34) scale(.3)"><path d="M0 -44 L34 -6 L14 -6 L14 40 L-14 40 L-14 -6 L-34 -6 Z" fill="#e74c3c"/></g>
    <g transform="translate(50 34) rotate(90) scale(.3)"><path d="M0 -44 L34 -6 L14 -6 L14 40 L-14 40 L-14 -6 L-34 -6 Z" fill="#e74c3c"/></g>
    <g transform="translate(82 34) rotate(180) scale(.3)"><path d="M0 -44 L34 -6 L14 -6 L14 40 L-14 40 L-14 -6 L-34 -6 Z" fill="#e74c3c"/></g>
    <rect x="34" y="56" width="32" height="32" rx="6" fill="#fff" stroke="#6b4b8a" stroke-width="3" stroke-dasharray="5 4"/>
    <text x="50" y="80" font-size="22" font-weight="800" text-anchor="middle" fill="#6b4b8a" font-family="Arial">?</text>
  </svg>`,
  oddone: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <text x="28" y="42" font-size="30" text-anchor="middle">🍎</text>
    <text x="72" y="42" font-size="30" text-anchor="middle">🍐</text>
    <text x="28" y="86" font-size="30" text-anchor="middle">🍌</text>
    <text x="72" y="86" font-size="30" text-anchor="middle">🚗</text>
    <circle cx="72" cy="76" r="20" fill="none" stroke="#e74c3c" stroke-width="4"/>
  </svg>`,
  mahjong: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <rect x="14" y="22" width="34" height="46" rx="6" fill="#fffaf0" stroke="#8a6d3b" stroke-width="3"/>
    <rect x="30" y="34" width="34" height="46" rx="6" fill="#fffaf0" stroke="#8a6d3b" stroke-width="3"/>
    <rect x="46" y="16" width="34" height="46" rx="6" fill="#fffaf0" stroke="#8a6d3b" stroke-width="3"/>
    <text x="63" y="48" font-size="24" font-weight="800" text-anchor="middle" fill="#c0392b" font-family="Arial">Б</text>
    <text x="47" y="66" font-size="24" font-weight="800" text-anchor="middle" fill="#1f5fa8" font-family="Arial">Ж</text>
  </svg>`,
};

function inner(svg) {
  return svg.replace(/^\s*<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
}
