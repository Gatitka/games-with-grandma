// Трубы: нажимаешь на трубу — она поворачивается. Вода сама бежит от крана,
// и когда дорожка дошла до цветка, он распускается.
import { shuffle } from '../util.js';
import { INK, AREA, svgWrap, card, area, task, bigButton, onClick, banner } from './mech.js';

export const meta = { id: 'pipes', title: 'Трубы', icon: 'pipes' };

// two — два цветка и тройники: вода должна дойти до обоих, и нигде не должно капать.
const SIZES = [
  { w: 4, h: 3 },
  { w: 5, h: 4 },
  { w: 6, h: 4 },
  { w: 7, h: 5 },
  { w: 6, h: 5, two: true },
  { w: 7, h: 6, two: true },
];
// Отверстия: 0 — вверх, 1 — вправо, 2 — вниз, 3 — влево. Тройник без верхнего отверстия.
const BASE = { I: [1, 3], L: [0, 1], T: [1, 2, 3] };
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

// Вторая дорожка: от клетки первой дорожки к правому краю, не задевая первую.
function findBranch(w, h, A) {
  const onA = new Set(A.map(([x, y]) => `${x},${y}`));
  const outA = A[A.length - 1][1];
  for (let attempt = 0; attempt < 600; attempt++) {
    const bi = 1 + Math.floor(Math.random() * (A.length - 2));
    const [bx, by] = A[bi];
    const d0 = shuffle([0, 1, 2]).find((d) => {
      const nx = bx + DX[d];
      const ny = by + DY[d];
      return nx >= 0 && ny >= 0 && nx < w && ny < h && !onA.has(`${nx},${ny}`);
    });
    if (d0 === undefined) continue;
    const B = [[bx + DX[d0], by + DY[d0]]];
    const seen = new Set([`${B[0][0]},${B[0][1]}`]);
    for (let steps = 0; steps < w * h; steps++) {
      const [x, y] = B[B.length - 1];
      if (x === w - 1 && Math.abs(y - outA) >= 2 && B.length >= 3) return { bi, B };
      const opts = shuffle([0, 1, 2]).filter((d) => {
        const nx = x + DX[d];
        const ny = y + DY[d];
        return nx >= 0 && ny >= 0 && nx < w && ny < h && !seen.has(`${nx},${ny}`) && !onA.has(`${nx},${ny}`);
      });
      if (!opts.length) break;
      const d = opts.find((q) => q !== 1 && Math.random() < 0.5) ?? opts[0];
      B.push([x + DX[d], y + DY[d]]);
      seen.add(`${x + DX[d]},${y + DY[d]}`);
    }
  }
  return null;
}

const dirTo = (x, y, p) => [0, 1, 2, 3].find((d) => x + DX[d] === p[0] && y + DY[d] === p[1]);

const fit = (t, want) => [0, 1, 2, 3].find((r) => {
  const o = opens(t, r);
  return o.length === want.length && want.every((d) => o.includes(d));
});

export function newPuzzle(lv) {
  // Проверяем, что правильно повёрнутые трубы действительно поливают цветки (и не капают).
  for (let i = 0; i < 30; i++) {
    const p = makePuzzle(lv);
    if (p) return p;
  }
  return makePuzzle(0) || makePuzzle(0);
}

function makePuzzle(lv) {
  const { w, h, two } = SIZES[lv] || SIZES[0];
  let rin;
  let path;
  let branch = null;
  for (let tries = 0; tries < 50; tries++) {
    rin = Math.floor(Math.random() * h);
    path = findPath(w, h, rin);
    if (!two) break;
    branch = findBranch(w, h, path);
    if (branch) break;
  }
  const types = new Array(w * h);
  const rots = new Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = Math.random();
    types[i] = two && r < 0.22 ? 'T' : r < 0.6 ? 'I' : 'L';
    rots[i] = Math.floor(Math.random() * 4);
  }
  // Детали дорожки: тип по входу и выходу.
  const good = rots.slice();
  const lay = (cells, first) =>
    cells.forEach(([x, y], i) => {
      const prev = i === 0 ? first : cells[i - 1];
      const next = i === cells.length - 1 ? [x + 1, y] : cells[i + 1];
      const din = dirTo(x, y, prev);
      const dout = dirTo(x, y, next);
      types[y * w + x] = (din + 2) % 4 === dout ? 'I' : 'L';
      good[y * w + x] = fit(types[y * w + x], [din, dout]);
      rots[y * w + x] = Math.floor(Math.random() * 4);
    });
  lay(path, [path[0][0] - 1, path[0][1]]);
  const outs = [path[path.length - 1][1]];
  if (branch) {
    const [bx, by] = path[branch.bi];
    lay(branch.B, [bx, by]);
    // Развилка — тройник: три отверстия, нет того, что смотрит в сторону.
    const used = [dirTo(bx, by, path[branch.bi - 1]), dirTo(bx, by, path[branch.bi + 1]), dirTo(bx, by, branch.B[0])];
    types[by * w + bx] = 'T';
    good[by * w + bx] = fit('T', used);
    rots[by * w + bx] = Math.floor(Math.random() * 4);
    outs.push(branch.B[branch.B.length - 1][1]);
  }
  if (two && !branch) return null;
  const st = { lv, w, h, rin, rout: outs[0], outs, types: types.join(''), rots: rots.join(''), solved: false };
  if (!flow({ ...st, rots: good.join('') }).done) return null;
  // Если случайно уже собрано — крутим первую трубу.
  if (flow(st).done) {
    const r = st.rots.split('');
    r[rin * w] = String((Number(r[rin * w]) + 1) % 4);
    st.rots = r.join('');
  }
  return st;
}

const outsOf = (st) => (st.outs && st.outs.length ? st.outs : [st.rout]);

// Куда дошла вода: мокрые трубы, политые цветки и где капает (открытый конец трубы).
export function flow(st) {
  const { w, h } = st;
  const outs = outsOf(st);
  const wet = new Set();
  const watered = new Set();
  const leaks = [];
  const first = st.rin * w;
  if (!opens(st.types[first], Number(st.rots[first])).includes(3)) return { wet, watered, leaks, done: false };
  const q = [first];
  wet.add(first);
  while (q.length) {
    const i = q.shift();
    const x = i % w;
    const y = Math.floor(i / w);
    for (const d of opens(st.types[i], Number(st.rots[i]))) {
      const nx = x + DX[d];
      const ny = y + DY[d];
      if (nx < 0 && ny === st.rin) continue; // кран
      if (nx >= w && outs.includes(ny)) {
        watered.add(ny);
        continue;
      }
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) {
        leaks.push([x, y, d]);
        continue;
      }
      const n = ny * w + nx;
      if (!opens(st.types[n], Number(st.rots[n])).includes((d + 2) % 4)) {
        leaks.push([x, y, d]);
        continue;
      }
      if (!wet.has(n)) {
        wet.add(n);
        q.push(n);
      }
    }
  }
  const done = outs.every((r) => watered.has(r)) && (outs.length < 2 || !leaks.length);
  return { wet, watered, leaks, done };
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
  const { wet, watered, leaks } = flow(st);
  const outs = outsOf(st);
  const two = outs.length > 1;

  let b = area('#eaf7ee') + (two ? task('Полей оба цветка,', 'чтобы не капало', '🌷') : task('Поверни трубы,', 'полей цветочек', '🌷'));
  b += card(40, 225, 380, 250);
  b += `<text x="230" y="275" font-size="26" text-anchor="middle" class="t">Нажми на трубу —</text>
    <text x="230" y="312" font-size="26" text-anchor="middle" class="t">она повернётся</text>
    <text x="230" y="350" font-size="22" text-anchor="middle" class="t" style="fill:${two && leaks.length ? '#e8743b' : '#9a8a78'}">${two ? (leaks.length ? 'Капает! Где-то дырка' : 'Тройник делит воду на два') : 'Вода бежит сама'}</text>`;
  b += `<g transform="translate(230,410)"><path d="M-80 0 H80" stroke="#56606b" stroke-width="30"/><path d="M-80 0 H80" stroke="#3fa9f5" stroke-width="18"/></g>`;
  // Размер поля: сверху обычные, снизу — с двумя цветками
  SIZES.forEach((z, i) => {
    const two2 = !!z.two;
    const k = two2 ? i - 4 : i;
    const bw = two2 ? 185 : 86;
    const x = 40 + k * (bw + (two2 ? 10 : 12));
    const y = two2 ? 610 : 505;
    b += `<g class="mbtn size size-${i}" role="button"><rect x="${x}" y="${y}" width="${bw}" height="80" rx="18" fill="${i === st.lv ? '#f3eafc' : '#fff'}" stroke="${i === st.lv ? '#6b4b8a' : '#ecd9bb'}" stroke-width="${i === st.lv ? 5 : 3}" style="filter:drop-shadow(0 4px 0 #ecd9bb)"/>
      <text x="${x + bw / 2}" y="${y + 50}" font-size="24" text-anchor="middle" class="t">${two2 ? '🌷🌷 ' : ''}${z.w}×${z.h}</text></g>`;
  });
  b += bigButton('🔄  Новые трубы', 'fresh');

  // Кран слева
  const ty = gy + st.rin * s + s / 2;
  b += `<g transform="translate(${gx - 40},${ty})"><path d="M-20 0 H40" stroke="#56606b" stroke-width="${s * 0.32}"/><path d="M-20 0 H40" stroke="#3fa9f5" stroke-width="${s * 0.2}"/>
    <rect x="-70" y="-30" width="60" height="60" rx="8" fill="#8e9aa6" stroke="#56606b" stroke-width="5"/>
    <rect x="-50" y="-70" width="20" height="40" fill="#8e9aa6" stroke="#56606b" stroke-width="5"/><rect x="-80" y="-84" width="80" height="18" rx="9" fill="#e74c3c" stroke="#8e2a20" stroke-width="4"/></g>`;
  // Цветки справа (распускаются, когда задача решена целиком)
  outs.forEach((row) => {
    const fy = gy + row * s + s / 2;
    const got = watered.has(row);
    b += `<path d="M${gx + w * s - 2} ${fy} H${gx + w * s + 40}" stroke="#56606b" stroke-width="${s * 0.32}"/><path d="M${gx + w * s - 2} ${fy} H${gx + w * s + 40}" stroke="${got ? '#3fa9f5' : '#c5ccd3'}" stroke-width="${s * 0.2}"/>`;
    b += flower(gx + w * s + 90, fy - (two ? 30 : 50), two ? Math.max(s * 0.8, 100) : Math.max(s, 120), two ? st.solved : got);
  });

  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      b += tileSvg(gx + x * s + s / 2, gy + y * s + s / 2, s, st.types[i], Number(st.rots[i]), wet.has(i), i);
    }
  // Капли там, где вода вытекает
  if (two)
    leaks.forEach(([x, y, d]) => {
      const cx = gx + x * s + s / 2 + DX[d] * s * 0.5;
      const cy = gy + y * s + s / 2 + DY[d] * s * 0.5;
      b += `<g class="leak" transform="translate(${cx},${cy})"><path d="M0 -16 q-14 22 0 30 q14 -8 0 -30" fill="#3fa9f5" stroke="#1f6fb2" stroke-width="3"/>
        <path d="M${16 + DX[d] * 6} ${4 + DY[d] * 6} q-8 12 0 17 q8 -5 0 -17" fill="#3fa9f5" opacity=".8"/></g>`;
    });
  if (st.solved) b += banner(two ? 'Ура! Оба цветка политы!' : 'Ура! Цветочек полит!');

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
      ctx.say(outsOf(cur).length > 1 ? 'Ура! Оба цветка политы!' : 'Ура! Цветочек полит!', 'all');
    }
    ctx.set('pipes', next);
  });
}
