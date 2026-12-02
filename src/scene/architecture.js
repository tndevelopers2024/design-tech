import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { Q } from '../config/quality.js';
import { progress, tick } from '../utils/dom.js';
import { noAO } from './materials.js';

export const ARCH_LEVELS = {
  FL: 0.32, // ground finished floor
  C1: 3.9,  // ground ceiling
  F2: 4.32, // upper finished floor
  C2: 7.9,  // upper ceiling / roof underside
};

/** Build the primary structural shell, glazing, reflecting pool, volumes, ceiling slats, and stair. */
export async function buildArchitecture({ scene, root, renderer, camera, textures, materials, helpers }) {
  progress(0.68, 'Raising the structure');
  await tick();

  const { FL, C1, F2 } = ARCH_LEVELS;
  const { mat, ledWarm, ledInt } = materials;
  const { bx, glassPane, sheer } = helpers;

  // Plinth, causeway & reflecting pool
  bx(-18.5, 14.5, -0.05, 0.3, -8, 9, mat.paver);
  bx(-12.6, -12, -0.05, 0.3, 9, 30.6, mat.paver);
  bx(12, 12.6, -0.05, 0.3, 9, 30.6, mat.paver);
  bx(-12.6, 12.6, -0.05, 0.3, 30, 30.6, mat.paver);
  bx(-12, 12, -0.7, -0.6, 9, 30, mat.basin, root, { cast: false });
  bx(0.6, 2.6, -0.6, 0.32, 9, 30, mat.paver);
  for (let i = 0; i < 8; i++) {
    bx(0.8, 2.4, -0.02, 0.08, 31.2 + i * 1.2, 31.2 + i * 1.2 + 0.75, mat.paver);
  }

  if (Q.trans) {
    const waterShader = {
      uniforms: {
        color: { value: null },
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        tNormal: { value: null },
        time: { value: 0 },
      },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 vUv;
        varying vec2 vUv2;
        varying vec3 vW;
        void main() {
          vUv = textureMatrix * vec4(position, 1.);
          vUv2 = uv;
          vW = (modelMatrix * vec4(position, 1.)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }
      `,
      fragmentShader: `
        uniform vec3 color;
        uniform sampler2D tDiffuse;
        uniform sampler2D tNormal;
        uniform float time;
        varying vec4 vUv;
        varying vec2 vUv2;
        varying vec3 vW;
        void main() {
          vec2 n = (texture2D(tNormal, vUv2 * vec2(5., 4.4) + vec2(time * .006, time * .004)).xy * 2. - 1.)
                 + (texture2D(tNormal, vUv2 * vec2(11., 9.) - vec2(time * .005, -time * .003)).xy * 2. - 1.) * .5;
          vec4 uv = vUv;
          uv.xy += n * .006 * uv.w;
          vec3 r = texture2DProj(tDiffuse, uv).rgb;
          vec3 v = normalize(cameraPosition - vW);
          float fr = .55 + .45 * pow(1. - max(v.y, 0.), 4.);
          gl_FragColor = vec4(mix(vec3(.006, .012, .02), r * color, fr), 1.);
        }
      `,
    };
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const refl = noAO(
      new Reflector(new THREE.PlaneGeometry(24, 21), {
        textureWidth: Math.max(1, Math.round(size.x * 0.6)),
        textureHeight: Math.max(1, Math.round(size.y * 0.6)),
        clipBias: 0.003,
        multisample: 0,
        color: 0xc4cdd6,
        shader: waterShader,
      }),
    );
    refl.material.uniforms.tNormal.value = textures.tWater.normal;
    refl.rotation.x = -Math.PI / 2;
    refl.position.set(0, 0.2, 19.5);
    root.add(refl);
    root.userData.refl = refl;
    const reflRender = refl.onBeforeRender;
    refl.onBeforeRender = () => {};
    root.userData.reflRender = () => reflRender(renderer, scene, camera);
  } else {
    const water = noAO(new THREE.Mesh(new THREE.PlaneGeometry(24, 21), mat.water));
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.2, 19.5);
    root.add(water);
  }

  // Ground floor shell
  bx(-9, 9, 0.3, FL, -6, 6, mat.marble, root, { cast: false });
  bx(-9.35, -9, 0.3, C1, -6.35, 6, mat.concrete);
  bx(-9, 9.35, 0.3, C1, -6.35, -6, mat.concreteIn);
  bx(9, 9.35, 0.3, C1, -6.35, 6, mat.concrete);

  // Floor/canopy slab (stair void x 2.4..8.48, z -6..-4.6)
  bx(-9.35, 2.4, C1, 4.3, -6.35, 7.2, mat.concrete);
  bx(2.4, 8.48, C1, 4.3, -4.6, 7.2, mat.concrete);
  bx(8.48, 12.6, C1, 4.3, -6.35, 7.2, mat.concrete);
  bx(2.4, 8.48, C1, 4.3, -6.35, -6, mat.concrete);
  bx(-9.35, 12.6, C1 - 0.03, C1, 6.05, 7.2, mat.oakSoffit, root, { cast: false });
  bx(9.35, 12.6, C1 - 0.03, C1, -6.35, 6.05, mat.oakSoffit, root, { cast: false });
  bx(-9.35, 12.6, C1 - 0.05, C1 - 0.03, 7.06, 7.1, ledWarm, root, { cast: false });
  bx(12.48, 12.52, C1 - 0.05, C1 - 0.03, -6.3, 7.1, ledWarm, root, { cast: false });
  for (let x = -7.5; x < 12.5; x += 2.2) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), ledWarm);
    d.rotation.x = Math.PI / 2;
    d.position.set(x, C1 - 0.035, 6.6);
    root.add(d);
  }

  // Front glazing (z = 6) with door opening x 0.6..2.6
  for (const [a, b] of [[-9, 0.6], [2.6, 9]]) glassPane(a, b, FL, C1, 6);
  glassPane(2.6, 4.6, FL, C1, 6.1);
  for (const x of [-9, -6.8, -4.6, -2.4, -0.9, 0.6, 2.6, 4.6, 6.8, 9]) {
    bx(x - 0.03, x + 0.03, FL, C1, 5.95, 6.05, mat.alu, root, { cast: false });
  }
  bx(2.57, 2.63, FL, C1, 6.05, 6.15, mat.alu);
  bx(4.57, 4.63, FL, C1, 6.05, 6.15, mat.alu);
  bx(-9, 9, C1 - 0.06, C1, 5.92, 6.16, mat.alu, root, { cast: false });
  bx(-9, 9, FL, FL + 0.03, 5.92, 6.16, mat.alu, root, { cast: false });

  // Deep-framed volumes
  function frameBox({ x0, x1, y0, y1, z0, z1, ts = 0.5, tt = 0.5, tb = 0, inset = 0.9, splits = [], room = true }) {
    const C = mat.concrete;
    bx(x0, x1, y1 - tt, y1, z0, z1, C);
    if (tb) bx(x0, x1, y0, y0 + tb, z0, z1, C);
    bx(x0, x0 + ts, y0 + tb, y1 - tt, z0, z1, C);
    bx(x1 - ts, x1, y0 + tb, y1 - tt, z0, z1, C);
    bx(x0 + ts, x1 - ts, y0 + tb, y1 - tt, z0, z0 + 0.35, C);

    const gx0 = x0 + ts;
    const gx1 = x1 - ts;
    const gy0 = y0 + tb;
    const gy1 = y1 - tt;
    const gz = z1 - inset;
    const xs = [gx0, ...splits, gx1];
    for (let i = 0; i < xs.length - 1; i++) glassPane(xs[i], xs[i + 1], gy0, gy1, gz);
    for (const x of splits) bx(x - 0.03, x + 0.03, gy0, gy1, gz - 0.05, gz + 0.05, mat.alu, root, { cast: false });
    bx(gx0, gx1, gy0, gy0 + 0.04, gz - 0.06, gz + 0.06, mat.alu, root, { cast: false });
    bx(gx0, gx1, gy1 - 0.05, gy1, gz - 0.06, gz + 0.06, mat.alu, root, { cast: false });

    if (room) {
      bx(gx0, gx1, gy0, gy1, z0 + 0.35, z0 + 0.37, mat.plaster, root, { cast: false });
      bx(gx0, gx1, gy1 - 0.03, gy1, z0 + 0.35, gz, mat.plaster, root, { cast: false });
      bx(gx0, gx1, gy0, gy0 + 0.02, z0 + 0.35, gz, mat.oak, root, { cast: false });
      bx(gx0, gx0 + 0.02, gy0, gy1, z0 + 0.35, gz, mat.plaster, root, { cast: false });
      bx(gx1 - 0.02, gx1, gy0, gy1, z0 + 0.35, gz, mat.plaster, root, { cast: false });
    }
    return { gx0, gx1, gy0, gy1, gz };
  }

  const an = frameBox({ x0: -17.3, x1: -9.35, y0: 0.3, y1: 4.3, z0: -5.5, z1: 7.0, ts: 0.5, tt: 0.4, inset: 0.9, splits: [-13.3] });
  const lb = frameBox({ x0: -16, x1: -4.8, y0: 4.3, y1: 8.4, z0: -5.5, z1: 7.4, ts: 0.5, tt: 0.5, tb: 0.35, inset: 1.0, splits: [-12.3, -8.6] });
  const cb = frameBox({ x0: -4.8, x1: -0.3, y0: 4.3, y1: 7.5, z0: -6.35, z1: 4.2, ts: 0.35, tt: 0.45, inset: 0.5, splits: [-2.55] });
  const rbx = frameBox({ x0: -0.3, x1: 12.6, y0: 4.3, y1: 8.6, z0: -6.35, z1: 7.0, ts: 0.5, tt: 0.7, inset: 0.8, splits: [3.1, 6.1, 9.1], room: false });

  // Roof terrace & upper suite floor/ceiling
  bx(-9, -0.3, 4.3, 4.34, cb.gz, 7.2, mat.paver, root, { cast: false });
  bx(0.2, 2.4, 4.3, F2, -6, rbx.gz, mat.oak, root, { cast: false });
  bx(2.4, 8.48, 4.3, F2, -4.6, rbx.gz, mat.oak, root, { cast: false });
  bx(8.48, 12.1, 4.3, F2, -6, rbx.gz, mat.oak, root, { cast: false });
  bx(0.2, 12.1, 4.3, F2 + 0.01, rbx.gz, 7.0, mat.concrete, root, { cast: false });
  bx(0.2, 12.1, ARCH_LEVELS.C2 - 0.05, ARCH_LEVELS.C2, -6, rbx.gz, mat.plaster, root, { cast: false });
  sheer(0.35, 1.5, rbx.gz - 0.2, F2 + 0.3, 2.6);
  sheer(10.9, 12.0, rbx.gz - 0.2, F2 + 0.3, 2.6);

  // Ground ceiling slats
  {
    const slat = new THREE.BoxGeometry(0.055, 0.07, 1);
    const items = [];
    for (let x = -8.9; x < 8.95; x += 0.14) {
      const z0 = x > 2.4 && x < 8.48 ? -4.6 : -6;
      items.push([x, z0, 6]);
    }
    const im = new THREE.InstancedMesh(slat, mat.oak, items.length);
    const m4 = new THREE.Matrix4();
    items.forEach((it, i) => {
      m4.makeScale(1, 1, it[2] - it[1]);
      m4.setPosition(it[0], C1 - 0.035, (it[1] + it[2]) / 2);
      im.setMatrixAt(i, m4);
    });
    im.receiveShadow = true;
    root.add(im);
    bx(-9, 2.4, C1 - 0.002, C1, -6, 6, mat.ceramicDark, root, { cast: false, receive: false });
    bx(2.4, 8.48, C1 - 0.002, C1, -4.6, 6, mat.ceramicDark, root, { cast: false, receive: false });
    bx(8.48, 9, C1 - 0.002, C1, -6, 6, mat.ceramicDark, root, { cast: false, receive: false });
    bx(-8.9, 8.9, C1 - 0.09, C1 - 0.075, 5.7, 5.75, ledInt, root, { cast: false });
  }

  // Cantilevered stair & upper void railings
  {
    const n = 21;
    const run = 0.28;
    const rise = (F2 - FL) / n;
    for (let i = 0; i < n; i++) {
      const x0 = 2.6 + i * run;
      const yt = FL + (i + 1) * rise;
      bx(x0, x0 + run - 0.02, yt - 0.075, yt, -6, -4.9, mat.oak);
      bx(x0 + 0.03, x0 + run - 0.05, yt - 0.085, yt - 0.075, -5.95, -4.95, ledInt, root, { cast: false });
    }
    const len = Math.hypot(n * run, F2 - FL);
    const ang = Math.atan2(F2 - FL, n * run);
    const rail = noAO(new THREE.Mesh(new THREE.PlaneGeometry(len, 1.0), mat.railGlass));
    rail.position.set(2.6 + (n * run) / 2, (FL + F2) / 2 + 0.55, -4.86);
    rail.rotation.z = ang;
    root.add(rail);

    const hr = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len, 12), mat.brass);
    hr.rotation.z = ang - Math.PI / 2;
    hr.position.set(2.6 + (n * run) / 2, (FL + F2) / 2 + 1.07, -4.86);
    root.add(hr);

    const rg = noAO(new THREE.Mesh(new THREE.PlaneGeometry(6.08, 1.05), mat.railGlass));
    rg.position.set(5.44, F2 + 0.52, -4.62);
    root.add(rg);

    const rg2 = noAO(new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.05), mat.railGlass));
    rg2.rotation.y = Math.PI / 2;
    rg2.position.set(2.42, F2 + 0.52, -5.3);
    root.add(rg2);

    bx(2.4, 8.48, F2 + 1.04, F2 + 1.08, -4.64, -4.6, mat.brass, root, { cast: false });
  }

  return { ...ARCH_LEVELS, an, lb, cb, rbx };
}
