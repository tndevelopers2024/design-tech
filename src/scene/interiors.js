import * as THREE from 'three';
import { rr } from '../utils/random.js';
import { noAO } from './materials.js';

/** Furnish the annex, guest suite, living room, dining room, kitchen, and upper suite. */
export function buildInteriors({ root, arch, materials, helpers, vegetation }) {
  const { FL, C1, F2, C2, an, lb, cb } = arch;
  const { mat, glowMat, registerLight, ledWarm, ledInt, bulb, opal, shadeMat } = materials;
  const { bx, rb, cyl, lathe, blob, sheer } = helpers;
  const { canopyGeo, indoorPlant, leafDepth } = vegetation;

  // Ground annex (studio lounge)
  {
    const y = an.gy0 + 0.02;
    const zb = -5.1;
    rb(3.2, 0.42, 1.0, 0.08, mat.charcoal, -13.3, y + 0.21, zb + 0.55);
    rb(3.2, 0.5, 0.26, 0.08, mat.charcoal, -13.3, y + 0.55, zb + 0.15);
    rb(1.1, 0.3, 1.1, 0.04, mat.travertine, -13.3, y + 0.15, -2.6);
    bx(-14.6, -12.0, 1.3, 2.9, zb + 0.02, zb + 0.06, mat.canvas, root);
    lathe([[0, 0], [0.2, 0], [0.2, 0.04], [0, 0.04]], mat.brass, -11.0, y, -3.8);
    cyl(0.012, 0.012, 1.5, mat.brass, -11.0, y + 0.75, -3.8);
    const sh = lathe([[0.24, 0], [0.18, 0.32]], shadeMat, -11.0, y + 1.5, -3.8);
    sh.castShadow = false;
    rb(4.2, 0.02, 3.2, 0.01, mat.rug, -13.3, y + 0.01, -2.6);
    sheer(an.gx0 + 0.1, an.gx0 + 1.3, an.gz - 0.2, y, 3.5);
    sheer(an.gx1 - 1.3, an.gx1 - 0.1, an.gz - 0.2, y, 3.5);
    blob(-13.3, -3.4, 4.4, 3.2, y + 0.005);
  }

  // Left box (guest suite)
  {
    const y = lb.gy0 + 0.02;
    const zb = -5.1;
    rb(2.2, 0.3, 2.2, 0.04, mat.walnut, -10.4, y + 0.15, zb + 1.2);
    rb(2.05, 0.24, 2.05, 0.08, mat.linen, -10.4, y + 0.42, zb + 1.2);
    rb(2.1, 0.09, 1.4, 0.04, mat.rust, -10.4, y + 0.58, zb + 1.7);
    bx(-12.2, -8.6, y, y + 1.6, zb, zb + 0.06, mat.walnut);
    for (const x of [-12.0, -8.8]) {
      rb(0.5, 0.45, 0.45, 0.03, mat.walnut, x, y + 0.22, zb + 0.35);
      const sh = lathe([[0.14, 0], [0.11, 0.22]], shadeMat, x, y + 0.7, zb + 0.35);
      sh.castShadow = false;
    }
    const lc2 = new THREE.Group();
    lc2.position.set(-14.2, y, 3.2);
    lc2.rotation.y = 2.6;
    root.add(lc2);
    rb(0.8, 0.14, 0.8, 0.06, mat.boucle, 0, 0.34, 0, lc2);
    const bk2 = rb(0.8, 0.6, 0.14, 0.06, mat.boucle, 0, 0.66, -0.36, lc2);
    bk2.rotation.x = -0.25;
    sheer(lb.gx0 + 0.1, lb.gx0 + 1.4, lb.gz - 0.2, y, 3.1);
    sheer(lb.gx1 - 1.4, lb.gx1 - 0.1, lb.gz - 0.2, y, 3.1);
    rb(3.6, 0.02, 3.2, 0.01, mat.rug, -10.4, y + 0.01, -2.6);
  }

  // Centre sheer
  sheer(cb.gx0 + 0.05, cb.gx1 - 0.05, cb.gz - 0.25, cb.gy0, cb.gy1 - cb.gy0 - 0.05);

  // Living room
  {
    bx(-9, -8.86, FL, C1, -4.2, 2.6, mat.slate);
    bx(-8.87, -8.84, 0.62, 1.18, -2.6, 1.1, mat.black, root, { cast: false });
    bx(-8.86, -8.3, FL, 0.52, -4.2, 2.6, mat.concreteIn);
    bx(-8.84, -8.78, 0.66, 0.7, -2.5, 1.0, glowMat(0xff6a1a, 3, 'interior'), root, { cast: false });

    const flameMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { time: { value: 0 }, level: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float time, level;
        float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3. - 2. * f);
          return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
        }
        void main() {
          vec2 uv = vUv;
          float x = uv.x * 22.;
          float f = n(vec2(x, uv.y * 3. - time * 2.6)) * .6 + n(vec2(x * 2.3, uv.y * 6. - time * 4.3)) * .4;
          float s = smoothstep(1., 0., uv.y + (1. - f) * .75);
          s *= smoothstep(0., .05, uv.x) * smoothstep(1., .95, uv.x);
          vec3 c = mix(vec3(1., .22, .02), vec3(1., .72, .32), s) * s * 5. * level;
          gl_FragColor = vec4(c, s);
        }
      `,
    });
    const flame = noAO(new THREE.Mesh(new THREE.PlaneGeometry(3.5, 0.5), flameMat));
    flame.rotation.y = Math.PI / 2;
    flame.position.set(-8.8, 0.93, -0.75);
    root.add(flame);
    root.userData.flame = flameMat;

    // Art
    bx(-6.9, -4.1, 1.2, 3.05, -5.99, -5.95, mat.canvas, root);
    bx(-6.6, -4.4, 3.2, 3.22, -5.98, -5.9, ledInt, root, { cast: false });

    // Rug & sofa
    rb(4.4, 0.02, 5.2, 0.01, mat.rug, -6.2, FL + 0.01, -0.7);
    const sofa = new THREE.Group();
    sofa.position.set(-4.5, FL, -0.7);
    root.add(sofa);
    rb(1.05, 0.2, 3.8, 0.05, mat.charcoal, 0, 0.14, 0, sofa);
    rb(1.0, 0.2, 3.7, 0.06, mat.boucle, -0.02, 0.34, 0, sofa);
    for (const z of [-0.93, 0.93]) rb(0.82, 0.18, 1.82, 0.08, mat.boucle, -0.08, 0.52, z, sofa);
    rb(0.28, 0.5, 3.8, 0.1, mat.boucle, 0.4, 0.6, 0, sofa);
    for (const z of [-0.93, 0.93]) {
      const b = rb(0.22, 0.48, 1.8, 0.1, mat.boucle, 0.2, 0.78, z, sofa);
      b.rotation.z = -0.12;
    }
    for (const z of [-2.0, 2.0]) rb(1.05, 0.55, 0.24, 0.08, mat.boucle, 0, 0.48, z, sofa);
    [[-0.0, -1.55, mat.rust], [0.02, -1.15, mat.sage], [-0.0, 1.45, mat.rust]].forEach(([x, z, m]) => {
      const c = rb(0.14, 0.44, 0.44, 0.1, m, 0.05 + x, 0.82, z, sofa);
      c.rotation.z = -0.18;
      c.rotation.x = rr(-0.1, 0.1);
    });
    blob(-4.5, -0.7, 1.8, 4.6);

    // Coffee tables
    rb(1.15, 0.34, 1.15, 0.04, mat.travertine, -6.4, FL + 0.17, -1.2);
    rb(0.7, 0.26, 0.7, 0.04, mat.travertine, -6.6, FL + 0.13, -0.1);
    blob(-6.4, -0.9, 2.2, 2.4);
    rb(0.32, 0.05, 0.22, 0.005, mat.rust, -6.3, FL + 0.365, -1.35);
    rb(0.3, 0.04, 0.21, 0.005, mat.ceramic, -6.32, FL + 0.41, -1.33);
    lathe([[0, 0], [0.09, 0], [0.11, 0.08], [0.07, 0.2], [0.04, 0.26], [0.045, 0.3], [0, 0.3]], mat.ceramicDark, -6.5, FL + 0.34, -0.95);
    lathe([[0, 0], [0.16, 0], [0.2, 0.07], [0, 0.07]], mat.ceramic, -6.6, FL + 0.26, -0.1);

    // Lounge chair
    const lc = new THREE.Group();
    lc.position.set(-6.9, FL, 3.1);
    lc.rotation.y = -2.4;
    root.add(lc);
    rb(0.06, 0.42, 0.85, 0.02, mat.walnut, -0.4, 0.21, 0, lc);
    rb(0.06, 0.42, 0.85, 0.02, mat.walnut, 0.4, 0.21, 0, lc);
    rb(0.8, 0.14, 0.8, 0.06, mat.leather, 0, 0.34, 0.02, lc);
    const bk = rb(0.8, 0.62, 0.14, 0.06, mat.leather, 0, 0.66, -0.36, lc);
    bk.rotation.x = -0.25;
    blob(-6.9, 3.1, 1.3, 1.3);

    // Arc lamp
    lathe([[0, 0], [0.22, 0], [0.22, 0.05], [0, 0.05]], mat.marbleSlab, -3.6, FL, 2.5);
    {
      const c = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-3.6, FL + 0.05, 2.5),
        new THREE.Vector3(-4.0, 3.3, 1.4),
        new THREE.Vector3(-5.8, 2.05, -0.6),
      );
      const t = new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.016, 8), mat.brass);
      t.castShadow = true;
      root.add(t);

      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat.brass);
      sh.position.set(-5.8, 2.02, -0.6);
      root.add(sh);

      const bl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), bulb);
      bl.position.set(-5.8, 1.92, -0.6);
      root.add(bl);

      const pl = registerLight(new THREE.PointLight(0xffc48a, 4, 6, 2), 'interior');
      pl.position.set(-5.8, 1.85, -0.6);
      root.add(pl);
    }

    indoorPlant(-8.2, 5.1, 2.2);
    indoorPlant(-1.4, -5.3, 1.8);

    const fl = registerLight(new THREE.PointLight(0xff7a2a, 9, 7, 2), 'interior');
    fl.position.set(-8.4, 0.95, -0.75);
    root.add(fl);
    root.userData.fireLight = fl;
  }

  // Dining room
  {
    rb(3.4, 0.07, 1.1, 0.02, mat.oak, 1.7, FL + 0.74, -0.7);
    for (const x of [0.55, 2.85]) bx(x - 0.04, x + 0.04, FL, FL + 0.705, -1.05, -0.35, mat.black);
    blob(1.7, -0.7, 4.2, 2.2);

    const chair = (x, z, ry) => {
      const c = new THREE.Group();
      c.position.set(x, FL, z);
      c.rotation.y = ry;
      root.add(c);
      rb(0.48, 0.07, 0.46, 0.03, mat.linen, 0, 0.46, 0, c);
      const b = rb(0.46, 0.36, 0.05, 0.02, mat.walnut, 0, 0.76, -0.22, c);
      b.rotation.x = -0.08;
      for (const [a, b2] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) {
        const l = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.43, 8), mat.walnut);
        l.position.set(a, 0.215, b2);
        l.castShadow = true;
        c.add(l);
      }
    };
    for (const x of [0.75, 1.7, 2.65]) {
      chair(x, -1.55, 0);
      chair(x, 0.15, Math.PI);
    }

    lathe([[0, 0], [0.08, 0], [0.12, 0.1], [0.06, 0.32], [0.03, 0.4], [0, 0.4]], mat.ceramic, 1.4, FL + 0.775, -0.7);
    lathe([[0, 0], [0.07, 0], [0.09, 0.15], [0.04, 0.22], [0, 0.22]], mat.terracotta, 1.85, FL + 0.775, -0.62);
    rb(2.6, 0.045, 0.07, 0.02, mat.black, 1.7, 2.42, -0.7);
    bx(0.45, 2.95, 2.385, 2.395, -0.72, -0.68, bulb, root, { cast: false });
    for (const x of [0.6, 2.8]) cyl(0.003, 0.003, C1 - 2.45, mat.black, x, (2.45 + C1) / 2, -0.7);

    const sp = registerLight(new THREE.SpotLight(0xffc98f, 60, 6, 0.9, 0.9, 2), 'interior');
    sp.position.set(1.7, 2.38, -0.7);
    sp.target.position.set(1.7, 0, -0.7);
    sp.castShadow = true;
    sp.shadow.mapSize.set(1024, 1024);
    sp.shadow.bias = -0.0005;
    sp.shadow.radius = 4;
    root.add(sp, sp.target);
  }

  // Kitchen
  {
    bx(4.9, 8.1, FL + 0.86, FL + 0.92, -1.6, -0.4, mat.marbleSlab);
    bx(4.9, 4.96, FL, FL + 0.86, -1.6, -0.4, mat.marbleSlab);
    bx(8.04, 8.1, FL, FL + 0.86, -1.6, -0.4, mat.marbleSlab);
    bx(5.0, 8.0, FL + 0.1, FL + 0.86, -1.55, -0.5, mat.walnut);
    bx(5.0, 8.0, FL, FL + 0.1, -1.45, -0.6, mat.black);
    blob(6.5, -1, 4, 2);

    for (const x of [5.6, 6.5, 7.4]) {
      lathe([[0, 0], [0.2, 0], [0.2, 0.02], [0, 0.02]], mat.black, x, FL, 0.15);
      cyl(0.018, 0.018, 0.62, mat.brass, x, FL + 0.31, 0.15);
      rb(0.38, 0.06, 0.38, 0.03, mat.leather, x, FL + 0.66, 0.15);
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), opal);
      g.position.set(x, 2.3, -1.0);
      root.add(g);
      cyl(0.003, 0.003, C1 - 2.46, mat.black, x, (2.46 + C1) / 2, -1.0);
    }

    const kl = registerLight(new THREE.PointLight(0xffcf9a, 5, 6, 2), 'interior');
    kl.position.set(6.5, 2.1, -1.0);
    root.add(kl);

    bx(8.4, 9, FL, 3.3, -4.4, 2.6, mat.walnut);
    for (let z = -4.4 + 0.6; z < 2.6; z += 0.6) {
      bx(8.38, 8.4, FL + 0.05, 3.25, z - 0.006, z + 0.006, mat.black, root, { cast: false });
    }
    bx(8.36, 9, FL + 0.9, 2.4, -2.2, -0.2, mat.marbleSlab);
    bx(8.32, 8.4, FL + 0.86, FL + 0.92, -2.2, -0.2, mat.marbleSlab);
    bx(8.5, 8.52, 2.36, 2.38, -2.15, -0.25, ledWarm, root, { cast: false });
    lathe([[0, 0], [0.07, 0], [0.09, 0.12], [0.05, 0.3], [0, 0.3]], mat.ceramicDark, 8.65, FL + 0.92, -1.6);
    lathe([[0, 0], [0.12, 0], [0.16, 0.08], [0, 0.08]], mat.ceramic, 8.6, FL + 0.92, -0.8);
    bx(8.4, 9, 3.3, C1, -4.4, 2.6, mat.plaster, root, { cast: false });
  }

  // Upper suite
  {
    rb(3.8, 0.02, 3.4, 0.01, mat.rug, 2.2, F2 + 0.01, 1.0);

    const n = 56;
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 2.7, 0.05), mat.walnut, n);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      m4.makeTranslation(0.24, F2 + 1.35, -1.2 + i * 0.08);
      im.setMatrixAt(i, m4);
    }
    im.castShadow = im.receiveShadow = true;
    root.add(im);
    bx(0.2, 0.24, F2 + 2.7, F2 + 2.74, -1.25, 3.25, ledWarm, root, { cast: false });

    rb(2.3, 0.26, 2.0, 0.04, mat.walnut, 1.45, F2 + 0.13, 1.0);
    rb(2.15, 0.24, 1.85, 0.08, mat.linen, 1.45, F2 + 0.38, 1.0);
    rb(1.55, 0.09, 1.95, 0.04, mat.linen, 1.82, F2 + 0.53, 1.0);
    rb(0.55, 0.045, 1.98, 0.02, mat.rust, 2.3, F2 + 0.59, 1.0);
    for (const z of [0.52, 1.48]) {
      const p = rb(0.25, 0.5, 0.82, 0.12, mat.linen, 0.55, F2 + 0.68, z);
      p.rotation.z = -0.25;
    }
    rb(0.18, 0.32, 0.5, 0.08, mat.sage, 0.78, F2 + 0.62, 1.0).rotation.z = -0.2;
    blob(1.45, 1.0, 3, 2.8, F2 + 0.015);

    for (const z of [-0.45, 2.45]) {
      rb(0.5, 0.42, 0.45, 0.03, mat.walnut, 0.6, F2 + 0.21, z);
      lathe([[0, 0], [0.07, 0], [0.05, 0.28], [0, 0.28]], mat.ceramic, 0.6, F2 + 0.42, z);
      const sh = lathe([[0.13, 0], [0.11, 0.2]], shadeMat, 0.6, F2 + 0.7, z);
      sh.material.side = THREE.DoubleSide;
      sh.castShadow = false;
    }

    const bl = registerLight(new THREE.PointLight(0xffc48a, 5, 6, 2), 'interior');
    bl.position.set(0.9, F2 + 1.05, 1.0);
    root.add(bl);

    rb(0.42, 0.4, 1.6, 0.05, mat.leather, 3.0, F2 + 0.2, 1.0);

    const lc = new THREE.Group();
    lc.position.set(9.8, F2, 4.3);
    lc.rotation.y = 2.5;
    root.add(lc);
    rb(0.06, 0.42, 0.85, 0.02, mat.walnut, -0.4, 0.21, 0, lc);
    rb(0.06, 0.42, 0.85, 0.02, mat.walnut, 0.4, 0.21, 0, lc);
    rb(0.8, 0.14, 0.8, 0.06, mat.boucle, 0, 0.34, 0.02, lc);
    const bk = rb(0.8, 0.62, 0.14, 0.06, mat.boucle, 0, 0.66, -0.36, lc);
    bk.rotation.x = -0.25;
    blob(9.8, 4.3, 1.3, 1.3, F2 + 0.015);

    lathe([[0, 0], [0.25, 0], [0.25, 0.45], [0, 0.45]], mat.travertine, 10.7, F2, 5.1);
    lathe([[0, 0], [0.3, 0], [0.36, 0.6], [0.32, 0.6], [0.26, 0.05], [0, 0.05]], mat.terracotta, 11.4, F2, 5.4);
    {
      const g = new THREE.Group();
      g.position.set(11.4, F2 + 0.55, 5.4);
      root.add(g);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.4, 6), mat.bark);
      st.position.y = 0.7;
      st.rotation.z = 0.1;
      g.add(st);
      const c = noAO(new THREE.Mesh(canopyGeo(0.7, 0.55, 0.7, 60, 0.45, 0.1, 1.6, 0), mat.leafDark));
      c.castShadow = true;
      c.customDepthMaterial = leafDepth;
      g.add(c);
    }

    bx(9.2, 12.1, F2, C2 - 0.05, -6, -5.4, mat.walnut);
    for (let x = 9.2 + 0.58; x < 12.1; x += 0.58) {
      bx(x - 0.005, x + 0.005, F2 + 0.05, C2 - 0.1, -5.42, -5.39, mat.black, root, { cast: false });
    }
  }
}
