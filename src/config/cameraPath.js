import * as THREE from 'three';

/** Aranya House walkthrough. */
export const KEYFRAMES = [
  { p: [-1.0, 1.5, 43], t: [-1.0, 2.2, 0], f: 33 },     // 0 hero (axial, across the pool)
  { p: [-29, 3.2, 23], t: [-6, 4.6, 0], f: 36 },        // 1 left oblique
  { p: [28, 2.6, 22], t: [5, 5.0, 0], f: 36 },          // 2 cantilever
  { p: [8.5, 0.75, 27], t: [1, 3.6, 0], f: 38 },        // 3 pool
  { p: [1.6, 1.7, 17], t: [1.6, 2.0, 0], f: 44 },       // 4 approach (causeway)
  { p: [1.6, 1.65, 7.4], t: [-2.5, 1.5, 0], f: 52 },    // 5 threshold
  { p: [0.4, 1.6, 3.7], t: [-8.5, 1.3, -0.9], f: 56 },  // 6 living
  { p: [-3.0, 1.35, 2.7], t: [-9, 1.0, -1.2], f: 52 },  // 7 hearth
  { p: [3.4, 1.75, 3.5], t: [7.4, 0.95, -1.6], f: 54 }, // 8 kitchen
  { p: [3.8, 1.7, -3.7], t: [8.5, 3.6, -5.4], f: 58 },  // 9 stair base
  { p: [7.3, 5.15, -5.4], t: [11.5, 6.0, -4.2], f: 58 },// 10 stair top
  { p: [10.7, 6.0, -4.0], t: [3, 5.3, 1.2], f: 56 },    // 11 landing
  { p: [7.3, 5.9, 2.7], t: [0.5, 5.0, 1.0], f: 52 },     // 12 bedroom
  { p: [7.1, 6.0, 4.6], t: [5, 3.2, 30], f: 50 },       // 13 window
  { p: [7.1, 6.2, 12], t: [0, 3.8, 0], f: 46 },         // 14 out
  { p: [32, 19, 44], t: [-1.5, 3.0, 6], f: 36 },        // 15 aerial
];

export const INTRO_FROM = {
  p: new THREE.Vector3(-1.0, 1.1, 92),
  t: new THREE.Vector3(-1.0, 4.4, 0),
};

/**
 * Camera position and target sampler along a walkthrough's keyframes (Catmull-Rom curves).
 * Each keyframe is { p: position, t: look-at target, f: field of view }.
 */
export function createCameraPath(keyframes = KEYFRAMES) {
  const NK = keyframes.length - 1;
  const posCurve = new THREE.CatmullRomCurve3(
    keyframes.map((k) => new THREE.Vector3(...k.p)),
    false,
    'centripetal',
  );
  const targetCurve = new THREE.CatmullRomCurve3(
    keyframes.map((k) => new THREE.Vector3(...k.t)),
    false,
    'centripetal',
  );

  return function sample(p, outP, outT) {
    const f = Math.min(Math.max(p, 0), 1) * NK;
    const i = Math.min(Math.floor(f), NK - 1);
    let t = f - i;
    const ease = t * t * (3 - 2 * t);
    t = ease * 0.65 + t * 0.35;
    const u = (i + t) / NK;
    posCurve.getPoint(u, outP);
    targetCurve.getPoint(u, outT);
    return keyframes[i].f + (keyframes[i + 1].f - keyframes[i].f) * t;
  };
}
