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
let drag = null; // перетаскиваемый корабль, только на этом устройстве

// Каких кораблей ещё нет на поле (по размерам).
function remainingSizes(ships) {
  const left = SHIPS.slice();
  for (const sh of ships) {
    const k = left.indexOf(sh.length);
    if (k >= 0) left.splice(k, 1);
  }
  return left;
}
const isVertical = (ship) => ship.length > 1 && ship[1] - ship[0] === N;

// Указка соперника: при расстановке не показываем, в игре — переносим на «зеркальное» поле.
export function pointerView(st, c, ctx, el) {
  if (!st || st.phase === 'setup') return null;
  const boards = el.querySelectorAll('.sea-board');
  const stage = el.getBoundingClientRect();
  if (boards.length < 2 || !stage.width) return c;
  const d = (boards[1].getBoundingClientRect().left - boards[0].getBoundingClientRect().left) / stage.width;
  return { x: c.x >= 0.5 ? c.x - d : c.x + d, y: c.y };
}

export function render(el, st, ctx) {
  const me = ctx.who;
  const them = ctx.other;
  if (st.phase === 'setup' && st.styopa?.ready && st.babushka?.ready && me === 'styopa') {
    ctx.set('sea/phase', 'play');
    return;
  }
  const savedShips = parseShips(st[me]?.ships);
  if (drag && (st.phase !== 'setup' || st[me]?.ready)) drag = null;
  const myShips = drag && drag.fromIdx != null ? savedShips.filter((_, k) => k !== drag.fromIdx) : savedShips;
  const theirShips = parseShips(st[them]?.ships);
  const myShots = parseShots(st.shots?.[me]);
  const theirShots = parseShots(st.shots?.[them]);
  const left = remainingSizes(savedShips);
  const nextSize = left[0];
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
    if (st[me]?.ready) status = `Ждём, пока ${ctx.names[them].replace('Бабушка', 'бабушка')} расставит корабли…`;
    else if (nextSize) status = 'Перетащи корабли на своё поле';
    else status = 'Все корабли на месте! Нажми «Готово»';
  } else if (st.phase === 'play') {
    status = st.turn === me ? 'Твой выстрел! Нажми на клетку справа' : `Стреляет ${ctx.names[them].replace('Бабушка', 'бабушка')}…`;
  } else {
    status = st.winner === me ? 'Ты победил! Все корабли найдены!' : `Победа: ${ctx.names[st.winner]}!`;
    if (me === 'babushka' && st.winner === 'babushka') status = 'Вы победили! Все корабли найдены!';
  }

  const setup = st.phase === 'setup' && !st[me]?.ready;
  const dockLeft = remainingSizes(myShips);
  if (drag && drag.fromIdx == null) dockLeft.splice(dockLeft.indexOf(drag.size), 1);
  const dock = setup
    ? `<div class="sea-col sea-dock-col">
        <div class="sea-title">Корабли</div>
        <div class="sea-dock">
          ${SHIPS.map((size, k) => {
            // Корабль в «доке» серый, если такой уже стоит на поле.
            const free = dockLeft.filter((x) => x === size).length > SHIPS.slice(k + 1).filter((x) => x === size).length;
            return `<div class="sea-dock-ship ${free ? '' : 'placed'}" data-size="${size}">${'<span></span>'.repeat(size)}</div>`;
          }).join('')}
        </div>
      </div>`
    : '';

  const setupTools =
    st.phase === 'setup' && !st[me]?.ready
      ? `<div class="sea-tools">
          <button class="btn ib rotate">${vertical ? '<span class="ib-ico">↕️</span><span class="ib-txt">Вертикально</span>' : '<span class="ib-ico">↔️</span><span class="ib-txt">Горизонтально</span>'}</button>
          <button class="btn ib random"><span class="ib-ico">🎲</span><span class="ib-txt">Расставить сами</span></button>
          <button class="btn ib clear"><span class="ib-ico">🧹</span><span class="ib-txt">Убрать все</span></button>
          <button class="btn btn-big ready" ${nextSize ? 'disabled' : ''}>Готово</button>
        </div>`
      : '';

  el.innerHTML = `
    <div class="sea">
      <div class="sea-status ${st.phase === 'play' && st.turn === me ? 'my-turn' : ''}">${status}</div>
      <div class="sea-boards ${setup ? 'sea-setup' : ''}">
        ${dock}
        <div class="sea-col">
          <div class="sea-title">Мои корабли</div>
          <div class="sea-board sea-mine">${myBoard}</div>
        </div>
        <div class="sea-col ${st.phase === 'setup' ? 'dim' : ''}">
          <div class="sea-title">${ctx.names[them]}</div>
          <div class="sea-board">${theirBoard}</div>
        </div>
      </div>
      ${setupTools}
      ${st.phase !== 'setup' ? '<button class="btn ib again"><span class="ib-ico">🔄</span><span class="ib-txt">Новая игра</span></button>' : ''}
    </div>`;

  const saveShips = (ships) => ctx.set(`sea/${me}/ships`, packShips(ships));

  if (setup) {
    const cellRects = () => [...el.querySelectorAll('[data-mine]')].map((c) => c.getBoundingClientRect());
    const cellsAt = (x, y, d) => {
      const i = cellRects().findIndex((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
      if (i < 0) return null;
      const at = (v) => {
        const r = Math.floor(i / N) - (v ? d.grabK : 0);
        const c = (i % N) - (v ? 0 : d.grabK);
        return r < 0 || c < 0 ? null : shipCells(r * N + c, d.size, v);
      };
      // Не влезает так — пробуем повернуть сами.
      return at(d.vertical) || at(!d.vertical);
    };
    const fits = (cells) => cells && !cells.some((x) => myShips.flat().includes(x));
    const showDrag = () => {
      el.querySelectorAll('.sea-ghost').forEach((g) => g.remove());
      el.querySelectorAll('.drop-ok, .drop-bad').forEach((c) => c.classList.remove('drop-ok', 'drop-bad'));
      if (!drag || !drag.moved) return;
      const r0 = cellRects()[0];
      const host = el.getBoundingClientRect();
      const g = document.createElement('div');
      g.className = `sea-ghost ${drag.vertical ? 'vert' : ''}`;
      g.style.setProperty('--cell', `${r0.width}px`);
      g.innerHTML = '<span></span>'.repeat(drag.size);
      const off = (drag.grabK + 0.5) * r0.width;
      g.style.left = `${drag.x - host.left - (drag.vertical ? r0.width / 2 : off)}px`;
      g.style.top = `${drag.y - host.top - (drag.vertical ? off : r0.width / 2)}px`;
      el.appendChild(g);
      const cells = cellsAt(drag.x, drag.y, drag);
      if (cells) cells.forEach((x) => el.querySelector(`[data-mine="${x}"]`).classList.add(fits(cells) ? 'drop-ok' : 'drop-bad'));
    };
    showDrag();

    el.onpointerdown = (e) => {
      const dockShip = e.target.closest('.sea-dock-ship:not(.placed)');
      const cellEl = e.target.closest('[data-mine]');
      if (dockShip) {
        const r = dockShip.getBoundingClientRect();
        const size = Number(dockShip.dataset.size);
        drag = { size, vertical, grabK: Math.min(size - 1, Math.floor(((e.clientX - r.left) / r.width) * size)) };
      } else if (cellEl) {
        const i = Number(cellEl.dataset.mine);
        const idx = savedShips.findIndex((sh) => sh.includes(i));
        if (idx < 0) return;
        const ship = savedShips[idx];
        drag = { size: ship.length, vertical: isVertical(ship), grabK: ship.indexOf(i), fromIdx: idx, orig: ship };
      } else return;
      e.preventDefault();
      Object.assign(drag, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false });
      el.setPointerCapture?.(e.pointerId);
    };
    el.onpointermove = (e) => {
      if (!drag) return;
      drag.x = e.clientX;
      drag.y = e.clientY;
      if (!drag.moved && Math.hypot(drag.x - drag.sx, drag.y - drag.sy) > 8) {
        drag.moved = true;
        render(el, st, ctx); // убрать корабль с поля, пока его несут
        return;
      }
      if (drag.moved) showDrag();
    };
    el.onpointerup = el.onpointercancel = (e) => {
      if (!drag) return;
      const d = drag;
      drag = null;
      const others = d.fromIdx != null ? savedShips.filter((_, k) => k !== d.fromIdx) : savedShips;
      const taken = new Set(others.flat());
      if (!d.moved) {
        if (d.fromIdx != null) {
          // Нажали на корабль на поле: повернуть его.
          const turned = shipCells(d.orig[0], d.size, !d.vertical);
          if (turned && !turned.some((x) => taken.has(x))) saveShips([...others, turned]);
          else {
            el.querySelector(`[data-mine="${d.orig[0]}"]`)?.classList.add('shake');
          }
        }
        render(el, st, ctx);
        return;
      }
      const cells = e.type === 'pointerup' ? cellsAt(e.clientX, e.clientY, d) : null;
      if (cells && !cells.some((x) => taken.has(x))) saveShips([...others, cells]);
      else if (d.fromIdx != null && !cells) saveShips(others); // унесли с поля — корабль вернулся в «док»
      else render(el, st, ctx);
    };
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
