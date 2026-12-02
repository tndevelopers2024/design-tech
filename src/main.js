import * as THREE from 'three';
import { NK, INTRO_FROM, createCameraPath } from './config/cameraPath.js';
import { PORTFOLIO_SHOTS, CHAPTERS } from './data/portfolio.js';
import { getPixelRatio } from './config/quality.js?v=28';
import { createRenderer } from './engine/renderer.js?v=28';
import { createTextures } from './engine/textures.js';
import { createSky } from './engine/sky.js';
import { createPostProcessing } from './engine/postprocessing.js?v=28';
import { createMaterials, noAO } from './scene/materials.js';
import { createGeometryHelpers } from './scene/geometry.js';
import { buildTerrain } from './scene/terrain.js';
import { createVegetationBuilders } from './scene/vegetation.js';
import { ARCH_LEVELS, buildArchitecture } from './scene/architecture.js?v=28';
import { buildInteriors } from './scene/interiors.js';
import { buildLandscape } from './scene/landscape.js';
import { buildLighting } from './scene/lighting.js';
import { buildWordmark3D } from './scene/wordmark.js';
import { startIntro } from './ui/intro.js?v=19';
import { setupScrollWalkthrough } from './ui/scroll.js?v=28';
import {
  buildFrames,
  enableNoGLFallback,
  setBeforeNavigate,
  wireSections,
} from './ui/sections.js?v=30';
import { $, progress, reduceMotion, tick } from './utils/dom.js';

export async function main() {
  if (!globalThis.gsap || !globalThis.ScrollTrigger) {
    enableNoGLFallback();
    return;
  }

  let introSeen = false;
  try {
    introSeen = sessionStorage.getItem('dt_intro_seen') === '1';
  } catch {
    introSeen = false;
  }

  const restoredScroll = window.scrollY > 40 || Boolean(location.hash);
  let skipRequested = restoredScroll || introSeen;
  if (skipRequested) {
    document.body.classList.remove('locked');
  }
  const skipBtn = $('#skip');
  if (skipBtn) {
    if (skipRequested) skipBtn.style.display = 'none';
    skipBtn.onclick = () => {
      skipRequested = true;
    };
  }

  const canvas = $('#gl');
  const glContext = createRenderer(canvas);
  if (!glContext) {
    enableNoGLFallback();
    return;
  }

  const { renderer, maxAniso } = glContext;
  // Keep the gallery framing consistent across portrait and landscape devices.
  const stillWidth = Math.min(1920, Math.max(1, canvas.clientWidth, canvas.clientHeight));
  const stillHeight = Math.max(1, Math.round(stillWidth * 10 / 16));
  renderer.setDrawingBufferSize(stillWidth, stillHeight, getPixelRatio(stillWidth, stillHeight));

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xdde2dd, 0.0042);

  const camera = new THREE.PerspectiveCamera(38, stillWidth / stillHeight, 0.06, 1200);
  const root = new THREE.Group();
  scene.add(root);

  const textures = await createTextures(maxAniso);
  const materials = createMaterials(textures);
  const { mat, liveGlass, envMats, levels, reg, registerLight } = materials;

  const { skyMat, sunDir } = createSky(scene, renderer, noAO);
  buildTerrain(scene, root, mat);

  const helpers = createGeometryHelpers(root, textures.tBlob, mat);
  const vegetation = createVegetationBuilders(root, textures, mat, helpers, ARCH_LEVELS.FL);

  const arch = await buildArchitecture({
    scene,
    root,
    renderer,
    camera,
    textures,
    materials,
    helpers,
  });

  buildInteriors({ root, arch, materials, helpers, vegetation });
  await buildLandscape({ root, materials, vegetation });
  buildLighting(scene, root, sunDir, arch, registerLight);
  await buildWordmark3D(root, maxAniso);

  const { composer, stripStillsPasses } = createPostProcessing(renderer, scene, camera);
  const sample = createCameraPath();

  // Develop portfolio snapshots at maximum quality before switching to walkthrough settings.
  for (const r of reg) r.o[r.p] = r.b;
  root.userData.flame.uniforms.level.value = 1;
  root.userData.flame.uniforms.time.value = 3;
  skyMat.uniforms.level.value = 1;
  renderer.toneMappingExposure = 1;
  for (const m of envMats) m.envMapIntensity = m.userData.envI;

  progress(0.92, 'Developing photographs');
  await tick();

  const imgs = [];
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  for (const s of PORTFOLIO_SHOTS) {
    if (renderer.getContext().isContextLost()) {
      enableNoGLFallback();
      return;
    }
    camera.position.set(...s.p);
    camera.lookAt(...s.t);
    camera.fov = s.f;
    camera.updateProjectionMatrix();
    renderer.toneMappingExposure = s.ex;
    if (root.userData.word) root.userData.word.visible = false;
    if (root.userData.reflRender) root.userData.reflRender();
    composer.render(0.016);
    imgs.push(canvas.toDataURL('image/jpeg', 0.86));
    await tick();
  }
  buildFrames(PORTFOLIO_SHOTS, imgs);

  stripStillsPasses(root, mat, liveGlass, envMats);

  const reflector = root.userData.refl;
  const bufferSize = new THREE.Vector2();
  function sizeWalkthrough() {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    const ratio = Math.min(1, devicePixelRatio, Math.sqrt(1500000 / (width * height)));
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setDrawingBufferSize(width, height, ratio);
    renderer.getDrawingBufferSize(bufferSize);
    composer.setSize(bufferSize.x, bufferSize.y);
    reflector?.getRenderTarget().setSize(
      Math.max(1, Math.round(bufferSize.x * 0.4)),
      Math.max(1, Math.round(bufferSize.y * 0.4)),
    );
  }
  sizeWalkthrough();

  // Reset scene illumination for the opening intro sequence.
  if (root.userData.word) root.userData.word.visible = true;
  for (const r of reg) r.o[r.p] = 0;
  renderer.toneMappingExposure = 0.85;

  const state = {
    target: 0,
    p: 0,
    intro: 0,
    exp: 0.85,
    inside: 0,
    dark: document.documentElement.dataset.theme === 'dark' ? 1 : 0,
    mx: 0,
    my: 0,
    active: true,
    introDone: false,
  };
  const dayFog = new THREE.Color(0xdde2dd);
  const nightFog = new THREE.Color(0x0d0f12);
  addEventListener('pointermove', (e) => {
    state.mx = e.clientX / innerWidth - 0.5;
    state.my = e.clientY / innerHeight - 0.5;
  });

  const caps = [...document.querySelectorAll('.cap')].map((el) => ({
    el,
    k: +el.dataset.k,
    hero: el.classList.contains('hero'),
    fin: el.classList.contains('finale'),
    opacity: 0,
  }));
  const ticks = [...document.querySelectorAll('.ticks span')];
  let lastCh = -1;
  const clock = new THREE.Clock();
  const camP = new THREE.Vector3();
  const camT = new THREE.Vector3();
  const rail = $('#rail');
  const poolBounds = reflector && new THREE.Box3().setFromObject(reflector);
  const frustum = new THREE.Frustum();
  const viewProjection = new THREE.Matrix4();

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.1);
    const time = clock.elapsedTime;
    state.p = reduceMotion ? state.target : THREE.MathUtils.damp(state.p, state.target, 10, dt);

    let fov = sample(state.p, camP, camT);
    if (state.intro < 1) {
      const e = state.intro;
      camP.lerpVectors(INTRO_FROM.p, camP, e);
      camT.lerpVectors(INTRO_FROM.t, camT, e);
      fov = 30 + (fov - 30) * e;
    }
    if (!reduceMotion) {
      const amp = 0.035;
      camP.x += Math.sin(time * 0.31) * amp;
      camP.y += Math.sin(time * 0.43 + 1) * amp * 0.7;
      camT.x += state.mx * 0.5;
      camT.y -= state.my * 0.3;
    }

    camera.position.copy(camP);
    camera.lookAt(camT);
    const portraitFit = THREE.MathUtils.clamp(Math.sqrt(1 / camera.aspect), 1, 1.35);
    camera.fov = THREE.MathUtils.damp(camera.fov, fov * portraitFit, 14, dt);
    camera.updateProjectionMatrix();

    const inside = camP.x > -9 && camP.x < 12.2 && camP.z > -6 && camP.z < 7.1 && camP.y < 8 ? 1 : 0;
    state.inside += (inside - state.inside) * (1 - Math.exp(-dt * 1.6));
    const darkTarget = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
    state.dark = reduceMotion ? darkTarget : THREE.MathUtils.damp(state.dark, darkTarget, 6, dt);

    renderer.toneMappingExposure = state.exp * (1 + state.inside * 0.08) * (1 - state.dark * 0.12);

    skyMat.uniforms.level.value = levels.sky;
    skyMat.uniforms.dark.value = state.dark;
    scene.fog.color.copy(dayFog).lerp(nightFog, state.dark);

    for (const r of reg) {
      const dim = r.g === 'sky' ? 1 - state.dark * 0.72 : 1 + state.dark * 0.45;
      r.o[r.p] = r.b * levels[r.g] * dim;
    }
    for (const m of envMats) m.envMapIntensity = m.userData.envI * (0.15 + 0.85 * levels.sky) * (1 - state.dark * 0.62);

    const flame = root.userData.flame;
    flame.uniforms.time.value = time;
    flame.uniforms.level.value = levels.interior;
    root.userData.fireLight.intensity = 9 * levels.interior * (0.8 + 0.2 * Math.sin(time * 9) * Math.sin(time * 5.3));
    mat.water.normalMap.offset.set(time * 0.012, time * 0.008);

    if (reflector) {
      reflector.material.uniforms.time.value = time;
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      if (frustum.intersectsBox(poolBounds)) root.userData.reflRender();
    }
    if (root.userData.word) {
      root.userData.word.material.opacity = 0.3 * levels.sky * (1 - Math.min(1, state.p / 0.05));
    }

    composer.render(dt);

    // Update floating architectural captions and chapter progress.
    const f = state.p * NK;
    for (const c of caps) {
      let d = Math.abs(f - c.k);
      if (c.hero && f < 0) d = 0;
      let o = 1 - Math.max(0, d - 0.14) / 0.32;
      o = Math.max(0, Math.min(1, o));
      if (c.hero) o *= state.heroIn ?? 0;
      const dir = f < c.k ? 1 : -1;
      if (o === 0 && c.opacity === 0) continue;
      if ((o === 0) !== (c.opacity === 0)) c.el.style.visibility = o > 0 ? 'inherit' : 'hidden';
      c.opacity = o;
      c.el.style.opacity = o.toFixed(3);
      const ty = (1 - o) * 26 * dir;
      c.el.style.transform = c.hero
        ? `translateY(${ty}px)`
        : c.fin
          ? `translate(-50%, calc(-50% + ${ty}px))`
          : `translateY(${ty}px)`;
    }

    rail.style.transform = `scaleX(${state.p})`;
    let ch = 0;
    for (let i = 0; i < CHAPTERS.length; i++) if (f >= CHAPTERS[i][0]) ch = i;
    if (ch !== lastCh) {
      lastCh = ch;
      ticks.forEach((t, i) => t.classList.toggle('on', i === ch));
    }

  }

  renderer.setAnimationLoop(frame);
  const viewportObserver = new ResizeObserver(sizeWalkthrough);
  viewportObserver.observe(canvas);

  setupScrollWalkthrough({ state, clock, frame, renderer });
  wireSections();

  progress(1, 'Ready');
  await tick();
  $('#loader').classList.add('gone');

  const skipOnStart = skipRequested || window.scrollY > 40 || Boolean(location.hash);
  const tl = startIntro({ state, levels, skipImmediately: skipOnStart });
  setBeforeNavigate(() => {
    if (!state.introDone) tl.progress(1);
  });

  canvas.addEventListener('webglcontextlost', () => {
    viewportObserver.disconnect();
    renderer.setAnimationLoop(null);
    tl.kill();
    enableNoGLFallback();
  }, { once: true });

  window.__dt = {
    skip: () => tl.progress(1),
    setP: (p) => {
      state.target = state.p = p;
    },
    render: () => frame(),
  };
}
