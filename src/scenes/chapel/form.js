/**
 * St. Joseph's Chapel, Chengalpet: the shape of the building, from the studio's drawings.
 *   Plan: a long boat-like vault (Noah's Ark) that tapers to a rounded tip at the rear.
 *   Elevation: the roof rises from the low rear to the tall front, which leans forward.
 *   Section: a parabola. The front is three nested parabolic curves: the outer shell, the
 *   entrance arch and, standing on water in front of it, the grotto.
 * Dimensions are estimated from photographs (the chapel is 1,975 sq ft); replace them with
 * the drawings' figures when the studio sends them. Units are metres; the front of the
 * vault stands at z = 0 and the building runs back along -z.
 */
import * as THREE from 'three';

export const FLOOR = 0.45; // chapel floor and forecourt, above the surrounding paving
export const LENGTH = 22; // rear tip to the front plane
export const HALF_WIDTH = 4.5;
export const FRONT_HEIGHT = 8.6; // ridge at the front, above the floor
export const REAR_HEIGHT = 4.2; // ridge near the rear, before the hull curves down
export const LEAN = 0.14; // the front plane leans forward this far per metre of height
export const SHELL = 0.22; // shell thickness
export const POWER = 2.2; // section exponent (2 is an exact parabola)

/** Second curve: the entrance arch, projecting forward from the outer shell. */
export const ENTRANCE = { halfWidth: 3.1, height: 6.3, depth: 2.4, thickness: 0.2 };

/** Third curve: the grotto, standing on water in front of the entrance. */
export const GROTTO = { x: 0, z: 5.7, turn: 0, halfWidth: 1.9, height: 4.7, depth: 2.3 };

/**
 * Lancet windows along both sides: centre (z), width, sill and springing height above the
 * floor. They grow taller towards the front, as in the elevation drawing.
 */
export const WINDOWS = [-15.4, -12.3, -9.2, -6.1, -3.0].map((z, i) => ({
  z,
  width: 1.1,
  base: 0.95,
  spring: 1.85 + i * 0.32,
}));

/** Half-width of the vault at s (0 = rear tip, 1 = front). */
export function halfWidth(s) {
  return HALF_WIDTH * Math.pow(Math.max(0, 1 - Math.pow(1 - s, 2.6)), 0.55);
}

/** Ridge height at s: rises towards the front, curving down to the ground at the rear tip. */
export function ridge(s) {
  return (
    (REAR_HEIGHT + (FRONT_HEIGHT - REAR_HEIGHT) * s) *
    Math.sqrt(Math.max(0, 1 - Math.pow(1 - s, 7)))
  );
}

/** z of a vault point at s and height y (the front plane leans forward). */
export function zAt(s, y) {
  return -LENGTH + (LENGTH + LEAN * y) * s;
}

/** s of the vault point at z and height y (inverse of zAt). */
export function sAt(z, y) {
  return THREE.MathUtils.clamp((z + LENGTH) / (LENGTH + LEAN * y), 0, 1);
}

/**
 * Sampler for one cross-section (half-width w, height h): maps v in [0, 1], measured by arc
 * length from the left foot over the top to the right foot, to a point { x, y }.
 */
export function sectionSampler(w, h, power = POWER, steps = 240) {
  const xs = new Float32Array(steps + 1);
  const ys = new Float32Array(steps + 1);
  const length = new Float32Array(steps + 1);
  for (let i = 0; i <= steps; i++) {
    const t = Math.sin(-Math.PI / 2 + (Math.PI * i) / steps);
    xs[i] = w * t;
    ys[i] = h * (1 - Math.pow(Math.abs(t), power));
    if (i) length[i] = length[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]);
  }
  const total = length[steps] || 1;
  return (v, out = { x: 0, y: 0 }) => {
    const target = THREE.MathUtils.clamp(v, 0, 1) * total;
    let lo = 0;
    let hi = steps;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (length[mid] < target) lo = mid;
      else hi = mid;
    }
    const f = (target - length[lo]) / Math.max(1e-6, length[hi] - length[lo]);
    out.x = xs[lo] + (xs[hi] - xs[lo]) * f;
    out.y = ys[lo] + (ys[hi] - ys[lo]) * f;
    return out;
  };
}

/** Point on the vault surface (offset inwards by `offset`) at s and arc position v. */
export function vaultSection(s, offset = 0) {
  const w = Math.max(0.02, halfWidth(s) - offset);
  const h = Math.max(0.02, ridge(s) - offset);
  return sectionSampler(w, h);
}

/** Distance from the centre line to the vault surface at (z, y) on one side. */
export function vaultX(z, y, offset = 0) {
  const s = sAt(z, y);
  const w = Math.max(0.02, halfWidth(s) - offset);
  const h = Math.max(0.02, ridge(s) - offset);
  return w * Math.pow(THREE.MathUtils.clamp(1 - y / h, 0, 1), 1 / POWER);
}

/** Is (z, y) inside the lancet outline of this window? */
export function inWindow(win, z, y) {
  const half = win.width / 2;
  if (Math.abs(z - win.z) > half || y < win.base) return false;
  if (y <= win.spring) return true;
  const radius = win.width;
  const offset = radius - half;
  const dy = y - win.spring;
  return (
    Math.hypot(z - (win.z + offset), dy) <= radius && Math.hypot(z - (win.z - offset), dy) <= radius
  );
}

/** Outline of a window, as [z, y] points from the left sill round to the right sill. */
export function windowOutline(win, arcSteps = 14) {
  const half = win.width / 2;
  const radius = win.width;
  const offset = radius - half;
  const rise = Math.sqrt(radius * radius - offset * offset);
  const points = [[win.z - half, win.base]];
  const leftEnd = Math.atan2(rise, -offset);
  for (let i = 0; i <= arcSteps; i++) {
    const a = Math.PI + (leftEnd - Math.PI) * (i / arcSteps);
    points.push([win.z + offset + radius * Math.cos(a), win.spring + radius * Math.sin(a)]);
  }
  const rightStart = Math.atan2(rise, offset);
  for (let i = 1; i <= arcSteps; i++) {
    const a = rightStart * (1 - i / arcSteps);
    points.push([win.z - offset + radius * Math.cos(a), win.spring + radius * Math.sin(a)]);
  }
  points.push([win.z + half, win.base]);
  return points;
}

export const windowApex = (win) => win.spring + Math.sqrt(win.width ** 2 - (win.width / 2) ** 2);
