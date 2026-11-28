import * as THREE from 'three';
import { fbm } from '../utils/noise.js';

/** Build ground lawn plane and layered distant horizon mountain rings. */
export function buildTerrain(scene, root, mat) {
  const groundGeo = new THREE.PlaneGeometry(500, 500, 1, 1);
  const uv = groundGeo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * 125, uv.getY(i) * 125);
  }
  const ground = new THREE.Mesh(groundGeo, mat.grass);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  root.add(ground);

  for (const [R, H, col, seed] of [
    [150, 18, 0x7c8a77, 1],
    [230, 34, 0x97a294, 2],
    [330, 58, 0xabb7b2, 3],
  ]) {
    const N = 220;
    const pos = [];
    const idx = [];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const n = fbm((i / N) * 7, seed * 3.3, 5, 7, 64, seed);
      const rg = 1 - Math.abs(n * 2 - 1);
      const hh = H * (0.15 + rg * rg * 1.1);
      pos.push(Math.cos(a) * R, -2, Math.sin(a) * R, Math.cos(a) * R, hh, Math.sin(a) * R);
    }
    for (let i = 0; i < N; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide })));
  }
}
