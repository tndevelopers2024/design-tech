import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Q } from '../config/quality.js';
import { rnd, rr } from '../utils/random.js';
import { noAO } from './materials.js';

/** Create vegetation geometry generators and planting helpers. */
export function createVegetationBuilders(root, textures, mat, helpers, FL) {
  const { tLeaf, tFrond } = textures;
  const { lathe, blob } = helpers;

  function canopyGeo(rx, ry, rz, count, size, cx = 0, cy = 0, cz = 0) {
    const gs = [];
    for (let i = 0; i < count; i++) {
      const u = rr(0, Math.PI * 2);
      const v = Math.acos(rr(-1, 1));
      const rad = Math.pow(rr(0.55, 1), 0.5);
      const p = new THREE.Vector3(
        Math.sin(v) * Math.cos(u) * rx * rad,
        Math.cos(v) * ry * rad,
        Math.sin(v) * Math.sin(u) * rz * rad,
      );
      const s = size * rr(0.7, 1.3);
      const g = new THREE.PlaneGeometry(s, s);
      g.rotateX(rr(0, Math.PI));
      g.rotateY(rr(0, Math.PI * 2));
      g.rotateZ(rr(0, Math.PI));
      g.translate(p.x + cx, p.y + cy, p.z + cz);
      gs.push(g);
    }
    const m = mergeGeometries(gs);
    const pos = m.attributes.position;
    const nor = m.attributes.normal;
    const v3 = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v3.set(
        (pos.getX(i) - cx) / rx,
        (pos.getY(i) - cy + ry * 0.3) / ry,
        (pos.getZ(i) - cz) / rz,
      ).normalize();
      nor.setXYZ(i, v3.x, v3.y, v3.z);
    }
    return m;
  }

  const depthFor = (tex) =>
    new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: tex,
      alphaTest: 0.45,
    });
  const leafDepth = depthFor(tLeaf);
  const frondDepth = depthFor(tFrond);

  function tree(x, z, h = 6, spread = 3.2, y = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rr(0, 6.28);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, h * 0.62, 10), mat.bark);
    trunk.position.y = h * 0.31;
    trunk.castShadow = true;
    g.add(trunk);

    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, h * 0.45, 6), mat.bark);
      const a = (i / 4) * 6.28 + rr(-0.4, 0.4);
      b.position.set(Math.cos(a) * 0.55, h * 0.62, Math.sin(a) * 0.55);
      b.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
      b.castShadow = true;
      g.add(b);
    }

    const parts = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.28 + rr(-0.3, 0.3);
      const r = i === 0 ? 0 : spread * 0.45;
      parts.push(
        canopyGeo(
          spread * rr(0.5, 0.7),
          h * 0.16,
          spread * rr(0.5, 0.7),
          Math.round(70 * Q.trees),
          1.2,
          Math.cos(a) * r,
          h * (i === 0 ? 0.86 : 0.74) + rr(-0.2, 0.3),
          Math.sin(a) * r,
        ),
      );
    }

    const cg = mergeGeometries(parts);
    const c = noAO(new THREE.Mesh(cg, rnd() > 0.5 ? mat.leaf : mat.leafDark));
    c.castShadow = true;
    c.receiveShadow = true;
    c.customDepthMaterial = leafDepth;
    g.add(c);
    root.add(g);
    return g;
  }

  function palm(x, z, h = 10, lean = 0.1, y = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rr(0, 6.28);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(lean * h * 0.2, h * 0.35, 0),
      new THREE.Vector3(lean * h * 0.55, h * 0.7, 0),
      new THREE.Vector3(lean * h * 0.7, h, 0),
    ]);
    const T = 30;
    const R = 10;
    const tg = new THREE.TubeGeometry(curve, T, 0.2, R, false);
    const p = tg.attributes.position;
    const c3 = new THREE.Vector3();
    const v3 = new THREE.Vector3();

    for (let i = 0; i <= T; i++) {
      curve.getPointAt(i / T, c3);
      const sc = 1.25 - (i / T) * 0.45;
      for (let j = 0; j <= R; j++) {
        const k = i * (R + 1) + j;
        v3.fromBufferAttribute(p, k).sub(c3).multiplyScalar(sc).add(c3);
        p.setXYZ(k, v3.x, v3.y, v3.z);
      }
    }
    tg.computeVertexNormals();
    const uv = tg.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (uv.getX(i) * h) / 1.5, uv.getY(i));
    }

    const tr = new THREE.Mesh(tg, mat.palmBark);
    tr.castShadow = true;
    g.add(tr);

    const top = curve.getPoint(1);
    const fg = [];
    const nF = 16;
    for (let i = 0; i < nF; i++) {
      const len = rr(3.4, 4.4);
      const pg = new THREE.PlaneGeometry(len, 1.15, 14, 2);
      pg.translate(len / 2, 0, 0);
      pg.rotateX(Math.PI / 2);
      const pa = pg.attributes.position;
      for (let k = 0; k < pa.count; k++) {
        const xx = pa.getX(k);
        const zz = pa.getZ(k);
        const t = Math.max(0, xx / len);
        pa.setY(k, -Math.pow(t, 1.8) * len * rr(0.42, 0.5) + Math.abs(zz) * 0.35);
      }
      const up = i < 4 ? rr(0.5, 0.9) : rr(-0.15, 0.35);
      pg.rotateZ(up);
      pg.rotateY((i / nF) * Math.PI * 2 + rr(-0.15, 0.15));
      pg.translate(top.x, top.y, top.z);
      pg.computeVertexNormals();
      fg.push(pg);
    }

    const fr = noAO(new THREE.Mesh(mergeGeometries(fg), mat.frond));
    fr.castShadow = true;
    fr.customDepthMaterial = frondDepth;
    g.add(fr);

    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), mat.bark);
    nut.position.copy(top).y -= 0.2;
    g.add(nut);
    root.add(g);
    return g;
  }

  const grassClump = (() => {
    const gs = [];
    for (let i = 0; i < 16; i++) {
      const hh = rr(0.5, 0.95);
      const pg = new THREE.PlaneGeometry(0.035, hh, 1, 4);
      pg.translate(0, hh / 2, 0);
      const pa = pg.attributes.position;
      for (let k = 0; k < pa.count; k++) {
        const t = pa.getY(k) / hh;
        pa.setZ(k, pa.getZ(k) + t * t * 0.28);
      }
      pg.rotateX(rr(-0.15, 0.15));
      pg.rotateY(rr(0, 6.28));
      pg.translate(rr(-0.08, 0.08), 0, rr(-0.08, 0.08));
      gs.push(pg);
    }
    return mergeGeometries(gs);
  })();

  function grassBed(cx, cz, w, d, n, y = 0.3) {
    const im = noAO(new THREE.InstancedMesh(grassClump, mat.blade, n));
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      p.set(cx + rr(-w / 2, w / 2), y, cz + rr(-d / 2, d / 2));
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rr(0, 6.28));
      const k = rr(0.7, 1.3);
      s.set(k, k, k);
      m4.compose(p, q, s);
      im.setMatrixAt(i, m4);
    }
    im.castShadow = true;
    im.receiveShadow = true;
    root.add(im);
  }

  const shrubGeo = canopyGeo(0.55, 0.42, 0.55, 26, 0.7, 0, 0.35, 0);

  function shrubs(list, sm = mat.leafDark) {
    const im = noAO(new THREE.InstancedMesh(shrubGeo, sm, list.length));
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    list.forEach((l, i) => {
      p.set(l[0], l[2] ?? 0, l[1]);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rr(0, 6.28));
      const k = l[3] ?? rr(0.8, 1.3);
      s.set(k, k * rr(0.8, 1.1), k);
      m4.compose(p, q, s);
      im.setMatrixAt(i, m4);
    });
    im.castShadow = true;
    im.customDepthMaterial = leafDepth;
    root.add(im);
  }

  function indoorPlant(x, z, h) {
    lathe(
      [
        [0, 0],
        [0.24, 0],
        [0.3, 0.55],
        [0.27, 0.55],
        [0.21, 0.05],
        [0, 0.05],
      ],
      mat.concreteIn,
      x,
      FL,
      z,
    );
    const g = new THREE.Group();
    g.position.set(x, FL + 0.5, z);
    root.add(g);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, h * 0.8, 6), mat.bark);
    st.position.y = h * 0.4;
    g.add(st);
    const cg = canopyGeo(0.55, h * 0.32, 0.55, 50, 0.5, 0, h * 0.65, 0);
    const c = noAO(new THREE.Mesh(cg, mat.leaf));
    c.castShadow = true;
    c.customDepthMaterial = leafDepth;
    g.add(c);
    blob(x, z, 1, 1);
  }

  return { canopyGeo, tree, palm, grassBed, shrubs, indoorPlant, leafDepth };
}
