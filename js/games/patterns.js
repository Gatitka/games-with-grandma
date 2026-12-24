import { cellHtml, rugSvg, RUG_HOLE } from '../cells.js';
import { LEVELS, makePuzzle } from './patternkinds.js';

export const meta = { id: 'patterns', title: 'Закономерности', icon: 'patterns' };

export function newRound(level, prev) {
  return {
    level,
    ...makePuzzle(level, prev?.type),
    wrong: '',
    solved: false,
    showRule: false,
    round: (prev?.round || 0) + 1,
  };
}

export function initialState() {
  return newRound(1, null);
}

const fig = (c) => `<div class="pt-fig">${cellHtml(c)}</div>`;
const sign = (s) => `<div class="pt-sign">${s}</div>`;

// Условие задачки. q — клетка с вопросом (после ответа в ней правильная картинка).
const LAYOUT = {
  row: (items, q) => `<div class="pt-row ${items.length > 5 ? 'long' : ''}">${items.map(fig).join('')}${q}</div>`,
  grid: (items, q) => `<div class="pt-grid">${items.map(fig).join('')}${q}</div>`,
  grid2: ([a, b, c], q) => `<div class="pt-two">${fig(a)}${sign('→')}${fig(b)}${fig(c)}${sign('→')}${q}</div>`,
  pair: ([a], q) => `<div class="pt-row big">${fig(a)}${sign('→')}${q}</div>`,
  mirror: ([a], q) => `<div class="pt-row big">${fig(a)}<div class="pt-mirror"></div>${q}</div>`,
  plus: ([a, b], q) => `<div class="pt-row big">${fig(a)}${sign('+')}${fig(b)}${sign('=')}${q}</div>`,
  minus: ([a, b], q) => `<div class="pt-row big">${fig(a)}${sign('−')}${fig(b)}${sign('=')}${q}</div>`,
  half: ([a], q, answer) => `<div class="pt-half"><div>${cellHtml(a)}</div><div class="pt-half-q">${answer ? cellHtml(answer) : '<span>?</span>'}</div></div>`,
  rug: ([a], q, answer) => {
    const h = RUG_HOLE;
    const box = `left:${(h.x / 160) * 100}%;top:${h.y}%;width:${(h.s / 160) * 100}%;height:${h.s}%`;
    return `<div class="pt-rug">${rugSvg(a, true)}${answer ? '' : `<div class="pt-hole" style="${box}">?</div>`}</div>`;
  },
};

export function render(el, st, ctx) {
  const isKid = ctx.who === 'styopa';
  const wrong = String(st.wrong || '').split(',').filter(Boolean).map(Number);
  const items = st.items || [];
  const answer = st.solved ? st.options[st.correct] : null;
  const q = `<div class="pt-fig pt-q ${answer ? 'done' : ''}">${answer ? cellHtml(answer) : '?'}</div>`;
  const ask = st.ask || 'Какая фигура должна быть вместо «?»';

  el.innerHTML = `
    <div class="pt">
      <div class="pt-top">
        <div class="pt-status">${st.solved ? 'Правильно! 🎉' : ask}</div>
        <div class="pt-levels">
          ${Object.keys(LEVELS).map(Number).map((l) => `<button class="btn lvl ${l === st.level ? 'active' : ''}" data-l="${l}" title="Уровень ${l}">★ ${l}</button>`).join('')}
        </div>
      </div>
      <div class="pt-body">${(LAYOUT[st.kind] || LAYOUT.row)(items, q, answer)}</div>
      <div class="pt-options ${st.kind === 'half' ? 'halves' : ''}">
        ${st.options
          .map((o, i) => `<button class="pt-opt ${wrong.includes(i) ? 'wrong' : ''} ${st.solved && i === st.correct ? 'right' : ''}" data-i="${i}">${cellHtml(o)}</button>`)
          .join('')}
      </div>
      <div class="fl-foot grandma-tools">
        ${!isKid ? `<span class="hint-text">${st.showRule || st.solved ? `Правило: ${st.rule}` : 'Правило видно только вам, нажмите, если нужна подсказка'}</span>` : ''}
        ${
          st.solved
            ? '<button class="btn btn-big next">Дальше</button>'
            : `${!isKid ? `<button class="btn ib rule" ${st.showRule ? 'disabled' : ''}><span class="ib-ico">👀</span><span class="ib-txt">Показать правило мне</span></button>` : ''}
               <button class="btn ib help" ${wrong.length >= 2 ? 'disabled' : ''}><span class="ib-ico">💡</span><span class="ib-txt">Убрать лишний ответ</span></button>
               <button class="btn ib next"><span class="ib-ico">🔄</span><span class="ib-txt">Другая задачка</span></button>`
        }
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
  el.querySelector('.help')?.addEventListener('click', () => {
    const extra = st.options.findIndex((_, i) => i !== st.correct && !wrong.includes(i));
    if (extra >= 0) ctx.set('patterns/wrong', [...wrong, extra].join(','));
  });
}
