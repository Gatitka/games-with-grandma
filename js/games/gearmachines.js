// Что запускают шестерёнки: каждый раз выпадает новая машина.
// draw(x, y, on) рисует её над осью своей шестерёнки (x, y): примерно 380×430 вверх от оси.
import { INK } from './mech.js';

const o = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const spin = (dur, dir = 1, cx = 0, cy = 0) =>
  `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="${dir * 360} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`;
const pole = (from, to) => `<rect x="-8" y="${from}" width="16" height="${to - from}" fill="#8a5a2b"/>`;

function carousel(on) {
  const horse = (c) => `<g><ellipse rx="36" ry="22" fill="${c}" ${o}/><circle cx="32" cy="-20" r="15" fill="${c}" ${o}/><path d="M-24 18 v24 M24 18 v24" stroke="${INK}" stroke-width="6"/></g>`;
  const orbit = 'M-150 -200 A150 34 0 1 0 150 -200 A150 34 0 1 0 -150 -200';
  const horses = on
    ? [['#fff', 0], ['#ffd0e0', 1.5]].map(([c, t]) => `<g>${horse(c)}<animateMotion dur="3s" repeatCount="indefinite" begin="-${t}s" path="${orbit}"/></g>`).join('')
    : `<g transform="translate(-130,-190)">${horse('#fff')}</g><g transform="translate(130,-190)">${horse('#ffd0e0')}</g>`;
  return `${pole(-340, 0)}
    <path d="M-190 -290 L0 -430 L190 -290 Z" fill="#ff8fb1" stroke="#c2456c" stroke-width="6" stroke-linejoin="round"/>
    <path d="M0 -430 L-120 -290 M0 -430 L-55 -290 M0 -430 L55 -290 M0 -430 L120 -290" stroke="#fff" stroke-width="10"/>
    <path d="M-190 -290 ${'q31.7 30 63.3 0 '.repeat(6)}" fill="#ffd54a" stroke="#c99a00" stroke-width="5"/>
    <circle cy="-438" r="14" fill="#ffd54a" stroke="#c99a00" stroke-width="4"/>${horses}`;
}

function ferris(on) {
  const cy = -285;
  const colors = ['#ff6b4a', '#ffd54a', '#6cc070', '#5aa9e6', '#9b7bd0', '#ff8fb1'];
  const cabins = colors
    .map((c, i) => {
      const a = (i * Math.PI) / 3;
      const x = Math.cos(a) * 135;
      const y = Math.sin(a) * 135;
      // Кабинка крутится в обратную сторону, чтобы всегда висеть ровно.
      return `<g transform="translate(${x},${y})"><g><path d="M0 0 V14" ${o}/><path d="M-26 14 H26 L20 48 H-20 Z" fill="${c}" ${o}/><circle cy="8" r="11" fill="#f6d1b0" ${o}/>${on ? spin(9, -1) : ''}</g></g>`;
    })
    .join('');
  const spokes = [0, 60, 120].map((a) => `<path d="M-135 0 H135" transform="rotate(${a})" stroke="#b0bec5" stroke-width="9"/>`).join('');
  return `<path d="M0 ${cy} L-80 0 M0 ${cy} L80 0" stroke="#7f8c8d" stroke-width="15" stroke-linecap="round"/>
    <g transform="translate(0,${cy})"><g><circle r="135" fill="none" stroke="#e8743b" stroke-width="12"/>${spokes}${cabins}${on ? spin(9) : ''}</g><circle r="17" fill="#ffd54a" ${o}/></g>`;
}

function mill(on) {
  const blade = `<path d="M0 0 V-150" stroke="#8a5a2b" stroke-width="10"/><rect x="4" y="-150" width="42" height="108" fill="#fff" ${o}/><path d="M4 -114 H46 M4 -78 H46" stroke="${INK}" stroke-width="3"/>`;
  return `<path d="M-85 0 L-58 -245 H58 L85 0 Z" fill="#fbe3c8" ${o}/><path d="M-72 -245 L0 -325 L72 -245 Z" fill="#e74c3c" ${o}/>
    <rect x="-22" y="-185" width="44" height="46" rx="8" fill="#cfe8ff" ${o}/><path d="M0 -185 V-139 M-22 -162 H22" stroke="${INK}" stroke-width="4"/>
    <g transform="translate(0,-262)"><g>${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a})">${blade}</g>`).join('')}${on ? spin(4) : ''}</g><circle r="16" fill="#ffd54a" ${o}/></g>`;
}

function clock(on) {
  const bird = `<g><circle r="24" fill="#5aa9e6" ${o}/><path d="M20 -4 L44 4 L20 12 Z" fill="#f39c12" ${o}/><circle cx="7" cy="-7" r="4" fill="${INK}"/><path d="M-22 4 l-18 -8 l4 18 Z" fill="#3a86c8" ${o}/></g>`;
  const hand = (len, w, a, dur) => `<g transform="rotate(${a})"><g><path d="M0 8 V${-len}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>${on ? spin(dur) : ''}</g></g>`;
  return `<path d="M0 -60 V20" stroke="#8a5a2b" stroke-width="7"/>
    <g transform="translate(0,-110)"><g><path d="M0 0 V72" stroke="#c99a00" stroke-width="7"/><circle cy="80" r="20" fill="#ffd54a" ${o}/>${on ? '<animateTransform attributeName="transform" type="rotate" values="-22;22;-22" dur="1.2s" repeatCount="indefinite"/>' : ''}</g></g>
    <path d="M-115 -330 V-95 H115 V-330 Z" fill="#c8894a" ${o}/><path d="M-145 -322 L0 -432 L145 -322 Z" fill="#6cc070" ${o}/>
    <circle cy="-195" r="80" fill="#fff" ${o}/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -70 V-60" transform="translate(0,-195) rotate(${i * 30})" stroke="${INK}" stroke-width="5"/>`).join('')}
    <g transform="translate(0,-195)">${hand(56, 7, 0, 2)}${hand(36, 10, 120, 24)}<circle r="8" fill="${INK}"/></g>
    <rect x="-34" y="-338" width="68" height="54" rx="12" fill="#5d3a1a" ${o}/>
    ${on
      ? `<g transform="translate(0,-311)"><g>${bird}<animateTransform attributeName="transform" type="translate" values="0 0;62 0;62 0;0 0" keyTimes="0;.3;.7;1" dur="1.6s" repeatCount="indefinite"/></g></g>`
      : `<path d="M0 -338 V-284" stroke="${INK}" stroke-width="4"/><circle cx="-8" cy="-311" r="4" fill="#ffd54a"/><circle cx="8" cy="-311" r="4" fill="#ffd54a"/>`}`;
}

function helicopter(on) {
  const body = `<path d="M60 -10 L165 -34 L172 -14 L70 34 Z" fill="#5aa9e6" ${o}/>
    <g transform="translate(168,-24)"><g><path d="M0 -30 V30" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>${on ? spin(0.5) : ''}</g></g>
    <ellipse rx="96" ry="62" fill="#5aa9e6" ${o}/><path d="M-88 -14 Q-70 -56 -18 -58 V-4 H-90 Z" fill="#cfe8ff" ${o}/>
    <circle cx="-46" cy="-24" r="17" fill="#f6d1b0" ${o}/><circle cx="-52" cy="-26" r="3" fill="${INK}"/><path d="M-58 -16 q6 6 12 2" stroke="${INK}" stroke-width="3" fill="none"/>
    <path d="M-40 60 V84 M36 60 V84 M-82 84 H78" ${o} fill="none"/><path d="M0 -62 V-88" stroke="${INK}" stroke-width="10"/>
    <g transform="translate(0,-90)"><path d="M-150 0 H150" stroke="#7f8c8d" stroke-width="13" stroke-linecap="round">${on ? '<animate attributeName="d" values="M-150 0 H150;M-20 0 H20;M-150 0 H150" dur=".3s" repeatCount="indefinite"/>' : ''}</path><circle r="11" fill="#ffd54a" ${o}/></g>`;
  return `<rect x="-120" y="-116" width="240" height="22" rx="10" fill="#b0bec5" ${o}/>${pole(-94, 0)}
    <g transform="translate(0,-202)"><g>${body}${on ? '<animateTransform attributeName="transform" type="translate" values="0 0;-6 -90;6 -100;0 0" dur="4s" repeatCount="indefinite"/>' : ''}</g></g>`;
}

function fountain(on) {
  const jets = [
    ['M0 -230 Q-20 -420 -110 -150', 0],
    ['M0 -230 Q20 -420 110 -150', 0.2],
    ['M0 -230 Q-10 -390 -58 -165', 0.4],
    ['M0 -230 Q10 -390 58 -165', 0.6],
  ];
  const water = on
    ? jets
        .map(([d, t]) => `<path d="${d}" fill="none" stroke="#7cc7f5" stroke-width="13" stroke-linecap="round" stroke-dasharray="22 14"><animate attributeName="stroke-dashoffset" from="36" to="0" dur=".45s" begin="-${t}s" repeatCount="indefinite"/></path>`)
        .join('') +
      `<g transform="translate(0,-345)"><g><ellipse rx="34" ry="22" fill="#ffd54a" ${o}/><circle cx="24" cy="-22" r="17" fill="#ffd54a" ${o}/><path d="M38 -24 l18 5 l-17 7 Z" fill="#f39c12" ${o}/><circle cx="28" cy="-26" r="3.5" fill="${INK}"/><animateTransform attributeName="transform" type="translate" values="0 0;0 -26;0 0" dur=".9s" repeatCount="indefinite"/></g></g>`
    : `<g transform="translate(0,-250)"><ellipse rx="34" ry="22" fill="#ffd54a" ${o}/><circle cx="24" cy="-22" r="17" fill="#ffd54a" ${o}/><path d="M38 -24 l18 5 l-17 7 Z" fill="#f39c12" ${o}/><path d="M24 -26 h8" stroke="${INK}" stroke-width="4"/></g>`;
  return `${pole(-90, 0)}<rect x="-16" y="-228" width="32" height="100" fill="#b0bec5" ${o}/>${water}
    <path d="M-150 -150 H150 L112 -84 H-112 Z" fill="#9fb6c8" ${o}/><path d="M-142 -146 H142 L134 -132 H-134 Z" fill="#7cc7f5"/>`;
}

// go — «закрути …», win — баннер и озвучка, stay — если не докрутилось.
export const MACHINES = {
  carousel: { art: carousel, icon: '🎠', go: 'закрути карусель', win: 'Ура! Карусель крутится!', stay: 'Карусель стоит' },
  ferris: { art: ferris, icon: '🎡', go: 'закрути колесо', win: 'Ура! Колесо катает всех!', stay: 'Колесо стоит' },
  mill: { art: mill, icon: '🌾', go: 'запусти мельницу', win: 'Ура! Мельница заработала!', stay: 'Мельница стоит' },
  clock: { art: clock, icon: '🕰️', go: 'разбуди кукушку', win: 'Ку-ку! Часы пошли!', stay: 'Часы стоят' },
  helicopter: { art: helicopter, icon: '🚁', go: 'подними вертолёт', win: 'Ура! Вертолёт летит!', stay: 'Вертолёт стоит' },
  fountain: { art: fountain, icon: '⛲', go: 'включи фонтан', win: 'Ура! Фонтан заработал!', stay: 'Фонтан не работает' },
};
