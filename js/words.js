// Слова для игры «Сложи слово». Встроенные слова — все, к которым есть картинка (js/pictures.js):
// чтобы добавить слово, достаточно нарисовать к нему картинку там.
// Мама может добавить свои слова на своей странице (строка «СЛОВО эмодзи»).
import { PICTURE_WORDS, picture } from './pictures.js';

export const WORDS = PICTURE_WORDS;

// «КОТ 🐱» по строке → [['КОТ','🐱'], ...]; без эмодзи картинка берётся из набора, если она там есть.
export function parseCustomWords(text) {
  return (text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/^([А-ЯЁа-яё]+)\s*(.*)$/);
      if (!m) return null;
      return [m[1].toUpperCase(), m[2].trim()];
    })
    .filter(Boolean);
}

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Картинка к слову: сначала та, что указала мама, потом наша, потом знак вопроса.
export function wordPicture(word, customText) {
  const own = parseCustomWords(customText).find(([w]) => w === word)?.[1];
  if (own) return `<span class="pic-emoji">${esc(own)}</span>`;
  return picture(word) || '<span class="pic-emoji">❓</span>';
}
