import * as THREE from 'three';
import { Q } from '../config/quality.js';
import { progress, tick } from '../utils/dom.js';
import { rr } from '../utils/random.js';

/** Build surrounding arid shrubs, grass beds, trees, and pathway uplights. */
export async function buildLandscape({ root, materials, vegetation }) {
  progress(0.78, 'Shaping the landscape');
  await tick();

  const { mat, uplightMat } = materials;
  const { shrubs, grassBed, tree } = vegetation;

  const dry = [];
  for (let i = 0; i < Math.round(170 * Q.trees); i++) {
    const a = rr(0, 6.28);
    const r = rr(14, 75);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (z > 5 && z < 42 && Math.abs(x) < 16) continue;
    if (x > -21 && x < 17 && z > -11 && z < 11) continue;
    dry.push([x, z, 0, rr(0.45, 1.3)]);
  }
  shrubs(dry, mat.dry);

  for (const [x, z, w, d, n] of [
    [-16, 13, 6, 5, 40],
    [17, 14, 6, 6, 40],
    [-22, -2, 4, 10, 30],
    [21, -4, 4, 10, 30],
    [-22, 34, 8, 4, 26],
    [22, 34, 8, 4, 26],
  ]) {
    grassBed(x, z, w, d, Math.round(((n * Q.grass) / 320) * 1.6), 0);
  }

  tree(-36, 4, 5.2, 3.6);
  tree(24, -8, 5.8, 3.8);
  if (Q.trees > 0.7) tree(-30, -14, 6.5, 4.2);

  for (let z = 10.5; z < 30; z += 3) {
    for (const x of [-12.3, 12.3]) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), uplightMat);
      d.rotation.x = -Math.PI / 2;
      d.position.set(x, 0.305, z);
      root.add(d);
    }
  }
  for (let z = 10.5; z < 30; z += 2.5) {
    for (const x of [0.68, 2.52]) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), uplightMat);
      d.rotation.x = -Math.PI / 2;
      d.position.set(x, 0.325, z);
      root.add(d);
    }
  }
}
