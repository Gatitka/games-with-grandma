// Общие детали для игр-механизмов: всё поле — один SVG 1600×1000 (как сам экран 16:10),
// слева панель с заданием, деталями и большой кнопкой, справа поле игры.

export const INK = '#3b2a20';
export const W = 1600;
export const H = 1000;
// Поле игры справа от панели.
export const AREA = { x: 450, y: 40, w: 1110, h: 920 };

export function svgWrap(body, cls = '') {
  return `<svg class="mech ${cls}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
}

export const card = (x, y, w, h, fill = '#fff') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="${fill}" style="filter:drop-shadow(0 5px 0 #ecd9bb)"/>`;

export function area(fill = '#e9f5ff') {
  return `<rect x="${AREA.x}" y="${AREA.y}" width="${AREA.w}" height="${AREA.h}" rx="28" fill="${fill}"/>`;
}

// Карточка с заданием: значок и две строки.
export function task(line1, line2, icon, fill = '#fff3b0') {
  const fs = Math.max(line1.length, line2.length) > 17 ? 25 : 28;
  return `${card(40, 40, 380, 160, fill)}
  <text x="66" y="140" font-size="54">${icon}</text>
  <text x="148" y="110" font-size="${fs}" class="t">${line1}</text>
  <text x="148" y="150" font-size="${fs}" class="t">${line2}</text>`;
}

// Большая жёлтая кнопка внизу панели.
export function bigButton(label, cls, { y = 860, disabled = false, h = 100 } = {}) {
  const fs = label.length > 12 ? 36 : 44;
  return `<g class="mbtn ${cls} ${disabled ? 'off' : ''}" role="button">
    <rect x="40" y="${y}" width="380" height="${h}" rx="26" fill="${disabled ? '#eee2cf' : '#ffd54a'}" style="filter:drop-shadow(0 6px 0 ${disabled ? '#cdbb9f' : '#c9a200'})"/>
    <text x="230" y="${y + h / 2 + fs * 0.36}" font-size="${fs}" text-anchor="middle" class="t">${label}</text></g>`;
}

// Маленькая белая кнопка-значок (уровни, «заново»).
export function smallButton(x, y, w, h, label, cls, { active = false, fs = 30 } = {}) {
  return `<g class="mbtn ${cls}" role="button">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${active ? '#f3eafc' : '#fff'}" stroke="${active ? '#6b4b8a' : '#ecd9bb'}" stroke-width="${active ? 5 : 3}" style="filter:drop-shadow(0 4px 0 #ecd9bb)"/>
    <text x="${x + w / 2}" y="${y + h / 2 + fs * 0.36}" font-size="${fs}" text-anchor="middle" class="t">${label}</text></g>`;
}

// Ряд кнопок уровней: 1 2 3 …
export function levelButtons(n, current, y, { x0 = 40, width = 380 } = {}) {
  const gap = 10;
  const w = Math.min(84, (width - gap * (n - 1)) / n);
  return Array.from({ length: n }, (_, i) =>
    smallButton(x0 + i * (w + gap), y, w, 64, String(i + 1), `lvl lvl-${i}`, { active: i === current }),
  ).join('');
}

export function onClick(el, sel, fn) {
  el.querySelectorAll(sel).forEach((b) => b.addEventListener('click', (e) => fn(b, e)));
}

// Перевод координат пальца/мышки в координаты SVG.
export function svgPoint(svg, e) {
  const pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

// Перетаскивание: onStart(p) решает, начинать ли (вернуть false — нет);
// во время движения рисуется «призрак», onDrop(p) получает точку отпускания.
export function dragGhost(svg, e, ghostSvg, onDrop) {
  e.preventDefault();
  const layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  layer.setAttribute('class', 'drag-ghost');
  layer.innerHTML = ghostSvg;
  svg.appendChild(layer);
  // Если во время перетаскивания экран перерисовался (ход другого игрока), берём новый SVG.
  const live = () => {
    const cur = document.querySelector('#screen svg.mech') || svg;
    if (layer.ownerSVGElement !== cur) cur.appendChild(layer);
    return cur;
  };
  const move = (ev) => {
    const p = svgPoint(live(), ev);
    layer.setAttribute('transform', `translate(${p.x},${p.y})`);
  };
  move(e);
  const up = (ev) => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    const cur = live();
    layer.remove();
    onDrop(svgPoint(cur, ev), ev.type === 'pointercancel');
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
}

export const star = (r = 30, c = '#ffcc00', line = '#c99a00') => {
  let p = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    p += `${i ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`;
  }
  return `<path d="${p}Z" fill="${c}" stroke="${line}" stroke-width="${Math.max(2, r / 8)}" stroke-linejoin="round"/>`;
};

export const ballArt = (r = 34, c = '#ff6b4a', line = '#9c3020') => `<g>
  <circle r="${r}" fill="${c}" stroke="${line}" stroke-width="5"/>
  <circle cx="${-r * 0.35}" cy="${-r * 0.35}" r="${r * 0.25}" fill="#fff" opacity=".7"/>
  <circle cx="${-r * 0.25}" cy="${r * 0.05}" r="${r * 0.1}" fill="${INK}"/><circle cx="${r * 0.3}" cy="${r * 0.05}" r="${r * 0.1}" fill="${INK}"/>
  <path d="M${-r * 0.3} ${r * 0.35} q${r * 0.3} ${r * 0.3} ${r * 0.6} 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;

// Сообщение поверх поля («Ура!», «Попробуй ещё»).
export function banner(text, color = '#2e9d4f', y = 70) {
  const w = Math.min(1080, Math.max(360, text.length * 24 + 90));
  return `<g class="banner"><rect x="${AREA.x + AREA.w / 2 - w / 2}" y="${y}" width="${w}" height="90" rx="45" fill="#fff" stroke="${color}" stroke-width="6" style="filter:drop-shadow(0 5px 0 rgba(0,0,0,.12))"/>
  <text x="${AREA.x + AREA.w / 2}" y="${y + 60}" font-size="40" text-anchor="middle" class="t" style="fill:${color}">${text}</text></g>`;
}
