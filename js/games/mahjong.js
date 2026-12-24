// «Маджонг с буквами» Натальи, переделанный для игры вдвоём: общий стол, у каждого своя выбранная плитка.
// Правила и уровни взяты из её версии: буква к букве, буква к картинке, железка к такой же, робот к любой.
import { shuffle } from '../util.js';

export const meta = { id: 'mahjong', title: 'Маджонг с буквами', icon: 'mahjong' };

const WORDS = {
  А: [['🍉', 'арбуз'], ['🦈', 'акула'], ['🍍', 'ананас']], Б: [['🍌', 'банан'], ['🦋', 'бабочка'], ['🥁', 'барабан']],
  В: [['🍇', 'виноград'], ['🐺', 'волк'], ['🚲', 'велосипед']], Г: [['🍄', 'гриб'], ['🎸', 'гитара'], ['🍐', 'груша']],
  Д: [['🏠', 'дом'], ['🐬', 'дельфин'], ['🌳', 'дерево']], Е: [['🌲', 'ель'], ['🦝', 'енот'], ['🦄', 'единорог']],
  Ё: [['🦔', 'ёжик'], ['🎄', 'ёлка']], Ж: [['🦒', 'жираф'], ['🪲', 'жук']], З: [['🦓', 'зебра'], ['☂️', 'зонт'], ['⭐', 'звезда']],
  И: [['🦃', 'индюк'], ['🧸', 'игрушка']], К: [['🐱', 'кот'], ['🐳', 'кит'], ['🐮', 'корова']], Л: [['🦁', 'лев'], ['🦊', 'лиса'], ['🍋', 'лимон']],
  М: [['🐭', 'мышь'], ['⚽', 'мяч'], ['🥕', 'морковь']], Н: [['🦏', 'носорог'], ['✂️', 'ножницы'], ['🧦', 'носок']],
  О: [['🐒', 'обезьяна'], ['🐙', 'осьминог'], ['🥒', 'огурец']], П: [['🐧', 'пингвин'], ['🐝', 'пчела'], ['🍅', 'помидор']],
  Р: [['🤖', 'робот'], ['🚀', 'ракета'], ['🐟', 'рыба']], С: [['🐘', 'слон'], ['✈️', 'самолёт'], ['🧀', 'сыр']],
  Т: [['🐯', 'тигр'], ['🎂', 'торт'], ['🚜', 'трактор']], У: [['🦆', 'утка'], ['🐌', 'улитка']], Ф: [['🦩', 'фламинго'], ['🔦', 'фонарик'], ['🚩', 'флаг']],
  Х: [['🐹', 'хомяк'], ['🍞', 'хлеб']], Ц: [['🐥', 'цыплёнок'], ['🌸', 'цветок']], Ч: [['🐢', 'черепаха'], ['⏰', 'часы']],
  Ш: [['🎈', 'шарик'], ['🍫', 'шоколад']], Щ: [['🐶', 'щенок']], Я: [['🍎', 'яблоко'], ['🥚', 'яйцо'], ['🍓', 'ягода']],
};
const INK = ['#d9480f', '#1c64c4', '#2b8a3e', '#ae3ec9', '#c2255c', '#0b7285', '#8d5524', '#5f3dc4', '#e67700', '#5c940d'];
const keyColor = (k) => INK[Math.max(0, Object.keys(WORDS).indexOf(k)) % INK.length];

/* ---------- железки (SVG, viewBox 40×50) ---------- */
function boltArt(n) {
  const xs = n === 1 ? [20] : n === 2 ? [12, 28] : [8, 20, 32];
  return xs
    .map(
      (x) => `<polygon points="${x - 5},4 ${x + 5},4 ${x + 8},10 ${x + 5},16 ${x - 5},16 ${x - 8},10" fill="#6c7a89" stroke="#3d4855" stroke-width="1.2"/>
    <rect x="${x - 2.5}" y="16" width="5" height="30" fill="#8796a6" stroke="#3d4855" stroke-width="1"/>
    ${[22, 28, 34, 40].map((y) => `<line x1="${x - 2.5}" y1="${y}" x2="${x + 2.5}" y2="${y + 2}" stroke="#3d4855" stroke-width="1"/>`).join('')}`,
    )
    .join('');
}
function gear(cx, cy, r) {
  let t = '';
  for (let k = 0; k < 8; k++)
    t += `<rect x="${cx - 2.2}" y="${cy - r - 3.2}" width="4.4" height="5" rx="1" fill="#e08a12" transform="rotate(${k * 45} ${cx} ${cy})"/>`;
  return t + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f2a227" stroke="#9c5a05" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="${r * 0.38}" fill="#eef2f6" stroke="#9c5a05" stroke-width="1"/>`;
}
function gearArt(n) {
  if (n === 1) return gear(20, 25, 11);
  if (n === 2) return gear(20, 14, 8) + gear(20, 37, 8);
  return gear(20, 12, 7.5) + gear(10, 35, 7.5) + gear(30, 35, 7.5);
}
function batArt(n) {
  let s = `<rect x="15" y="3" width="10" height="5" rx="1.5" fill="#3d4855"/><rect x="9" y="7" width="22" height="40" rx="4" fill="#fff" stroke="#2f7d32" stroke-width="2.5"/>`;
  for (let k = 0; k < n; k++) s += `<rect x="13" y="${36 - k * 12}" width="14" height="8" rx="2" fill="#4caf50"/>`;
  return s;
}
function chipArt() {
  let s = '';
  for (let k = 0; k < 4; k++) {
    const y = 13 + k * 7;
    s += `<rect x="4" y="${y}" width="6" height="3" fill="#8a6fc0"/><rect x="30" y="${y}" width="6" height="3" fill="#8a6fc0"/>`;
  }
  return s + `<rect x="9" y="9" width="22" height="32" rx="3" fill="#5b3fa0" stroke="#33206b" stroke-width="1.5"/><rect x="14" y="17" width="12" height="16" rx="2" fill="none" stroke="#c9b6f2" stroke-width="1.5"/><circle cx="13" cy="13" r="1.6" fill="#c9b6f2"/>`;
}
const IRON = [
  { k: 'bolt1', t: 'bolt', n: 1 }, { k: 'bolt2', t: 'bolt', n: 2 }, { k: 'bolt3', t: 'bolt', n: 3 },
  { k: 'gear1', t: 'gear', n: 1 }, { k: 'gear2', t: 'gear', n: 2 }, { k: 'gear3', t: 'gear', n: 3 },
  { k: 'bat1', t: 'bat', n: 1 }, { k: 'bat2', t: 'bat', n: 2 }, { k: 'bat3', t: 'bat', n: 3 }, { k: 'chip', t: 'chip', n: 1 },
];
const IRON_NAMES = { bolt: ['болт', 'два болта', 'три болта'], gear: ['шестерёнка', 'две шестерёнки', 'три шестерёнки'], bat: ['батарейка', 'батарейка', 'батарейка'], chip: ['чип'] };
const ironArt = (it) => `<svg class="mj-art" viewBox="0 0 40 50">${{ bolt: boltArt, gear: gearArt, bat: batArt, chip: chipArt }[it.t](it.n)}</svg>`;
const BOT = `<path d="M20 3v5" stroke="#3d4855" stroke-width="2.5"/><circle cx="20" cy="3.5" r="3" fill="#ff8a1f"/>
<rect x="6" y="8" width="28" height="24" rx="7" fill="#ffb02e" stroke="#9c5a05" stroke-width="1.8"/>
<rect x="2" y="15" width="4" height="10" rx="1.5" fill="#9c5a05"/><rect x="34" y="15" width="4" height="10" rx="1.5" fill="#9c5a05"/>
<circle cx="14" cy="18" r="4.5" fill="#fff"/><circle cx="26" cy="18" r="4.5" fill="#fff"/>
<circle cx="14.6" cy="18.4" r="2.4" fill="#16202c"/><circle cx="26.6" cy="18.4" r="2.4" fill="#16202c"/>
<path d="M13 26q7 4 14 0" stroke="#16202c" stroke-width="2" fill="none" stroke-linecap="round"/>
<rect x="12" y="32" width="16" height="6" rx="2" fill="#7d93ab"/>`;

/* ---------- уровни-фигуры ---------- */
const R = (c, r, w, h, l) => ({ c, r, w, h, l });
const SHAPES = [
  { name: 'Домик', mask: ['..##..', '.####.', '######', '##..##', '##..##'], up: [] },
  { name: 'Рыбка', mask: ['.###...#', '#####.##', '########', '#####.##', '.###...#'], up: [] },
  { name: 'Сердечко', mask: ['.##..##.', '########', '########', '.######.', '..####..', '...##...'], up: [] },
  { name: 'Ёлочка', mask: ['...##...', '..####..', '.######.', '..####..', '.######.', '########', '...##...'], up: [R(3, 4, 2, 2, 1)] },
  { name: 'Кораблик', mask: ['...###..', '...#....', '..##....', '.###....', '####....', '...#....', '########', '.######.'], up: [R(2, 6, 4, 1, 1)] },
  { name: 'Голова робота', mask: ['#......#', '.#....#.', '.######.', '##.##.##', '########', '.##..##.', '.######.'], up: [R(3, 3, 2, 2, 1)] },
  { name: 'Ракета', mask: ['...##...', '..####..', '..####..', '..####..', '.######.', '##.##.##'], up: [R(3, 1, 2, 4, 1)] },
  { name: 'Бабочка', mask: ['..#..#..', '##.##.##', '########', '...##...', '########', '########', '###..###', '.##..##.'], up: [R(3, 4, 2, 2, 1)] },
  { name: 'Цветок', mask: ['.##..##.', '########', '.######.', '########', '.##..##.', '...##...', '.####...', '...##...'], up: [R(2, 1, 4, 3, 1)] },
  { name: 'Шестерёнка', mask: ['.#.##.#.', '########', '.##..##.', '.##..##.', '########', '.#.##.#.'], up: [R(2, 1, 4, 1, 1), R(2, 4, 4, 1, 1)] },
  { name: 'Звезда', mask: ['...##...', '...##...', '########', '.######.', '..####..', '.##..##.', '##....##'], up: [R(1, 2, 6, 1, 1), R(2, 3, 4, 1, 1), R(3, 4, 2, 1, 1), R(3, 2, 2, 2, 2)] },
  { name: 'Грибок', mask: ['..####..', '.######.', '########', '########', '...##...', '...##...', '..####..'], up: [R(1, 1, 6, 2, 1), R(2, 2, 4, 1, 2), R(3, 4, 2, 2, 1)] },
  { name: 'Робот', mask: ['..####..', '..####..', '########', '#.####.#', '#.####.#', '..#..#..', '..#..#..', '.##..##.'], up: [R(2, 2, 4, 3, 1), R(3, 0, 2, 2, 1), R(3, 3, 2, 2, 2)] },
  { name: 'Кит', mask: ['.....#.#', '......#.', '#.#####.', '########', '.#######', '..######', '...####.'], up: [R(2, 3, 6, 2, 1), R(3, 3, 4, 2, 2), R(4, 3, 2, 1, 3), R(3, 5, 4, 1, 1)] },
  { name: 'Машинка', mask: ['..####..', '.#.##.#.', '########', '########', '.##..##.', '.##..##.'], up: [R(0, 2, 8, 2, 1), R(1, 2, 6, 2, 2), R(3, 0, 2, 1, 1)] },
  { name: 'Кошка', mask: ['#......#', '##....##', '########', '########', '########', '.######.', '..####..'], up: [R(1, 2, 6, 3, 1), R(2, 3, 4, 2, 2), R(3, 3, 2, 1, 3)] },
  { name: 'Крепость', mask: ['#.#..#.#', '########', '########', '########', '###..###', '###..###'], up: [R(1, 1, 6, 3, 1), R(2, 1, 4, 3, 2), R(3, 2, 2, 1, 3)] },
  { name: 'Летающая тарелка', mask: ['...##...', '..####..', '########', '########', '########', '.##..##.'], up: [R(0, 2, 8, 3, 1), R(1, 2, 6, 3, 2), R(2, 2, 4, 3, 3), R(3, 3, 2, 1, 4)] },
];
const IRON_SHARE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.25, 0.25, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3];
const PIC_SHARE = [0, 0, 0, 0, 0, 0.3, 0.45, 0.55, 0.65, 0.7, 0.6, 0.7, 0.8, 0.9, 0.9, 1, 1, 1];
const JOKERS = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2];
const COLOR_HINT_LEVELS = 13;

function buildPos(s) {
  const pos = [];
  s.mask.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '#') pos.push({ c, r, l: 0 }); }));
  s.up.forEach((q) => { for (let r = q.r; r < q.r + q.h; r++) for (let c = q.c; c < q.c + q.w; c++) pos.push({ c, r, l: q.l }); });
  if (pos.length % 2) pos.splice(pos.findIndex((p) => p.l === 0), 1);
  return pos;
}
SHAPES.forEach((s) => {
  s.pos = buildPos(s);
  s.cols = Math.max(...s.mask.map((m) => m.length));
  s.rows = s.mask.length;
});

/* ---------- правила ---------- */
function matchable(a, b) {
  if (a === b) return false;
  if (a.kind === 'J' || b.kind === 'J') return true;
  if (a.kind === 'I' || b.kind === 'I') return a.kind === b.kind && a.key === b.key;
  return a.key === b.key && !(a.kind === 'P' && b.kind === 'P');
}
function isFree(t, set) {
  if (set.some((o) => o.l > t.l && o.c === t.c && o.r === t.r)) return false;
  const L = set.some((o) => o.l === t.l && o.r === t.r && o.c === t.c - 1);
  const Rr = set.some((o) => o.l === t.l && o.r === t.r && o.c === t.c + 1);
  return !L || !Rr;
}

// Буквы берём из выбранных мамой (если их хотя бы 3 с картинками), иначе весь алфавит.
function letterKeys(ctx) {
  const known = ctx.letters().filter((l) => WORDS[l]);
  return known.length >= 3 ? known : Object.keys(WORDS);
}

function makePairs(i, n, keys) {
  const pairs = [];
  const nJ = JOKERS[i];
  const nI = Math.round(n * IRON_SHARE[i]);
  const nL = n - nJ - nI;
  const nP = Math.round(nL * PIC_SHARE[i]);
  for (let k = 0; k < nJ; k++) pairs.push([{ kind: 'J', key: 'J' }, { kind: 'J', key: 'J' }]);
  let ip = [];
  while (ip.length < nI) ip = ip.concat(shuffle(IRON));
  ip.slice(0, nI).forEach((it) => pairs.push([{ kind: 'I', key: it.k }, { kind: 'I', key: it.k }]));
  let lp = [];
  while (lp.length < nL) lp = lp.concat(shuffle(keys));
  const used = {};
  lp.slice(0, nL).forEach((k, j) => {
    if (j < nP) {
      const opts = WORDS[k];
      const u = (used[k] = (used[k] || 0) + 1);
      const p = opts[(u + Math.floor(Math.random() * opts.length)) % opts.length];
      pairs.push([{ kind: 'L', key: k }, { kind: 'P', key: k, pic: p[0], word: p[1] }]);
    } else pairs.push([{ kind: 'L', key: k }, { kind: 'L', key: k }]);
  });
  return pairs;
}

const CONTENT = ['kind', 'key', 'pic', 'word'];
// Раскладываем в обратном порядке (снимая свободные пары), чтобы любой расклад решался.
function deal(spots, pairs) {
  for (let tries = 0; tries < 300; tries++) {
    spots.forEach((s) => CONTENT.forEach((k) => delete s[k]));
    let rest = spots.slice();
    const ps = shuffle(pairs);
    let ok = true;
    while (rest.length) {
      const free = shuffle(rest.filter((t) => isFree(t, rest)));
      if (free.length < 2) { ok = false; break; }
      const [a, b] = free;
      const [pa, pb] = ps.pop();
      Object.assign(a, pa);
      Object.assign(b, pb);
      rest = rest.filter((t) => t !== a && t !== b);
    }
    if (ok) return true;
  }
  return false;
}

function reshuffle(tiles) {
  const live = tiles.filter((t) => !t.gone);
  const pool = live.map((t) => ({ kind: t.kind, key: t.key, pic: t.pic, word: t.word }));
  const pairs = [];
  const take = (pred) => { const j = pool.findIndex(pred); return j < 0 ? null : pool.splice(j, 1)[0]; };
  pool.filter((x) => x.kind === 'P').forEach((p) => {
    pool.splice(pool.indexOf(p), 1);
    const l = take((x) => x.kind === 'L' && x.key === p.key);
    if (l) pairs.push([l, p]); else pool.push(p);
  });
  let changed = true;
  while (changed) {
    changed = false;
    for (let a = 0; a < pool.length && !changed; a++)
      for (let b = a + 1; b < pool.length; b++) {
        const x = pool[a];
        const y = pool[b];
        if (x.kind !== 'J' && y.kind !== 'J' && x.kind !== 'P' && y.kind !== 'P' && x.kind === y.kind && x.key === y.key) {
          pairs.push([x, y]); pool.splice(b, 1); pool.splice(a, 1); changed = true; break;
        }
      }
  }
  while (pool.length) {
    const x = pool.shift();
    let j = pool.findIndex((y) => y.kind === 'J');
    if (x.kind === 'J' || j < 0) j = 0;
    const y = pool.splice(j, 1)[0];
    if (!matchable(x, y) && x.kind !== 'J' && y.kind !== 'J') Object.assign(y, x.kind === 'P' ? { kind: 'L', key: x.key, pic: '', word: '' } : { ...x });
    pairs.push([x, y]);
  }
  if (!deal(live, pairs)) {
    // Не разложилось (например, плитки остались стопкой): кладём оставшиеся в один слой.
    const taken = new Set();
    const spotKey = (t) => `${t.c},${t.r}`;
    const rows = Math.max(...tiles.map((t) => t.r)) + 1;
    const cols = Math.max(...tiles.map((t) => t.c)) + 1;
    const spare = [];
    for (let r = 0; r < rows + 4; r++) for (let c = 0; c < cols; c++) spare.push({ c, r });
    live.forEach((t) => {
      if (taken.has(spotKey(t))) {
        const s = spare.find((q) => !taken.has(spotKey(q)) && !live.some((o) => o.c === q.c && o.r === q.r));
        t.c = s.c;
        t.r = s.r;
      }
      t.l = 0;
      taken.add(spotKey(t));
    });
    deal(live, pairs);
  }
  return tiles;
}

// Можно ли доиграть до конца? Перебор с запоминанием тупиков (с ограничением по времени),
// а если перебор не уложился — несколько случайных попыток.
// Ребёнок не думает на несколько ходов вперёд, поэтому после каждого хода держим расклад решаемым.
function canFinish(tiles) {
  const start = tiles.filter((t) => !t.gone);
  const dead = new Set();
  let budget = 4000;
  const pairsOf = (rest) => {
    const free = rest.filter((t) => isFree(t, rest));
    const out = [];
    for (let a = 0; a < free.length; a++)
      for (let b = a + 1; b < free.length; b++) if (matchable(free[a], free[b])) out.push([free[a], free[b]]);
    // Сначала пары без робота и пары повыше: они открывают плитки под собой.
    const score = ([x, y]) => (x.kind === 'J' || y.kind === 'J' ? 100 : 0) - x.l - y.l;
    return out.sort((p, q) => score(p) - score(q));
  };
  const dfs = (rest) => {
    if (!rest.length) return true;
    if (--budget < 0) return null;
    const key = rest.map((t) => tiles.indexOf(t)).join(',');
    if (dead.has(key)) return false;
    let unknown = false;
    for (const [x, y] of pairsOf(rest)) {
      const r = dfs(rest.filter((t) => t !== x && t !== y));
      if (r) return true;
      if (r === null) unknown = true;
    }
    if (!unknown) dead.add(key);
    return unknown ? null : false;
  };
  const exact = dfs(start);
  if (exact !== null) return exact;
  for (let run = 0; run < 40; run++) {
    let rest = start.slice();
    while (rest.length) {
      const ps = pairsOf(rest);
      if (!ps.length) break;
      const [x, y] = ps[Math.floor(Math.random() * Math.min(ps.length, 3))];
      rest = rest.filter((t) => t !== x && t !== y);
    }
    if (!rest.length) return true;
  }
  return false;
}

function newLevel(i, ctx, done) {
  const s = SHAPES[i];
  const tiles = s.pos.map((p) => ({ ...p }));
  deal(tiles, makePairs(i, tiles.length / 2, letterKeys(ctx)));
  const all = tiles.map((t) => ({ ...t, gone: false }));
  // first — исходный расклад для кнопки «Всё сначала»: по ходу игры плитки могут перекладываться.
  return { level: i, view: 'game', tiles: all, first: JSON.stringify(all), sel: { styopa: -1, babushka: -1 }, hint: '', done: done || '' };
}

// Все плитки снова на поле. У партий, начатых до появления кнопки, исходного расклада нет: раздаём уровень заново.
function restart(st, ctx) {
  if (!st.first) return newLevel(st.level, ctx, st.done);
  return { ...st, tiles: JSON.parse(st.first), sel: { styopa: -1, babushka: -1 }, hint: '', mixed: 0 };
}

export function initialState() {
  return { view: 'levels', level: 0, tiles: [], sel: { styopa: -1, babushka: -1 }, hint: '', done: '' };
}

function tileHTML(t) {
  if (t.kind === 'L') return `<span class="mj-up" style="color:${keyColor(t.key)}">${t.key}</span>`;
  if (t.kind === 'P') return `<span class="mj-pic">${t.pic}</span><span class="mj-word">${t.word}</span>`;
  if (t.kind === 'I') return ironArt(IRON.find((i) => i.k === t.key));
  return `<svg class="mj-art" viewBox="0 0 40 40">${BOT}</svg>`;
}
function label(t) {
  if (t.kind === 'L') return t.key;
  if (t.kind === 'P') return t.word;
  if (t.kind === 'I') { const it = IRON.find((i) => i.k === t.key); return IRON_NAMES[it.t][it.n - 1]; }
  return 'Робот!';
}
function sayPair(a, b) {
  const [x, y] = a.kind === 'J' ? [b, a] : [a, b];
  if (x.kind === 'J') return 'Робот!';
  if (y.kind === 'J' || x.kind === 'I') return label(x);
  const p = x.kind === 'P' ? x : y.kind === 'P' ? y : null;
  const w = p || (() => { const ws = WORDS[x.key] || []; const r = ws[Math.floor(Math.random() * ws.length)]; return r ? { word: r[1] } : null; })();
  return w ? `${x.key}... ${w.word}` : x.key;
}

const toArr = (v) => (Array.isArray(v) ? v : Object.values(v || {}));

export function render(el, st, ctx) {
  const doneSet = new Set(String(st.done || '').split(',').filter(Boolean).map(Number));
  if (st.view !== 'game') {
    const next = SHAPES.findIndex((_, i) => !doneSet.has(i));
    el.innerHTML = `
      <div class="mj-levels-wrap">
        <div class="pt-status">Маджонг с буквами: выбери уровень</div>
        <div class="mj-legend">
          <span>Буква к букве</span><span>Буква к картинке</span><span>Железка к такой же</span><span>Робот к любой</span>
        </div>
        <div class="mj-levels">
          ${SHAPES.map((s, i) => `<button class="mj-lvl ${doneSet.has(i) ? 'done' : ''} ${i === next ? 'next' : ''}" data-i="${i}">
              <b>${i + 1}</b> ${s.name}${doneSet.has(i) ? ' ⭐' : ''}<small>пар: ${s.pos.length / 2}</small></button>`).join('')}
        </div>
      </div>`;
    el.querySelectorAll('.mj-lvl').forEach((b) => b.addEventListener('click', () => ctx.set('mahjong', newLevel(Number(b.dataset.i), ctx, st.done))));
    return;
  }

  const shape = SHAPES[st.level];
  const tiles = toArr(st.tiles).map((t, i) => ({ ...t, i }));
  const live = tiles.filter((t) => !t.gone);
  live.forEach((t) => (t.free = isFree(t, live)));
  const sel = st.sel || {};
  const mySel = sel[ctx.who] ?? -1;
  const otherSel = sel[ctx.other] ?? -1;
  const hint = String(st.hint || '').split(',').filter(Boolean).map(Number);
  const freeTiles = live.filter((t) => t.free);
  const findPair = () => {
    for (const a of freeTiles) for (const b of freeTiles) if (a.kind !== 'J' && b.kind !== 'J' && matchable(a, b)) return [a, b];
    for (const a of freeTiles) for (const b of freeTiles) if (matchable(a, b)) return [a, b];
    return null;
  };
  const stuck = live.length > 0 && !findPair();
  const save = (patch) => ctx.set('mahjong', { ...st, ...patch });
  const mix = () => ({ tiles: reshuffle(toArr(st.tiles).map((t) => ({ ...t }))), sel: { styopa: -1, babushka: -1 }, hint: '' });
  // Если ходов не осталось (старый расклад), перемешиваем сами, не дожидаясь кнопки.
  if (stuck) {
    save({ ...mix(), mixed: 1 });
    return;
  }
  const justMixed = !!st.mixed;

  el.innerHTML = `
    <div class="mj">
      <div class="mj-bar">
        <button class="btn ib levels"><span class="ib-ico">⬅️</span><span class="ib-txt">Уровни</span></button>
        <b>${st.level + 1}. ${shape.name}</b>
        <span class="mj-count">Пар: ${live.length / 2}</span>
        <button class="btn ib hint-btn"><span class="ib-ico">💡</span><span class="ib-txt">Подсказка</span></button>
        <button class="btn ib shuffle"><span class="ib-ico">🔀</span><span class="ib-txt">Перемешать</span></button>
        <button class="btn ib restart" ${live.length === tiles.length ? 'disabled' : ''}><span class="ib-ico">↩️</span><span class="ib-txt">Всё сначала</span></button>
      </div>
      ${justMixed ? '<div class="mj-mixed">🔀 Плитки перемешались, чтобы ходы были!</div>' : ''}
      <div class="mj-stage"><div class="mj-board"></div></div>
    </div>`;

  // Размер плиток под место, которое реально осталось под поле (с запасом под тень).
  const stageEl = el.querySelector('.mj-stage');
  const maxL = Math.max(...shape.pos.map((p) => p.l));
  const cols = Math.max(shape.cols, ...live.map((t) => t.c + 1));
  const rows = Math.max(shape.rows, ...live.map((t) => t.r + 1));
  const W = stageEl.clientWidth - 16;
  const H = stageEl.clientHeight - 20;
  const tw = Math.max(12, Math.floor(Math.min(W / (cols + maxL * 0.09), H / (rows * 1.25 + maxL * 0.09))));
  const th = Math.round(tw * 1.25);
  const lift = Math.max(2, Math.round(tw * 0.09));

  const tileEls = live
    .slice()
    .sort((a, b) => a.l - b.l || a.r - b.r || a.c - b.c)
    .map((t) => {
      const cls = ['mj-tile', t.kind === 'J' ? 'joker' : '', t.free ? '' : 'blocked', t.i === mySel ? 'sel-me' : '', t.i === otherSel ? `sel-other sel-${ctx.other}` : '', hint.includes(t.i) ? 'hint' : ''].join(' ');
      const tint = (t.kind === 'L' || t.kind === 'P') && st.level < COLOR_HINT_LEVELS ? `outline:3px solid ${keyColor(t.key)};outline-offset:-3px;` : '';
      return `<button class="${cls}" data-i="${t.i}" style="left:${t.c * tw - t.l * lift + maxL * lift + 4}px;top:${t.r * th - t.l * lift + maxL * lift + 4}px;width:${tw - 4}px;height:${th - 4}px;z-index:${t.l * 1000 + t.r * 20 + t.c};--fs:${Math.round(tw * 0.6)}px;${tint}">${tileHTML(t)}</button>`;
    })
    .join('');

  const board = el.querySelector('.mj-board');
  board.style.width = `${cols * tw + maxL * lift + 10}px`;
  board.style.height = `${rows * th + maxL * lift + 14}px`;
  board.innerHTML = tileEls;

  el.querySelector('.levels').addEventListener('click', () => save({ view: 'levels' }));
  el.querySelector('.restart').addEventListener('click', () => ctx.set('mahjong', restart(st, ctx)));
  el.querySelector('.shuffle').addEventListener('click', () => save({ ...mix(), mixed: 0 }));
  el.querySelector('.hint-btn').addEventListener('click', () => {
    // Подсказываем пару, после которой игру точно можно закончить.
    let p = null;
    for (const a of freeTiles)
      for (const b of freeTiles)
        if (!p && a.i < b.i && matchable(a, b) && canFinish(toArr(st.tiles).map((x, i) => (i === a.i || i === b.i ? { ...x, gone: true } : x))))
          p = [a, b];
    p = p || findPair();
    if (p) save({ hint: p.map((t) => t.i).join(',') });
  });

  el.querySelectorAll('.mj-tile').forEach((b) =>
    b.addEventListener('click', () => {
      const t = tiles[Number(b.dataset.i)];
      const me = tiles[Number(b.dataset.i)];
      if (!live.find((x) => x.i === me.i)?.free) {
        b.classList.remove('shake');
        void b.offsetWidth;
        b.classList.add('shake');
        return;
      }
      if (mySel < 0) return ctx.set(`mahjong/sel/${ctx.who}`, t.i);
      if (mySel === t.i) return ctx.set(`mahjong/sel/${ctx.who}`, -1);
      const a = tiles[mySel];
      if (matchable(a, t)) {
        const nextTiles = toArr(st.tiles).map((x, i) => (i === a.i || i === t.i ? { ...x, gone: true } : { ...x }));
        const nextSel = { styopa: -1, babushka: -1 };
        if (otherSel !== a.i && otherSel !== t.i) nextSel[ctx.other] = otherSel;
        const left = nextTiles.filter((x) => !x.gone).length;
        const done = left === 0 ? [...doneSet, st.level].join(',') : st.done;
        // Если после этого хода расклад уже не решить до конца, тихо перекладываем оставшиеся плитки.
        if (left > 0 && !canFinish(nextTiles)) {
          ctx.set('mahjong', { ...st, tiles: reshuffle(nextTiles), sel: { styopa: -1, babushka: -1 }, hint: '', done, mixed: 1 });
        } else {
          ctx.set('mahjong', { ...st, tiles: nextTiles, sel: nextSel, hint: '', done, mixed: 0 });
        }
        ctx.say(sayPair(a, t), 'styopa');
        if (left === 0) {
          ctx.celebrate();
          ctx.addStar();
          setTimeout(() => ctx.say('Уровень пройден!', 'styopa'), 1200);
        }
      } else {
        ctx.set(`mahjong/sel/${ctx.who}`, -1);
      }
    }),
  );
}

// Для проверки логики из тестов.
export const _test = { newLevel, restart, canFinish, reshuffle, isFree, matchable, SHAPES };
