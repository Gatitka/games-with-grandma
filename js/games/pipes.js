// Трубы: нажимаешь на трубу — она поворачивается. Вода сама бежит от крана,
// и когда дорожка дошла до цветка, он распускается.
import { shuffle } from '../util.js';
import { INK, AREA, svgWrap, card, area, task, bigButton, onClick, banner } from './mech.js';

export const meta = { id: 'pipes', title: 'Трубы', icon: 'pipes' };

const SIZES = [
  { w: 4, h: 3 },
  { w: 5, h: 4 },
  { w: 6, h: 4 },
  { w: 7, h: 5 },
];
// Отверстия: 0 — вверх, 1 — вправо, 2 — вниз, 3 — влево.
const BASE = { I: [1, 3], L: [0, 1] };
const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];
const opens = (t, r) => BASE[t].map((d) => (d + r) % 4);

export function initialState() {
  return newPuzzle(0);
}

export function needsRestart(st) {
  return !SIZES[st.lv] || !st.types;
}

function findPath(w, h, rin) {
  // Случайная дорожка без самопересечений от левого края до правого.
  for (let attempt = 0; attempt < 400; attempt++) {
    const path = [[0, rin]];
    const seen = new Set([`0,${rin}`]);
    let ok = false;
    for (let steps = 0; steps < w * h; steps++) {
      const [x, y] = path[path.length - 1];
      if (x === w - 1 && path.length >= w + Math.floor(h / 2) && Math.random() < 0.7) {
        ok = true;
        break;
      }
      const opts = shuffle([0, 1, 2, 3]).filter((d) => {
        const nx = x + DX[d];
        const ny = y + DY[d];
        return nx >= 0 && ny >= 0 && nx < w && ny < h && !seen.has(`${nx},${ny}`) && d !== 3;
      });
      if (!opts.length) break;
      // Чаще вверх-вниз, чтобы дорожка петляла.
      const d = opts.find((q) => q !== 1 && Math.random() < 0.6) ?? opts[0];
      path.push([x + DX[d], y + DY[d]]);
      seen.add(`${x + DX[d]},${y + DY[d]}`);
    }
    const [lx] = path[path.length - 1];
    if ((ok || lx === w - 1) && path.length >= w + 1 && path[path.length - 1][0] === w - 1) return path;
  }
  return null;
}

export function newPuzzle(lv) {
  const { w, h } = SIZES[lv] || SIZES[0];
  const rin = Math.floor(Math.random() * h);
  const path = findPath(w, h, rin);
  const types = new Array(w * h);
  const rots = new Array(w * h);
  for (let i = 0; i < w * h; i++) {
    types[i] = Math.random() < 0.5 ? 'I' : 'L';
    rots[i] = Math.floor(Math.random() * 4);
  }
  // Детали дорожки: тип по входу и выходу.
  path.forEach(([x, y], i) => {
    const prev = i === 0 ? [x - 1, y] : path[i - 1];
    const next = i === path.length - 1 ? [x + 1, y] : path[i + 1];
    const din = [0, 1, 2, 3].find((d) => x + DX[d] === prev[0] && y + DY[d] === prev[1]);
    const dout = [0, 1, 2, 3].find((d) => x + DX[d] === next[0] && y + DY[d] === next[1]);
    types[y * w + x] = (din + 2) % 4 === dout ? 'I' : 'L';
    rots[y * w + x] = Math.floor(Math.random() * 4);
  });
  const rout = path[path.length - 1][1];
  const st = { lv, w, h, rin, rout, types: types.join(''), rots: rots.join(''), solved: false };
  // Если случайно уже собрано — крутим первую трубу.
  if (flow(st).done) {
    const r = st.rots.split('');
    r[rin * w] = String((Number(r[rin * w]) + 1) % 4);
    st.rots = r.join('');
  }
  return st;
}

// Куда дошла вода: набор клеток и дошла ли до цветка.
export function flow(st) {
  const { w, h } = st;
  const wet = new Set();
  let x = 0;
  let y = st.rin;
  let from = 3; // вода входит слева
  for (let guard = 0; guard < w * h + 2; guard++) {
    if (x < 0 || y < 0 || x >= w || y >= h) return { wet, done: false };
    const i = y * w + x;
    const o = opens(st.types[i], Number(st.rots[i]));
    if (!o.includes(from) || wet.has(i)) return { wet, done: false };
    wet.add(i);
    const out = o.find((d) => d !== from);
    if (x === w - 1 && y === st.rout && out === 1) return { wet, done: true };
    x += DX[out];
    y += DY[out];
    from = (out + 2) % 4;
  }
  return { wet, done: false };
}

function tileSvg(cx, cy, s, t, r, wet, i) {
  const hs = s / 2;
  let d = '';
  for (const o of opens(t, r)) d += `M${cx} ${cy} L${cx + DX[o] * (hs + 2)} ${cy + DY[o] * (hs + 2)} `;
  const pw = s * 0.32;
  return `<g class="tap pipe" data-i="${i}">
    <rect x="${cx - hs + 3}" y="${cy - hs + 3}" width="${s - 6}" height="${s - 6}" rx="${s * 0.14}" fill="#fff" stroke="#e3d2b6" stroke-width="4"/>
    <path d="${d}" stroke="#56606b" stroke-width="${pw}" stroke-linecap="butt"/><circle cx="${cx}" cy="${cy}" r="${pw / 2}" fill="#56606b"/>
    <path d="${d}" stroke="${wet ? '#3fa9f5' : '#c5ccd3'}" stroke-width="${pw * 0.62}"/><circle cx="${cx}" cy="${cy}" r="${pw * 0.31}" fill="${wet ? '#3fa9f5' : '#c5ccd3'}"/></g>`;
}

function flower(x, y, s, open) {
  const k = s / 140;
  if (!open)
    return `<g transform="translate(${x},${y}) scale(${k})"><path d="M0 60 V0" stroke="#2e9d4f" stroke-width="10"/>
      <path d="M0 20 q-40 -10 -46 -36 q36 0 46 26" fill="#6cc070" stroke="#2e7d32" stroke-width="4"/>
      <ellipse cy="-14" rx="14" ry="22" fill="#ffb3c8" stroke="#c2456c" stroke-width="4"/>
      <path d="M-55 60 L55 60 L40 150 L-40 150 Z" fill="#d9776a" stroke="#9b4b40" stroke-width="6" stroke-linejoin="round"/>
      <text y="190" font-size="30" text-anchor="middle" fill="#2e7d32" class="t" style="fill:#2e7d32">хочу пить!</text></g>`;
  return `<g transform="translate(${x},${y}) scale(${k})"><path d="M0 60 V-60" stroke="#2e9d4f" stroke-width="10"/>
    <path d="M0 10 q-44 -10 -54 -44 q44 0 54 34 M0 30 q44 -10 54 -40 q-44 0 -54 30" fill="#6cc070" stroke="#2e7d32" stroke-width="4"/>
    ${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-104" rx="22" ry="36" transform="rotate(${a} 0 -70)" fill="#ff8fb1" stroke="#c2456c" stroke-width="4"/>`).join('')}
    <circle cy="-70" r="26" fill="#ffd54a" stroke="#c99a00" stroke-width="4"/>
    <circle cx="-9" cy="-76" r="4" fill="${INK}"/><circle cx="9" cy="-76" r="4" fill="${INK}"/><path d="M-11 -64 q11 10 22 0" stroke="${INK}" stroke-width="4" fill="none"/>
    <path d="M-55 60 L55 60 L40 150 L-40 150 Z" fill="#d9776a" stroke="#9b4b40" stroke-width="6" stroke-linejoin="round"/></g>`;
}

export function render(el, st, ctx) {
  const { w, h } = st;
  const s = Math.floor(Math.min(190, (AREA.w - 300) / w, (AREA.h - 80) / h));
  const gx = AREA.x + 150 + (AREA.w - 300 - s * w) / 2;
  const gy = AREA.y + (AREA.h - s * h) / 2;
  const { wet, done } = flow(st);

  let b = area('#eaf7ee') + task('Поверни трубы,', 'полей цветочек', '🌷');
  b += card(40, 225, 380, 250);
  b += `<text x="230" y="275" font-size="26" text-anchor="middle" class="t">Нажми на трубу —</text>
    <text x="230" y="312" font-size="26" text-anchor="middle" class="t">она повернётся</text>
    <text x="230" y="350" font-size="22" text-anchor="middle" fill="#9a8a78" class="t" style="fill:#9a8a78">Вода бежит сама</text>`;
  b += `<g transform="translate(230,410)"><path d="M-80 0 H80" stroke="#56606b" stroke-width="30"/><path d="M-80 0 H80" stroke="#3fa9f5" stroke-width="18"/></g>`;
  // Размер поля
  SIZES.forEach((z, i) => {
    const x = 40 + i * 98;
    b += `<g class="mbtn size size-${i}" role="button"><rect x="${x}" y="510" width="86" height="80" rx="18" fill="${i === st.lv ? '#f3eafc' : '#fff'}" stroke="${i === st.lv ? '#6b4b8a' : '#ecd9bb'}" stroke-width="${i === st.lv ? 5 : 3}" style="filter:drop-shadow(0 4px 0 #ecd9bb)"/>
      <text x="${x + 43}" y="560" font-size="24" text-anchor="middle" class="t">${z.w}×${z.h}</text></g>`;
  });
  b += bigButton('🔄  Новые трубы', 'fresh');

  // Кран слева
  const ty = gy + st.rin * s + s / 2;
  b += `<g transform="translate(${gx - 40},${ty})"><path d="M-20 0 H40" stroke="#56606b" stroke-width="${s * 0.32}"/><path d="M-20 0 H40" stroke="#3fa9f5" stroke-width="${s * 0.2}"/>
    <rect x="-70" y="-30" width="60" height="60" rx="8" fill="#8e9aa6" stroke="#56606b" stroke-width="5"/>
    <rect x="-50" y="-70" width="20" height="40" fill="#8e9aa6" stroke="#56606b" stroke-width="5"/><rect x="-80" y="-84" width="80" height="18" rx="9" fill="#e74c3c" stroke="#8e2a20" stroke-width="4"/></g>`;
  // Цветок справа
  const fy = gy + st.rout * s + s / 2;
  b += `<path d="M${gx + w * s - 2} ${fy} H${gx + w * s + 40}" stroke="#56606b" stroke-width="${s * 0.32}"/><path d="M${gx + w * s - 2} ${fy} H${gx + w * s + 40}" stroke="${done ? '#3fa9f5' : '#c5ccd3'}" stroke-width="${s * 0.2}"/>`;
  b += flower(gx + w * s + 90, fy - 50, Math.max(s, 120), done);

  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      b += tileSvg(gx + x * s + s / 2, gy + y * s + s / 2, s, st.types[i], Number(st.rots[i]), wet.has(i), i);
    }
  if (st.solved) b += banner('Ура! Цветочек полит!');

  el.innerHTML = svgWrap(b);
  onClick(el, '.size', (g) => ctx.set('pipes', newPuzzle(Number(g.getAttribute('class').match(/size-(\d)/)[1]))));
  onClick(el, '.fresh', () => ctx.set('pipes', newPuzzle(st.lv)));
  if (st.solved) return;
  onClick(el, '.pipe', (g) => {
    const cur = ctx.state.pipes || st;
    if (cur.solved) return;
    const i = Number(g.dataset.i);
    const r = cur.rots.split('');
    r[i] = String((Number(r[i]) + 1) % 4);
    const next = { ...cur, rots: r.join('') };
    if (flow(next).done) {
      next.solved = true;
      ctx.celebrate();
      ctx.addStar();
      ctx.say('Ура! Цветочек полит!', 'all');
    }
    ctx.set('pipes', next);
  });
}
