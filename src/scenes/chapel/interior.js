/**
 * Inside the chapel, from the studio's photographs: polished cream marble floor, a maroon
 * granite altar with a heart emblem, the gold monstrance between two kneeling angels, a
 * painted landscape wall behind the altar, woven cane stools and wooden chairs, and small
 * downlights along both sides of the vault.
 */
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { archCurve } from './builders.js';
import { FLOOR, POWER, SHELL, halfWidth, ridge, sAt, vaultX, zAt } from './form.js';

export const ALTAR_Z = -15.2;
const BACKDROP_Z = ALTAR_Z - 1.5;

/** Flat polygon at height y from [x, z] points. */
function floorPolygon(points, y, material) {
  const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
  const geometry = new THREE.ShapeGeometry(shape, 1);
  geometry.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = y;
  mesh.receiveShadow = true;
  return mesh;
}

/** Footprint of the vault at floor level, grown by `grow` metres. */
export function footprint(grow = 0, steps = 60) {
  const right = [];
  for (let i = 0; i <= steps; i++) {
    const s = i / steps;
    right.push([Math.max(0, halfWidth(s) + grow), zAt(s, 0)]);
  }
  const left = right.map(([x, z]) => [-x, z]).reverse();
  return [...right, ...left];
}

function heartShape(size) {
  const s = size;
  const shape = new THREE.Shape();
  shape.moveTo(0, -s);
  shape.bezierCurveTo(-s * 1.2, -s * 0.2, -s * 0.9, s * 0.8, 0, s * 0.35);
  shape.bezierCurveTo(s * 0.9, s * 0.8, s * 1.2, -s * 0.2, 0, -s);
  return shape;
}

function buildAltar(root, cm, materials) {
  const { mat } = materials;
  const group = new THREE.Group();
  group.position.set(0, FLOOR, ALTAR_Z);
  root.add(group);
  const box = (w, h, d, x, y, z, material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  // Step and altar table of polished maroon granite, with columns along the front.
  box(3.0, 0.16, 1.9, 0, 0, 0, cm.altarGranite);
  box(1.9, 0.78, 0.7, 0, 0.16, -0.05, cm.altarGranite);
  box(2.1, 0.1, 0.92, 0, 0.94, 0, cm.altarGranite);
  for (const x of [-0.9, -0.3, 0.3, 0.9]) {
    const column = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.78, 16),
      cm.altarGranite,
    );
    column.position.set(x, 0.55, 0.36);
    group.add(column);
  }
  const heart = new THREE.Mesh(
    new THREE.ExtrudeGeometry(heartShape(0.09), { depth: 0.02, bevelEnabled: false }),
    cm.heart,
  );
  heart.position.set(0, 0.55, 0.31);
  group.add(heart);

  // Monstrance: a gold sunburst on a stand, with a cross above.
  const monstrance = new THREE.Group();
  monstrance.position.set(0, 1.04, 0);
  group.add(monstrance);
  monstrance.add(
    new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          [0, 0],
          [0.12, 0],
          [0.1, 0.03],
          [0.025, 0.08],
          [0.02, 0.32],
          [0, 0.32],
        ].map(([r, h]) => new THREE.Vector2(r, h)),
        24,
      ),
      mat.brass,
    ),
  );
  const sun = new THREE.Group();
  sun.position.y = 0.52;
  monstrance.add(sun);
  sun.add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 10, 32), mat.brass));
  sun.add(new THREE.Mesh(new THREE.CircleGeometry(0.085, 24), cm.host));
  for (let i = 0; i < 24; i++) {
    const ray = new THREE.Mesh(new THREE.BoxGeometry(0.012, i % 2 ? 0.16 : 0.24, 0.01), mat.brass);
    const a = (i / 24) * Math.PI * 2;
    const r = 0.11 + (i % 2 ? 0.08 : 0.12);
    ray.position.set(Math.sin(a) * r, Math.cos(a) * r, 0);
    ray.rotation.z = -a;
    sun.add(ray);
  }
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.02), mat.brass);
  crossV.position.y = 0.32;
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, 0.02), mat.brass);
  crossH.position.y = 0.34;
  sun.add(crossV, crossH);

  // Two kneeling angels in white, turned towards the monstrance.
  for (const side of [-1, 1]) {
    const angel = new THREE.Group();
    angel.position.set(side * 0.62, 1.04, 0.05);
    angel.rotation.y = -side * 1.12;
    group.add(angel);
    const porcelain = cm.statueWhite;
    const oval = (x, y, z, width, height, depth) => {
      const part = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), porcelain);
      part.position.set(x, y, z);
      part.scale.set(width, height, depth);
      part.castShadow = part.receiveShadow = true;
      angel.add(part);
      return part;
    };
    // Fluted robes spread over the knees. The head bows towards clasped hands.
    const robe = new THREE.LatheGeometry(
      [
        [0, 0],
        [0.11, 0],
        [0.095, 0.12],
        [0.055, 0.24],
        [0.07, 0.35],
        [0.025, 0.39],
        [0, 0.4],
      ].map(([r, h]) => new THREE.Vector2(r, h)),
      64,
    );
    const vertices = robe.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i);
      const y = vertices.getY(i);
      const z = vertices.getZ(i);
      const fold = 1 + 0.11 * Math.sin(12 * Math.atan2(x, z) + y * 4);
      vertices.setXYZ(i, x * fold, y, z * fold + 0.045 * (1 - y / 0.4) ** 3);
    }
    robe.computeVertexNormals();
    const body = new THREE.Mesh(robe, porcelain);
    body.castShadow = body.receiveShadow = true;
    angel.add(body);
    oval(0, 0.42, 0.027, 0.046, 0.061, 0.049).rotation.x = 0.36;
    oval(0, 0.421, 0.074, 0.009, 0.013, 0.009);
    oval(0, 0.448, 0.012, 0.052, 0.048, 0.051);
    for (const wing of [-1, 1]) {
      oval(wing * 0.064, 0.303, 0.032, 0.029, 0.075, 0.028).rotation.x = -0.48;
      const sleeve = oval(wing * 0.036, 0.302, 0.089, 0.021, 0.075, 0.022);
      sleeve.rotation.set(0.78, 0, wing * 0.43);
      oval(wing * 0.008, 0.365, 0.132, 0.009, 0.033, 0.014);
      for (let feather = 0; feather < 8; feather++) {
        const plume = oval(
          wing * (0.048 + feather * 0.008),
          0.33 + feather * 0.015,
          -0.085 - feather * 0.009,
          0.013,
          0.108 + feather * 0.004,
          0.024,
        );
        plume.rotation.set(-0.38, 0, -wing * 0.26);
      }
    }
  }

  for (const x of [-0.85, 0.85]) {
    box(0.05, 0.3, 0.05, x, 1.04, 0.2, cm.statueWhite);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), cm.flame);
    flame.scale.y = 1.8;
    flame.position.set(x, 1.37, 0.2);
    flame.userData.noAO = true;
    group.add(flame);
  }
}

/** The painted landscape wall behind the altar, closing the nave. */
function buildBackdrop(root, cm) {
  const s = sAt(BACKDROP_Z, 0);
  const points = archCurve(halfWidth(s) - SHELL + 0.06, ridge(s) - SHELL + 0.06, POWER).map((p) => [
    p.x,
    p.y,
  ]);
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const geometry = new THREE.ShapeGeometry(shape, 1);
  const box = new THREE.Box2().setFromPoints(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    position.setXYZ(i, x, FLOOR + y, BACKDROP_Z);
    uv.setXY(
      i,
      (x - box.min.x) / (box.max.x - box.min.x),
      (y - box.min.y) / (box.max.y - box.min.y),
    );
  }
  geometry.computeVertexNormals();
  const wall = new THREE.Mesh(geometry, cm.backdrop);
  wall.receiveShadow = true;
  root.add(wall);
}

/** Woven cane stools scattered across the floor, and wooden chairs facing the altar. */
function buildSeats(root, cm, helpers) {
  const stool = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.19, 0],
      [0.19, 0.04],
      [0.12, 0.22],
      [0.18, 0.41],
      [0.19, 0.44],
      [0, 0.44],
    ].map(([r, h]) => new THREE.Vector2(r, h)),
    20,
  );
  const spots = [
    [-2.2, -3.2],
    [1.9, -4.6],
    [-1.1, -7.4],
    [2.4, -8.6],
    [-2.6, -10.2],
    [0.9, -11.6],
    [-1.6, -12.9],
    [2.6, -12.4],
  ];
  const stools = new THREE.InstancedMesh(stool, cm.cane, spots.length);
  const m = new THREE.Matrix4();
  spots.forEach(([x, z], i) => stools.setMatrixAt(i, m.makeTranslation(x, FLOOR, z)));
  stools.castShadow = stools.receiveShadow = true;
  root.add(stools);
  for (const [x, z] of spots) helpers.blob(x, z, 1.1, 1.1, FLOOR + 0.009);

  const wood = cm.wood;
  for (const x of [-1.9, -0.7, 0.7, 1.9]) {
    const chair = new THREE.Group();
    chair.position.set(x, FLOOR, ALTAR_Z + 3.0);
    root.add(chair);
    const part = (w, h, d, px, py, pz) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood);
      mesh.position.set(px, py, pz);
      mesh.castShadow = true;
      chair.add(mesh);
    };
    part(0.46, 0.05, 0.44, 0, 0.45, 0);
    part(0.46, 0.42, 0.04, 0, 0.68, 0.2);
    for (const lx of [-0.2, 0.2]) {
      for (const lz of [-0.19, 0.19]) part(0.04, 0.45, 0.04, lx, 0.225, lz);
    }
  }
}

/** Small downlights set into both sides of the vault, as in the photographs. */
function buildDownlights(root, cm) {
  const disc = new THREE.CircleGeometry(0.06, 12);
  const y = 3.3;
  const items = [];
  for (let z = -2.5; z > -15; z -= 2.4) {
    for (const side of [-1, 1]) {
      const x = side * (vaultX(z, y, SHELL) - 0.02);
      items.push(new THREE.Vector3(x, FLOOR + y, z));
    }
  }
  const lights = new THREE.InstancedMesh(disc, cm.downlight, items.length);
  const dummy = new THREE.Object3D();
  items.forEach((p, i) => {
    dummy.position.copy(p);
    dummy.lookAt(0, FLOOR + 0.5, p.z);
    dummy.updateMatrix();
    lights.setMatrixAt(i, dummy.matrix);
  });
  lights.userData.noAO = true;
  root.add(lights);
}

export function buildInterior({ root, cm, materials, helpers }) {
  // A low-resolution planar reflection over the marble picks up the real
  // entrance, stools and windows as the visitor turns back towards the plaza.
  const outline = footprint(-SHELL - 0.03).map(([x, z]) => new THREE.Vector2(x, -z));
  const reflection = new Reflector(new THREE.ShapeGeometry(new THREE.Shape(outline)), {
    textureWidth: 384,
    textureHeight: 384,
    clipBias: 0.001,
    color: 0xbcbcbc,
    multisample: 0,
  });
  reflection.rotation.x = -Math.PI / 2;
  reflection.position.y = FLOOR + 0.006;
  reflection.material.transparent = true;
  reflection.material.depthWrite = false;
  reflection.material.fragmentShader = reflection.material.fragmentShader.replace(
    '#include <tonemapping_fragment>',
    'gl_FragColor.a = 0.29;\n#include <tonemapping_fragment>',
  );
  reflection.userData.noAO = true;
  root.add(reflection);
  root.add(floorPolygon(footprint(-SHELL - 0.02), FLOOR + 0.004, cm.floor));
  root.add(
    floorPolygon(
      [
        [-2.9, -0.2],
        [2.9, -0.2],
        [2.9, 0.75],
        [-2.9, 0.75],
      ],
      FLOOR + 0.004,
      cm.floor,
    ),
  );
  buildAltar(root, cm, materials);
  buildBackdrop(root, cm);
  buildSeats(root, cm, helpers);
  helpers.blob(0, ALTAR_Z, 6, 4, FLOOR + 0.009);
  buildDownlights(root, cm);

  // Warm lamps along the nave and a light on the altar.
  const { registerLight } = materials;
  for (const [z, y, intensity] of [
    [-2.5, 5.6, 46],
    [-8.5, 5.0, 40],
    [-13.5, 4.2, 30],
  ]) {
    const lamp = registerLight(new THREE.PointLight(0xffd9a8, intensity, 14, 2), 'interior');
    lamp.position.set(0, FLOOR + y, z);
    root.add(lamp);
  }
  const altarLight = registerLight(new THREE.SpotLight(0xffe2b8, 60, 12, 0.5, 0.6, 2), 'interior');
  altarLight.castShadow = true;
  altarLight.shadow.mapSize.set(1024, 1024);
  altarLight.shadow.normalBias = 0.004;
  altarLight.position.set(0, FLOOR + 4.0, ALTAR_Z + 4.5);
  altarLight.target.position.set(0, FLOOR + 1.2, ALTAR_Z);
  root.add(altarLight, altarLight.target);
  return reflection;
}
