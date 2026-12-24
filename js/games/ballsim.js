// Расчёт пути шарика по клеточкам. Один и тот же расчёт на обоих устройствах,
// поэтому достаточно передать только «кто где поставил детали» и номер запуска.
//
// Клетки карты:
//   .  пусто (сюда можно ставить детали)
//   #  кирпичи
//   o  шарик в начале
//   U  корзина (цель)      B  звонок (цель)
//   d  домино уровня       L R  качели (на правом конце лежит мячик)
//   > <  бегущая лента (едет вправо / влево)
//   =  лента без мотора: поедет, если рядом крутится шестерёнка
//   M  мотор (крутится всегда)   g  шестерёнка уровня
//   |  верёвка; под ней висит O — ещё один шарик или W — гиря
// Детали игрока: r — горка вниз вправо, l — горка вниз влево, T — батут, D — домино,
//   c / z — лента вправо / влево, X — ножницы, F — свечка, G — шестерёнка.

const isStandingDomino = (c) => c === 'd' || c === 'D';
const isGear = (c) => c === 'M' || c === 'g' || c === 'G';
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// За сколько шагов свечка пережигает верёвку.
export const BURN = 14;

const keyXY = (k) => k.split(',').map(Number);

// Поле вместе с деталями игрока.
function grid(map, placed) {
  const g = map.map((r) => r.split(''));
  for (const [k, t] of Object.entries(placed || {})) {
    const [x, y] = keyXY(k);
    if (g[y]?.[x] === '.') g[y][x] = t;
  }
  return g;
}

// Кто крутится: gears["x,y"] = 1 (по часовой) или -1; belts["x,y"] = 1 (вправо), -1 (влево) или 0 (стоит).
// Соседние шестерёнки крутятся в разные стороны, и ролики ленты — тоже против своей шестерёнки.
export function drive(map, placed) {
  const g = grid(map, placed);
  const at = (x, y) => g[y]?.[x];
  const gears = {};
  const belts = {};
  const q = [];
  g.forEach((row, y) =>
    row.forEach((c, x) => {
      if (c === 'M') {
        gears[`${x},${y}`] = 1;
        q.push([x, y]);
      }
    }),
  );
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of SIDES) {
      const k = `${x + dx},${y + dy}`;
      if (!isGear(at(x + dx, y + dy)) || gears[k]) continue;
      gears[k] = -gears[`${x},${y}`];
      q.push([x + dx, y + dy]);
    }
  }
  g.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const c = row[x];
      if (c === '>' || c === 'c') belts[`${x},${y}`] = 1;
      if (c === '<' || c === 'z') belts[`${x},${y}`] = -1;
      if (c !== '=') continue;
      // Клетки «=» подряд — одна длинная лента.
      let end = x;
      while (row[end + 1] === '=') end++;
      const dirs = new Set();
      for (let i = x; i <= end; i++)
        for (const [dx, dy] of SIDES) {
          const d = gears[`${i + dx},${y + dy}`];
          if (d) dirs.add(-d);
        }
      // Две шестерёнки тянут в разные стороны — лента стоит.
      const d = dirs.size === 1 ? [...dirs][0] : 0;
      for (let i = x; i <= end; i++) belts[`${i},${y}`] = d;
      x = end;
    }
  });
  return { gears, belts };
}

// Есть ли сбоку от клетки верёвка (для ножниц и свечки).
export const nearRope = (map, x, y) => map[y]?.[x - 1] === '|' || map[y]?.[x + 1] === '|';

export function simulate(map, placed = {}, dir0 = 1, maxTicks = 160) {
  const g = grid(map, placed);
  const ROWS = g.length;
  const COLS = g[0].length;
  const { belts } = drive(map, placed);
  const cut = {}; // "x,y" — клетка верёвки, где её перерезали или пережгли
  const snipped = {}; // "x,y" — ножницы, которые уже щёлкнули
  const fallen = {}; // "x,y" -> направление падения домино
  const tilted = {}; // "x,y" левого конца качелей -> true
  const at = (x, y) => {
    if (x < 0 || x >= COLS || y < 0) return 'out';
    if (y >= ROWS) return '#'; // пол
    return g[y][x];
  };
  const balls = [];
  const solid = (x, y) => {
    const c = at(x, y);
    if (c === '#' || c === 'T' || c === 'L' || c === 'R') return true;
    if (c === '=' || `${x},${y}` in belts || c === 'X' || c === 'F' || isGear(c)) return true;
    if (balls.some((q) => q.hang && q.x === x && q.y === y)) return true; // висит и не пускает
    return isStandingDomino(c) && !fallen[`${x},${y}`];
  };
  const free = (x, y) => at(x, y) !== 'out' && !solid(x, y);

  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) {
      if (g[y][x] === 'o') {
        balls.push({ x, y, d: dir0, jump: 0, up: 0, main: true });
        g[y][x] = '.';
      }
      if (g[y][x] === 'O' || g[y][x] === 'W') {
        balls.push({ x, y, d: 0, jump: 0, up: 0, main: g[y][x] === 'O', heavy: g[y][x] === 'W', hang: true });
        g[y][x] = '.';
      }
      if (g[y][x] === 'R') balls.push({ x, y: y - 1, d: 0, jump: 0, up: 0, small: true });
    }

  let events = []; // удары падающих домино: {x, y, d}
  let win = null;
  const knock = (x, y, d, list) => {
    const k = `${x},${y}`;
    if (at(x, y) === 'X' && !snipped[k]) {
      snipped[k] = true;
      cutRope(x - 1, y);
      cutRope(x + 1, y);
      return;
    }
    if (!isStandingDomino(at(x, y)) || fallen[k]) return;
    fallen[k] = d;
    list.push({ x: x + d, y, d });
  };
  // Верёвка лопнула: всё, что на ней висело, падает.
  const cutRope = (x, y) => {
    if (at(x, y) !== '|') return;
    let end = y;
    while (at(x, end + 1) === '|') end++;
    const b = balls.find((q) => q.hang && q.x === x && q.y === end + 1);
    if (!b) return;
    b.hang = false;
    cut[`${x},${y}`] = true;
  };
  const triggerLever = (x, y) => {
    // (x, y) — левый конец качелей
    if (tilted[`${x},${y}`]) return;
    tilted[`${x},${y}`] = true;
    const b = balls.find((q) => q.small && q.x === x + 1 && q.y === y - 1);
    if (b) b.up = 7;
  };
  const enter = (b, x, y) => {
    b.x = x;
    b.y = y;
    const c = at(x, y);
    if (!b.heavy && (c === 'U' || c === 'B') && !win) win = { x, y, what: c };
  };

  const frames = [];
  const snap = () =>
    frames.push({
      balls: balls.map((b) => ({ x: b.x, y: b.y, small: !!b.small, heavy: !!b.heavy, hang: !!b.hang, lost: !!b.lost })),
      fallen: { ...fallen },
      tilted: { ...tilted },
      cut: { ...cut },
      snipped: { ...snipped },
      ring: win?.what === 'B',
    });
  snap();

  // Свечки горят с самого начала; через BURN шагов верёвка рядом лопнет.
  const candles = [];
  g.forEach((row, y) => row.forEach((c, x) => c === 'F' && nearRope(g, x, y) && candles.push([x, y])));

  for (let t = 0; t < maxTicks && !win; t++) {
    let moved = candles.length > 0 && t <= BURN;
    if (t === BURN)
      candles.forEach(([x, y]) => {
        cutRope(x - 1, y);
        cutRope(x + 1, y);
      });
    const next = [];
    // Домино, упавшие на прошлом шаге, бьют соседнюю клетку.
    for (const ev of events) {
      const c = at(ev.x, ev.y);
      if (isStandingDomino(c) || c === 'X') knock(ev.x, ev.y, ev.d, next);
      else if (c === 'B' && !win) win = { x: ev.x, y: ev.y, what: 'B' };
      else if (c === 'L') triggerLever(ev.x, ev.y);
      const b = balls.find((q) => !q.lost && !q.hang && q.x === ev.x && q.y === ev.y);
      if (b && !b.d) b.d = ev.d;
      moved = true;
    }
    for (const b of balls) {
      if (b.lost || b.hang || win) continue;
      const before = `${b.x},${b.y}`;
      step(b, next);
      if (`${b.x},${b.y}` !== before || b.lost) moved = true;
    }
    events = next;
    if (next.length) moved = true;
    snap();
    if (!moved) break;
  }
  return { frames, win: !!win, target: win };

  function step(b, list) {
    if (b.up > 0) {
      if (free(b.x, b.y - 1)) {
        b.up--;
        enter(b, b.x, b.y - 1);
        return;
      }
      b.up = 0;
    }
    if (b.jump > 0) {
      if (free(b.x + b.d, b.y - 1)) {
        b.jump--;
        enter(b, b.x + b.d, b.y - 1);
        return;
      }
      b.jump = 0;
    }
    const cell = at(b.x, b.y);
    if (cell === 'r' || cell === 'l') {
      b.d = cell === 'r' ? 1 : -1;
      if (free(b.x + b.d, b.y + 1)) return enter(b, b.x + b.d, b.y + 1);
      if (free(b.x + b.d, b.y)) return enter(b, b.x + b.d, b.y);
      if (at(b.x + b.d, b.y) === 'out') {
        b.lost = true;
        return;
      }
      knock(b.x + b.d, b.y, b.d, list);
      return;
    }
    if (free(b.x, b.y + 1)) return enter(b, b.x, b.y + 1);
    // Шарик на опоре.
    const below = at(b.x, b.y + 1);
    if (below === 'T') {
      b.d = b.d || 1;
      b.jump = 3;
      if (free(b.x + b.d, b.y - 1)) {
        b.jump--;
        return enter(b, b.x + b.d, b.y - 1);
      }
      b.jump = 0;
    }
    if (below === 'X' || (isStandingDomino(below) && !fallen[`${b.x},${b.y + 1}`])) knock(b.x, b.y + 1, b.d || 1, list);
    if (below === 'L') triggerLever(b.x, b.y + 1);
    // Лента везёт в свою сторону всё, что на ней стоит.
    const belt = belts[`${b.x},${b.y + 1}`];
    if (belt) b.d = belt;
    if (!b.d) return;
    const nx = b.x + b.d;
    const c = at(nx, b.y);
    if (c === 'out') {
      b.lost = true;
      return;
    }
    if (free(nx, b.y)) return enter(b, nx, b.y);
    if (isStandingDomino(c) || c === 'X') knock(nx, b.y, b.d, list);
    b.d = 0; // упёрся
  }
}

// Батут и домино ставятся только на опору (кирпичи, пол, ленту или другую деталь),
// свечка — на кирпичи или на пол;
// горки, ленты, ножницы и шестерёнки висят на стене где угодно.
export function canPlace(map, placed, x, y, t) {
  if (map[y]?.[x] !== '.' || placed[`${x},${y}`]) return false;
  if (!['T', 'D', 'F'].includes(t)) return true;
  if (y + 1 >= map.length) return true;
  const below = map[y + 1][x];
  if (t === 'F') return below === '#';
  const p = placed[`${x},${y + 1}`];
  return ['#', '<', '>', '='].includes(below) || ['c', 'z'].includes(p) || below === 'd' || below === 'L' || below === 'R' || p === 'T' || p === 'D';
}
