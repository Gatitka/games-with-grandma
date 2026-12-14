// Общее состояние комнаты. Две реализации с одинаковым интерфейсом:
//   room.subscribe(cb)        — cb(state) при каждом изменении (state — весь объект комнаты)
//   room.set(path, value)     — записать значение по пути "a/b/c" (null удаляет)
//   room.removeOnDisconnect(path) — удалить значение, когда это устройство отключится
import { FIREBASE_CONFIG } from './config.js';

// Версия Firebase SDK в js/vendor: 13.4.0

// ?local=1 в адресе включает домашний режим даже при настроенном Firebase (для проверки).
const forceLocal = new URLSearchParams(location.search).has('local');

export function isOnlineMode() {
  return !!FIREBASE_CONFIG && !forceLocal;
}

export async function openRoom(roomId) {
  if (isOnlineMode()) return openFirebaseRoom(roomId);
  return openLocalRoom(roomId);
}

function setIn(obj, path, value) {
  const keys = path.split('/').filter(Boolean);
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    if (typeof cur[keys[i]] !== 'object' || cur[keys[i]] === null) cur[keys[i]] = {};
    cur = cur[keys[i]];
  }
  const last = keys[keys.length - 1];
  if (value === null || value === undefined) delete cur[last];
  else cur[last] = value;
}

async function openFirebaseRoom(roomId) {
  // Firebase SDK лежит в репозитории (js/vendor), а не на CDN: некоторые телефоны и сети блокируют gstatic.com.
  const { initializeApp, getApps } = await import('./vendor/firebase-app.js');
  const db = await import('./vendor/firebase-database.js');
  // На странице родителя открываются две комнаты (своя и новая для друзей): приложение Firebase одно.
  const app = getApps()[0] || initializeApp(FIREBASE_CONFIG);
  const database = db.getDatabase(app);
  const roomPath = `rooms/${roomId}`;
  const listeners = new Set();
  let state = {};
  // Ждём первый ответ базы: если правила не пускают в комнату (Permission denied),
  // лучше честно показать ошибку, чем молча играть в одиночку.
  await new Promise((resolve, reject) => {
    db.onValue(
      db.ref(database, roomPath),
      (snap) => {
        state = snap.val() || {};
        listeners.forEach((cb) => cb(state));
        resolve();
      },
      (err) => reject(new Error(`нет доступа к комнате (${err?.message || err})`)),
    );
  });
  return {
    mode: 'firebase',
    subscribe(cb) {
      listeners.add(cb);
      cb(state);
      return () => listeners.delete(cb);
    },
    set(path, value) {
      // JSON-круг убирает undefined: Firebase отказывается их сохранять.
      const clean = value === undefined || value === null ? null : JSON.parse(JSON.stringify(value));
      return db.set(db.ref(database, `${roomPath}/${path}`), clean);
    },
    removeOnDisconnect(path) {
      db.onDisconnect(db.ref(database, `${roomPath}/${path}`)).remove();
    },
  };
}

// «Домашний» режим: вкладки одного браузера обмениваются изменениями через BroadcastChannel,
// состояние хранится в localStorage. Нужен для проверки без интернета и без Firebase.
function openLocalRoom(roomId) {
  const key = `gwg-room-${roomId}`;
  const channel = new BroadcastChannel(key);
  const listeners = new Set();
  let state = {};
  try {
    state = JSON.parse(localStorage.getItem(key) || '{}');
  } catch {
    state = {};
  }
  const notify = () => listeners.forEach((cb) => cb(state));
  let saveTimer = null;
  const persist = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => localStorage.setItem(key, JSON.stringify(state)), 200);
  };
  const disconnectPaths = new Set();
  channel.onmessage = (e) => {
    const { path, value } = e.data;
    setIn(state, path, value);
    notify();
  };
  window.addEventListener('pagehide', () => {
    disconnectPaths.forEach((p) => {
      setIn(state, p, null);
      channel.postMessage({ path: p, value: null });
    });
    localStorage.setItem(key, JSON.stringify(state));
  });
  return Promise.resolve({
    mode: 'local',
    subscribe(cb) {
      listeners.add(cb);
      cb(state);
      return () => listeners.delete(cb);
    },
    set(path, value) {
      const v = value === undefined ? null : JSON.parse(JSON.stringify(value));
      setIn(state, path, v);
      channel.postMessage({ path, value: v });
      persist();
      notify();
      return Promise.resolve();
    },
    removeOnDisconnect(path) {
      disconnectPaths.add(path);
    },
  });
}
