export const meta = { id: 'findletter', title: 'Найди букву', icon: 'letters' };

export const ALPHABET = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'.split('');
const COLORS = ['#ffd54a', '#8fd18f', '#9cc7f5', '#f5a9b8', '#c9a7f0', '#ffb36b'];
const OPTIONS = 4;

const shuffle = (a) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

export function newRound(ctx, prev) {
  const pool = ctx.letters();
  let choices = pool.length > 1 && prev?.target ? pool.filter((l) => l !== prev.target) : pool;
  const target = choices[Math.floor(Math.random() * choices.length)];
  let others = shuffle(pool.filter((l) => l !== target));
  if (others.length < OPTIONS - 1) {
    // Знакомых букв мало: добавляем незнакомые, но только как «неправильные» варианты.
    const extra = shuffle(ALPHABET.filter((l) => !pool.includes(l) && !'ЪЬЁЙ'.includes(l)));
    others = others.concat(extra);
  }
  const options = shuffle([target, ...others.slice(0, OPTIONS - 1)]);
  return {
    target,
    options: options.join(''),
    wrong: '',
    solved: false,
    hint: false,
    pool: pool.join(''),
    round: (prev?.round || 0) + 1,
  };
}

export function initialState(ctx) {
  return newRound(ctx, null);
}

// Если мама поменяла набор букв, начинаем новый раунд с новыми буквами.
export function needsRestart(st, ctx) {
  return st.pool !== ctx.letters().join('');
}

let lastSpokenRound = null;

export function render(el, st, ctx) {
  if (needsRestart(st, ctx) && ctx.who === 'styopa') {
    ctx.set('findletter', newRound(ctx, st));
    return;
  }
  const isKid = ctx.who === 'styopa';
  const wrong = st.wrong || '';
  const showTarget = !isKid || st.hint || st.solved;
  const prompt = `Найди букву ${st.target}`;

  if (isKid && lastSpokenRound !== st.round) {
    lastSpokenRound = st.round;
    setTimeout(() => ctx.speakHere(prompt), 300);
  }

  el.innerHTML = `
    <div class="fl">
      <div class="fl-top">
        <button class="btn-round speak" title="Послушать">🔊</button>
        <div class="fl-prompt">
          ${st.solved ? 'Молодец!' : 'Найди букву'}
          ${showTarget ? `<span class="fl-target">${st.target}</span>` : '<span class="fl-target fl-hidden">?</span>'}
        </div>
      </div>
      <div class="fl-options">
        ${st.options
          .split('')
          .map((l, i) => {
            const cls = st.solved && l === st.target ? 'right' : wrong.includes(l) ? 'wrong' : '';
            return `<button class="tile ${cls}" data-l="${l}" style="--c:${COLORS[i % COLORS.length]}">${l}</button>`;
          })
          .join('')}
      </div>
      ${
        isKid
          ? `<div class="fl-foot">${st.solved ? '<button class="btn btn-big next">Дальше</button>' : ''}</div>`
          : `<div class="fl-foot grandma-tools">
              <span class="hint-text">Стёпа отвечает, бабушка помогает</span>
              <button class="btn say">🔊 Сказать Стёпе</button>
              <button class="btn hint" ${st.hint || st.solved ? 'disabled' : ''}>Подсказка: показать букву</button>
              <button class="btn next">Следующая буква</button>
            </div>`
      }
    </div>`;

  el.querySelector('.speak').addEventListener('click', () => ctx.speakHere(prompt));
  el.querySelector('.say')?.addEventListener('click', () => ctx.say(prompt, 'styopa'));
  el.querySelector('.hint')?.addEventListener('click', () => ctx.set('findletter/hint', true));
  el.querySelector('.next')?.addEventListener('click', () => ctx.set('findletter', newRound(ctx, st)));

  el.querySelectorAll('.tile').forEach((t) =>
    t.addEventListener('click', () => {
      if (!isKid || st.solved) return;
      const l = t.dataset.l;
      if (l === st.target) {
        ctx.set('findletter', { ...st, solved: true });
        ctx.addStar();
        ctx.celebrate();
        ctx.speakHere(`Молодец! Это буква ${l}!`);
      } else if (!wrong.includes(l)) {
        ctx.set('findletter/wrong', wrong + l);
        ctx.speakHere(`Это буква ${l}. Попробуй ещё!`);
      }
    }),
  );
}
