import { shuffle, pick, range } from '../util.js';
import { figureSvg, sameFigure, SHAPES, COLORS } from '../figures.js';

export const meta = { id: 'patterns', title: 'Закономерности', icon: 'patterns' };

const COLOR_KEYS = Object.keys(COLORS);
const base = () => ({ shape: pick(['circle', 'square', 'triangle', 'star', 'heart']), color: pick(COLOR_KEYS), count: 1, rot: 0, size: 1, fill: 'solid' });

// Одно правило: функция (шаг) → изменения фигуры, плюс описание для бабушки.
function ruleRotate() {
  const step = pick([45, 90]);
  const shape = pick(['arrow', 'triangle']);
  return { len: 5, apply: (f, k) => ({ ...f, shape, rot: (k * step) % 360 }), text: `стрелка поворачивается на ${step}° каждый шаг`, uses: ['shape', 'rot'] };
}
function ruleColor() {
  const cols = shuffle(COLOR_KEYS).slice(0, pick([2, 3]));
  return { len: 5, apply: (f, k) => ({ ...f, color: cols[k % cols.length] }), text: `цвета повторяются по кругу (${cols.length})`, uses: ['color'] };
}
function ruleShape() {
  const sh = shuffle(SHAPES.filter((s) => s !== 'arrow')).slice(0, pick([2, 3]));
  return { len: 5, apply: (f, k) => ({ ...f, shape: sh[k % sh.length] }), text: `фигуры повторяются по кругу (${sh.length})`, uses: ['shape'] };
}
function ruleCount() {
  return { len: 4, apply: (f, k) => ({ ...f, count: k + 1 }), text: 'каждый раз фигур становится на одну больше', uses: ['count'] };
}
function ruleFill() {
  return { len: 5, apply: (f, k) => ({ ...f, fill: k % 2 ? 'empty' : 'solid' }), text: 'закрашенная и пустая фигура чередуются', uses: ['fill'] };
}
function ruleSize() {
  const sizes = [0.45, 0.6, 0.75, 0.9];
  return { len: 3, apply: (f, k) => ({ ...f, size: sizes[k] }), text: 'фигура каждый раз становится больше', uses: ['size'] };
}

const SINGLE = [ruleRotate, ruleColor, ruleShape, ruleCount, ruleFill, ruleSize];

function distractors(answer, uses) {
  const variants = [];
  const tweak = {
    color: (f) => ({ ...f, color: pick(COLOR_KEYS.filter((c) => c !== f.color)) }),
    shape: (f) => ({ ...f, shape: pick(SHAPES.filter((s) => s !== f.shape)), rot: 0 }),
    count: (f) => ({ ...f, count: f.count === 1 ? 2 : f.count - 1 }),
    rot: (f) => ({ ...f, rot: (f.rot + pick([45, 90, 180])) % 360 }),
    fill: (f) => ({ ...f, fill: f.fill === 'solid' ? 'empty' : 'solid' }),
    size: (f) => ({ ...f, size: f.size > 0.7 ? 0.5 : 0.95 }),
  };
  const keys = [...uses, ...shuffle(['color', 'shape', 'fill', 'count'])];
  for (let tries = 0; variants.length < 3 && tries < 60; tries++) {
    const k = keys[tries % keys.length];
    let f = tweak[k](answer);
    if (k === 'shape' && answer.shape === 'arrow') f = { ...f, shape: 'arrow', rot: (answer.rot + 90) % 360 };
    if (!sameFigure(f, answer) && !variants.some((v) => sameFigure(v, f))) variants.push(f);
  }
  return variants;
}

function makeSequence(level) {
  let rules;
  if (level === 1) rules = [pick(SINGLE)()];
  else {
    const [a, b] = shuffle(SINGLE).slice(0, 2).map((r) => r());
    if (a.uses.some((u) => b.uses.includes(u))) return makeSequence(level);
    rules = [a, b];
  }
  const len = Math.min(...rules.map((r) => r.len)) + (level === 1 ? 0 : 0);
  const start = base();
  const all = range(len + 1).map((k) => rules.reduce((f, r) => r.apply(f, k), start));
  const answer = all[len];
  return {
    kind: 'row',
    items: all.slice(0, len),
    answer,
    rule: rules.map((r) => r.text).join(' и '),
    uses: rules.flatMap((r) => r.uses),
  };
}

function makeMatrix() {
  // Строки — разные фигуры, столбцы — разное количество; цвета в каждой строке переставлены.
  const shapes = shuffle(['circle', 'square', 'triangle', 'star', 'heart']).slice(0, 3);
  const counts = shuffle([1, 2, 3]);
  const cols = shuffle(COLOR_KEYS).slice(0, 3);
  const items = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      items.push({ shape: shapes[r], count: counts[c], color: cols[(r + c) % 3], rot: 0, size: 1, fill: 'solid' });
    }
  }
  const answer = items.pop();
  return {
    kind: 'grid',
    items,
    answer,
    rule: 'в строке одна фигура, в столбце одно количество, а цвета в каждой строке и столбце не повторяются',
    uses: ['shape', 'count', 'color'],
  };
}

export function newRound(level, prev) {
  const p = level === 3 ? makeMatrix() : makeSequence(level);
  const options = shuffle([p.answer, ...distractors(p.answer, p.uses)]);
  return {
    level,
    kind: p.kind,
    items: p.items,
    options,
    correct: options.findIndex((o) => sameFigure(o, p.answer)),
    rule: p.rule,
    wrong: '',
    solved: false,
    showRule: false,
    round: (prev?.round || 0) + 1,
  };
}

export function initialState() {
  return newRound(1, null);
}

export function render(el, st, ctx) {
  const isKid = ctx.who === 'styopa';
  const wrong = String(st.wrong || '').split(',').filter(Boolean).map(Number);
  const items = st.items || [];
  const fig = (f, cls = '') => `<div class="pt-fig ${cls}">${figureSvg(f)}</div>`;
  const question = `<div class="pt-fig pt-q">${st.solved ? figureSvg(st.options[st.correct]) : '?'}</div>`;
  const body =
    st.kind === 'grid'
      ? `<div class="pt-grid">${items.map((f) => fig(f)).join('')}${question}</div>`
      : `<div class="pt-row">${items.map((f) => fig(f)).join('')}${question}</div>`;

  el.innerHTML = `
    <div class="pt">
      <div class="pt-top">
        <div class="pt-status">${st.solved ? 'Правильно! 🎉' : 'Какая фигура должна быть вместо «?»'}</div>
        <div class="pt-levels">
          ${[1, 2, 3].map((l) => `<button class="btn lvl ${l === st.level ? 'active' : ''}" data-l="${l}">${'★'.repeat(l)}</button>`).join('')}
        </div>
      </div>
      ${body}
      <div class="pt-options">
        ${st.options
          .map((o, i) => `<button class="pt-opt ${wrong.includes(i) ? 'wrong' : ''} ${st.solved && i === st.correct ? 'right' : ''}" data-i="${i}">${figureSvg(o)}</button>`)
          .join('')}
      </div>
      <div class="fl-foot ${isKid ? '' : 'grandma-tools'}">
        ${!isKid ? `<span class="hint-text">${st.showRule || st.solved ? `Правило: ${st.rule}` : 'Правило видно только вам, нажмите, если нужна подсказка'}</span>
          <button class="btn ib rule" ${st.showRule ? 'disabled' : ''}><span class="ib-ico">👀</span><span class="ib-txt">Показать правило мне</span></button>` : ''}
        <button class="btn ${st.solved ? 'btn-big' : 'ib'} next">${st.solved ? 'Дальше' : '<span class="ib-ico">🔄</span><span class="ib-txt">Другая задачка</span>'}</button>
      </div>
    </div>`;

  el.querySelectorAll('.pt-opt').forEach((b) =>
    b.addEventListener('click', () => {
      if (st.solved) return;
      const i = Number(b.dataset.i);
      if (i === st.correct) {
        ctx.set('patterns', { ...st, solved: true });
        ctx.celebrate();
        ctx.addStar();
        ctx.say('Правильно! Молодец!', 'styopa');
      } else if (!wrong.includes(i)) {
        ctx.set('patterns/wrong', [...wrong, i].join(','));
        ctx.say('Не то. Посмотри ещё раз внимательно', 'styopa');
      }
    }),
  );
  el.querySelectorAll('.lvl').forEach((b) => b.addEventListener('click', () => ctx.set('patterns', newRound(Number(b.dataset.l), st))));
  el.querySelector('.next').addEventListener('click', () => ctx.set('patterns', newRound(st.level, st)));
  el.querySelector('.rule')?.addEventListener('click', () => ctx.set('patterns/showRule', true));
}
