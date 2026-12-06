import { WORDS, parseCustomWords } from '../words.js';

export const meta = { id: 'makeword', title: 'Сложи слово', icon: 'makeword' };

const COLORS = ['#ffd54a', '#8fd18f', '#9cc7f5', '#f5a9b8', '#c9a7f0', '#ffb36b', '#9fe0d8'];

const shuffle = (a) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

// Какие слова сейчас можно: свои слова мамы всегда, встроенные — только из выбранных букв.
export function wordPool(ctx) {
  const known = ctx.letters();
  const custom = parseCustomWords(ctx.state.settings?.words);
  const fits = (w) => w.split('').every((l) => known.includes(l) || (l === 'Ё' && known.includes('Е')));
  const builtIn = WORDS.filter(([w]) => fits(w));
  let pool = [...custom, ...builtIn];
  let limited = false;
  if (pool.length < 3) {
    // Знакомых букв пока мало: берём короткие слова, где не больше одной новой буквы.
    const extra = WORDS.filter(([w]) => w.length <= 4 && w.split('').filter((l) => !known.includes(l)).length <= 1);
    pool = [...pool, ...extra];
    limited = true;
  }
  return { pool, limited, key: known.join('') + '|' + (ctx.state.settings?.words || '') };
}

export function newRound(ctx, prev) {
  const { pool, key } = wordPool(ctx);
  const choices = pool.length > 1 ? pool.filter(([w]) => w !== prev?.word) : pool;
  const [word, pic] = choices[Math.floor(Math.random() * choices.length)];
  let order = shuffle(word.split('').map((_, i) => i));
  if (word.length > 1 && order.every((v, i) => v === i)) order = order.reverse();
  return {
    word,
    pic,
    tiles: order.map((i) => word[i]).join(''),
    used: '',
    placed: 0,
    solved: false,
    hint: false,
    wrong: -1,
    key,
    round: (prev?.round || 0) + 1,
  };
}

export function initialState(ctx) {
  return newRound(ctx, null);
}

export function needsRestart(st, ctx) {
  return st.key !== wordPool(ctx).key;
}

let lastSpokenRound = null;

export function render(el, st, ctx) {
  const isKid = ctx.who === 'styopa';
  if (needsRestart(st, ctx) && isKid) {
    ctx.set('makeword', newRound(ctx, st));
    return;
  }
  const used = (st.used || '').split(',').filter(Boolean).map(Number);
  const next = st.word[st.placed];
  const { limited } = wordPool(ctx);

  if (isKid && lastSpokenRound !== st.round) {
    lastSpokenRound = st.round;
    setTimeout(() => ctx.speakHere(`Сложи слово: ${st.word.toLowerCase()}`), 300);
  }

  el.innerHTML = `
    <div class="mw">
      <div class="mw-top">
        <div class="mw-pic ${st.solved ? 'pop' : ''}">${st.pic}</div>
        <div class="mw-side">
          <button class="btn-round speak" title="Послушать">🔊</button>
          <div class="mw-hint-word">${st.word}</div>
        </div>
      </div>
      <div class="mw-slots">
        ${st.word
          .split('')
          .map((l, i) => `<div class="slot ${i < st.placed ? 'filled' : ''} ${i === st.placed && !st.solved ? 'current' : ''}">${i < st.placed ? l : ''}</div>`)
          .join('')}
      </div>
      <div class="mw-tiles">
        ${st.tiles
          .split('')
          .map((l, i) => {
            const isUsed = used.includes(i);
            const isHint = st.hint && !isUsed && l === next;
            return `<button class="tile mw-tile ${isUsed ? 'used' : ''} ${isHint ? 'hinted' : ''} ${st.wrong === i ? 'wrong-once' : ''}"
              data-i="${i}" style="--c:${COLORS[i % COLORS.length]}" ${isUsed ? 'disabled' : ''}>${l}</button>`;
          })
          .join('')}
      </div>
      ${
        isKid
          ? `<div class="fl-foot">${st.solved ? '<button class="btn btn-big next">Дальше</button>' : ''}</div>`
          : `<div class="fl-foot grandma-tools">
              <span class="hint-text">Стёпа складывает, бабушка помогает${limited ? ' · знакомых букв пока мало, попадаются слова с новой буквой' : ''}</span>
              <button class="btn say">🔊 Сказать Стёпе слово</button>
              <button class="btn hint" ${st.hint || st.solved ? 'disabled' : ''}>Подсказка: какая буква дальше</button>
              <button class="btn next">Другое слово</button>
            </div>`
      }
    </div>`;

  el.querySelector('.speak').addEventListener('click', () => ctx.speakHere(st.word.toLowerCase()));
  el.querySelector('.say')?.addEventListener('click', () => ctx.say(`Сложи слово: ${st.word.toLowerCase()}`, 'styopa'));
  el.querySelector('.hint')?.addEventListener('click', () => ctx.set('makeword/hint', true));
  el.querySelector('.next')?.addEventListener('click', () => ctx.set('makeword', newRound(ctx, st)));

  el.querySelectorAll('.mw-tile').forEach((t) =>
    t.addEventListener('click', () => {
      if (!isKid || st.solved) return;
      const i = Number(t.dataset.i);
      const l = st.tiles[i];
      if (l === next) {
        const placed = st.placed + 1;
        const solved = placed === st.word.length;
        ctx.set('makeword', { ...st, placed, used: [...used, i].join(','), solved, hint: false, wrong: -1 });
        if (solved) {
          ctx.addStar();
          ctx.celebrate();
          ctx.speakHere(`Молодец! ${st.word.toLowerCase()}!`);
        } else {
          ctx.speakHere(l);
        }
      } else {
        ctx.set('makeword/wrong', i);
        ctx.speakHere(`Это ${l}. Найди другую букву`);
      }
    }),
  );
}
