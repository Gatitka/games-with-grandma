// Звуки пианино зверей. Никаких записей: всё собирается в браузере (Web Audio).
// Голос зверя — «жужжащий» тон нужной высоты, пропущенный через фильтры-форманты
// (они превращают жужжание в «мяу», «му», «кря»). Высота тона почти всё время ровная,
// иначе мелодию не узнать.

let ac = null;
let out = null;
let noiseBuf = null;

// ctx — для проверки: можно подставить OfflineAudioContext.
export function connect(ctx) {
  ac = ctx;
  const comp = ac.createDynamicsCompressor();
  out = ac.createGain();
  out.gain.value = 0.7;
  out.connect(comp).connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

const Ctx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);

// Браузер разрешает звук только после касания страницы: будим его при каждом касании, пока не проснётся.
export function wake() {
  if (!Ctx) return;
  if (!ac) {
    // На айфоне звук должен идти, даже если выключен боковой переключатель.
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    connect(new Ctx());
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
export const soundOn = () => ac?.state === 'running';

// Частота белой клавиши: 0 — до первой октавы, 7 — до второй, −3 — соль малой.
const SCALE = [0, 2, 4, 5, 7, 9, 11];
export function noteFreq(deg) {
  const oct = Math.floor(deg / 7);
  return 261.63 * 2 ** (oct + SCALE[deg - oct * 7] / 12);
}

// Огибающая: точки [время, значение].
function env(param, t, points) {
  param.setValueAtTime(Math.max(points[0][1], 0.0001), t + points[0][0]);
  for (const [dt, v] of points.slice(1)) param.linearRampToValueAtTime(Math.max(v, 0.0001), t + dt);
}

function piano(f, t) {
  [[1, 0.8, 1.6], [2, 0.36, 1.0], [3, 0.16, 0.6], [4, 0.08, 0.4]].forEach(([k, vol, len]) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = k === 1 ? 'triangle' : 'sine';
    o.frequency.value = f * k;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0004, t + len);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + len + 0.05);
  });
}

// Описание голоса: oct — во сколько раз выше ноты, len — длина, bend — подъезд к ноте,
// amp — громкость, formants — [точки частоты, добротность, громкость], buzz — дрожание, noise — хрип.
const VOICES = {
  cat: { oct: 2, len: 0.62, bend: [[0, 0.88], [0.09, 1], [0.48, 1], [0.62, 0.9]],
    amp: [[0, 0], [0.05, 0.5], [0.2, 1], [0.42, 0.8], [0.62, 0]],
    formants: [[[[0, 500], [0.2, 1100], [0.5, 600]], 3, 1], [[[0, 2500], [0.2, 1900], [0.5, 1000]], 5, 0.7]], vol: 0.5 },
  dog: { oct: 1, len: 0.3, bend: [[0, 0.8], [0.04, 1], [0.22, 1], [0.3, 0.85]],
    amp: [[0, 0], [0.015, 1], [0.12, 0.8], [0.3, 0]],
    formants: [[[[0, 450], [0.06, 950], [0.3, 450]], 2.5, 1], [[[0, 1100], [0.06, 1600], [0.3, 900]], 4, 0.6]], noise: 0.35, vol: 0.9 },
  cow: { oct: 0.5, len: 0.95, bend: [[0, 0.9], [0.14, 1], [0.8, 1], [0.95, 0.93]],
    amp: [[0, 0], [0.1, 0.6], [0.3, 1], [0.7, 0.9], [0.95, 0]],
    formants: [[[[0, 220], [0.25, 420], [0.9, 340]], 2, 1], [[[0, 700], [0.25, 850], [0.9, 650]], 4, 0.6]], vol: 1.1 },
  duck: { oct: 1, len: 0.32, bend: [[0, 1.08], [0.06, 1], [0.26, 1], [0.32, 0.92]],
    amp: [[0, 0], [0.015, 1], [0.2, 0.8], [0.32, 0]],
    formants: [[[[0, 1000], [0.1, 1350], [0.32, 1100]], 6, 1.2], [[[0, 2600], [0.32, 2300]], 6, 0.9]], buzz: [36, 0.35], vol: 1.2 },
  frog: { oct: 1, len: 0.42, bend: [[0, 0.9], [0.06, 1], [0.42, 1]],
    amp: [[0, 0], [0.03, 0.8], [0.18, 1], [0.32, 0.9], [0.42, 0]],
    formants: [[[[0, 350], [0.18, 800], [0.42, 750]], 4, 1], [[[0, 900], [0.18, 1300], [0.42, 1250]], 5, 0.7]], buzz: [24, 0.6], vol: 1.1 },
  pig: { oct: 1, len: 0.36, bend: [[0, 0.85], [0.08, 1], [0.28, 1], [0.36, 0.95]],
    amp: [[0, 0], [0.03, 1], [0.24, 0.9], [0.36, 0]],
    formants: [[[[0, 400], [0.15, 650], [0.36, 500]], 3, 1], [[[0, 1700], [0.36, 1500]], 4, 0.6]], buzz: [44, 0.45], noise: 0.5, vol: 0.9 },
};

function animal(name, f, t) {
  const V = VOICES[name];
  const base = f * V.oct;
  const src = ac.createOscillator();
  src.type = 'sawtooth';
  env(src.frequency, t, V.bend.map(([dt, k]) => [dt, base * k]));
  const voice = ac.createGain();
  env(voice.gain, t, V.amp.map(([dt, a]) => [dt, a * V.vol]));
  let tail = voice;
  if (V.buzz) {
    const [hz, depth] = V.buzz;
    const wob = ac.createGain();
    const lfo = ac.createOscillator();
    const lg = ac.createGain();
    wob.gain.value = 1 - depth / 2;
    lfo.frequency.value = hz;
    lg.gain.value = depth / 2;
    lfo.connect(lg).connect(wob.gain);
    lfo.start(t);
    lfo.stop(t + V.len);
    voice.connect(wob);
    tail = wob;
  }
  tail.connect(out);
  // Немного основного тона без фильтров: по нему ухо узнаёт ноту.
  const body = ac.createBiquadFilter();
  const bodyGain = ac.createGain();
  body.type = 'lowpass';
  body.frequency.value = Math.max(base * 1.5, 400);
  bodyGain.gain.value = 0.28;
  src.connect(body).connect(bodyGain).connect(voice);
  const sources = [src];
  if (V.noise) {
    const n = ac.createBufferSource();
    const ng = ac.createGain();
    n.buffer = noiseBuf;
    n.loop = true;
    ng.gain.value = V.noise;
    n.connect(ng);
    sources.push(n);
    n.out = ng;
  }
  for (const [points, q, vol] of V.formants) {
    const bp = ac.createBiquadFilter();
    const g = ac.createGain();
    bp.type = 'bandpass';
    bp.Q.value = q;
    env(bp.frequency, t, points);
    g.gain.value = vol;
    sources.forEach((s) => (s.out || s).connect(bp));
    bp.connect(g).connect(voice);
  }
  sources.forEach((s) => {
    s.start(t);
    s.stop(t + V.len + 0.02);
  });
}

// Птичка: два коротких «чирик» чистым тоном.
function bird(f, t) {
  [[0, 0.1], [0.14, 0.24]].forEach(([dt, len]) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    env(o.frequency, t + dt, [[0, f * 4 * 1.25], [0.04, f * 4], [len, f * 4]]);
    env(g.gain, t + dt, [[0, 0], [0.012, 0.4], [len * 0.7, 0.3], [len, 0]]);
    o.connect(g).connect(out);
    o.start(t + dt);
    o.stop(t + dt + len + 0.02);
  });
}

// Сыграть ноту. deg — номер белой клавиши от «до» первой октавы.
export function playNote(voice, deg, at) {
  if (!ac) return;
  // Пока звук не разрешён, ноты не копим: иначе потом прозвучат все сразу.
  if (at === undefined && ac.state !== 'running') return;
  const t = at ?? ac.currentTime + 0.005;
  const f = noteFreq(deg);
  if (voice === 'piano') piano(f, t);
  else if (voice === 'bird') bird(f, t);
  else animal(voice, f, t);
}
