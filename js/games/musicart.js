// Звери для музыкальной игры: мордочки 100×100. У каждой два рта — закрытый (m-shut) и поющий (m-open).
const O = '#3b2a20';

const eyes = (x1, x2, y, r = 5) =>
  [x1, x2].map((x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${O}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff"/>`).join('');
const blush = (x1, x2, y) =>
  [x1, x2].map((x) => `<circle cx="${x}" cy="${y}" r="5" fill="#f4a0a0" opacity=".6"/>`).join('');
const mouth = (y, ry = 9, rx = 9) => `
  <path class="m-shut" d="M${50 - rx} ${y - 3} q${rx} 8 ${rx * 2} 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
  <g class="m-open"><ellipse cx="50" cy="${y + 2}" rx="${rx}" ry="${ry}" fill="#7a1f2a" stroke="${O}" stroke-width="2.5"/>
  <ellipse cx="50" cy="${y + ry * 0.55}" rx="${rx * 0.6}" ry="${ry * 0.35}" fill="#f2788a"/></g>`;

const FACES = {
  cow: `
    <path d="M26 24 Q14 20 16 6 Q26 10 34 18 Z M74 24 Q86 20 84 6 Q74 10 66 18 Z" fill="#f3e3bd" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="14" cy="38" rx="13" ry="8" transform="rotate(18 14 38)" fill="#fff" stroke="${O}" stroke-width="3"/>
    <ellipse cx="86" cy="38" rx="13" ry="8" transform="rotate(-18 86 38)" fill="#6b4a3a" stroke="${O}" stroke-width="3"/>
    <path d="M24 40 Q24 14 50 14 Q76 14 76 40 L74 68 Q70 92 50 92 Q30 92 26 68 Z" fill="#fff" stroke="${O}" stroke-width="3"/>
    <path d="M54 15.5 Q75 17 74.5 42 L73.5 54 Q56 54 56 38 Q56 26 54 15.5 Z" fill="#6b4a3a"/>
    <circle cx="65" cy="42" r="8" fill="#fff"/>${eyes(36, 65, 42)}
    <ellipse cx="50" cy="74" rx="27" ry="19" fill="#f7bcb4" stroke="${O}" stroke-width="3"/>
    <ellipse cx="40" cy="66" rx="3.5" ry="4.5" fill="#a8564e"/><ellipse cx="60" cy="66" rx="3.5" ry="4.5" fill="#a8564e"/>${mouth(80, 7, 9)}`,
  pig: `
    <path d="M18 40 L16 12 L42 24 Z M82 40 L84 12 L58 24 Z" fill="#f48fa6" stroke="#a8485f" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="50" cy="56" rx="38" ry="35" fill="#ffb9c8" stroke="#a8485f" stroke-width="3"/>${eyes(32, 68, 46)}${blush(20, 80, 62)}
    <ellipse cx="50" cy="59" rx="15" ry="11" fill="#f48fa6" stroke="#a8485f" stroke-width="3"/>
    <ellipse cx="44" cy="59" rx="3" ry="4.5" fill="#a8485f"/><ellipse cx="56" cy="59" rx="3" ry="4.5" fill="#a8485f"/>${mouth(78, 7)}`,
  dog: `
    <ellipse cx="50" cy="54" rx="33" ry="35" fill="#e0a864" stroke="#5c3517" stroke-width="3"/>
    <path d="M24 26 Q6 24 6 52 Q8 70 18 66 Q26 56 30 34 Z M76 26 Q94 24 94 52 Q92 70 82 66 Q74 56 70 34 Z" fill="#8a5429" stroke="#5c3517" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="64" cy="46" rx="11" ry="13" fill="#fff" opacity=".85"/>${eyes(37, 63, 46)}
    <ellipse cx="50" cy="71" rx="20" ry="16" fill="#fbe5c8"/><ellipse cx="50" cy="60" rx="8" ry="5.5" fill="${O}"/>${mouth(76, 9)}`,
  frog: `
    <circle cx="28" cy="28" r="17" fill="#7ccb5c" stroke="#33702a" stroke-width="3"/><circle cx="72" cy="28" r="17" fill="#7ccb5c" stroke="#33702a" stroke-width="3"/>
    <ellipse cx="50" cy="60" rx="43" ry="32" fill="#7ccb5c" stroke="#33702a" stroke-width="3"/><path d="M18 34 Q50 26 82 34 L82 44 H18 Z" fill="#7ccb5c"/>
    <circle cx="28" cy="27" r="10" fill="#fff"/><circle cx="72" cy="27" r="10" fill="#fff"/>${eyes(29, 71, 28, 5.5)}
    <circle cx="45" cy="52" r="2" fill="#33702a"/><circle cx="55" cy="52" r="2" fill="#33702a"/>${blush(17, 83, 62)}
    <path class="m-shut" d="M24 66 Q50 84 76 66" fill="none" stroke="#24521d" stroke-width="3.5" stroke-linecap="round"/>
    <g class="m-open"><path d="M24 64 Q50 60 76 64 Q70 90 50 90 Q30 90 24 64 Z" fill="#7a1f2a" stroke="#24521d" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="82" rx="13" ry="6" fill="#f2788a"/></g>`,
  duck: `
    <path d="M46 16 Q40 2 52 4 Q50 8 56 14 Q66 4 68 10 Q62 14 58 20 Z" fill="#ffe27a" stroke="#a87a00" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="50" cy="52" r="37" fill="#ffe27a" stroke="#a87a00" stroke-width="3"/>${eyes(33, 67, 44, 5.5)}${blush(22, 78, 58)}
    <path class="m-shut" d="M28 62 Q50 50 72 62 Q66 76 50 76 Q34 76 28 62 Z M31 64 Q50 70 69 64" fill="#ff9d3c" stroke="#a8540c" stroke-width="3" stroke-linejoin="round"/>
    <g class="m-open"><path d="M31 64 Q34 90 50 90 Q66 90 69 64 Z" fill="#ff9d3c" stroke="#a8540c" stroke-width="3"/><path d="M37 66 Q40 83 50 83 Q60 83 63 66 Z" fill="#7a1f2a"/>
    <path d="M26 62 Q50 44 74 62 Q50 70 26 62 Z" fill="#ff9d3c" stroke="#a8540c" stroke-width="3" stroke-linejoin="round"/></g>`,
  cat: `
    <path d="M17 46 L20 10 L44 26 Z M83 46 L80 10 L56 26 Z" fill="#9aa3b8" stroke="#454c60" stroke-width="3" stroke-linejoin="round"/>
    <path d="M23 34 L25 19 L36 27 Z M77 34 L75 19 L64 27 Z" fill="#f7c0cc"/>
    <ellipse cx="50" cy="58" rx="38" ry="33" fill="#9aa3b8" stroke="#454c60" stroke-width="3"/>
    <path d="M50 27 v11 M41 28 v7 M59 28 v7" stroke="#454c60" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="50" cy="73" rx="19" ry="14" fill="#fff"/>
    <ellipse cx="33" cy="52" rx="8" ry="9" fill="#d8f07a"/><ellipse cx="67" cy="52" rx="8" ry="9" fill="#d8f07a"/>${eyes(33, 67, 52)}
    <path d="M8 62 l17 3 M9 74 l16 -2 M92 62 l-17 3 M91 74 l-16 -2" stroke="#454c60" stroke-width="2" stroke-linecap="round"/>
    <path d="M45 64 h10 l-5 5 z" fill="#e86a7a" stroke="#e86a7a" stroke-width="2" stroke-linejoin="round"/>${mouth(77, 7, 8)}`,
  bird: `
    <path d="M50 20 Q40 4 34 8 Q36 16 44 22 Z M52 20 Q54 2 62 4 Q62 14 57 22 Z" fill="#3f8fd8" stroke="#1f4f80" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M16 52 Q2 58 6 76 Q18 78 24 68 Z M84 52 Q98 58 94 76 Q82 78 76 68 Z" fill="#3f8fd8" stroke="#1f4f80" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="50" cy="55" r="36" fill="#6bb5f0" stroke="#1f4f80" stroke-width="3"/><ellipse cx="50" cy="72" rx="22" ry="17" fill="#fff3d6"/>
    <circle cx="35" cy="46" r="10" fill="#fff"/><circle cx="65" cy="46" r="10" fill="#fff"/>${eyes(36, 64, 46)}
    <path class="m-shut" d="M40 56 Q50 50 60 56 L50 68 Z" fill="#ffb02e" stroke="#a86400" stroke-width="3" stroke-linejoin="round"/>
    <g class="m-open"><path d="M41 62 L50 78 L59 62 Z" fill="#ffb02e" stroke="#a86400" stroke-width="3" stroke-linejoin="round"/><path d="M39 58 Q50 44 61 58 Q50 64 39 58 Z" fill="#ffb02e" stroke="#a86400" stroke-width="3" stroke-linejoin="round"/></g>`,
  piano: `
    <rect x="8" y="22" width="84" height="60" rx="9" fill="#6b4b8a" stroke="${O}" stroke-width="3"/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${15 + i * 14}" y="42" width="14" height="33" fill="#fff" stroke="${O}" stroke-width="2.5"/>`).join('')}
    ${[0, 1, 3].map((i) => `<rect x="${24.5 + i * 14}" y="42" width="9" height="19" rx="1.5" fill="${O}"/>`).join('')}
    <circle cx="20" cy="32" r="3.5" fill="#ffd54a"/><circle cx="32" cy="32" r="3.5" fill="#ff8fb1"/>`,
};

// Мордочка внутри общего SVG: центр в (0,0), size — ширина.
export const faceArt = (name, size) =>
  `<g transform="scale(${size / 100}) translate(-50,-50)">${FACES[name] || ''}</g>`;

export const MUSIC_ICON = `<svg viewBox="0 0 100 100" width="100%" height="100%">
  <g transform="translate(30,32)">${faceArt('cat', 54)}</g><g transform="translate(73,34)">${faceArt('duck', 44)}</g>
  ${['#ef5350', '#ff9d3c', '#ffd54a', '#6cc070', '#5aa9e6'].map((c, i) => `<path d="M${8 + i * 17} 62 h16 v28 a4 4 0 0 1 -4 4 h-8 a4 4 0 0 1 -4 -4 z" fill="#fff" stroke="${O}" stroke-width="2.5"/><rect x="${11 + i * 17}" y="80" width="10" height="10" rx="3" fill="${c}"/>`).join('')}
</svg>`;
