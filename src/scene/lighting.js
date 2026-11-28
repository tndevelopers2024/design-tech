import * as THREE from 'three';
import { Q } from '../config/quality.js';

/** Add hemisphere sky light, directional shadow sun, and architectural RectAreaLights. */
export function buildLighting(scene, root, sunDir, arch, registerLight) {
  const { C1, F2, C2, an, lb, cb } = arch;

  const hemi = registerLight(new THREE.HemisphereLight(0xd6e7ff, 0xb0a58b, 2.05), 'sky');
  scene.add(hemi);

  const sun = registerLight(new THREE.DirectionalLight(0xfff1d8, 2.05), 'sky');
  sun.position.copy(sunDir).multiplyScalar(60).add(new THREE.Vector3(2, 0, 4));
  sun.target.position.set(2, 0, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(Q.shadow, Q.shadow);
  Object.assign(sun.shadow.camera, {
    left: -32,
    right: 32,
    top: 26,
    bottom: -22,
    near: 1,
    far: 140,
  });
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  const rect = (w, h, intensity, x, y, z, tx, ty, tz, group = 'interior', col = 0xffcf9e) => {
    const r = registerLight(new THREE.RectAreaLight(col, intensity, w, h), group);
    r.position.set(x, y, z);
    r.lookAt(tx, ty, tz);
    root.add(r);
    return r;
  };

  rect(6, 9, 2.0, -5.5, C1 - 0.1, 0, -5.5, 0, 0, 'interior', 0xffbf80);
  rect(8, 4, 1.8, 4.5, C1 - 0.1, -1, 4.5, 0, -1, 'interior', 0xffbf80);
  rect(10, 10, 2.4, 6, C2 - 0.08, 0.5, 6, 0, 0.5, 'interior', 0xffb070);
  rect(20, 1.1, 2.6, 1.5, C1 - 0.08, 6.6, 1.5, 0, 6.6, 'accent', 0xffc890);
  rect(3, 13, 2.0, 11, C1 - 0.08, 0.4, 11, 0, 0.4, 'accent', 0xffc890);
  rect(6.6, 10.5, 5, -13.3, an.gy1 - 0.1, 0.3, -13.3, 0, 0.3, 'interior', 0xffad66);
  rect(9.6, 10.5, 5, -10.4, lb.gy1 - 0.1, 0.5, -10.4, 0, 0.5, 'interior', 0xffad66);
  rect(3.8, 2.6, 6, -2.55, cb.gy0 + 1.4, -5.5, -2.55, cb.gy0 + 1.4, 4, 'interior', 0xffb070);
  rect(4.3, 0.5, 6, 0.4, F2 + 2.6, 1.0, 3, F2 + 1, 1.0, 'accent', 0xffc48a);
}
