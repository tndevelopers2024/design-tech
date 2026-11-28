import * as THREE from 'three';
import { canvasTex } from '../engine/textures.js';
import { noAO } from './materials.js';

/** Build giant "DREAMS" typographic backdrop behind Aranya House. */
export async function buildWordmark3D(root, maxAniso) {
  const fontFamily = getComputedStyle(document.documentElement).getPropertyValue('--sans').trim();
  const wordmarkFont = `700 380px ${fontFamily}`;
  try {
    await Promise.race([
      document.fonts.load(wordmarkFont, 'DREAMS'),
      new Promise((resolve) => setTimeout(resolve, 800)),
    ]);
  } catch {
    // Fallback font still renders safely on canvas.
  }

  const tex = canvasTex(
    2048,
    512,
    (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#fff';
      g.font = wordmarkFont;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('DREAMS', w / 2, h / 2 + 20);
    },
    maxAniso,
  );

  const mesh = noAO(
    new THREE.Mesh(
      new THREE.PlaneGeometry(124, 31),
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false,
        color: 0x596660,
      }),
    ),
  );
  mesh.position.set(-1, 27, -95);
  root.add(mesh);
  root.userData.word = mesh;
}
