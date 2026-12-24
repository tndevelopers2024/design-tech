import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { noAO } from './materials.js';

function worldUV(geometry, w, h, d, ts) {
  const uv = geometry.attributes.uv;
  const sc = [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h],
  ];
  for (let f = 0; f < 6; f++) {
    for (let k = 0; k < 4; k++) {
      const i = f * 4 + k;
      uv.setXY(i, (uv.getX(i) * sc[f][0]) / ts, (uv.getY(i) * sc[f][1]) / ts);
    }
  }
  uv.needsUpdate = true;
}

/** Create architectural primitive builders bound to scene root and textures. */
export function createGeometryHelpers(root, tBlob, mat) {
  const blobMat = new THREE.MeshBasicMaterial({
    map: tBlob,
    transparent: true,
    depthWrite: false,
    opacity: 0.9,
  });

  function bx(x0, x1, y0, y1, z0, z1, m, parent = root, { cast = true, receive = true } = {}) {
    const w = x1 - x0;
    const h = y1 - y0;
    const d = z1 - z0;
    const g = new THREE.BoxGeometry(w, h, d);
    if (m.userData.ts) worldUV(g, w, h, d, m.userData.ts);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  }

  function rb(w, h, d, r, m, x, y, z, parent = root, ry = 0) {
    const mesh = new THREE.Mesh(
      new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * 0.999),
      m,
    );
    mesh.position.set(x, y, z);
    mesh.rotation.y = ry;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function cyl(rt, rbm, h, m, x, y, z, parent = root, seg = 24) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rbm, h, seg), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function lathe(pts, m, x, y, z, parent = root, seg = 32) {
    const mesh = new THREE.Mesh(
      new THREE.LatheGeometry(
        pts.map((p) => new THREE.Vector2(p[0], p[1])),
        seg,
      ),
      m,
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function blob(x, z, w, d, y = 0.325) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), blobMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.renderOrder = 1;
    noAO(mesh);
    root.add(mesh);
    return mesh;
  }

  function glassPane(x0, x1, y0, y1, z, axis = 'z') {
    const mesh = noAO(
      new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(x1 - x0), y1 - y0), mat.glass),
    );
    if (axis === 'z') {
      mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, z);
    } else {
      mesh.rotation.y = Math.PI / 2;
      mesh.position.set(z, (y0 + y1) / 2, (x0 + x1) / 2);
    }
    root.add(mesh);
    return mesh;
  }

  function sheer(x0, x1, z, yb, h = 2.6) {
    const g = new THREE.PlaneGeometry(x1 - x0, h, 60, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      p.setZ(i, Math.sin(p.getX(i) * 9) * 0.045);
    }
    g.computeVertexNormals();
    const mesh = noAO(new THREE.Mesh(g, mat.sheer));
    mesh.position.set((x0 + x1) / 2, yb + h / 2, z);
    root.add(mesh);
    return mesh;
  }

  return { bx, rb, cyl, lathe, blob, glassPane, sheer };
}
