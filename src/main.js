/**
 * The scroll-driven 3D walkthrough engine, shared by every scene in src/scenes. A scene
 * module exports `keyframes`, `intro`, `chapters` and `build(context)`; build adds the
 * model to the scene and returns { isInside(position), isPale?(position), update(frameInfo), reflector? }.
 */
import * as THREE from 'three';
import { createCameraPath } from './config/cameraPath.js';
import { getPixelRatio } from './config/quality.js';
import { createRenderer } from './engine/renderer.js';
import { createTextures } from './engine/textures.js';
import { createSky } from './engine/sky.js';
import { createPostProcessing } from './engine/postprocessing.js';
import { createMaterials, noAO } from './scene/materials.js';
import { createGeometryHelpers } from './scene/geometry.js';
import { revealSite } from './ui/intro.js';
import { setupScrollWalkthrough } from './ui/scroll.js';
import { enableNoGLFallback, wireSections } from './ui/sections.js';
import { $, reduceMotion } from './utils/dom.js';

export async function main(walkthrough) {
  const { keyframes, intro: INTRO_FROM, chapters: CHAPTERS } = walkthrough;
  const NK = keyframes.length - 1;
  if (!globalThis.gsap || !globalThis.ScrollTrigger) {
    enableNoGLFallback();
    return;
  }

  const canvas = $('#gl');
  const glContext = createRenderer(canvas);
  if (!glContext) {
    enableNoGLFallback();
    return;
  }

  const { renderer, maxAniso } = glContext;
  const initialWidth = Math.max(1, canvas.clientWidth);
  const initialHeight = Math.max(1, canvas.clientHeight);
  renderer.setDrawingBufferSize(
    initialWidth,
    initialHeight,
    getPixelRatio(initialWidth, initialHeight),
  );

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xdde2dd, 0.0042);

  const camera = new THREE.PerspectiveCamera(38, initialWidth / initialHeight, 0.06, 1200);
  const root = new THREE.Group();
  scene.add(root);

  const textures = await createTextures(maxAniso);
  const materials = createMaterials(textures);
  const { mat, liveGlass, envMats, levels, reg } = materials;

  const { updateSky, sunDir } = await (walkthrough.createSky ?? createSky)(scene, renderer, noAO);
  const helpers = createGeometryHelpers(root, textures.tBlob, mat);
  const model = await walkthrough.build({
    scene,
    root,
    renderer,
    camera,
    textures,
    materials,
    helpers,
    sunDir,
    maxAniso,
  });

  if (renderer.getContext().isContextLost()) {
    enableNoGLFallback();
    return;
  }

  const { composer, stripStillsPasses } = createPostProcessing(renderer, scene, camera);
  const sample = createCameraPath(keyframes);

  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  stripStillsPasses(root, mat, liveGlass, envMats);

  const { reflector } = model;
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
    reflector
      ?.getRenderTarget()
      .setSize(
        Math.max(1, Math.round(bufferSize.x * 0.4)),
        Math.max(1, Math.round(bufferSize.y * 0.4)),
      );
  }
  sizeWalkthrough();

  // Reset scene illumination for the opening intro sequence.
  for (const r of reg) r.o[r.p] = 0;
  renderer.toneMappingExposure = 0.85;

  const state = {
    target: 0,
    p: 0,
    intro: 0,
    exp: 0.85,
    inside: 0,
    dark: document.documentElement.dataset.theme === 'dark' ? 1 : 0,
    active: true,
    introDone: false,
  };
  const dayFog = new THREE.Color(0xdde2dd);
  const nightFog = new THREE.Color(0x0d0f12);

  const caps = [...document.querySelectorAll('.cap')].map((el) => ({
    el,
    k: +el.dataset.k,
    hero: el.classList.contains('hero'),
    fin: el.classList.contains('finale'),
    opacity: 0,
  }));
  const ticks = [...document.querySelectorAll('.ticks span')];
  let lastCh = -1;
  let wasPale = false;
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

    camera.position.copy(camP);
    camera.lookAt(camT);
    const portraitFit = THREE.MathUtils.clamp(Math.sqrt(1 / camera.aspect), 1, 1.35);
    camera.fov = THREE.MathUtils.damp(camera.fov, fov * portraitFit, 14, dt);
    if (walkthrough.frameCamera) walkthrough.frameCamera(camera, state.p * NK);
    else camera.updateProjectionMatrix();

    const inside = model.isInside(camP) ? 1 : 0;
    // The header switches to dark lettering against the pale interior (see layout.css).
    const pale = model.isPale?.(camP) ?? inside === 1;
    if (pale !== wasPale) {
      wasPale = pale;
      document.documentElement.classList.toggle('scene-pale', pale);
    }
    state.inside += (inside - state.inside) * (1 - Math.exp(-dt * 1.6));
    const darkTarget = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
    state.dark = reduceMotion ? darkTarget : THREE.MathUtils.damp(state.dark, darkTarget, 6, dt);

    renderer.toneMappingExposure = state.exp * (1 + state.inside * 0.08) * (1 - state.dark * 0.12);

    updateSky(levels.sky, state.dark);
    scene.fog.color.copy(dayFog).lerp(nightFog, state.dark);

    for (const r of reg) {
      const dim = r.g === 'sky' ? 1 - state.dark * 0.72 : 1 + state.dark * 0.45;
      r.o[r.p] = r.b * levels[r.g] * dim;
    }
    for (const m of envMats)
      m.envMapIntensity = m.userData.envI * (0.15 + 0.85 * levels.sky) * (1 - state.dark * 0.62);

    model.update({ time, dt, levels, state, camera: camP });

    if (reflector) {
      reflector.material.uniforms.time.value = time;
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(
        viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      );
      if (frustum.intersectsBox(poolBounds)) model.renderReflection();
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

  setupScrollWalkthrough({ state, clock, frame, renderer, steps: NK });
  wireSections();

  revealSite({ state, levels });

  canvas.addEventListener(
    'webglcontextlost',
    () => {
      viewportObserver.disconnect();
      renderer.setAnimationLoop(null);
      enableNoGLFallback();
    },
    { once: true },
  );

  window.__dt = {
    setP: (p) => {
      state.target = state.p = p;
    },
    render: () => frame(),
  };
}
