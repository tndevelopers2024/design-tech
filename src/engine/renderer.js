import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { getPixelRatio } from '../config/quality.js';
import { $ } from '../utils/dom.js';

/** Activate the static non-WebGL fallback layout. */
export function enableNoGLFallback() {
  document.documentElement.classList.add('nogl');
  const loader = $('#loader');
  const gl = $('#gl');
  const caps = $('#caps');
  const story = $('#story');
  const nav = $('#nav');
  const skip = $('#skip');

  if (loader) loader.classList.add('gone');
  if (gl) gl.style.display = 'none';
  document.body.classList.remove('locked');
  if (caps) caps.style.position = 'relative';
  if (story) story.style.display = 'none';

  document.querySelectorAll('.cap').forEach((c) => {
    c.style.cssText =
      'position:relative;opacity:1;transform:none;left:auto;right:auto;top:auto;bottom:auto;margin:18vh 6vw;max-width:720px;text-align:left';
  });

  document.querySelectorAll('[data-n]').forEach((el) => {
    el.textContent = el.dataset.n;
  });

  if (nav) nav.style.opacity = 1;
  if (skip) skip.style.display = 'none';
}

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
    return null;
  }

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  renderer.setPixelRatio(getPixelRatio());
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;
  RectAreaLightUniformsLib.init();

  return { renderer, maxAniso };
}
