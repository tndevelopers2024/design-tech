let seed = 1337;

/** Deterministic Mulberry32 pseudo-random generator in [0, 1). */
export function rnd() {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Deterministic random number in [min, max). */
export function rr(min, max) {
  return min + (max - min) * rnd();
}
