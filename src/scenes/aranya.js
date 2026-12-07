/**
 * Aranya House: the concept residence walkthrough. Builds the scene into the shared engine
 * (src/main.js) and returns the per-frame hooks the engine calls.
 */
import { INTRO_FROM, KEYFRAMES } from '../config/cameraPath.js';
import { CHAPTERS } from '../data/portfolio.js';
import { ARCH_LEVELS, buildArchitecture } from '../scene/architecture.js';
import { buildInteriors } from '../scene/interiors.js';
import { buildLandscape } from '../scene/landscape.js';
import { buildLighting } from '../scene/lighting.js';
import { buildTerrain } from '../scene/terrain.js';
import { createVegetationBuilders } from '../scene/vegetation.js';
import { buildWordmark3D } from '../scene/wordmark.js';

export const keyframes = KEYFRAMES;
export const intro = INTRO_FROM;
export const chapters = CHAPTERS;

export async function build({ scene, root, renderer, camera, textures, materials, helpers, sunDir, maxAniso }) {
  const { mat, registerLight } = materials;
  buildTerrain(scene, root, mat);
  const vegetation = createVegetationBuilders(root, textures, mat, helpers, ARCH_LEVELS.FL);
  const arch = await buildArchitecture({ scene, root, renderer, camera, textures, materials, helpers });
  buildInteriors({ root, arch, materials, helpers, vegetation });
  await buildLandscape({ root, materials, vegetation });
  buildLighting(scene, root, sunDir, arch, registerLight);
  await buildWordmark3D(root, maxAniso);

  const word = root.userData.word;
  if (word) word.visible = true;
  const flame = root.userData.flame;
  const fireLight = root.userData.fireLight;

  return {
    reflector: root.userData.refl,
    renderReflection: root.userData.reflRender,
    isInside: (p) => p.x > -9 && p.x < 12.2 && p.z > -6 && p.z < 7.1 && p.y < 8,
    update({ time, levels, state }) {
      flame.uniforms.time.value = time;
      flame.uniforms.level.value = levels.interior;
      fireLight.intensity = 9 * levels.interior * (0.8 + 0.2 * Math.sin(time * 9) * Math.sin(time * 5.3));
      mat.water.normalMap.offset.set(time * 0.012, time * 0.008);
      if (word) word.material.opacity = 0.3 * levels.sky * (1 - Math.min(1, state.p / 0.05));
    },
  };
}

