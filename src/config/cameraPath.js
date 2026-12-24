import * as THREE from 'three';

/**
 * Camera position and target sampler along a walkthrough's keyframes (Catmull-Rom curves).
 * Each keyframe is { p: position, t: look-at target, f: field of view }.
 */
export function createCameraPath(keyframes) {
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
