import { piece, PIECE_SETS, CATS, ROBOTS } from '../art.js';
import { pick, shuffle } from '../util.js';

export const meta = { id: 'ttt', title: 'Крестики-нолики', icon: 'ttt' };

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];
const WHO_OF = { s: 'styopa', b: 'babushka' };

// Новая пара рожиц для режима, по возможности не повторяя прошлую.
function newFaces(mode, prev = {}) {
  for (let k = 0; k < 10; k++) {
    let s, b;
    if (mode === 'robots') [s, b] = shuffle(ROBOTS);
    else if (mode === 'catrobot') [s, b] = Math.random() < 0.5 ? [pick(CATS), pick(ROBOTS)] : [pick(ROBOTS), pick(CATS)];
    else [s, b] = shuffle(CATS);
    if (s !== prev.ps && b !== prev.pb && s !== prev.pb && b !== prev.ps) return { ps: s, pb: b };
  }
  return { ps: 'catShock', pb: 'catGrumpy' };
}

export function initialState() {
  return { board: '.........', turn: 's', first: 's', set: 'memecats', ...newFaces('memecats'), winner: null, line: null };
}

export function needsRestart(st) {
  return !st.ps || !PIECE_SETS[st.set];
}

function findWinner(board) {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] !== '.' && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: line.join('') };
    }
  }
  if (!board.includes('.')) return { winner: 'draw', line: null };
  return { winner: null, line: null };
}

export function render(el, st, ctx) {
  const faces = { s: st.ps || 'catShock', b: st.pb || 'catGrumpy' };
  const pieceOf = (m) => piece(faces[m]);
  const line = st.line ? st.line.split('').map(Number) : [];
  const myTurn = !st.winner && st.turn === ctx.mark;

  let status;
  if (st.winner === 'draw') status = 'Ничья! Ещё разок?';
  else if (st.winner) status = `Победа: ${ctx.names[WHO_OF[st.winner]]}!`;
  else status = myTurn ? 'Твой ход!' : `Ходит ${ctx.names[WHO_OF[st.turn]].replace('Бабушка', 'бабушка')}…`;
  const statusPiece = st.winner && st.winner !== 'draw' ? st.winner : st.turn;

  el.innerHTML = `
    <div class="ttt">
      <div class="ttt-side">
        <div class="ttt-status ${myTurn ? 'my-turn' : ''}">
          ${st.winner === 'draw' ? '' : `<span class="mini">${pieceOf(statusPiece)}</span>`}
          <span>${status}</span>
        </div>
        <div class="ttt-players">
          <div class="player"><span class="mini">${pieceOf('s')}</span>${ctx.names.styopa}</div>
          <div class="player"><span class="mini">${pieceOf('b')}</span>${ctx.names.babushka}</div>
        </div>
        <div class="ttt-sets">
          ${Object.entries(PIECE_SETS)
            .map(
              ([id, s]) => `<button class="set-btn ${id === st.set ? 'active' : ''}" data-set="${id}" title="${s.name}">
                <span class="mini">${piece(s.s)}</span><span class="mini">${piece(s.b)}</span>
              </button>`,
            )
            .join('')}
        </div>
        <button class="btn btn-big again" ${st.board === '.........' ? 'hidden' : ''}>Заново</button>
      </div>
      <div class="ttt-board">
        ${st.board
          .split('')
          .map(
            (m, i) => `<button class="cell ${line.includes(i) ? 'win' : ''} ${m === '.' && myTurn ? 'free' : ''}" data-i="${i}" aria-label="клетка ${i + 1}">
              ${m === '.' ? '' : `<span class="cell-piece pop">${pieceOf(m)}</span>`}
            </button>`,
          )
          .join('')}
      </div>
    </div>`;

  el.querySelectorAll('.cell').forEach((c) =>
    c.addEventListener('click', () => {
      const i = Number(c.dataset.i);
      if (st.winner || st.board[i] !== '.') return;
      if (st.turn !== ctx.mark) {
        el.querySelector('.ttt-status').classList.remove('shake');
        void el.offsetWidth;
        el.querySelector('.ttt-status').classList.add('shake');
        return;
      }
      const board = st.board.slice(0, i) + ctx.mark + st.board.slice(i + 1);
      const res = findWinner(board);
      ctx.set('ttt', {
        ...st,
        board,
        turn: ctx.mark === 's' ? 'b' : 's',
        winner: res.winner,
        line: res.line,
      });
      if (res.winner && res.winner !== 'draw') {
        ctx.celebrate();
        if (res.winner === 's') {
          ctx.addStar();
          ctx.say('Ура! Ты победил!', 'styopa');
        } else {
          ctx.say('Бабушка победила! Давай ещё разок!', 'styopa');
        }
      }
    }),
  );
  el.querySelectorAll('.set-btn').forEach((b) =>
    b.addEventListener('click', () => ctx.set('ttt', { ...st, set: b.dataset.set, ...newFaces(b.dataset.set, st) })),
  );
  el.querySelector('.again').addEventListener('click', () => {
    const first = st.first === 's' ? 'b' : 's';
    ctx.set('ttt', { ...st, ...newFaces(st.set, st), board: '.........', turn: first, first, winner: null, line: null });
  });
}
