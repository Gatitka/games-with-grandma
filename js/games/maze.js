import { shuffle } from '../util.js';

export const meta = { id: 'maze', title: 'Лабиринт', icon: 'maze' };

const SIZES = {
  medium: { w: 9, h: 6, name: 'Средний' },
  big: { w: 12, h: 7, name: 'Большой' },
};

// Стены: для каждой клетки два бита. 1 = стена справа, 2 = стена снизу.
function generate(w, h) {
  const walls = new Array(w * h).fill(3);
  const seen = new Array(w * h).fill(false);
  const stack = [0];
  seen[0] = true;
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const x = cur % w;
    const y = Math.floor(cur / w);
    const nbrs = shuffle([
      [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1],
    ]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < w && ny < h && !seen[ny * w + nx]);
    if (!nbrs.length) {
      stack.pop();
      continue;
    }
    const [nx, ny] = nbrs[0];
    const next = ny * w + nx;
    if (nx === x + 1) walls[cur] &= ~1;
    if (nx === x - 1) walls[next] &= ~1;
    if (ny === y + 1) walls[cur] &= ~2;
    if (ny === y - 1) walls[next] &= ~2;
    seen[next] = true;
    stack.push(next);
  }
  return walls.join('');
}

export function newMaze(size = 'medium') {
  const { w, h } = SIZES[size] || SIZES.medium;
  return { size, w, h, walls: generate(w, h), paths: { styopa: '0', babushka: '0' }, solved: '' };
}

export function initialState() {
  return newMaze('medium');
}

export function needsRestart(st) {
  return !SIZES[st.size];
}

function open(st, a, b) {
  const { w } = st;
  const walls = st.walls;
  const [ax, ay, bx, by] = [a % w, Math.floor(a / w), b % w, Math.floor(b / w)];
  if (ay === by && bx === ax + 1) return !(walls[a] & 1);
  if (ay === by && bx === ax - 1) return !(walls[b] & 1);
  if (ax === bx && by === ay + 1) return !(walls[a] & 2);
  if (ax === bx && by === ay - 1) return !(walls[b] & 2);
  return false;
}

const parsePath = (s) => (s ? String(s).split(',').map(Number) : [0]);

let drawing = false;
let localPath = null;

export function render(el, st, ctx) {
  const { w, h } = st;
  const walls = st.walls.split('').map(Number);
  const cell = 10;
  const exit = w * h - 1;
  const center = (i) => [(i % w) * cell + cell / 2, Math.floor(i / w) * cell + cell / 2];
  const paths = { styopa: parsePath(st.paths?.styopa), babushka: parsePath(st.paths?.babushka) };
  if (drawing && localPath) paths[ctx.who] = localPath;

  let lines = '';
  for (let i = 0; i < w * h; i++) {
    const x = (i % w) * cell;
    const y = Math.floor(i / w) * cell;
    if (walls[i] & 1) lines += `M${x + cell} ${y} v${cell} `;
    if (walls[i] & 2) lines += `M${x} ${y + cell} h${cell} `;
  }
  const poly = (who) =>
    paths[who].length > 1
      ? `<polyline class="maze-path maze-path-${who}" points="${paths[who].map((i) => center(i).join(',')).join(' ')}"/>`
      : '';
  const [sx, sy] = center(0);
  const [ex, ey] = center(exit);
  const head = (who) => {
    const [x, y] = center(paths[who][paths[who].length - 1]);
    return `<circle class="maze-head maze-head-${who}" cx="${x}" cy="${y}" r="${cell * 0.36}"/>`;
  };

  el.innerHTML = `
    <div class="maze">
      <div class="maze-top">
        <div class="maze-status">${st.solved ? `Ура! ${ctx.names[st.solved]} ${st.solved === 'styopa' ? 'нашёл' : 'нашла'} выход!` : 'Проведи пальцем от котика до флажка'}</div>
        <div class="maze-sizes">
          ${Object.entries(SIZES)
            .map(([id, s]) => `<button class="btn size ${id === st.size ? 'active' : ''}" data-size="${id}">${s.name}</button>`)
            .join('')}
          <button class="btn ib undo"><span class="ib-ico">↩️</span><span class="ib-txt">Шаг назад</span></button>
          <button class="btn ib clear-mine"><span class="ib-ico">🧽</span><span class="ib-txt">Стереть мою линию</span></button>
        </div>
      </div>
      <svg class="maze-svg" viewBox="-2 -2 ${w * cell + 4} ${h * cell + 4}" preserveAspectRatio="xMidYMid meet">
        <rect x="0" y="0" width="${w * cell}" height="${h * cell}" fill="#fffdf6"/>
        <text x="${ex}" y="${ey + 3}" font-size="${cell * 0.7}" text-anchor="middle">🏁</text>
        ${poly('babushka')}${poly('styopa')}
        ${head('babushka')}${head('styopa')}
        <text x="${sx}" y="${sy + 3}" font-size="${cell * 0.7}" text-anchor="middle">🐱</text>
        <path d="${lines}" stroke="#6b4b8a" stroke-width="1.1" stroke-linecap="round" fill="none"/>
        <rect x="0" y="0" width="${w * cell}" height="${h * cell}" fill="none" stroke="#6b4b8a" stroke-width="1.8"/>
      </svg>
    </div>`;

  el.querySelectorAll('.size').forEach((b) => b.addEventListener('click', () => ctx.set('maze', newMaze(b.dataset.size))));
  el.querySelector('.undo').addEventListener('click', () => {
    const mine = parsePath(st.paths?.[ctx.who]);
    if (mine.length > 1) ctx.set(`maze/paths/${ctx.who}`, mine.slice(0, -1).join(','));
  });
  el.querySelector('.clear-mine').addEventListener('click', () => ctx.set(`maze/paths/${ctx.who}`, '0'));

  const svg = el.querySelector('.maze-svg');
  const pointAt = (e) => {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };
  const cellAt = (e) => {
    const p = pointAt(e);
    const cx = Math.floor(p.x / cell);
    const cy = Math.floor(p.y / cell);
    if (cx < 0 || cy < 0 || cx >= w || cy >= h) return -1;
    return cy * w + cx;
  };
  const nbrs = (a) => [a + 1, a - 1, a + w, a - w].filter((b) => b >= 0 && b < w * h && open(st, a, b));
  // Короткий путь по проходам (до 3 шагов), чтобы быстрый палец не застревал.
  const route = (from, to, avoid) => {
    const prev = new Map([[from, -1]]);
    let layer = [from];
    for (let d = 0; d < 3 && layer.length; d++) {
      const next = [];
      for (const a of layer)
        for (const b of nbrs(a)) {
          if (prev.has(b) || avoid.has(b)) continue;
          prev.set(b, a);
          if (b === to) {
            const r = [];
            for (let x = to; x !== from; x = prev.get(x)) r.unshift(x);
            return r;
          }
          next.push(b);
        }
      layer = next;
    }
    return null;
  };
  // Линия продолжается только от конца. Стена или своя линия ничего не стирают: линия просто ждёт.
  const extend = (c) => {
    const path = localPath;
    const last = path[path.length - 1];
    if (c < 0 || c === last) return false;
    const at = path.indexOf(c);
    if (at >= 0) {
      if (at >= path.length - 3) {
        path.length = at + 1; // медленно назад по своей линии
        return true;
      }
      return false;
    }
    const r = route(last, c, new Set(path));
    if (r) {
      path.push(...r);
      return true;
    }
    return false;
  };
  let sendTimer = null;
  const send = () => {
    clearTimeout(sendTimer);
    const snapshot = localPath.join(',');
    sendTimer = setTimeout(() => ctx.set(`maze/paths/${ctx.who}`, snapshot), 40);
  };

  // Обработчики висят на самом экране: при перерисовке SVG заменяется, а линия рисуется дальше.
  el.onpointerdown = (e) => {
    if (!e.target.closest('.maze-svg')) return;
    const mine = parsePath(st.paths?.[ctx.who]);
    const [hx, hy] = center(mine[mine.length - 1]);
    const p = pointAt(e);
    if (Math.hypot(p.x - hx, p.y - hy) > cell * 1.6) return; // начинать можно только у конца линии
    e.preventDefault();
    drawing = true;
    localPath = mine.slice();
    extend(cellAt(e));
    el.setPointerCapture?.(e.pointerId);
    render(el, st, ctx);
    send();
  };
  el.onpointermove = (e) => {
    if (!drawing) return;
    if (extend(cellAt(e))) {
      render(el, st, ctx);
      send();
    }
  };
  el.onpointerup = el.onpointercancel = () => {
    if (!drawing) return;
    drawing = false;
    clearTimeout(sendTimer);
    const path = localPath;
    localPath = null;
    if (path[path.length - 1] === exit && !st.solved) {
      ctx.set('maze', { ...st, paths: { ...st.paths, [ctx.who]: path.join(',') }, solved: ctx.who });
      ctx.celebrate();
      if (ctx.who === 'styopa') ctx.addStar();
      ctx.say('Ура! Выход найден!', 'styopa');
    } else {
      ctx.set(`maze/paths/${ctx.who}`, path.join(','));
    }
  };
}

export function cleanup(el) {
  el.onpointerdown = el.onpointermove = el.onpointerup = el.onpointercancel = null;
  drawing = false;
  localPath = null;
}
