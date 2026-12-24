// Домино вдвоём: у каждого свои косточки, на столе общая цепочка.
// Ходят по очереди; подходящие косточки приподняты, чтобы ребёнок видел, чем можно пойти.
import { shuffle } from '../util.js';
import { svgWrap, card, area, task, bigButton, smallButton, onClick, dragGhost, banner } from './mech.js';

export const meta = { id: 'domino', title: 'Домино', icon: 'domino' };

// max — наибольшее число на косточке, hand — сколько косточек раздаём каждому.
const SIZES = {
  short: { name: 'Короткая', max: 4, hand: 5 },
  long: { name: 'Длинная', max: 6, hand: 7 },
};
const PICS = ['🐸', '🐷', '🐱', '🐼', '🐳', '🦄', '🐞'];
const DOT_COLORS = ['', '#e74c3c', '#3b82f6', '#22a55a', '#e08a00', '#8b5cf6', '#c2256c'];
const WHO_OF = { s: 'styopa', b: 'babushka' };
const OTHER = { s: 'b', b: 's' };

/* ---------- правила ----------
   Косточка — две цифры («35»). Руки, кучка и цепочка — строки через пробел:
   пустые массивы Firebase не хранит, а пустые строки хранит. */
const list = (s) => String(s || '').split(' ').filter(Boolean);
const flip = (t) => t[1] + t[0];

export function newGame(size = 'short', pics = true, first = 's') {
  const { max, hand } = SIZES[size];
  const all = [];
  for (let a = 0; a <= max; a++) for (let b = a; b <= max; b++) all.push(`${a}${b}`);
  const deck = shuffle(all);
  return {
    size,
    pics,
    first,
    turn: first,
    s: deck.slice(0, hand).join(' '),
    b: deck.slice(hand, hand * 2).join(' '),
    yard: deck.slice(hand * 2).join(' '),
    chain: '', // косточки слева направо, уже повёрнутые как лежат
    left: 0, // сколько косточек легло левее самой первой
    last: '', // куда легла последняя: l или r
    skipped: '', // кто пропустил ход, потому что ходить нечем
    winner: '',
  };
}

export function initialState() {
  return newGame();
}

export function needsRestart(st) {
  return !!st.winner || !SIZES[st.size];
}

// К каким концам цепочки подходит косточка: '', 'l', 'r' или 'lr'.
export function sidesFor(st, t) {
  const ch = list(st.chain);
  if (!ch.length) return 'r';
  const l = ch[0][0];
  const r = ch[ch.length - 1][1];
  return (t.includes(l) ? 'l' : '') + (t.includes(r) ? 'r' : '');
}
export const canMove = (st, m) => list(st[m]).some((t) => sidesFor(st, t));

export function play(st, m, t, side) {
  const hand = list(st[m]);
  if (st.winner || st.turn !== m || !hand.includes(t) || !sidesFor(st, t).includes(side)) return null;
  const ch = list(st.chain);
  if (!ch.length) ch.push(t);
  else if (side === 'l') ch.unshift(t[1] === ch[0][0] ? t : flip(t));
  else ch.push(t[0] === ch[ch.length - 1][1] ? t : flip(t));
  const next = {
    ...st,
    [m]: hand.filter((x) => x !== t).join(' '),
    chain: ch.join(' '),
    left: st.left + (side === 'l' ? 1 : 0),
    last: side,
    skipped: '',
    turn: OTHER[m],
  };
  if (!next[m]) return { ...next, winner: m };
  return settle(next);
}

// Взять косточку из кучки можно, только если ходить нечем.
export function draw(st, m) {
  const yard = list(st.yard);
  if (st.winner || st.turn !== m || !yard.length || canMove(st, m)) return null;
  const t = yard.shift();
  return settle({ ...st, [m]: [...list(st[m]), t].join(' '), yard: yard.join(' '), skipped: '' });
}

// Кучка пустая и ходить нечем: ход сам переходит дальше, а если нечем обоим, партия закончена.
function settle(st) {
  if (st.yard || canMove(st, st.turn)) return st;
  const o = OTHER[st.turn];
  if (canMove(st, o)) return { ...st, turn: o, skipped: st.turn };
  const [s, b] = [list(st.s).length, list(st.b).length];
  return { ...st, winner: s === b ? 'draw' : s < b ? 's' : 'b', blocked: true };
}

/* ---------- раскладка цепочки змейкой ----------
   Места для косточек идут по полосе 14 клеток: ряд вправо, поворот вниз, ряд влево…
   Всего 35 мест при 28 косточках. Первая косточка ложится в середину. */
const SLOTS = [];
(function buildSlots() {
  const cells = [];
  for (let x = 0; x < 14; x++) cells.push([x, 0]);
  for (let row = 1; row <= 4; row++) {
    const right = row % 2 === 0;
    const turnX = right ? 1 : 13;
    cells.push([turnX, row * 2 - 1], [turnX, row * 2]);
    for (let k = 1; k <= 12; k++) cells.push([right ? turnX + k : turnX - k, row * 2]);
  }
  for (let i = 0; i < cells.length; i += 2) SLOTS.push([cells[i], cells[i + 1]]);
})();
const MIDDLE = 17;
const TABLE = { x: 470, y: 132, w: 1070, h: 610 };

export function layout(count, left) {
  // Если один хвост стал слишком длинным, вся цепочка сдвигается по змейке. По краям держим по свободному месту.
  const from = Math.max(1, Math.min(MIDDLE - left, SLOTS.length - 1 - count));
  const used = SLOTS.slice(from - 1, from + count + 1).flat();
  const xs = used.map((c) => c[0]);
  const ys = used.map((c) => c[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs) + 1, Math.min(...ys), Math.max(...ys) + 1];
  const u = Math.min(110, TABLE.w / (x1 - x0), TABLE.h / (y1 - y0));
  const ox = TABLE.x + TABLE.w / 2 - ((x0 + x1) / 2) * u;
  const oy = TABLE.y + TABLE.h / 2 - ((y0 + y1) / 2) * u;
  // Место i: -1 — свободное слева, count — свободное справа.
  const at = (i) => SLOTS[from + i].map(([x, y]) => [ox + (x + 0.5) * u, oy + (y + 0.5) * u]);
  return { u, at };
}

/* ---------- рисунки ---------- */
const DOTS = {
  0: [], 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
function half([x, y], u, v, pics, horiz) {
  if (pics) return `<text x="${x}" y="${y + u * 0.23}" font-size="${u * 0.64}" text-anchor="middle">${PICS[v]}</text>`;
  return DOTS[v]
    .map(([a, b]) => (horiz ? [b, a] : [a, b]))
    .map(([a, b]) => `<circle cx="${x + a * u * 0.25}" cy="${y + b * u * 0.25}" r="${u * 0.1}" fill="${DOT_COLORS[v]}"/>`)
    .join('');
}
// Косточка по центрам двух половинок; половинки рисуем отдельно, чтобы картинки всегда стояли ровно.
function bone(p, q, u, t, pics, stroke = '#6b4b2a') {
  const horiz = Math.abs(p[0] - q[0]) > Math.abs(p[1] - q[1]);
  const x = Math.min(p[0], q[0]) - u / 2;
  const y = Math.min(p[1], q[1]) - u / 2;
  const [w, h] = horiz ? [2 * u, u] : [u, 2 * u];
  const [mx, my] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const line = horiz ? `M${mx} ${my - u * 0.34} V${my + u * 0.34}` : `M${mx - u * 0.34} ${my} H${mx + u * 0.34}`;
  return `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="${u * 0.17}" fill="#fffaf0" stroke="${stroke}" stroke-width="4"/>
    <path d="${line}" stroke="#cbb08a" stroke-width="3.5" stroke-linecap="round"/>
    ${half(p, u, Number(t[0]), pics, horiz)}${half(q, u, Number(t[1]), pics, horiz)}`;
}
const boneBack = (x, y, u, col) => `<rect x="${x - u / 2}" y="${y - u}" width="${u}" height="${2 * u}" rx="${u * 0.18}" fill="${col}" stroke="#fff" stroke-width="3"/>`;

/* ---------- экран ---------- */
const HAND_Y = 858;
const THEIRS_Y = 88;
const CX = 1005; // середина стола
let selected = ''; // косточка, для которой выбираем конец цепочки (только на своём экране)

const handStep = (n) => Math.min(92, 1060 / Math.max(1, n));

// Своя рука у каждого снизу, а чужая сверху: указку второго игрока над его рукой показываем у верхних косточек.
export function pointerView(st, c) {
  if (!st || c.y * 1000 < 760 || c.x * 1600 < 450) return c;
  return { ...c, x: (CX + (c.x * 1600 - CX) * 0.45) / 1600, y: THEIRS_Y / 1000 };
}

export function render(el, st, ctx) {
  const me = ctx.mark;
  const them = OTHER[me];
  const hand = list(st[me]);
  const theirs = list(st[them]);
  const yard = list(st.yard);
  const chain = list(st.chain);
  const myTurn = !st.winner && st.turn === me;
  const mustDraw = myTurn && !canMove(st, me);
  if (!myTurn || !hand.includes(selected)) selected = '';
  const theirName = ctx.names[WHO_OF[them]];

  let t1;
  let t2;
  let icon = '🁫';
  if (st.winner === 'draw') [t1, t2, icon] = ['Ничья!', 'Ещё разок?', '🤝'];
  else if (st.winner) [t1, t2, icon] = ['Победа:', `${ctx.names[WHO_OF[st.winner]]}!`, '🏆'];
  else if (mustDraw) [t1, t2, icon] = ['Ходить нечем,', 'возьми из кучки', '👇'];
  else if (selected) [t1, t2, icon] = ['С какой стороны', 'положить?', '👉'];
  else if (myTurn) [t1, t2, icon] = ['Твой ход!', chain.length ? 'Найди такую же' : 'Положи любую', '👉'];
  else [t1, t2, icon] = ['Сейчас ходит', theirName, '⏳'];

  let b = area('#dff0e3') + task(t1, t2, icon, myTurn ? '#fff3b0' : '#fff');

  // Кучка
  b += card(40, 222, 380, 268);
  b += `<g class="${mustDraw ? 'tap yard dm-pulse' : ''}">`;
  const shown = Math.min(6, Math.ceil(yard.length / 2));
  for (let i = 0; i < shown; i++) b += boneBack(155 + i * 30, 300 - (i % 2) * 6, 38, '#8a6d4b');
  b += `<text x="230" y="${shown ? 384 : 330}" font-size="26" text-anchor="middle" class="t" style="fill:#9a8a78">${yard.length ? `В кучке: ${yard.length}` : 'Кучка пустая'}</text></g>`;
  if (yard.length) {
    b += `<g class="${mustDraw ? 'mbtn yard' : ''}"><rect x="70" y="404" width="320" height="68" rx="20" fill="${mustDraw ? '#ffd54a' : '#eee2cf'}"/>
      <text x="230" y="448" font-size="28" text-anchor="middle" class="t" ${mustDraw ? '' : 'style="fill:#b9a990"'}>Взять косточку</text></g>`;
  }

  // Настройки партии
  b += smallButton(40, 516, 183, 84, '🐸 Картинки', 'pics', { active: st.pics, fs: 26 });
  b += smallButton(237, 516, 183, 84, '⚂ Точки', 'dots', { active: !st.pics, fs: 26 });
  Object.entries(SIZES).forEach(([id, z], i) => {
    b += smallButton(40 + i * 197, 620, 183, 84, z.name, `size size-${id}`, { active: st.size === id, fs: 26 });
  });
  b += st.winner ? bigButton('Ещё раз ↺', 'again') : smallButton(40, 860, 380, 90, '🔄 Новая игра', 'again', { fs: 32 });
  if (st.skipped && !st.winner) {
    b += `<text x="230" y="760" font-size="25" text-anchor="middle" class="t" style="fill:#e8743b">Нечем ходить, пропуск:</text>
      <text x="230" y="796" font-size="25" text-anchor="middle" class="t" style="fill:#e8743b">${ctx.names[WHO_OF[st.skipped]]}</text>`;
  }

  // Косточки второго игрока — рубашкой вверх (в конце партии открываем)
  const col = them === 's' ? '#4cae67' : '#a07bd0';
  const ts = Math.min(44, 760 / Math.max(1, theirs.length));
  theirs.forEach((t, i) => {
    const x = CX + (i - (theirs.length - 1) / 2) * ts;
    const u = Math.min(32, ts - 6);
    b += st.winner ? bone([x, THEIRS_Y - u / 2], [x, THEIRS_Y + u / 2], u, t, st.pics) : boneBack(x, THEIRS_Y, u, col);
  });

  // Цепочка
  const { u, at } = layout(chain.length, st.left || 0);
  chain.forEach((t, i) => {
    const [p, q] = at(i);
    const fresh = (st.last === 'l' && i === 0) || (st.last === 'r' && i === chain.length - 1);
    b += `<g class="${fresh ? 'dm-new' : ''}">${bone(p, q, u, t, st.pics, fresh ? '#e8743b' : undefined)}</g>`;
  });
  // Свободные концы: горят, когда выбранная косточка подходит к обоим
  const spots = chain.length ? { l: at(-1), r: at(chain.length) } : { r: at(0) };
  for (const [side, [p, q]] of Object.entries(spots)) {
    if (chain.length && !selected) continue;
    const x = Math.min(p[0], q[0]) - u / 2;
    const y = Math.min(p[1], q[1]) - u / 2;
    const [w, h] = Math.abs(p[0] - q[0]) > 1 ? [2 * u, u] : [u, 2 * u];
    b += `<g class="${selected ? 'tap spot dm-pulse' : ''}" data-side="${side}"><rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="${u * 0.17}" fill="${selected ? '#ffe680' : '#fff'}" fill-opacity=".7" stroke="${selected ? '#e8a100' : '#8fbf9b'}" stroke-width="6" stroke-dasharray="14 10"/></g>`;
  }

  // Моя рука
  b += `<rect x="470" y="762" width="1070" height="190" rx="22" fill="#fff" opacity=".65"/>`;
  const step = handStep(hand.length);
  const hu = Math.min(80, step - 8);
  hand.forEach((t, i) => {
    const x = CX + (i - (hand.length - 1) / 2) * step;
    const ok = myTurn && !!sidesFor(st, t);
    const y = HAND_Y - (t === selected ? 20 : ok ? 8 : 0);
    b += `<g class="${myTurn ? 'tap' : ''} hand-bone" data-t="${t}" ${myTurn && !ok ? 'opacity=".45"' : ''}><g class="in">
      ${bone([x, y - hu / 2], [x, y + hu / 2], hu, t, st.pics, t === selected ? '#e8a100' : ok ? '#2e9d4f' : '#6b4b2a')}</g></g>`;
  });

  if (st.winner) {
    const text = st.winner === 'draw' ? 'Ничья! Косточек поровну' : `${st.blocked ? 'Ходов больше нет. ' : ''}Победа: ${ctx.names[WHO_OF[st.winner]]}!`;
    b += banner(text, st.winner === 'draw' ? '#e8743b' : '#2e9d4f', 150);
  }

  el.innerHTML = svgWrap(b, 'domino');
  const svg = el.querySelector('svg');

  const save = (next) => {
    if (!next) return;
    selected = '';
    ctx.set('domino', next);
    if (!next.winner) return;
    if (next.winner === 'draw') {
      ctx.say('Ничья! Давай ещё разок!', 'styopa');
      return;
    }
    ctx.celebrate();
    ctx.addStar();
    ctx.say(next.winner === 's' ? 'Ура! Ты победил!' : 'Бабушка победила! Давай ещё разок!', 'styopa');
  };
  const now = () => ctx.state.domino || st;

  onClick(el, '.yard', () => save(draw(now(), me)));
  onClick(el, '.pics', () => ctx.set('domino/pics', true));
  onClick(el, '.dots', () => ctx.set('domino/pics', false));
  onClick(el, '.size', (g) => ctx.set('domino', newGame(g.getAttribute('class').match(/size-(\w+)/)[1], st.pics, st.first)));
  onClick(el, '.again', () => ctx.set('domino', newGame(st.size, st.pics, OTHER[st.first])));
  onClick(el, '.spot', (g) => save(play(now(), me, selected, g.dataset.side)));

  // Нажали на косточку — ложится сама; подходит к двум концам — спрашиваем, к какому.
  const tapBone = (t, cur) => {
    const sides = sidesFor(cur, t);
    if (!sides) {
      const inner = document.querySelector(`#screen .hand-bone[data-t="${t}"] .in`);
      inner?.classList.remove('dm-no');
      inner?.getBoundingClientRect();
      inner?.classList.add('dm-no');
      return;
    }
    if (sides.length === 1) {
      save(play(cur, me, t, sides));
      return;
    }
    selected = selected === t ? '' : t;
    render(el, cur, ctx);
  };
  if (!myTurn) return;
  el.querySelectorAll('.hand-bone').forEach((g) =>
    g.addEventListener('pointerdown', (e) => {
      const t = g.dataset.t;
      const ghost = `<g opacity=".9">${bone([0, -hu / 2], [0, hu / 2], hu, t, st.pics)}</g>`;
      dragGhost(svg, e, ghost, (p, cancel) => {
        const cur = now();
        if (cancel || cur.turn !== me || cur.winner || !list(cur[me]).includes(t)) return;
        const sides = sidesFor(cur, t);
        if (p.y > 750 || sides.length < 2) {
          tapBone(t, cur);
          return;
        }
        // Принесли на стол: кладём к ближайшему концу.
        const ch = list(cur.chain);
        const L = layout(ch.length, cur.left || 0);
        const far = (i) => {
          const [a, c] = L.at(i);
          return Math.hypot(p.x - (a[0] + c[0]) / 2, p.y - (a[1] + c[1]) / 2);
        };
        save(play(cur, me, t, far(-1) < far(ch.length) ? 'l' : 'r'));
      });
    }),
  );
}
