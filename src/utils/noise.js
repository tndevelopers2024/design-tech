/** 2D integer hash returning [0, 1). */
export function hash2(i, j, s) {
  let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Tileable value noise with periodic wrap (px, py). */
export function vn(x, y, px, py, s) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const i0 = ((xi % px) + px) % px;
  const j0 = ((yi % py) + py) % py;
  const i1 = (i0 + 1) % px;
  const j1 = (j0 + 1) % py;
  const a = hash2(i0, j0, s);
  const b = hash2(i1, j0, s);
  const c = hash2(i0, j1, s);
  const d = hash2(i1, j1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Tileable fractal Brownian motion. */
export function fbm(x, y, octaves, px, py, s) {
  let total = 0;
  let amplitude = 0.5;
  let freq = 1;
  let norm = 0;
  for (let k = 0; k < octaves; k++) {
    total += amplitude * vn(x * freq, y * freq, px * freq, py * freq, s + k * 31);
    norm += amplitude;
    amplitude *= 0.5;
    freq *= 2;
  }
  return total / norm;
}
