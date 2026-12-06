export const shuffle = (a) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const range = (n) => Array.from({ length: n }, (_, i) => i);
