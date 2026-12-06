import { shuffle, range } from '../util.js';

export const meta = { id: 'sea', title: 'Морской бой', icon: 'sea' };

const N = 5;
const SHIPS = [3, 2, 2, 1];

export function initialState() {
  return {
    phase: 'setup',
    turn: 'styopa',
    winner: '',
    styopa: { ships: '', ready: false },
    babushka: { ships: '', ready: false },
    shots: { styopa: '', babushka: '' },
  };
}

// Корабли храним строкой «0,1,2|7,12|…»: клетки каждого корабля через запятую.
const parseShips = (s) => (s ? s.split('|').map((x) => x.split(',').map(Number)) : []);
const packShips = (ships) => ships.map((c) => c.join(',')).join('|');
const parseShots = (s) => (s ? s.split(',').map(Number) : []);

function shipCells(start, size, vertical) {
  const r = Math.floor(start / N);
  const c = start % N;
  if (vertical ? r + size > N : c + size > N) return null;
  return range(size).map((k) => (vertical ? start + k * N : start + k));
}

// Клетка и все соседние (в том числе по диагонали).
function around(i) {
  const r = Math.floor(i / N);
  const c = i % N;
  const out = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      const rr = r + dr;
      const cc = c + dc;
      if (rr >= 0 && cc >= 0 && rr < N && cc < N) out.push(rr * N + cc);
    }
  return out;
}

function randomShips() {
  for (let attempt = 0; attempt < 300; attempt++) {
    // Сначала пробуем так, чтобы корабли не касались друг друга, потом — как получится.
    const apart = attempt < 250;
    const ships = [];
    const taken = new Set();
    let ok = true;
    for (const size of SHIPS) {
      const options = shuffle(range(N * N).flatMap((s) => [[s, false], [s, true]]));
      const found = options.map(([s, v]) => shipCells(s, size, v)).find((cells) => cells && cells.every((x) => !taken.has(x)));
      if (!found) {
        ok = false;
        break;
      }
      (apart ? found.flatMap(around) : found).forEach((x) => taken.add(x));
      ships.push(found);
    }
    if (ok) return ships;
  }
  return [];
}

let vertical = false; // поворот следующего корабля, только на этом устройстве

export function render(el, st, ctx) {
  const me = ctx.who;
  const them = ctx.other;
  if (st.phase === 'setup' && st.styopa?.ready && st.babushka?.ready && me === 'styopa') {
    ctx.set('sea/phase', 'play');
    return;
  }
  const myShips = parseShips(st[me]?.ships);
  const theirShips = parseShips(st[them]?.ships);
  const myShots = parseShots(st.shots?.[me]);
  const theirShots = parseShots(st.shots?.[them]);
  const nextSize = SHIPS[myShips.length];
  const sunk = (ship, shots) => ship.every((c) => shots.includes(c));

  const myBoard = range(N * N)
    .map((i) => {
      const ship = myShips.find((s) => s.includes(i));
      const shot = theirShots.includes(i);
      const cls = [
        'sea-cell',
        ship ? 'ship' : '',
        ship && sunk(ship, theirShots) ? 'sunk' : '',
        shot ? (ship ? 'hit' : 'miss') : '',
      ].join(' ');
      return `<button class="${cls}" data-mine="${i}">${shot ? (ship ? '💥' : '•') : ''}</button>`;
    })
    .join('');

  const theirBoard = range(N * N)
    .map((i) => {
      const ship = theirShips.find((s) => s.includes(i));
      const shot = myShots.includes(i);
      const showShip = shot && ship;
      const cls = [
        'sea-cell',
        showShip ? 'ship hit' : '',
        showShip && sunk(ship, myShots) ? 'sunk' : '',
        shot && !ship ? 'miss' : '',
        !shot && st.phase === 'play' && st.turn === me ? 'aim' : '',
      ].join(' ');
      return `<button class="${cls}" data-theirs="${i}">${shot ? (ship ? '💥' : '•') : ''}</button>`;
    })
    .join('');

  let status;
  if (st.phase === 'setup') {
    if (st[me]?.ready) status = `Ждём, пока ${ctx.names[them].toLowerCase()} расставит корабли…`;
    else if (nextSize) status = `Поставь корабль на ${nextSize} ${nextSize === 1 ? 'клетку' : 'клетки'}`;
    else status = 'Все корабли на месте! Нажми «Готово»';
  } else if (st.phase === 'play') {
    status = st.turn === me ? 'Твой выстрел! Нажми на клетку справа' : `Стреляет ${ctx.names[them].toLowerCase()}…`;
  } else {
    status = st.winner === me ? 'Ты победил! Все корабли найдены!' : `Победа: ${ctx.names[st.winner]}!`;
    if (me === 'babushka' && st.winner === 'babushka') status = 'Вы победили! Все корабли найдены!';
  }

  const setupTools =
    st.phase === 'setup' && !st[me]?.ready
      ? `<div class="sea-tools">
          <button class="btn rotate">${vertical ? '↕ Вертикально' : '↔ Горизонтально'}</button>
          <button class="btn random">🎲 Расставить сами</button>
          <button class="btn clear">Убрать все</button>
          <button class="btn btn-big ready" ${nextSize ? 'disabled' : ''}>Готово</button>
        </div>`
      : '';

  el.innerHTML = `
    <div class="sea">
      <div class="sea-status ${st.phase === 'play' && st.turn === me ? 'my-turn' : ''}">${status}</div>
      <div class="sea-boards">
        <div class="sea-col">
          <div class="sea-title">Мои корабли</div>
          <div class="sea-board">${myBoard}</div>
        </div>
        <div class="sea-col ${st.phase === 'setup' ? 'dim' : ''}">
          <div class="sea-title">${ctx.names[them]}</div>
          <div class="sea-board">${theirBoard}</div>
        </div>
      </div>
      ${setupTools}
      ${st.phase !== 'setup' ? '<button class="btn again">Новая игра</button>' : ''}
    </div>`;

  const saveShips = (ships) => ctx.set(`sea/${me}/ships`, packShips(ships));

  if (st.phase === 'setup' && !st[me]?.ready) {
    el.querySelectorAll('[data-mine]').forEach((b) =>
      b.addEventListener('click', () => {
        const i = Number(b.dataset.mine);
        const idx = myShips.findIndex((s) => s.includes(i));
        if (idx >= 0) {
          // Нажали на свой корабль: убираем его, чтобы поставить заново.
          saveShips(myShips.filter((_, k) => k !== idx));
          return;
        }
        if (!nextSize) return;
        const cells = shipCells(i, nextSize, vertical) || shipCells(i, nextSize, !vertical);
        const taken = new Set(myShips.flat());
        if (!cells || cells.some((x) => taken.has(x))) {
          b.classList.add('shake');
          return;
        }
        saveShips([...myShips, cells]);
      }),
    );
    el.querySelector('.rotate').addEventListener('click', () => {
      vertical = !vertical;
      render(el, st, ctx);
    });
    el.querySelector('.random').addEventListener('click', () => saveShips(randomShips()));
    el.querySelector('.clear').addEventListener('click', () => saveShips([]));
    el.querySelector('.ready').addEventListener('click', () => {
      const bothReady = st[them]?.ready;
      ctx.set(`sea/${me}/ready`, true);
      if (bothReady) ctx.set('sea/phase', 'play');
    });
  }

  if (st.phase === 'play' && st.turn === me) {
    el.querySelectorAll('[data-theirs]').forEach((b) =>
      b.addEventListener('click', () => {
        const i = Number(b.dataset.theirs);
        if (myShots.includes(i)) return;
        const shots = [...myShots, i];
        const hitShip = theirShips.find((s) => s.includes(i));
        const allSunk = theirShips.flat().every((c) => shots.includes(c));
        const next = {
          ...st,
          shots: { ...st.shots, [me]: shots.join(',') },
          turn: allSunk ? st.turn : them,
          phase: allSunk ? 'over' : 'play',
          winner: allSunk ? me : '',
        };
        ctx.set('sea', next);
        if (allSunk) {
          ctx.celebrate();
          if (me === 'styopa') ctx.addStar();
          ctx.say(me === 'styopa' ? 'Ура! Ты нашёл все корабли!' : 'Бабушка нашла все корабли! Давай ещё!', 'styopa');
        } else if (hitShip) {
          ctx.say(sunk(hitShip, shots) ? 'Потопил!' : 'Попал!', 'styopa');
        } else {
          ctx.say('Мимо', 'styopa');
        }
      }),
    );
  }

  el.querySelector('.again')?.addEventListener('click', () => {
    const fresh = initialState();
    fresh.turn = st.turn === 'styopa' ? 'babushka' : 'styopa';
    ctx.set('sea', fresh);
  });
}
