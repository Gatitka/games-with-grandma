import { shuffle, pick } from '../util.js';
import { figureSvg, COLORS, SHAPES, COLOR_NAMES, SHAPE_NAMES } from '../figures.js';

export const meta = { id: 'oddone', title: 'Что лишнее?', icon: 'oddone' };

const GROUPS = {
  'фрукты': ['🍎', '🍐', '🍌', '🍉', '🍇', '🍓', '🍒', '🍋'],
  'овощи': ['🥕', '🥒', '🍅', '🌽', '🥔', '🧅', '🥦'],
  'животные': ['🐱', '🐶', '🐰', '🦊', '🐻', '🐼', '🐯', '🦁'],
  'птицы': ['🦉', '🦆', '🐧', '🦜', '🐓', '🕊️'],
  'морские жители': ['🐟', '🐙', '🦀', '🐬', '🐳', '🦈'],
  'транспорт': ['🚗', '🚌', '🚂', '✈️', '🚀', '🚲', '⛵', '🚁'],
  'одежда': ['👕', '👖', '🧦', '🧥', '👗', '🧢'],
  'насекомые': ['🐝', '🐞', '🦋', '🐜', '🪲'],
  'погода': ['☀️', '🌧️', '❄️', '⛈️', '🌈'],
};

function emojiRound() {
  const [g, odd] = shuffle(Object.keys(GROUPS)).slice(0, 2);
  const items = shuffle(GROUPS[g]).slice(0, 3).map((e) => ({ emoji: e }));
  const oddItem = { emoji: pick(GROUPS[odd]) };
  const all = shuffle([...items, oddItem]);
  return { items: all, odd: all.indexOf(oddItem), rule: `три — ${g}, а одно — ${odd}` };
}

function figureRound() {
  const colorKeys = Object.keys(COLORS);
  const attr = pick(['color', 'shape', 'fill', 'count']);
  const baseFig = { shape: pick(SHAPES.filter((s) => s !== 'arrow')), color: pick(colorKeys), count: 1, rot: 0, size: 1, fill: 'solid' };
  // Остальные признаки у трёх «одинаковых» могут меняться, общий только один.
  const vary = ['shape', 'color'].filter((a) => a !== attr);
  const same = [0, 1, 2].map(() => {
    const f = { ...baseFig };
    for (const v of vary) {
      if (v === 'shape') f.shape = pick(SHAPES.filter((s) => s !== 'arrow'));
      if (v === 'color') f.color = pick(colorKeys);
    }
    return f;
  });
  const odd = { ...pick(same) };
  let rule;
  if (attr === 'color') {
    odd.color = pick(colorKeys.filter((c) => c !== baseFig.color));
    rule = `все, кроме одной, цвета «${COLOR_NAMES[baseFig.color]}»`;
  } else if (attr === 'shape') {
    odd.shape = pick(SHAPES.filter((s) => s !== baseFig.shape && s !== 'arrow'));
    rule = `три фигуры — ${SHAPE_NAMES[baseFig.shape]}, а одна другая`;
  } else if (attr === 'fill') {
    odd.fill = 'empty';
    rule = 'три фигуры закрашены, а одна пустая';
  } else {
    const n = pick([2, 3]);
    same.forEach((f) => (f.count = n));
    odd.count = n === 2 ? 3 : 2;
    rule = `в трёх клетках по ${n} фигуры, а в одной — ${odd.count}`;
  }
  const all = shuffle([...same.map((f) => ({ fig: f })), { fig: odd }]);
  return { items: all, odd: all.findIndex((x) => x.fig === odd), rule };
}

export function newRound(prev) {
  const r = Math.random() < 0.5 ? emojiRound() : figureRound();
  return { ...r, wrong: '', solved: false, showRule: false, round: (prev?.round || 0) + 1 };
}

export function initialState() {
  return newRound(null);
}

export function render(el, st, ctx) {
  const isKid = ctx.who === 'styopa';
  const wrong = String(st.wrong || '').split(',').filter(Boolean).map(Number);
  el.innerHTML = `
    <div class="od">
      <div class="pt-status">${st.solved ? `Правильно! А почему? ${isKid ? 'Расскажи!' : `Пусть ${ctx.names.styopa} расскажет!`}` : 'Что здесь лишнее?'}</div>
      <div class="od-items">
        ${st.items
          .map(
            (it, i) => `<button class="od-item ${wrong.includes(i) ? 'wrong' : ''} ${st.solved && i === st.odd ? 'right' : ''}" data-i="${i}">
              ${it.emoji ? `<span class="od-emoji">${it.emoji}</span>` : figureSvg(it.fig)}
            </button>`,
          )
          .join('')}
      </div>
      <div class="fl-foot ${isKid ? '' : 'grandma-tools'}">
        ${!isKid ? `<span class="hint-text">${st.showRule || st.solved ? `Ответ: ${st.rule}` : 'Ответ видно только вам'}</span>
          <button class="btn ib rule" ${st.showRule ? 'disabled' : ''}><span class="ib-ico">👀</span><span class="ib-txt">Показать ответ мне</span></button>` : ''}
        <button class="btn ${st.solved ? 'btn-big' : 'ib'} next">${st.solved ? 'Дальше' : '<span class="ib-ico">🔄</span><span class="ib-txt">Другая задачка</span>'}</button>
      </div>
    </div>`;

  el.querySelectorAll('.od-item').forEach((b) =>
    b.addEventListener('click', () => {
      if (st.solved) return;
      const i = Number(b.dataset.i);
      if (i === st.odd) {
        ctx.set('oddone', { ...st, solved: true });
        ctx.celebrate();
        ctx.addStar();
        ctx.say('Правильно! А почему?', 'styopa');
      } else if (!wrong.includes(i)) {
        ctx.set('oddone/wrong', [...wrong, i].join(','));
      }
    }),
  );
  el.querySelector('.next').addEventListener('click', () => ctx.set('oddone', newRound(st)));
  el.querySelector('.rule')?.addEventListener('click', () => ctx.set('oddone/showRule', true));
}
