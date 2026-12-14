// Расчёт пути шарика по клеточкам. Один и тот же расчёт на обоих устройствах,
// поэтому достаточно передать только «кто где поставил детали» и номер запуска.
//
// Клетки карты:
//   .  пусто (сюда можно ставить детали)
//   #  кирпичи
//   o  шарик в начале
//   U  корзина (цель)      B  звонок (цель)
//   d  домино уровня       L R  качели (на правом конце лежит мячик)
// Детали игрока: r — горка вниз вправо, l — горка вниз влево, T — батут, D — домино.

export const PIECES = ['r', 'l', 'T', 'D'];

const isStandingDomino = (c) => c === 'd' || c === 'D';

export function simulate(map, placed = {}, dir0 = 1, maxTicks = 160) {
  const g = map.map((r) => r.split(''));
  const ROWS = g.length;
  const COLS = g[0].length;
  for (const [k, t] of Object.entries(placed)) {
    const [x, y] = k.split(',').map(Number);
    if (g[y]?.[x] === '.') g[y][x] = t;
  }
  const fallen = {}; // "x,y" -> направление падения домино
  const tilted = {}; // "x,y" левого конца качелей -> true
  const at = (x, y) => {
    if (x < 0 || x >= COLS || y < 0) return 'out';
    if (y >= ROWS) return '#'; // пол
    return g[y][x];
  };
  const solid = (x, y) => {
    const c = at(x, y);
    if (c === '#' || c === 'T' || c === 'L' || c === 'R') return true;
    return isStandingDomino(c) && !fallen[`${x},${y}`];
  };
  const free = (x, y) => at(x, y) !== 'out' && !solid(x, y);

  const balls = [];
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) {
      if (g[y][x] === 'o') {
        balls.push({ x, y, d: dir0, jump: 0, up: 0, main: true });
        g[y][x] = '.';
      }
      if (g[y][x] === 'R') balls.push({ x, y: y - 1, d: 0, jump: 0, up: 0, small: true });
    }

  let events = []; // удары падающих домино: {x, y, d}
  let win = null;
  const knock = (x, y, d, list) => {
    const k = `${x},${y}`;
    if (!isStandingDomino(at(x, y)) || fallen[k]) return;
    fallen[k] = d;
    list.push({ x: x + d, y, d });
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
    if ((c === 'U' || c === 'B') && !win) win = { x, y, what: c };
  };

  const frames = [];
  const snap = () =>
    frames.push({
      balls: balls.map((b) => ({ x: b.x, y: b.y, small: !!b.small, lost: !!b.lost })),
      fallen: { ...fallen },
      tilted: { ...tilted },
      ring: win?.what === 'B',
    });
  snap();

  for (let t = 0; t < maxTicks && !win; t++) {
    let moved = false;
    const next = [];
    // Домино, упавшие на прошлом шаге, бьют соседнюю клетку.
    for (const ev of events) {
      const c = at(ev.x, ev.y);
      if (isStandingDomino(c)) knock(ev.x, ev.y, ev.d, next);
      else if (c === 'B' && !win) win = { x: ev.x, y: ev.y, what: 'B' };
      else if (c === 'L') triggerLever(ev.x, ev.y);
      const b = balls.find((q) => !q.lost && q.x === ev.x && q.y === ev.y);
      if (b && !b.d) b.d = ev.d;
      moved = true;
    }
    for (const b of balls) {
      if (b.lost || win) continue;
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
    if (isStandingDomino(below) && !fallen[`${b.x},${b.y + 1}`]) knock(b.x, b.y + 1, b.d || 1, list);
    if (below === 'L') triggerLever(b.x, b.y + 1);
    if (!b.d) return;
    const nx = b.x + b.d;
    const c = at(nx, b.y);
    if (c === 'out') {
      b.lost = true;
      return;
    }
    if (free(nx, b.y)) return enter(b, nx, b.y);
    if (isStandingDomino(c)) knock(nx, b.y, b.d, list);
    b.d = 0; // упёрся
  }
}

// Батут и домино ставятся только на опору (кирпичи, пол или другую деталь); горки висят где угодно.
export function canPlace(map, placed, x, y, t) {
  if (map[y]?.[x] !== '.' || placed[`${x},${y}`]) return false;
  if (t === 'r' || t === 'l') return true;
  if (y + 1 >= map.length) return true;
  const below = map[y + 1][x];
  const p = placed[`${x},${y + 1}`];
  return below === '#' || below === 'd' || below === 'L' || below === 'R' || p === 'T' || p === 'D';
}
