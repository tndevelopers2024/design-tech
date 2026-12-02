import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

/** Initialize the WebGL2 renderer or return null when unsupported. */
export function createRenderer(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
  } catch {
    return null;
  }

  if (!renderer.capabilities.isWebGL2) {
    renderer.dispose();
    return null;
  }

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;
  RectAreaLightUniformsLib.init();

  return { renderer, maxAniso };
}
