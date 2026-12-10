/**
 * Inside the chapel, from the studio's photographs: polished cream marble floor, a black
 * granite altar with a heart emblem, the monstrance between two kneeling angels, a painted
 * landscape wall behind the altar, woven cane stools, and small downlights along both sides
 * of the vault.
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

/** Add a shadowed mesh at a position. */
function part(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const lathe = (profile, segments) =>
  new THREE.LatheGeometry(
    profile.map(([r, h]) => new THREE.Vector2(r, h)),
    segments,
  );

const tube = (points, radius) =>
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z))),
    32,
    radius,
    10,
  );

/** A kneeling angel in a white robe, wings raised, holding a lamp. Faces +z, 0.62 m tall. */
function buildAngel(cm, gold) {
  const angel = new THREE.Group();
  const ball = (material, x, y, z, width, height, depth) => {
    const mesh = part(angel, new THREE.SphereGeometry(1, 24, 18), material, x, y, z);
    mesh.scale.set(width, height, depth);
    return mesh;
  };

  // Robe: deep folds, pooling forward over the knees.
  const robe = lathe(
    [
      [0, 0],
      [0.155, 0],
      [0.14, 0.05],
      [0.1, 0.17],
      [0.063, 0.27],
      [0.072, 0.35],
      [0.074, 0.39],
      [0.052, 0.425],
      [0.022, 0.445],
      [0, 0.445],
    ],
    96,
  );
  const vertices = robe.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const z = vertices.getZ(i);
    const low = Math.max(0, 1 - y / 0.27);
    const fold = 1 + (0.03 + 0.12 * low) * Math.sin(13 * Math.atan2(x, z) + y * 9);
    vertices.setXYZ(i, x * fold, y, z * fold * 0.9 + 0.085 * low ** 2);
  }
  robe.computeVertexNormals();
  part(angel, robe, cm.robe);
  for (const [radius, y] of [
    [0.066, 0.272],
    [0.031, 0.438],
  ]) {
    part(angel, new THREE.TorusGeometry(radius, 0.006, 8, 32), gold, 0, y).rotation.x = Math.PI / 2;
  }

  // Sculpted Carrara-alabaster head bowed gently in prayer, with draped hair/veil and halo.
  const marble = cm.robe;
  part(angel, new THREE.CylinderGeometry(0.018, 0.022, 0.04, 16), marble, 0, 0.455, 0.004);
  const head = ball(marble, 0, 0.512, 0.014, 0.041, 0.052, 0.044);
  head.rotation.x = 0.16;
  // Sculpted veil/hair framing the face in matching alabaster.
  ball(marble, 0, 0.525, -0.004, 0.049, 0.052, 0.05);
  ball(marble, 0, 0.476, -0.032, 0.045, 0.072, 0.026);
  for (const side of [-1, 1]) ball(marble, side * 0.036, 0.486, 0.002, 0.016, 0.054, 0.022);
  // Delicate gilded halo tilted behind the head.
  const halo = part(angel, new THREE.TorusGeometry(0.068, 0.0045, 10, 40), gold, 0, 0.545, -0.028);
  halo.rotation.x = 0.22;

  // Arms brought together in prayer, holding a small brass sanctuary lamp.
  for (const side of [-1, 1]) {
    const arm = [
      [side * 0.062, 0.39, 0],
      [side * 0.092, 0.305, 0.04],
      [side * 0.062, 0.31, 0.092],
      [side * 0.022, 0.343, 0.122],
    ];
    part(angel, tube(arm, 0.025), marble);
    ball(marble, side * 0.017, 0.35, 0.133, 0.013, 0.02, 0.019);

    // Wing: a painted plane bent back, hinged at the shoulder.
    const wing = new THREE.PlaneGeometry(0.4, 0.6, 12, 4);
    wing.translate(-0.112, -0.12, 0);
    const points = wing.attributes.position;
    for (let i = 0; i < points.count; i++) points.setZ(i, -0.9 * points.getX(i) ** 2);
    wing.computeVertexNormals();
    const mesh = part(angel, wing, cm.wing, side * 0.025, 0.4, -0.062);
    mesh.scale.x = -side;
    mesh.rotation.y = side * 0.55;
  }
  part(
    angel,
    lathe(
      [
        [0, 0],
        [0.012, 0],
        [0.006, 0.02],
        [0.024, 0.04],
        [0, 0.04],
      ],
      20,
    ),
    gold,
    0,
    0.352,
    0.138,
  );
  const flame = part(angel, new THREE.SphereGeometry(0.012, 12, 10), cm.flame, 0, 0.408, 0.138);
  flame.scale.y = 1.9;
  flame.userData.noAO = true;
  flame.castShadow = false;
  return angel;
}

/** The monstrance: a white and gold sunburst on a tall gold stand, a cross above. */
function buildMonstrance(cm, gold) {
  const monstrance = new THREE.Group();
  part(
    monstrance,
    lathe(
      [
        [0, 0],
        [0.15, 0],
        [0.14, 0.025],
        [0.07, 0.05],
        [0.03, 0.1],
        [0.024, 0.2],
        [0.05, 0.235],
        [0.024, 0.27],
        [0.018, 0.38],
        [0.04, 0.42],
        [0, 0.43],
      ],
      40,
    ),
    gold,
  );
  const sun = new THREE.Group();
  sun.position.y = 0.67;
  monstrance.add(sun);
  part(sun, new THREE.CircleGeometry(0.25, 64), cm.monstrance, 0, 0, 0.012);
  part(sun, new THREE.CylinderGeometry(0.25, 0.25, 0.02, 64), gold).rotation.x = Math.PI / 2;
  part(sun, new THREE.TorusGeometry(0.25, 0.014, 12, 64), gold, 0, 0, 0.01);
  part(sun, new THREE.TorusGeometry(0.115, 0.008, 10, 48), gold, 0, 0, 0.014);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const major = i % 2 === 0;
    const len = major ? 0.095 : 0.055;
    const rad = major ? 0.018 : 0.012;
    const tip = part(
      sun,
      new THREE.ConeGeometry(rad, len, 6),
      gold,
      Math.sin(a) * (0.255 + len * 0.42),
      Math.cos(a) * (0.255 + len * 0.42),
    );
    tip.rotation.z = -a;
  }
  part(sun, new THREE.BoxGeometry(0.024, 0.15, 0.024), gold, 0, 0.37);
  part(sun, new THREE.BoxGeometry(0.1, 0.024, 0.024), gold, 0, 0.395);
  for (const [x, y] of [
    [-0.052, 0.395],
    [0.052, 0.395],
    [0, 0.448],
  ]) {
    part(sun, new THREE.SphereGeometry(0.017, 12, 8), gold, x, y);
  }
  return monstrance;
}

function buildAltar(root, cm, materials) {
  const gold = materials.mat.brass;
  const stone = cm.altarGranite;
  const group = new THREE.Group();
  group.position.set(0, FLOOR, ALTAR_Z);
  root.add(group);
  const box = (w, h, d, x, y, z, material = stone) =>
    part(group, new THREE.BoxGeometry(w, h, d), material, x, y + h / 2, z);

  // Step, then the altar table with its mouldings; its top is 0.99 m above the floor.
  const top = 0.99;
  box(3.0, 0.14, 1.9, 0, 0, 0, cm.altarStep);
  box(2.04, 0.1, 0.84, 0, 0.14, -0.03);
  box(1.88, 0.66, 0.7, 0, 0.24, -0.05);
  box(1.96, 0.035, 0.76, 0, 0.24, -0.04);
  box(1.96, 0.04, 0.76, 0, 0.86, -0.04);
  box(2.18, 0.09, 0.94, 0, 0.9, 0);
  // Fluted pilasters at each end of the front, and a framed panel between them.
  for (const side of [-1, 1]) {
    for (const x of [0.56, 0.68, 0.8]) {
      part(group, new THREE.CylinderGeometry(0.042, 0.042, 0.585, 20), stone, side * x, 0.567, 0.3);
    }
    box(0.025, 0.5, 0.02, side * 0.38, 0.31, 0.31);
  }
  box(0.785, 0.025, 0.02, 0, 0.31, 0.31);
  box(0.785, 0.025, 0.02, 0, 0.785, 0.31);

  // The black heart, edged in silver.
  const heart = new THREE.ExtrudeGeometry(heartShape(0.14), {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.012,
    bevelSegments: 4,
  });
  part(group, heart, stone, 0, 0.565, 0.315);
  const outline = heartShape(0.155)
    .getPoints(40)
    .map((p) => [p.x, p.y + 0.565, 0.336]);
  part(group, tube(outline, 0.006), cm.steel);
  // A small gold flame rising from the heart.
  part(group, new THREE.SphereGeometry(0.022, 12, 10), gold, 0, 0.655, 0.34).scale.y = 1.7;

  // White linen over the middle of the table, falling a little over the front with a gold trim.
  box(0.74, 0.012, 0.95, 0, top, 0.004, cm.linen);
  box(0.74, 0.1, 0.008, 0, top - 0.088, 0.478, cm.linen);
  box(0.742, 0.01, 0.01, 0, top - 0.132, 0.479, gold);

  const monstrance = buildMonstrance(cm, gold);
  monstrance.position.set(0, top + 0.012, 0);
  group.add(monstrance);

  // Two angels, turned towards the monstrance, and a slim lamp stand at each front corner.
  for (const side of [-1, 1]) {
    const angel = buildAngel(cm, gold);
    angel.position.set(side * 0.74, top, -0.02);
    angel.rotation.y = -side * 0.8;
    angel.scale.setScalar(1.08);
    group.add(angel);
    part(
      group,
      new THREE.CylinderGeometry(0.016, 0.016, 1.1, 12),
      cm.steel,
      side * 1.22,
      0.69,
      0.5,
    );
    part(group, new THREE.CylinderGeometry(0.09, 0.1, 0.03, 24), cm.steel, side * 1.22, 0.155, 0.5);
    part(group, new THREE.SphereGeometry(0.032, 16, 12), cm.steel, side * 1.22, 1.25, 0.5);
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

/** Woven cane stools scattered across the floor. */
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
