// Все картинки нарисованы здесь же в SVG, без внешних файлов.

const OUT = '#3b2a20';

export function grandmaPointer() {
  // Кончик пальца в точке (4,4): именно туда показывает бабушка.
  return `
<svg viewBox="0 0 120 125" width="100%" height="100%" aria-hidden="true">
  <g transform="translate(4,4) rotate(-45)">
    <rect x="-6" y="-2" width="12" height="36" rx="6" fill="#f5c9a6" stroke="#b9805e" stroke-width="2.5"/>
  </g>
  <ellipse cx="34" cy="34" rx="15" ry="13" transform="rotate(45 34 34)" fill="#f5c9a6" stroke="#b9805e" stroke-width="2.5"/>
  <path d="M40 24 q8 2 6 10 M28 42 q4 8 12 6" fill="none" stroke="#b9805e" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M38 50 l14 -14 l10 10 l-14 14 z" fill="#b48ad6" stroke="#6b4b8a" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="82" cy="50" r="11" fill="#dcdce4" stroke="#8d8d99" stroke-width="2.5"/>
  <circle cx="82" cy="84" r="30" fill="#f8d4b6" stroke="#b9805e" stroke-width="3"/>
  <path d="M52 82 q0 -30 30 -30 q30 0 30 30 q-6 -16 -30 -18 q-24 2 -30 18 z" fill="#dcdce4" stroke="#8d8d99" stroke-width="2.5"/>
  <circle cx="71" cy="86" r="8" fill="#fff" fill-opacity="0.5" stroke="#6b4b8a" stroke-width="2.5"/>
  <circle cx="93" cy="86" r="8" fill="#fff" fill-opacity="0.5" stroke="#6b4b8a" stroke-width="2.5"/>
  <path d="M79 86 h6" stroke="#6b4b8a" stroke-width="2.5"/>
  <circle cx="71" cy="87" r="2.5" fill="${OUT}"/>
  <circle cx="93" cy="87" r="2.5" fill="${OUT}"/>
  <circle cx="64" cy="99" r="4.5" fill="#f4a0a0" opacity="0.7"/>
  <circle cx="100" cy="99" r="4.5" fill="#f4a0a0" opacity="0.7"/>
  <path d="M73 101 q9 8 18 0" fill="none" stroke="${OUT}" stroke-width="2.5" stroke-linecap="round"/>
</svg>`;
}

export function kidPointer() {
  return `
<svg viewBox="0 0 120 125" width="100%" height="100%" aria-hidden="true">
  <g transform="translate(4,4) rotate(-45)">
    <rect x="-6" y="-2" width="12" height="32" rx="6" fill="#ffd9b8" stroke="#c48a62" stroke-width="2.5"/>
  </g>
  <ellipse cx="32" cy="32" rx="14" ry="12" transform="rotate(45 32 32)" fill="#ffd9b8" stroke="#c48a62" stroke-width="2.5"/>
  <path d="M36 48 l12 -12 l10 10 l-12 12 z" fill="#4caf50" stroke="#2e7d32" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="82" cy="84" r="28" fill="#ffe0c4" stroke="#c48a62" stroke-width="3"/>
  <path d="M54 80 l4 -16 l6 8 l4 -14 l6 10 l6 -12 l5 12 l7 -9 l3 13 l6 -5 l2 13 q-12 -10 -28 -9 q-16 0 -21 9 z" fill="#8a5a2b" stroke="#5c3a19" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="72" cy="88" r="3.5" fill="${OUT}"/>
  <circle cx="92" cy="88" r="3.5" fill="${OUT}"/>
  <path d="M72 99 q10 9 20 0" fill="#fff" stroke="${OUT}" stroke-width="2.5" stroke-linecap="round"/>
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

export const PIECE_SETS = {
  memecats: { name: 'Смешные коты', s: 'catShock', b: 'catGrumpy' },
  catdog: { name: 'Кот и собака', s: 'catHappy', b: 'dog' },
  robots: { name: 'Роботы', s: 'robotBlue', b: 'robotOrange' },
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
