// Простые фигуры для головоломок: форма, цвет, количество, поворот, размер, заливка.
export const SHAPES = ['circle', 'square', 'triangle', 'star', 'arrow', 'heart'];
export const COLORS = {
  red: '#e74c3c',
  blue: '#3b82f6',
  green: '#22a55a',
  yellow: '#f5b700',
  purple: '#8b5cf6',
};
export const COLOR_NAMES = { red: 'красный', blue: 'синий', green: 'зелёный', yellow: 'жёлтый', purple: 'фиолетовый' };
export const SHAPE_NAMES = {
  circle: 'круг', square: 'квадрат', triangle: 'треугольник', star: 'звезда', arrow: 'стрелка', heart: 'сердце',
};

function shapePath(shape) {
  switch (shape) {
    case 'circle':
      return '<circle cx="0" cy="0" r="40"/>';
    case 'square':
      return '<rect x="-36" y="-36" width="72" height="72" rx="6"/>';
    case 'triangle':
      return '<path d="M0 -42 L40 32 L-40 32 Z"/>';
    case 'star':
      return '<path d="M0 -44 L12 -14 L44 -14 L18 6 L28 38 L0 18 L-28 38 L-18 6 L-44 -14 L-12 -14 Z"/>';
    case 'arrow':
      return '<path d="M0 -44 L34 -6 L14 -6 L14 40 L-14 40 L-14 -6 L-34 -6 Z"/>';
    case 'heart':
      return '<path d="M0 38 C-50 6 -38 -40 0 -18 C38 -40 50 6 0 38 Z"/>';
    default:
      return '';
  }
}

// Одна фигура или несколько маленьких в клетке 100×100.
export function figureSvg(f) {
  const color = COLORS[f.color] || '#555';
  const fill = f.fill === 'empty' ? 'none' : color;
  const count = f.count || 1;
  const size = f.size || 1;
  const rot = f.rot || 0;
  const spots = {
    1: [[50, 50]],
    2: [[30, 50], [70, 50]],
    3: [[50, 28], [28, 70], [72, 70]],
    4: [[30, 30], [70, 30], [30, 70], [70, 70]],
    5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
    6: [[28, 22], [72, 22], [28, 50], [72, 50], [28, 78], [72, 78]],
  }[count] || [[50, 50]];
  const scale = (count === 1 ? 0.95 : count === 2 ? 0.45 : count === 6 ? 0.28 : 0.36) * size;
  const items = spots
    .map(
      ([x, y]) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})"
        fill="${fill}" stroke="${color}" stroke-width="${f.fill === 'empty' ? 9 : 4}" stroke-linejoin="round">${shapePath(f.shape)}</g>`,
    )
    .join('');
  return `<svg viewBox="0 0 100 100" width="100%" height="100%">${items}</svg>`;
}

export const sameFigure = (a, b) =>
  ['shape', 'color', 'count', 'rot', 'size', 'fill'].every((k) => (a[k] ?? null) === (b[k] ?? null));
