import { openRoom } from './store.js';
import { grandmaPointer, kidPointer, ICONS } from './art.js';
import * as ttt from './games/tictactoe.js';
import * as makeword from './games/makeword.js';
import * as sea from './games/battleship.js';
import * as maze from './games/maze.js';
import * as sudoku from './games/sudoku.js';
import * as patterns from './games/patterns.js';
import * as oddone from './games/oddone.js';
import * as mahjong from './games/mahjong.js';
import * as domino from './games/domino.js';
import * as ball from './games/ball.js';
import * as pipes from './games/pipes.js';
import * as gears from './games/gears.js';
import * as robot from './games/robot.js';
import * as circuit from './games/circuit.js';
import * as egg from './games/egg.js';
import * as music from './games/music.js';
import { MECH_ICONS } from './mech-icons.js';
import { DEFAULT_LETTERS } from './app-constants.js';

const params = new URLSearchParams(location.search);
const roomId = params.get('room');
// В ссылке ребёнок — who=kinder (старое who=styopa тоже работает); внутри роль по-прежнему styopa.
const who = params.get('who') === 'babushka' ? 'babushka' : 'styopa';
const other = who === 'styopa' ? 'babushka' : 'styopa';
// Имена в игре. В комнатах для друзей их задают на странице родителя (settings/names).
const NAMES = { styopa: 'Стёпа', babushka: 'Бабушка' };
const DEFAULT_NAMES = { ...NAMES };
const OLD_GAMES = { makeword, sea, maze, sudoku, patterns, oddone, mahjong, domino, ttt };
const MECH_GAMES = { ball, pipes, gears, robot, circuit, egg };
const GAMES = { ...MECH_GAMES, music, ...OLD_GAMES };
const ALL_ICONS = { ...ICONS, ...MECH_ICONS };
// Меню: две полки — механизмы с музыкой и игры с буквами и логикой.
const MENU = [
  ['Механизмы и музыка', { ...MECH_GAMES, music }],
  ['Буквы и логика', OLD_GAMES],
];

const $ = (sel) => document.querySelector(sel);

if (!roomId || !/^[A-Za-z0-9_-]{12,64}$/.test(roomId)) {
  $('#app').innerHTML = `
    <div class="nolink">
      <h1>Игры с бабушкой</h1>
      <p>Чтобы играть, откройте ссылку, которую прислала мама.</p>
      <p><a class="btn" href="parent.html">Я мама: создать комнату</a></p>
    </div>`;
} else {
  start();
}

async function start() {
  document.body.classList.add(`me-${who}`);
  // Короткий код комнаты: у Стёпы и бабушки он должен совпадать.
  const tag = $('#room-tag');
  tag.textContent = roomId.slice(0, 4).toUpperCase();
  tag.title = 'Код комнаты. У Стёпы и бабушки он должен быть одинаковым.';
  tag.hidden = false;
  $('#screen').innerHTML = '<div class="status-msg">Подключаемся…</div>';
  let room;
  try {
    room = await Promise.race([
      openRoom(roomId),
      new Promise((_, reject) => setTimeout(() => reject(new Error('нет ответа 15 секунд')), 15000)),
    ]);
  } catch (err) {
    $('#screen').innerHTML = `<div class="status-msg">Не получилось подключиться.<br>
      Проверьте интернет и обновите страницу.<br><small>${String(err?.message || err)}</small><br>
      <button class="btn" onclick="location.reload()">Обновить</button></div>`;
    return;
  }
  let state = {};
  let firstState = true;
  let lastScreenKey = '';
  const seen = { celebrate: null, say: null, pings: {} };

  const ctx = {
    who,
    other,
    names: NAMES,
    mark: who === 'styopa' ? 's' : 'b',
    get state() {
      return state;
    },
    letters() {
      const l = state.settings?.letters;
      return (l && l.length ? l : DEFAULT_LETTERS).split('');
    },
    set: (path, value) => room.set(path, value),
    celebrate() {
      room.set('celebrate', { n: Math.random() });
    },
    say(text, to = 'styopa') {
      room.set('say', { text, to, n: Math.random() });
    },
    speakHere: speak,
    addStar() {
      room.set('stars', (state.stars || 0) + 1);
    },
    goMenu() {
      room.set('screen', 'menu');
    },
  };

  // Присутствие: раз в 4 секунды отмечаемся, что мы в комнате.
  const beat = () => room.set(`presence/${who}`, Date.now());
  beat();
  setInterval(beat, 4000);
  room.removeOnDisconnect(`presence/${who}`);
  room.removeOnDisconnect(`cursors/${who}`);
  setInterval(() => renderPresence(state), 2000);

  function renderScreen(screen) {
    const el = $('#screen');
    const game = GAMES[screen];
    // Сбрасываем обработчики, которые игра могла повесить на сам экран (лабиринт).
    el.onpointerdown = el.onpointermove = el.onpointerup = el.onpointercancel = null;
    $('#home').hidden = !game;
    if (!game) {
      el.innerHTML = `
        <div class="menu menu-2">
          <h1 class="menu-title">Во что играем?</h1>
          ${MENU.map(
            ([name, games]) => `<div class="menu-sec">
            <div class="menu-sub">${name}</div>
            <div class="menu-cards">
            ${Object.values(games)
              .map(
                (g) => `<button class="card" data-game="${g.meta.id}">
                  <span class="card-icon">${ALL_ICONS[g.meta.icon]}</span>
                  <span class="card-title">${g.meta.title}</span>
                </button>`,
              )
              .join('')}
            </div></div>`,
          ).join('')}
        </div>`;
      el.querySelectorAll('[data-game]').forEach((b) =>
        b.addEventListener('click', () => {
          const g = GAMES[b.dataset.game];
          if (!state[g.meta.id] || g.needsRestart?.(state[g.meta.id], ctx)) {
            room.set(g.meta.id, g.initialState(ctx));
          }
          room.set('screen', g.meta.id);
        }),
      );
      return;
    }
    if (!state[screen]) {
      room.set(screen, game.initialState(ctx));
      return;
    }
    game.render(el, state[screen], ctx);
  }

  $('#home').addEventListener('click', () => ctx.goMenu());
  // Повернули телефон или поменяли размер окна: перерисовать, чтобы поле (маджонг) заняло новое место.
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => renderScreen(state.screen || 'menu'), 250);
  });
  setupFullscreen();

  // Указки: где сейчас мышка или палец каждого.
  const stage = $('#stage');
  let lastSent = 0;
  let pending = null;
  const toStage = (e) => {
    const r = stage.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
    };
  };
  const sendCursor = () => {
    if (!pending) return;
    room.set(`cursors/${who}`, pending);
    pending = null;
    lastSent = Date.now();
  };
  // Своя указка: вместо маленькой стрелки мышки на своём экране тоже видна крупная картинка.
  const meEl = $('#pointer-me');
  meEl.innerHTML = `<div class="pointer-art">${who === 'babushka' ? grandmaPointer() : kidPointer()}</div>`;
  meEl.classList.add(`pointer-${who}`);
  let hideMeTimer = 0;
  const moveMe = (e) => {
    const p = toStage(e);
    meEl.style.left = `${p.x * 100}%`;
    meEl.style.top = `${p.y * 100}%`;
    meEl.classList.add('visible');
    clearTimeout(hideMeTimer);
    if (e.pointerType === 'mouse') {
      stage.classList.add('mouse-in');
    } else {
      // Пальцем: указка показывается там, куда нажали, и через пару секунд прячется.
      hideMeTimer = setTimeout(() => meEl.classList.remove('visible'), 2500);
    }
  };
  stage.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    meEl.classList.remove('visible');
    stage.classList.remove('mouse-in');
  });
  stage.addEventListener('pointermove', (e) => {
    moveMe(e);
    pending = { ...toStage(e), t: Date.now() };
    const wait = 60 - (Date.now() - lastSent);
    if (wait <= 0) sendCursor();
    else setTimeout(sendCursor, wait);
  });
  stage.addEventListener('pointerdown', (e) => {
    moveMe(e);
    const p = toStage(e);
    pending = { ...p, t: Date.now() };
    sendCursor();
    room.set(`pings/${who}`, { ...p, n: Math.random() });
    ripple(p, who);
  });
  // Разблокировать звук на телефонах: озвучка разрешена только после первого касания.
  document.addEventListener(
    'pointerdown',
    () => {
      if ('speechSynthesis' in window) speechSynthesis.speak(new SpeechSynthesisUtterance(''));
    },
    { once: true },
  );

  const pointerEl = $('#pointer-other');
  pointerEl.innerHTML = `<div class="pointer-art">${other === 'babushka' ? grandmaPointer() : kidPointer()}</div>
    <div class="pointer-name">${NAMES[other]}</div>`;
  pointerEl.classList.add(`pointer-${other}`);
  let lastCursorKey = '';
  let lastCursorAt = 0;
  // Игра может спрятать или перенести указку соперника (морской бой).
  const viewOf = (s, c) => {
    const screen = s.screen || 'menu';
    const g = GAMES[screen];
    return g?.pointerView ? g.pointerView(s[screen], c, ctx, $('#screen')) : c;
  };
  function renderPointer(s) {
    const raw = s.cursors?.[other];
    const c = raw && viewOf(s, raw);
    if (!c) {
      pointerEl.classList.remove('visible');
      return;
    }
    const key = `${raw.x},${raw.y},${raw.t}`;
    if (key !== lastCursorKey) {
      lastCursorKey = key;
      lastCursorAt = Date.now();
    }
    pointerEl.style.left = `${c.x * 100}%`;
    pointerEl.style.top = `${c.y * 100}%`;
    pointerEl.classList.toggle('visible', Date.now() - lastCursorAt < 8000);
  }
  setInterval(() => renderPointer(state), 1000);

  function renderPings(s, initial) {
    const p = s.pings?.[other];
    if (!p) return;
    const v = viewOf(s, p);
    if (!initial && seen.pings[other] !== p.n && v) ripple(v, other);
    seen.pings[other] = p.n;
  }

  function renderHeader(s) {
    $('#stars').textContent = `⭐ ${s.stars || 0}`;
  }

  function renderPresence(s) {
    for (const p of ['styopa', 'babushka']) {
      const t = s.presence?.[p];
      const online = p === who || (t && Math.abs(Date.now() - t) < 15000);
      const el = $(`#presence-${p}`);
      el.classList.toggle('online', !!online);
      el.title = online ? `${NAMES[p]} здесь` : `${NAMES[p]} пока не в комнате`;
    }
  }

  // Подписываемся в самом конце, когда всё выше уже объявлено.
  room.subscribe((s) => {
    state = s || {};
    for (const p of ['styopa', 'babushka']) {
      const n = state.settings?.names?.[p];
      NAMES[p] = typeof n === 'string' && n.trim() ? n.trim().slice(0, 20) : DEFAULT_NAMES[p];
    }
    pointerEl.querySelector('.pointer-name').textContent = NAMES[other];
    renderHeader(state);
    renderPresence(state);
    renderPings(state, firstState);
    const screen = state.screen || 'menu';
    const key = JSON.stringify([screen, state[screen], state.settings]);
    if (key !== lastScreenKey) {
      lastScreenKey = key;
      renderScreen(screen);
    }
    renderPointer(state);
    if (!firstState && state.celebrate && state.celebrate.n !== seen.celebrate) showConfetti();
    if (!firstState && state.say && state.say.n !== seen.say && (state.say.to === 'all' || state.say.to === who)) {
      speak(state.say.text);
    }
    seen.celebrate = state.celebrate?.n ?? null;
    seen.say = state.say?.n ?? null;
    firstState = false;
  });
}

function ripple(p, from) {
  const el = document.createElement('div');
  el.className = `ripple ripple-${from}`;
  el.style.left = `${p.x * 100}%`;
  el.style.top = `${p.y * 100}%`;
  document.querySelector('#stage').appendChild(el);
  setTimeout(() => el.remove(), 900);
}

function showConfetti() {
  const layer = document.createElement('div');
  layer.className = 'confetti';
  const bits = ['⭐', '🎉', '✨', '🌟', '💛'];
  for (let i = 0; i < 26; i++) {
    const s = document.createElement('span');
    s.textContent = bits[i % bits.length];
    s.style.left = `${Math.random() * 95 - 5}%`;
    s.style.animationDelay = `${Math.random() * 1}s`;
    s.style.fontSize = `${6 + Math.random() * 6}cqw`;
    layer.appendChild(s);
  }
  document.querySelector('#stage').appendChild(layer);
  setTimeout(() => layer.remove(), 5600);
}

let ruVoice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const voices = speechSynthesis.getVoices();
  ruVoice = voices.find((v) => v.lang?.toLowerCase().startsWith('ru')) || null;
}
if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}

export function speak(text) {
  if (!('speechSynthesis' in window) || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ru-RU';
  if (ruVoice) u.voice = ruVoice;
  u.rate = 0.85;
  u.pitch = 1.1;
  speechSynthesis.speak(u);
}

// На телефоне: кнопка «на весь экран», чтобы панель браузера не съедала место.
function setupFullscreen() {
  const btn = document.querySelector('#fullscreen');
  const can = document.fullscreenEnabled && matchMedia('(pointer: coarse)').matches;
  if (!can) {
    document.querySelector('#rotate-btn')?.setAttribute('hidden', '');
    return;
  }
  btn.hidden = false;
  const enter = async () => {
    try {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      await screen.orientation?.lock?.('landscape').catch(() => {});
    } catch (e) {
      console.warn('fullscreen', e);
    }
  };
  document.addEventListener('fullscreenchange', () =>
    document.body.classList.toggle('is-fullscreen', !!document.fullscreenElement));
  document.querySelector('#rotate-btn')?.addEventListener('click', enter);
  btn.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
    else await enter();
  });
  // Браузер разрешает весь экран только после касания: включаем его при первом касании,
  // чтобы полоса браузера сверху не съедала место. Если выйти, кнопка ⛶ вернёт обратно.
  if (!matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) {
    document.addEventListener(
      'pointerup',
      (e) => {
        if (!document.fullscreenElement && !btn.contains(e.target)) enter();
      },
      { once: true },
    );
  }
}
