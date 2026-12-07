/**
 * Camera path for the St. Joseph's Chapel walkthrough. Each keyframe is a scroll stop:
 * p = camera position, t = the point it looks at, f = field of view. Captions on the page
 * (data-k) sit on the left or right, so each view keeps its subject on the other side.
 * Run `node scripts/check-camera.mjs` after editing: it flags any stretch of the path that
 * passes through the building, the grotto or the railing.
 */
import * as THREE from 'three';
import { FLOOR } from './form.js';

const EYE = FLOOR + 1.6;

export const keyframes = [
  { p: [9, 2.15, 20], t: [-2.5, 3.7, 3], f: 43 }, // 0 hero: the front, across the plaza (subject right)
  { p: [-23, 3.2, -4], t: [0, 3.6, -5.5], f: 40 }, // 1 side elevation: the ark
  { p: [-1.1, 2.1, 14.5], t: [1.5, 2.65, 4.8], f: 42 }, // 2 the grotto (subject left)
  { p: [9.5, 2.2, 9.5], t: [-1.6, 4.4, 1.2], f: 42 }, // 3 the three curves (subject right)
  { p: [2.7, EYE, 4.9], t: [-1.1, 2.7, 0.2], f: 50 }, // 4 the entrance (subject right)
  { p: [0, EYE, 1.1], t: [0, 2.8, -10], f: 56 }, // 5 threshold, down the nave
  { p: [-1.7, EYE, -5.8], t: [4.3, 2.9, -7.9], f: 58 }, // 6 windows on the right wall
  { p: [0, EYE, -8.8], t: [0, 2.2, -17], f: 52 }, // 7 towards the altar
  { p: [1.3, 1.95, -11.6], t: [-1.1, 1.65, -15.2], f: 52 }, // 8 the altar (subject right)
  { p: [2.2, 1.75, -11], t: [-4.2, 4.6, -11.6], f: 64 }, // 9 the painted vault (left wall)
  { p: [0, EYE, -6.2], t: [0, 2.5, 1.5], f: 69 }, // 10 back towards the stained glass
  { p: [0, 6.9, -1.9], t: [0, 6.9, 10], f: 58 }, // 11 rising to the glass, then out through it
  { p: [6.5, 8.6, 13], t: [-3, 2.6, 6.5], f: 46 }, // 12 over the plaza, looking back across the front
  { p: [-18, 19, 20], t: [-1, 5.4, -2], f: 55 }, // 13 aerial, the chapel below the closing caption
];

export const intro = {
  p: new THREE.Vector3(3, 1.6, 84),
  t: new THREE.Vector3(-2.6, 5, 0),
};

/** Chapter markers on the progress rail: [keyframe, number, name]. */
export const chapters = [
  [0, '01', 'Exterior'],
  [2, '02', 'Grotto'],
  [4.5, '03', 'Interior'],
  [11, '04', 'Overview'],
];

/** Shift the lens smoothly so the subject clears the captions on narrow screens. */
export function frameCamera(camera, stop) {
  const portrait = 1 - THREE.MathUtils.smoothstep(camera.aspect, 0.5, 1.1);
  const near = (key) => 1 - THREE.MathUtils.smoothstep(Math.abs(stop - key), 0, 1);
  const opening = near(0);
  const grotto = near(2);
  const altar = near(8);
  const x = THREE.MathUtils.lerp(
    -0.07 * opening,
    0.11 * opening - 0.13 * grotto + 0.15 * altar,
    portrait,
  );
  const y = portrait * (0.12 * opening + 0.09 * grotto + 0.08 * altar);
  camera.zoom = 1 - portrait * (0.13 * opening + 0.16 * grotto + 0.12 * altar);
  camera.setViewOffset(camera.aspect, 1, x, y, camera.aspect, 1);
}
