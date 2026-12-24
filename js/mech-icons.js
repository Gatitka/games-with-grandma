// Значки игр-механизмов для меню.
import { gearPath } from './games/gears.js';
import { robotArt, appleArt } from './games/robot.js';
import { toySvg } from './games/egg.js';
import { MUSIC_ICON } from './games/musicart.js';

export const MECH_ICONS = {
  music: MUSIC_ICON,
  ball: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <g transform="rotate(30 40 45)"><rect x="12" y="38" width="56" height="12" rx="5" fill="#d99a55" stroke="#8a5a2b" stroke-width="3"/></g>
    <circle cx="24" cy="22" r="13" fill="#ff6b4a" stroke="#9c3020" stroke-width="3"/>
    <rect x="58" y="62" width="9" height="30" rx="3" fill="#5aa9e6" stroke="#3b2a20" stroke-width="2.5"/>
    <rect x="72" y="62" width="9" height="30" rx="3" fill="#5aa9e6" stroke="#3b2a20" stroke-width="2.5"/>
    <path d="M14 92 h76" stroke="#9ccc65" stroke-width="5" stroke-linecap="round"/>
  </svg>`,
  pipes: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <path d="M6 30 H50 V70 H94" fill="none" stroke="#56606b" stroke-width="18" stroke-linejoin="round"/>
    <path d="M6 30 H50 V70 H94" fill="none" stroke="#3fa9f5" stroke-width="10" stroke-linejoin="round"/>
    <g transform="translate(84,40)"><circle r="12" fill="#ff8fb1" stroke="#c2456c" stroke-width="3"/><circle r="5" fill="#ffd54a"/></g>
  </svg>`,
  gears: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <g transform="translate(34,58) scale(.27)">${gearPath(85, '#ef7b5a')}</g>
    <g transform="translate(72,32) scale(.22)">${gearPath(70, '#6cc070')}</g>
  </svg>`,
  robot: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <g transform="translate(32,58) scale(.5)">${robotArt()}</g>
    <g transform="translate(78,30) scale(.42)">${appleArt()}</g>
    <path d="M42 80 H74 V46" fill="none" stroke="#e8743b" stroke-width="4" stroke-dasharray="1 7" stroke-linecap="round"/>
  </svg>`,
  circuit: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <path d="M18 60 V86 H82 V50" fill="none" stroke="#e74c3c" stroke-width="6" stroke-linecap="round"/>
    <rect x="8" y="34" width="20" height="30" rx="4" fill="#2c3e50"/><rect x="8" y="34" width="20" height="10" rx="4" fill="#f39c12"/>
    <path d="M18 34 V14 H60" fill="none" stroke="#e74c3c" stroke-width="6" stroke-linecap="round"/>
    <circle cx="74" cy="30" r="20" fill="#fff59d" opacity=".6"/><circle cx="74" cy="30" r="14" fill="#ffe066" stroke="#c99a00" stroke-width="3"/>
    <rect x="68" y="42" width="12" height="9" rx="2" fill="#bdc3c7" stroke="#3b2a20" stroke-width="2"/>
  </svg>`,
  egg: `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <path d="M50 8 C80 8 90 50 88 62 C85 84 70 94 50 94 C30 94 15 84 12 62 C10 50 20 8 50 8 Z" fill="#9b7bd0" stroke="#3b2a20" stroke-width="3"/>
    <path d="M14 50 L26 42 L36 54 L48 42 L60 54 L72 42 L86 50" fill="none" stroke="#3b2a20" stroke-width="3" stroke-linejoin="round"/>
    <path d="M18 30 Q34 22 50 30 T82 30 M16 72 Q34 64 50 72 T84 72" stroke="#ffd54a" stroke-width="4" fill="none"/>
    <g transform="translate(50,44) scale(.16)">${toySvg('dino')}</g>
  </svg>`,
};
