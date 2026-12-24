// Задачки для «Закономерностей»: виды заданий взяты из тестов на логику для дошкольников
// (продолжи ряд, заплатка для коврика, найди тень, аналогии, таблица 3×3, зеркало, сложение картинок).
// Каждая функция возвращает { kind, items, answer, wrong, rule, ask }:
//   kind — как разложить на экране, wrong — неправильные варианты (первые — самые похожие).
import { shuffle, pick, range } from '../util.js';
import { SHAPES, COLORS } from '../figures.js';
import { cellKey, RUG_KINDS, GLYPH_KEYS } from '../cells.js';

const COLOR_KEYS = Object.keys(COLORS);
const PLAIN = SHAPES.filter((s) => s !== 'arrow');
const base = () => ({ shape: pick(PLAIN), color: pick(COLOR_KEYS), count: 1, rot: 0, size: 1, fill: 'solid' });
const ASK_NEXT = 'Что будет дальше?';
const ASK_CELL = 'Что должно быть вместо «?»';

/* ---------- ряды фигур: одно или два правила ---------- */
function ruleRotate() {
  const step = pick([45, 90]);
  const shape = pick(['arrow', 'triangle']);
  return { len: 5, apply: (f, k) => ({ ...f, shape, rot: (k * step) % 360 }), text: `фигура поворачивается на ${step}° каждый шаг`, uses: ['shape', 'rot'] };
}
function ruleColor() {
  const cols = shuffle(COLOR_KEYS).slice(0, pick([2, 3]));
  return { len: 5, min: cols.length + 1, apply: (f, k) => ({ ...f, color: cols[k % cols.length] }), text: `цвета повторяются по кругу (${cols.length})`, uses: ['color'] };
}
function ruleShape() {
  const sh = shuffle(PLAIN).slice(0, pick([2, 3]));
  return { len: 5, min: sh.length + 1, apply: (f, k) => ({ ...f, shape: sh[k % sh.length] }), text: `фигуры повторяются по кругу (${sh.length})`, uses: ['shape'] };
}
function ruleCount() {
  if (pick([true, false])) return { len: 4, apply: (f, k) => ({ ...f, count: k + 1 }), text: 'каждый раз фигур становится на одну больше', uses: ['count'] };
  return { len: 4, apply: (f, k) => ({ ...f, count: 5 - k }), text: 'каждый раз фигур становится на одну меньше', uses: ['count'] };
}
function ruleFill() {
  return { len: 5, apply: (f, k) => ({ ...f, fill: k % 2 ? 'empty' : 'solid' }), text: 'закрашенная и пустая фигура чередуются', uses: ['fill'] };
}
function ruleSize() {
  const sizes = pick([[0.45, 0.6, 0.75, 0.9], [0.95, 0.78, 0.6, 0.42]]);
  return { len: 3, apply: (f, k) => ({ ...f, size: sizes[k] }), text: `фигура каждый раз становится ${sizes[0] < sizes[3] ? 'больше' : 'меньше'}`, uses: ['size'] };
}
const RULES = [ruleRotate, ruleColor, ruleShape, ruleCount, ruleFill, ruleSize];

// Похожие, но неправильные фигуры: меняем по одному признаку.
function nearFigures(answer, uses) {
  const tweak = {
    color: (f) => ({ ...f, color: pick(COLOR_KEYS.filter((c) => c !== f.color)) }),
    shape: (f) => ({ ...f, shape: pick(PLAIN.filter((s) => s !== f.shape)), rot: 0 }),
    count: (f) => ({ ...f, count: f.count === 1 ? 2 : f.count - 1 }),
    rot: (f) => ({ ...f, rot: (f.rot + pick([90, 180, 270])) % 360 }),
    fill: (f) => ({ ...f, fill: f.fill === 'solid' ? 'empty' : 'solid' }),
    size: (f) => ({ ...f, size: f.size > 0.7 ? 0.5 : 0.95 }),
  };
  const keys = [...uses, ...shuffle(['color', 'shape', 'fill', 'count'])];
  return range(40).map((i) => {
    const k = keys[i % keys.length];
    if (k === 'shape' && answer.shape === 'arrow') return tweak.rot(answer);
    return tweak[k](answer);
  });
}

function row(count) {
  let rules;
  let len;
  do {
    rules = shuffle(RULES).slice(0, count).map((r) => r());
    len = Math.min(...rules.map((r) => r.len));
  } while (rules.some((a) => (a.min || 0) > len || rules.some((b) => a !== b && a.uses.some((u) => b.uses.includes(u)))));
  const start = base();
  const all = range(len + 1).map((k) => rules.reduce((f, r) => r.apply(f, k), start));
  return {
    kind: 'row', items: all.slice(0, len), answer: all[len], ask: ASK_NEXT,
    wrong: nearFigures(all[len], rules.flatMap((r) => r.uses)),
    rule: rules.map((r) => r.text).join(' и '),
  };
}

/* ---------- картинки по кругу: кот, рыба, кот, рыба… ---------- */
const CYCLE_SETS = [
  ['ЯБЛОКО', 'ГРУША', 'БАНАН', 'ЛИМОН', 'ВИШНЯ', 'СЛИВА'],
  ['МАШИНА', 'АВТОБУС', 'ПОЕЗД', 'РАКЕТА', 'ТРАКТОР', 'КОРАБЛЬ'],
  ['СОЛНЦЕ', 'ЛУНА', 'ЗВЕЗДА', 'РАДУГА', 'ТУЧА', 'ОГОНЬ'],
  ['РЫБА', 'ПАУК', 'РАК', 'ЖУК', 'ОСА', 'СОМ'],
  ['МЯЧ', 'ШАР', 'ПОДАРОК', 'ЮЛА', 'БАРАБАН', 'КУБИК'],
];
function cycle(patterns) {
  const pattern = pick(patterns);
  const words = shuffle(pick(CYCLE_SETS));
  const at = (k) => ({ t: 'pic', w: words['ABC'.indexOf(pattern[k % pattern.length])] });
  // Повтор должен быть виден целиком и начаться ещё раз.
  const len = pattern.length === 2 ? 4 : pattern.length + pick([1, 2]);
  return {
    kind: 'row', items: range(len).map(at), answer: at(len), ask: ASK_NEXT,
    wrong: words.map((w) => ({ t: 'pic', w })),
    rule: `картинки повторяются по кругу: по ${pattern.length} в каждом повторе`,
  };
}

/* ---------- половинки, тени ---------- */
const CLEAR = ['ЁЛКА', 'ГРИБ', 'ЯБЛОКО', 'ГРУША', 'МОРКОВЬ', 'ДОМ', 'ЗОНТ', 'ЧАШКА', 'ЧАЙНИК', 'КОРОНА', 'ЯКОРЬ', 'РАКЕТА', 'САМОЛЁТ', 'КОРАБЛЬ',
  'ТРАКТОР', 'МАШИНА', 'САПОГ', 'РЫБА', 'ПАУК', 'ВИШНЯ', 'ЗВЕЗДА', 'СНЕГОВИК', 'КЛЮЧ', 'МАК', 'БАНАН', 'ЖУК', 'ОСЁЛ', 'ТЫКВА'];
// Картинки, у которых сразу видно, куда они смотрят.
const SIDED = ['КЛЮЧ', 'ЧАЙНИК', 'САМОЛЁТ', 'САПОГ', 'ТРАКТОР', 'ПОЕЗД', 'РЫБА', 'ЧАШКА', 'СТУЛ', 'ПИЛА', 'МОЛОТОК', 'НОСОК'];

function half() {
  const [w, ...rest] = shuffle(CLEAR).slice(0, 4);
  const cell = (x) => ({ t: 'pic', w: x, half: 'r' });
  return { kind: 'half', items: [{ t: 'pic', w, half: 'l' }], answer: cell(w), wrong: rest.map(cell), ask: 'Найди вторую половинку', rule: 'половинки должны сложиться в одну картинку' };
}
function shadow() {
  const [w, ...rest] = shuffle(CLEAR).slice(0, 4);
  const cell = (x) => ({ t: 'pic', w: x, sil: 1 });
  return { kind: 'pair', items: [{ t: 'pic', w }], answer: cell(w), wrong: rest.map(cell), ask: 'Чья это тень? Найди такую же', rule: 'у тени такая же форма, как у картинки' };
}
function shadowTurned() {
  const [w, v] = shuffle(SIDED);
  const cell = (x, flip) => (flip ? { t: 'pic', w: x, sil: 1, flip: 1 } : { t: 'pic', w: x, sil: 1 });
  return {
    kind: 'pair', items: [{ t: 'pic', w }], answer: cell(w), wrong: [cell(w, 1), cell(v), cell(v, 1)],
    ask: 'Найди тень, которая смотрит туда же', rule: 'та же форма и та же сторона: одна из теней смотрит наоборот',
  };
}

/* ---------- что сначала, что потом ---------- */
function story() {
  const scene = (k, n) => ({ t: 'scene', k, n });
  return pick([
    () => ({ items: [4, 3, 2].map((n) => scene('candle', n)), answer: scene('candle', 1), wrong: [4, 3, 2].map((n) => scene('candle', n)), rule: 'свеча горит и становится короче' }),
    () => ({ items: [4, 3, 2].map((n) => scene('glass', n)), answer: scene('glass', 1), wrong: [4, 3, 2].map((n) => scene('glass', n)), rule: 'сок выпивают, в стакане остаётся всё меньше' }),
    () => ({ items: [0, 1, 2].map((n) => scene('glass', n)), answer: scene('glass', 3), wrong: [0, 1, 2].map((n) => scene('glass', n)), rule: 'сок наливают, в стакане становится больше' }),
    () => ({ items: [0, 1, 2].map((n) => scene('plant', n)), answer: scene('plant', 3), wrong: [0, 1, 2].map((n) => scene('plant', n)), rule: 'зёрнышко, росток, бутон, а потом цветок' }),
    () => {
      const s = pick([0, 1, 2, 3]);
      const at = (i) => scene('tree', (s + i) % 4);
      return { items: [0, 1, 2].map(at), answer: at(3), wrong: [0, 1, 2].map(at), rule: 'времена года идут по порядку: зима, весна, лето, осень' };
    },
  ])();
}
const storyRow = () => ({ kind: 'row', ask: ASK_NEXT, ...story() });

function build() {
  const [t, order, extra] = pick([
    ['house', 'wrdoc', 'каждый раз у домика появляется новая часть'],
    ['face', 'henmk', 'каждый раз у рожицы появляется новая часть'],
  ]);
  const cell = (s) => ({ t, s });
  return {
    kind: 'row', items: [1, 2, 3, 4].map((n) => cell(order.slice(0, n))), answer: cell(order), ask: ASK_NEXT,
    // Не хватает одной из прошлых частей или новая часть не появилась.
    wrong: [cell(order.slice(0, 4)), ...shuffle([1, 2, 3]).map((i) => cell(order.replace(order[i], '')))],
    rule: extra,
  };
}

function polygons() {
  const color = pick(COLOR_KEYS);
  const cell = (n) => ({ t: 'poly', n, color });
  const down = pick([true, false]);
  const seq = down ? [6, 5, 4, 3] : [3, 4, 5, 6];
  return {
    kind: 'row', items: seq.slice(0, 3).map(cell), answer: cell(seq[3]), wrong: [seq[2], down ? 6 : 8, seq[1]].map(cell), ask: ASK_NEXT,
    rule: `посчитайте углы: каждый раз на один ${down ? 'меньше' : 'больше'}`,
  };
}

/* ---------- квадратик бегает по клеткам ---------- */
const RING = [0, 1, 2, 5, 8, 7, 6, 3];
const gridCell = (n, marks) => {
  const d = Array(n * n).fill('.');
  for (const [i, l] of marks) d[i] = l;
  return { t: 'grid', n, d: d.join('') };
};
function walk() {
  const l = pick(['r', 'b', 'g', 'p']);
  const from = pick(range(8));
  const step = pick([1, 2, -1]);
  const at = (k) => gridCell(3, [[RING[(((from + k * step) % 8) + 8) % 8], l]]);
  return {
    kind: 'row', items: range(4).map(at), answer: at(4), ask: 'Куда квадратик прыгнет дальше?',
    wrong: [at(3), at(5), at(6), gridCell(3, [[4, l]]), at(1), at(2)],
    rule: `квадратик идёт по краю ${step > 0 ? 'по часовой стрелке' : 'против часовой стрелки'}${step === 2 ? ', через одну клетку' : ''}`,
  };
}
function walkTwo() {
  const [a, b] = shuffle(['r', 'b', 'g', 'p']);
  const from = pick(range(4)) * 2;
  // Навстречу друг другу; нечётный сдвиг не даёт им попасть в одну клетку.
  const pos = (k, dir, shift) => RING[(((from + shift + k * dir) % 8) + 8) % 8];
  const make = (i, j) => gridCell(3, [[i, a], [j, b]]);
  const at = (k) => make(pos(k, 1, 0), pos(k, -1, 1));
  const [i, j] = [pos(4, 1, 0), pos(4, -1, 1)];
  return {
    kind: 'row', items: range(4).map(at), answer: at(4), ask: 'Куда прыгнут два квадратика?',
    wrong: [make(j, i), make(i, pos(3, -1, 1)), make(pos(3, 1, 0), j), at(3), at(5), at(2)],
    rule: 'один квадратик идёт по часовой стрелке, другой навстречу ему',
  };
}

/* ---------- коврик с дыркой ---------- */
function rug(hard) {
  const [c1, c2] = shuffle(COLOR_KEYS);
  const k = pick(RUG_KINDS);
  const cell = (kind, a = c1, b = c2) => ({ t: 'rug', k: kind, c1: a, c2: b });
  const near = { v: 'h', h: 'v', d: 'u', u: 'd', c: 'v', o: 'c', z: 'h', r: 'd' }[k];
  const others = shuffle(RUG_KINDS.filter((x) => x !== k && x !== near)).map((x) => cell(x));
  const other = pick(COLOR_KEYS.filter((c) => c !== c1 && c !== c2));
  return {
    kind: 'rug', items: [cell(k)], answer: cell(k), ask: 'Какой заплаткой закрыть дырку?',
    wrong: hard ? [cell(near), cell(k, c2, c1), cell(k, c1, other), ...others] : others,
    rule: 'узор на заплатке должен продолжать узор коврика',
  };
}

/* ---------- таблицы ---------- */
const latin = (a) => range(9).map((i) => a[(Math.floor(i / 3) + (i % 3)) % 3]);
const grid9 = (items, extra) => ({ kind: 'grid', items: items.slice(0, 8), answer: items[8], ask: ASK_CELL, ...extra });

function latinPictures() {
  const words = shuffle(pick(CYCLE_SETS));
  const cell = (w) => ({ t: 'pic', w });
  return grid9(latin(words.slice(0, 3)).map(cell), { wrong: words.map(cell), rule: 'в каждой строке и в каждом столбце все три картинки разные' });
}
function matrixShapes() {
  const shapes = shuffle(PLAIN);
  const counts = shuffle([1, 2, 3]);
  const cols = latin(shuffle(COLOR_KEYS));
  const items = range(9).map((i) => ({ shape: shapes[Math.floor(i / 3)], count: counts[i % 3], color: cols[i], rot: 0, size: 1, fill: 'solid' }));
  return grid9(items, {
    wrong: nearFigures(items[8], ['shape', 'count', 'color']),
    rule: 'в строке одна фигура, в столбце одно количество, а цвета в каждой строке и столбце не повторяются',
  });
}
function matrixTurn() {
  const cols = shuffle(COLOR_KEYS);
  const start = pick([0, 90, 180, 270]);
  const items = range(9).map((i) => ({ shape: 'arrow', color: cols[Math.floor(i / 3)], count: 1, rot: (start + 90 * (i % 3)) % 360, size: 1, fill: 'solid' }));
  return grid9(items, { wrong: nearFigures(items[8], ['rot', 'color', 'rot']), rule: 'в строке один цвет, а стрелка каждый раз поворачивается направо' });
}
function matrixSize() {
  const shapes = shuffle(PLAIN);
  const cols = shuffle(COLOR_KEYS);
  const sizes = pick([[0.45, 0.7, 0.95], [0.95, 0.7, 0.45]]);
  const items = range(9).map((i) => ({ shape: shapes[Math.floor(i / 3)], color: cols[Math.floor(i / 3)], count: 1, rot: 0, size: sizes[i % 3], fill: 'solid' }));
  const a = items[8];
  return grid9(items, { wrong: [{ ...a, size: sizes[0] }, items[5], { ...a, shape: items[2].shape }, items[2]], rule: 'в строке одна и та же фигура, а размер меняется по порядку' });
}
function matrixFull() {
  const shapes = latin(shuffle(PLAIN));
  const cols = shuffle(COLOR_KEYS);
  const counts = [1, 2, 3, 3, 1, 2, 2, 3, 1];
  const items = range(9).map((i) => ({ shape: shapes[i], count: counts[i], color: cols[i % 3], rot: 0, size: 1, fill: Math.floor(i / 3) === 1 ? 'empty' : 'solid' }));
  return grid9(items, {
    wrong: nearFigures(items[8], ['shape', 'count', 'fill', 'color']),
    rule: 'в столбце один цвет, средняя строка пустая внутри, а фигуры и количество в строке и столбце не повторяются',
  });
}
function overlay() {
  const join = (a, b) => ({ t: 'over', s: GLYPH_KEYS.filter((k) => a === k || b === k).join('') });
  const one = (k) => ({ t: 'over', s: k });
  const g = shuffle(GLYPH_KEYS);
  const items = range(3).flatMap((r) => [one(g[r * 2]), one(g[r * 2 + 1]), join(g[r * 2], g[r * 2 + 1])]);
  return grid9(items, {
    ask: 'Наложи картинки друг на друга',
    wrong: [join(g[4], g[2]), join(g[5], g[0]), items[6], items[7], items[2]],
    rule: 'в каждой строке первая и вторая картинки накладываются и получается третья',
  });
}

/* ---------- аналогии: было → стало ---------- */
const table2 = (a, b, c, d, extra) => ({ kind: 'grid2', items: [a, b, c], answer: d, ask: 'Сделай внизу так же, как сверху', ...extra });

function analogy() {
  const [s1, s2] = shuffle(PLAIN);
  const [c1, c2, c3] = shuffle(COLOR_KEYS);
  const a = { ...base(), shape: s1, color: c1 };
  const b = { ...base(), shape: s2, color: c2 };
  const [change, key, rule] = pick([
    [(f) => ({ ...f, color: c3 }), 'color', 'фигура та же, а цвет стал другим'],
    [(f) => ({ ...f, size: 0.45 }), 'size', 'фигура стала маленькой'],
    [(f) => ({ ...f, fill: 'empty' }), 'fill', 'фигура стала пустой внутри'],
    [(f) => ({ ...f, count: 2 }), 'count', 'фигур стало две'],
    [(f) => ({ ...f, count: 3 }), 'count', 'фигур стало три'],
  ]);
  const d = change(b);
  return table2(a, change(a), b, d, { wrong: [b, change(a), a, ...nearFigures(d, [key, 'shape'])], rule });
}
function analogySwap() {
  const [s1, s2, s3, s4] = shuffle(PLAIN);
  const [c1, c2, c3, c4] = shuffle(COLOR_KEYS);
  const nest = (x, cx, y, cy) => ({ t: 'nest', a: x, ca: cx, b: y, cb: cy });
  return table2(nest(s1, c1, s2, c2), nest(s2, c2, s1, c1), nest(s3, c3, s4, c4), nest(s4, c4, s3, c3), {
    wrong: [nest(s3, c3, s4, c4), nest(s4, c3, s3, c4), nest(s4, c4, s1, c1), nest(s2, c2, s3, c3)],
    rule: 'большая и маленькая фигуры поменялись местами вместе со своими цветами',
  });
}

/* ---------- зеркало ---------- */
function mirror(n, filled) {
  const flip = (d) => range(n * n).map((i) => d[Math.floor(i / n) * n + (n - 1 - (i % n))]).join('');
  const over = (d) => range(n * n).map((i) => d[(n - 1 - Math.floor(i / n)) * n + (i % n)]).join('');
  const cols = shuffle(['r', 'b', 'g', 'y', 'p']);
  let d;
  do {
    const spots = shuffle(range(n * n)).slice(0, filled);
    d = range(n * n).map((i) => (spots.includes(i) ? cols[spots.indexOf(i) % 3] : '.')).join('');
  } while (new Set([d, flip(d), over(d), over(flip(d))]).size < 4);
  const cell = (x) => ({ t: 'grid', n, d: x });
  return {
    kind: 'mirror', items: [cell(d)], answer: cell(flip(d)), wrong: [d, over(d), over(flip(d))].map(cell),
    ask: 'Что видно в зеркале?', rule: 'в зеркале правая и левая стороны меняются местами',
  };
}

/* ---------- сложить и вычесть картинками ---------- */
function sum(minus) {
  const f = base();
  const n = (count) => ({ ...f, count });
  let a = pick([1, 2, 3, 4]);
  let b = pick(range(6 - a)) + 1;
  if (minus) {
    a = pick([3, 4, 5, 6]);
    b = pick(range(a - 1)) + 1;
  }
  const res = minus ? a - b : a + b;
  return {
    kind: minus ? 'minus' : 'plus', items: [n(a), n(b)], answer: n(res),
    wrong: shuffle([res - 1, res + 1, res + 2, res - 2, res + 3, res - 3].filter((x) => x >= 1 && x <= 6)).map(n),
    ask: minus ? 'Сколько останется?' : 'Сколько будет вместе?', rule: `${a} ${minus ? '−' : '+'} ${b} = ${res}`,
  };
}

/* ---------- два ряда через один ---------- */
function interleave(hard) {
  const [s1, s2] = shuffle(PLAIN);
  const [c1, c2] = shuffle(COLOR_KEYS);
  const a = (k) => ({ ...base(), shape: s1, color: c1, count: k + 1 });
  const b = (k) => ({ ...base(), shape: s2, color: c2, count: hard ? 4 - k : 1 });
  const all = range(7).map((i) => (i % 2 ? b((i - 1) / 2) : a(i / 2)));
  return {
    kind: 'row', items: all.slice(0, 6), answer: all[6], ask: ASK_NEXT, wrong: [b(2), a(2), a(4), b(1), a(1)],
    rule: `смотрите через одну: первых фигур становится больше${hard ? ', а вторых меньше' : ', а вторая всегда одна'}`,
  };
}

export const LEVELS = {
  1: { row: () => row(1), cycle: () => cycle(['AB', 'ABC']), half, shadow, story: storyRow },
  2: { row2: () => row(2), cycle2: () => cycle(['AAB', 'ABB', 'AABB']), walk, rug: () => rug(false), build, polygons, sum: () => sum(false) },
  3: { latin: latinPictures, analogy, mirror: () => mirror(3, 3), turned: shadowTurned, rugHard: () => rug(true), minus: () => sum(true) },
  4: { shapes: matrixShapes, turn: matrixTurn, size: matrixSize, swap: analogySwap, skip: () => interleave(false), walkTwo },
  5: { overlay, full: matrixFull, mirror4: () => mirror(4, 6), skipHard: () => interleave(true), row3: () => row(3) },
};

// Новая задачка уровня: не того же вида, что была, и с четырьмя разными ответами.
export function makePuzzle(level, prevType) {
  const kinds = LEVELS[level] || LEVELS[1];
  const type = pick(Object.keys(kinds).filter((t) => t !== prevType));
  const p = kinds[type]();
  const seen = new Set([cellKey(p.answer)]);
  const wrong = [];
  for (const w of p.wrong) {
    if (wrong.length === 3) break;
    if (seen.has(cellKey(w))) continue;
    seen.add(cellKey(w));
    wrong.push(w);
  }
  const options = shuffle([p.answer, ...wrong]);
  return { type, kind: p.kind, items: p.items, options, correct: options.indexOf(p.answer), rule: p.rule, ask: p.ask };
}
