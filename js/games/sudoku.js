import { shuffle, range } from '../util.js';

export const meta = { id: 'sudoku', title: 'Судоку', icon: 'sudoku' };

// 4×4 — с квадратами 2×2; 5×5 — только строки и столбцы.
const BOX = { 4: 2, 5: 0 };
const EMPTY_CELLS = { 4: 8, 5: 13 };

function canPlace(grid, n, i, v) {
  const r = Math.floor(i / n);
  const c = i % n;
  for (let k = 0; k < n; k++) {
    if (grid[r * n + k] === v || grid[k * n + c] === v) return false;
  }
  const b = BOX[n];
  if (b) {
    const br = r - (r % b);
    const bc = c - (c % b);
    for (let y = br; y < br + b; y++) for (let x = bc; x < bc + b; x++) if (grid[y * n + x] === v) return false;
  }
  return true;
}

function solveCount(grid, n, limit = 2) {
  const i = grid.indexOf(0);
  if (i < 0) return 1;
  let count = 0;
  for (let v = 1; v <= n; v++) {
    if (canPlace(grid, n, i, v)) {
      grid[i] = v;
      count += solveCount(grid, n, limit);
      grid[i] = 0;
      if (count >= limit) break;
    }
  }
  return count;
}

// Все решения задачи (по исходным цифрам). Для 4×4 и 5×5 это быстро.
function allSolutions(grid, n, out = [], limit = 500) {
  const i = grid.indexOf(0);
  if (i < 0) {
    out.push([...grid]);
    return out;
  }
  for (let v = 1; v <= n && out.length < limit; v++) {
    if (canPlace(grid, n, i, v)) {
      grid[i] = v;
      allSolutions(grid, n, out, limit);
      grid[i] = 0;
    }
  }
  return out;
}

// Какие цифры в каждой клетке встречаются хотя бы в одном верном решении.
const possibleCache = new Map();
function possibleValues(puzzle, n) {
  if (!possibleCache.has(puzzle)) {
    const sols = allSolutions(puzzle.split('').map(Number), n);
    possibleCache.set(puzzle, range(n * n).map((i) => new Set(sols.map((g) => g[i]))));
  }
  return possibleCache.get(puzzle);
}

function fill(grid, n) {
  const i = grid.indexOf(0);
  if (i < 0) return true;
  for (const v of shuffle(range(n).map((x) => x + 1))) {
    if (canPlace(grid, n, i, v)) {
      grid[i] = v;
      if (fill(grid, n)) return true;
      grid[i] = 0;
    }
  }
  return false;
}

export function newPuzzle(n = 4) {
  const solution = new Array(n * n).fill(0);
  fill(solution, n);
  const puzzle = [...solution];
  let removed = 0;
  for (const i of shuffle(range(n * n))) {
    if (removed >= EMPTY_CELLS[n]) break;
    const keep = puzzle[i];
    puzzle[i] = 0;
    if (solveCount([...puzzle], n) === 1) removed++;
    else puzzle[i] = keep;
  }
  return {
    n,
    puzzle: puzzle.join(''),
    solution: solution.join(''),
    entries: puzzle.join(''),
    checked: false,
    solved: false,
  };
}

export function initialState() {
  return newPuzzle(4);
}

let selected = -1;

export function render(el, st, ctx) {
  const n = st.n;
  const b = BOX[n];
  const entries = st.entries.split('').map(Number);
  const given = st.puzzle.split('').map(Number);
  // Проверка: красным только то, чего не может быть ни в одном верном решении.
  const possible = st.checked ? possibleValues(st.puzzle, n) : null;
  if (selected >= n * n || (selected >= 0 && given[selected])) selected = -1;

  const cells = range(n * n)
    .map((i) => {
      const r = Math.floor(i / n);
      const c = i % n;
      const v = entries[i];
      const cls = [
        'sd-cell',
        given[i] ? 'given' : 'free',
        i === selected ? 'selected' : '',
        st.checked && v && !given[i] ? (possible[i].has(v) ? 'good' : 'bad') : '',
        b && c % b === b - 1 && c < n - 1 ? 'box-r' : '',
        b && r % b === b - 1 && r < n - 1 ? 'box-b' : '',
      ].join(' ');
      return `<button class="${cls}" data-i="${i}">${v || ''}</button>`;
    })
    .join('');

  el.innerHTML = `
    <div class="sd">
      <div class="sd-side">
        <div class="sd-status">${st.solved ? 'Решено! Молодцы!' : n === 4 ? 'В каждой строке, столбце и квадрате цифры 1–4' : 'В каждой строке и столбце цифры 1–5'}</div>
        <div class="sd-sizes">
          <button class="btn size ${n === 4 ? 'active' : ''}" data-n="4">4×4</button>
          <button class="btn size ${n === 5 ? 'active' : ''}" data-n="5">5×5</button>
          <button class="btn ib fresh"><span class="ib-ico">🔄</span><span class="ib-txt">Новое</span></button>
        </div>
        <div class="sd-actions">
          <button class="btn ib check" ${st.solved ? 'disabled' : ''}><span class="ib-ico">✅</span><span class="ib-txt">Проверить</span></button>
          <button class="btn ib wipe" ${st.solved || st.entries === st.puzzle ? 'disabled' : ''}><span class="ib-ico">🧽</span><span class="ib-txt">Стереть всё</span></button>
        </div>
      </div>
      <div class="sd-main">
        <div class="sd-grid" style="--n:${n}">${cells}</div>
        <div class="sd-pad">
          ${range(n).map((k) => `<button class="sd-num" data-v="${k + 1}">${k + 1}</button>`).join('')}
          <button class="sd-num erase" data-v="0">⌫</button>
        </div>
      </div>
    </div>`;

  el.querySelectorAll('.sd-cell.free').forEach((c) =>
    c.addEventListener('click', () => {
      selected = Number(c.dataset.i);
      render(el, st, ctx);
    }),
  );
  el.querySelectorAll('.sd-num').forEach((btn) =>
    btn.addEventListener('click', () => {
      if (selected < 0 || st.solved) return;
      const next = [...entries];
      next[selected] = Number(btn.dataset.v);
      // Решено, если все клетки заполнены и нигде нет повторов (любое верное решение подходит).
      const solved = !next.includes(0) && next.every((v, i) => {
        next[i] = 0;
        const ok = canPlace(next, n, i, v);
        next[i] = v;
        return ok;
      });
      ctx.set('sudoku', { ...st, entries: next.join(''), checked: false, solved });
      if (solved) {
        selected = -1;
        ctx.celebrate();
        ctx.addStar();
        ctx.say('Ура! Судоку решено!', 'styopa');
      }
    }),
  );
  el.querySelectorAll('.size').forEach((btn) =>
    btn.addEventListener('click', () => ctx.set('sudoku', newPuzzle(Number(btn.dataset.n)))),
  );
  el.querySelector('.fresh').addEventListener('click', () => ctx.set('sudoku', newPuzzle(n)));
  el.querySelector('.check').addEventListener('click', () => ctx.set('sudoku/checked', true));
  // Стереть все вписанные цифры, оставив исходные.
  el.querySelector('.wipe').addEventListener('click', () => {
    selected = -1;
    ctx.set('sudoku', { ...st, entries: st.puzzle, checked: false, solved: false });
  });
}
