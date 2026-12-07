/**
 * Around the chapel, from the studio's photographs: the entrance landing, the grotto on its
 * pool, the stepped forecourt with planted borders, the two curved ramps with steel
 * railings, two-tone hexagonal paving, a small white building front right, and the
 * compound wall, lamps and power lines on the left.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { plantGround, trunkGeometry } from './planting.js';
import { rr } from '../../utils/random.js';
import { archBand, gridGeometry } from './builders.js';
import { FLOOR, GROTTO } from './form.js';
import { LAMPS, PLATFORM, RAMP, TREES } from './layout.js';

const deg = (a) => (a * Math.PI) / 180;
const smooth = (t) => t * t * (3 - 2 * t);

function box(parent, w, h, d, x, y, z, material, { cast = true } = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function halfDisc(parent, radius, h, z, material) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, h, 64, 1, false, -Math.PI / 2, Math.PI),
    material,
  );
  mesh.position.set(0, h / 2, z);
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Steel railing along a 3D path: top rail, mid rail and posts. */
function railing(parent, points, material, posts = 10) {
  const path = new THREE.CatmullRomCurve3(points);
  for (const [drop, radius] of [
    [0, 0.03],
    [0.45, 0.018],
  ]) {
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(path, Math.max(24, points.length * 3), radius, 8),
      material,
    );
    tube.position.y = -drop;
    tube.castShadow = true;
    parent.add(tube);
  }
  for (let i = 0; i <= posts; i++) {
    const p = path.getPointAt(i / posts);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.95, 8), material);
    post.position.set(p.x, p.y - 0.475, p.z);
    parent.add(post);
  }
}

/** Ground: hexagonal paving, the concrete apron, the entrance landing and platform. */
function buildGround(root, cm, textures) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(105, 105), cm.earth);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  root.add(ground);

  const paving = new THREE.Mesh(new THREE.PlaneGeometry(52, 76), cm.hex);
  textures.hex.repeat.set(52 / 1.7, 76 / 1.7);
  paving.rotation.x = -Math.PI / 2;
  paving.position.set(-1, 0.012, 2);
  paving.receiveShadow = true;
  root.add(paving);

  const apron = new THREE.Mesh(new THREE.CircleGeometry(6.7, 64, Math.PI, Math.PI), cm.paving);
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(0, 0.02, PLATFORM.z);
  apron.receiveShadow = true;
  root.add(apron);

  box(root, 13.6, FLOOR, 5.2, 0, 0, 1.8, cm.paving);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, FLOOR, 48), cm.paving);
  plinth.position.set(GROTTO.x, FLOOR / 2, GROTTO.z);
  plinth.receiveShadow = true;
  root.add(plinth);

  for (let step = 0; step < 3; step++) {
    halfDisc(
      root,
      PLATFORM.radius + (1 - step) * PLATFORM.step,
      ((step + 1) * FLOOR) / 3,
      PLATFORM.z,
      cm.paving,
    );
  }
}

/** The two curved ramps with railings on both edges. */
function buildRamps(root, cm) {
  const { inner, outer, from, to } = RAMP;
  for (const side of [-1, 1]) {
    const at = (u, r, out) => {
      const a = deg(from + (to - from) * u);
      return out.set(side * r * Math.sin(a), FLOOR * smooth(u) + 0.02, GROTTO.z + r * Math.cos(a));
    };
    const deck = new THREE.Mesh(
      gridGeometry(40, 2, (u, v, out) => at(u, inner + (outer - inner) * v, out)),
      cm.paving,
    );
    deck.receiveShadow = true;
    root.add(deck);
    for (const r of [inner, outer]) {
      const skirt = gridGeometry(40, 1, (u, v, out) => {
        at(u, r, out);
        out.y *= v;
      });
      root.add(new THREE.Mesh(skirt, cm.paving));
      if (r === inner) continue;
      const edge = r - 0.1;
      const points = [];
      for (let i = 0; i <= 30; i++)
        points.push(at(i / 30, edge, new THREE.Vector3()).add(new THREE.Vector3(0, 0.95, 0)));
      railing(root, points, cm.steel, 14);
    }
  }
}

/** Curved stone beds flank the open central stair. Each leaf bends away from its crown. */
function buildBorders(root, cm) {
  const leaves = [];
  for (const side of [-1, 1]) {
    const start = side === 1 ? 0.61 : -1.56;
    const bed = new THREE.Mesh(
      new THREE.CylinderGeometry(4.7, 4.7, 0.57, 48, 1, false, start, 0.95),
      cm.paving,
    );
    bed.position.set(0, 0.285, PLATFORM.z);
    bed.castShadow = bed.receiveShadow = true;
    root.add(bed);
    for (let i = 0; i < 65; i++) {
      const a = start + rr(0.04, 0.91);
      const radius = rr(3.1, 4.55);
      const origin = new THREE.Vector3(
        radius * Math.sin(a),
        0.56,
        PLATFORM.z + radius * Math.cos(a),
      );
      for (let j = 0; j < 20; j++) {
        const angle = rr(0, Math.PI * 2);
        const reach = rr(0.12, 0.47);
        const height = rr(0.32, 0.68);
        const color = new THREE.Color().setHSL(rr(0.19, 0.29), rr(0.42, 0.72), rr(0.07, 0.24));
        const matrix = new THREE.Matrix4().makeRotationY(angle);
        matrix.scale(new THREE.Vector3(rr(0.65, 1.2), height, reach));
        leaves.push({ matrix: matrix.setPosition(origin), color });
      }
    }
  }
  const blade = gridGeometry(6, 2, (u, v, out) => {
    const width = 0.044 * (1 - u ** 2);
    out.set((2 * v - 1) * width, u - 0.46 * u ** 3 + (v === 0.5 ? width * 0.35 : 0), u ** 1.6);
  });
  const colors = [];
  for (let i = 0; i < blade.attributes.uv.count; i++) {
    const light = 0.13 + 0.87 * blade.attributes.uv.getX(i);
    colors.push(light, light, light);
  }
  blade.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const plants = new THREE.InstancedMesh(
    blade,
    new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      vertexColors: true,
      roughness: 0.62,
    }),
    leaves.length,
  );
  leaves.forEach(({ matrix, color }, i) => {
    plants.setMatrixAt(i, matrix);
    plants.setColorAt(i, color);
  });
  plants.castShadow = plants.receiveShadow = true;
  root.add(plants);
}

/** The grotto: the smallest parabolic shell, black granite outside, dark stone inside. */
function buildGrotto(root, cm, materials) {
  const { halfWidth: W, height: H, depth: D } = GROTTO;
  const lean = 0.1;
  const group = new THREE.Group();
  group.position.set(GROTTO.x, FLOOR, GROTTO.z);
  group.rotation.y = GROTTO.turn;
  root.add(group);

  // Half of an elliptic paraboloid: a parabolic arch at the front closing to a dome behind.
  const shell = (inset) =>
    gridGeometry(48, 40, (u, v, out) => {
      const psi = Math.PI * u;
      const xi = Math.sin((v * Math.PI) / 2);
      const y = (H - inset) * (1 - xi * xi);
      out.set((W - inset) * xi * Math.cos(psi), y, -(D - inset) * xi * Math.sin(psi) + lean * y);
    });
  for (const [inset, material] of [
    [0, cm.granite],
    [0.16, cm.granite],
  ]) {
    const mesh = new THREE.Mesh(shell(inset), material);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  const rim = new THREE.Mesh(
    archBand({
      halfWidth: W,
      height: H,
      power: 2,
      outer: 0.1,
      inner: 0.3,
      back: -0.3,
      front: 0.05,
      lean,
      base: 0,
    }),
    cm.white,
  );
  rim.castShadow = rim.receiveShadow = true;
  group.add(rim);

  // Tiered pool of blue mosaic in front of the statue.
  const half = (r, h, material) => {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, h, 48, 1, false, -Math.PI / 2, Math.PI),
      material,
    );
    mesh.position.set(0, h / 2, 0.05);
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  half(2.25, 0.4, cm.paving);
  half(2.0, 0.42, cm.blueTile);
  half(1.4, 0.7, cm.blueTile);
  for (const [r, y] of [
    [1.92, 0.424],
    [1.32, 0.704],
  ]) {
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(r, 48, Math.PI, Math.PI),
      materials.mat.water,
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, y, 0.05);
    water.userData.noAO = true;
    group.add(water);
  }

  buildStatue(group, cm);
}

/** Mary on her pedestal at the back of the grotto, simplified. */
function buildStatue(group, cm) {
  const statue = new THREE.Group();
  statue.position.set(0, 0, -1.05);
  group.add(statue);
  const pedestal = (points, material) => {
    const mesh = new THREE.Mesh(
      new THREE.LatheGeometry(
        points.map(([r, h]) => new THREE.Vector2(r, h)),
        40,
      ),
      material,
    );
    mesh.castShadow = true;
    statue.add(mesh);
  };
  pedestal(
    [
      [0, 0],
      [0.34, 0],
      [0.34, 0.12],
      [0.24, 0.2],
      [0.2, 0.62],
      [0.32, 0.72],
      [0.32, 0.8],
      [0, 0.8],
    ],
    cm.stoneLight,
  );
  // Fit the photographed statue to a tapered, pleated volume. Project the
  // front colours across each horizontal section, with the seam at the back.
  const profile = [0.23, 0.21, 0.19, 0.19, 0.19, 0.2, 0.2, 0.18, 0.12, 0.09, 0.025];
  const figure = gridGeometry(80, 64, (u, v, out) => {
    const angle = (u - 0.5) * Math.PI * 2;
    const row = Math.min(9, Math.floor(v * 10));
    const radius = THREE.MathUtils.lerp(profile[row], profile[row + 1], v * 10 - row);
    const fold = 1 + 0.08 * (1 - v) * Math.sin(angle * 14 + v * 2);
    const face = Math.exp(-((v - 0.91) ** 2) / 0.0018);
    const arms = Math.exp(-((v - 0.71) ** 2) / 0.008);
    out.set(
      radius * fold * Math.sin(angle),
      0.8 + v * 1.55,
      radius * fold * Math.cos(angle) +
        (0.045 * face + 0.085 * arms) * Math.max(0, Math.cos(angle)),
    );
  });
  const uv = figure.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const angle = (uv.getX(i) - 0.5) * Math.PI * 2;
    uv.setX(i, Math.cos(angle) >= 0 ? 0.5 + 0.48 * Math.sin(angle) : 0.96);
  }
  const sculpture = new THREE.Mesh(figure, cm.figure);
  sculpture.castShadow = sculpture.receiveShadow = true;
  statue.add(sculpture);
}

/** A small white building with a lit eave, front right (as in the night photograph). */
function buildKiosk(root, cm) {
  box(root, 3.6, 3.0, 3.2, 12.5, 0, 17, cm.white);
  box(root, 4.4, 0.18, 4.0, 12.5, 3.0, 17, cm.white);
  box(root, 4.4, 0.06, 0.06, 12.5, 2.96, 19.02, cm.led, { cast: false });
}

/** Compound wall, street lamps and power poles with sagging lines along the left. */
function buildLeftEdge(root, cm) {
  box(root, 0.25, 1.7, 64, -27, 0, -2, cm.cream);
  for (let z = -32; z <= 28; z += 6) box(root, 0.45, 2.0, 0.45, -27, 0, z, cm.cream);
  for (const [x, z] of LAMPS) {
    box(root, 0.12, 6.5, 0.12, x, 0, z, cm.pole);
    box(root, 0.9, 0.12, 0.25, x + 0.4, 6.4, z, cm.pole);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), cm.led);
    lamp.position.set(x + 0.8, 6.3, z);
    root.add(lamp);
  }
  const poles = [
    [-23, 30],
    [-30, 14],
    [-34, -4],
  ];
  for (const [x, z] of poles) {
    box(root, 0.22, 9, 0.22, x, 0, z, cm.pole);
    box(root, 1.6, 0.12, 0.12, x, 8.4, z, cm.pole);
  }
  for (let i = 0; i < poles.length - 1; i++) {
    for (const dx of [-0.7, 0, 0.7]) {
      const [ax, az] = poles[i];
      const [bx, bz] = poles[i + 1];
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(ax + dx, 8.5, az),
        new THREE.Vector3((ax + bx) / 2 + dx, 7.6, (az + bz) / 2),
        new THREE.Vector3(bx + dx, 8.5, bz),
      );
      root.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.012, 4), cm.pole));
    }
  }
}

// Instance the same branching crown at different scales and orientations.
function buildTrees(root, vegetation, bark, leaves, helpers) {
  const crown = vegetation.canopyGeo(2.7, 2.1, 2.7, 170, 1.25, 0, 0, 0);
  const crowns = new THREE.InstancedMesh(crown, leaves, TREES.length * 6);
  const limbs = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.35, 1, 1, 10),
    bark,
    TREES.length * 6,
  );
  const up = new THREE.Vector3(0, 1, 0);
  const dummy = new THREE.Object3D();
  const trunks = [];
  let limb = 0;
  let cluster = 0;
  function branch(from, to, radius) {
    const axis = to.clone().sub(from);
    dummy.position.lerpVectors(from, to, 0.5);
    dummy.scale.set(radius, axis.length(), radius);
    dummy.quaternion.setFromUnitVectors(up, axis.normalize());
    dummy.updateMatrix();
    limbs.setMatrixAt(limb++, dummy.matrix);
  }
  for (const [x, z] of TREES) {
    const height = rr(7, 14);
    const fork = new THREE.Vector3(x + rr(-0.6, 0.6), height * rr(0.28, 0.46), z);
    trunks.push(trunkGeometry(x, z, fork, height * 0.029));
    helpers.blob(x, z, 12, 10, 0.03);
    for (let i = 0; i < 6; i++) {
      const angle = i * 1.26 + rr(-0.25, 0.25);
      const radius = i === 5 ? 0 : rr(1.5, 3.2);
      const tip = new THREE.Vector3(
        x + radius * Math.cos(angle),
        height * (i === 5 ? 1 : rr(0.59, 0.89)),
        z + radius * Math.sin(angle),
      );
      branch(fork, tip, height * 0.011);
      dummy.position.copy(tip);
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(rr(0.8, 1.45), rr(0.85, 1.4), rr(0.9, 1.3));
      dummy.updateMatrix();
      crowns.setColorAt(cluster, new THREE.Color().setHSL(rr(0.17, 0.27), 0.25, rr(0.64, 0.94)));
      crowns.setMatrixAt(cluster++, dummy.matrix);
    }
  }
  crowns.castShadow = crowns.receiveShadow = limbs.castShadow = limbs.receiveShadow = true;
  const stems = new THREE.Mesh(mergeGeometries(trunks), bark);
  stems.castShadow = stems.receiveShadow = true;
  root.add(stems, limbs, crowns);
}

export function buildSite({ root, cm, textures, materials, vegetation, helpers }) {
  const bark = new THREE.MeshStandardMaterial({
    map: textures.bark,
    bumpMap: textures.bark,
    bumpScale: 0.022,
    roughness: 1,
  });
  bark.userData.envI = 0.18;
  materials.envMats.push(bark);
  // Surrounding compound, with a break along the approach to the chapel.
  for (const side of [-1, 1]) {
    box(root, 7, 6, 32, side * 32, 0, -11, cm.cream);
    for (const y of [2.6, 5.6]) box(root, 0.9, 0.16, 32, side * 28.3, y, -11, cm.white);
    for (let z = -24; z <= 2; z += 4) {
      for (const y of [1, 4]) {
        box(root, 0.12, 1.45, 2, side * 28.5, y, z, cm.darkGlass);
        box(root, 0.2, 1.45, 0.06, side * 28.47, y, z, cm.alu);
        box(root, 0.35, 0.09, 2.2, side * 28.45, y, z, cm.white);
      }
    }
  }
  buildTrees(root, vegetation, bark, materials.mat.leaf, helpers);
  helpers.blob(0, -7, 19, 40, 0.032);
  helpers.blob(0, GROTTO.z, 8, 6, FLOOR + 0.002);
  buildGround(root, cm, textures);
  buildRamps(root, cm);
  buildBorders(root, cm);
  buildGrotto(root, cm, materials);
  buildKiosk(root, cm);
  buildLeftEdge(root, cm);
  plantGround(root, textures, materials.envMats);

  // Keep stone grain at a consistent metre scale across ramps, risers and landings.
  root.traverse((mesh) => {
    if (mesh.material !== cm.paving) return;
    const { position, normal, uv } = mesh.geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      const z = position.getZ(i);
      if (Math.abs(normal.getY(i)) > 0.5) uv.setXY(i, x, z);
      else uv.setXY(i, Math.abs(normal.getX(i)) > 0.7 ? z : x, y);
    }
  });
}
