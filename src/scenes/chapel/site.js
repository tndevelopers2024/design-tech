/**
 * Around the chapel, from the studio's photographs: the entrance landing, the grotto on its
 * pool, the stepped forecourt with planted borders, the two curved ramps with steel
 * railings, two-tone hexagonal paving, a small white building front right, and the
 * compound wall, lamps and power lines on the left.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { plantGround, trunkGeometry, tuftGeometry } from './planting.js';
import { rr } from '../../utils/random.js';
import { archBand, gridGeometry } from './builders.js';
import { canvasTex } from '../../engine/textures.js';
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

/** Curved stone beds flank the open central stair. Filled with turf, grass tufts, and shrubs. */
function buildBorders(root, cm, textures, envMats) {
  const turfMat = new THREE.MeshStandardMaterial({
    map: textures.turf,
    emissiveMap: textures.turf,
    emissive: 0x3b4d27,
    bumpMap: textures.turf,
    bumpScale: 0.02,
    color: 0x7c9b52,
    roughness: 0.95,
  });
  turfMat.userData.envI = 0.2;
  envMats.push(turfMat);

  const leaves = [];
  const tufts = [];
  for (const side of [-1, 1]) {
    const start = side === 1 ? 0.61 : -1.56;
    const bed = new THREE.Mesh(
      new THREE.CylinderGeometry(4.7, 4.7, 0.57, 48, 1, false, start, 0.95),
      cm.paving,
    );
    bed.position.set(0, 0.285, PLATFORM.z);
    bed.castShadow = bed.receiveShadow = true;
    root.add(bed);

    // Mounded lush turf cap across the top of each planter bed so no bare concrete shows.
    const cap = gridGeometry(36, 10, (u, v, out) => {
      const a = start + 0.015 + 0.92 * u;
      const r = 2.84 + 1.8 * v;
      const crown = Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
      out.set(r * Math.sin(a), 0.571 + 0.035 * crown, PLATFORM.z + r * Math.cos(a));
    });
    const { position, uv } = cap.attributes;
    for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i), position.getZ(i));
    const capMesh = new THREE.Mesh(cap, turfMat);
    capMesh.receiveShadow = true;
    root.add(capMesh);

    // Dense grass tufts blanketing the planter top and spilling slightly over the edge.
    for (let i = 0; i < 750; i++) {
      const u = rr(0, 1);
      const v = rr(0, 1);
      const a = start + 0.02 + 0.91 * u;
      const r = 2.86 + 1.76 * v;
      const crown = Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
      const y = 0.566 + 0.035 * crown;
      const matrix = new THREE.Matrix4().makeRotationY(rr(0, Math.PI * 2));
      matrix.scale(new THREE.Vector3(rr(0.9, 1.8), rr(1.0, 2.1), rr(0.9, 1.8)));
      matrix.setPosition(r * Math.sin(a), y, PLATFORM.z + r * Math.cos(a));
      tufts.push({
        matrix,
        color: new THREE.Color().setHSL(rr(0.18, 0.28), rr(0.45, 0.72), rr(0.18, 0.34)),
      });
    }

    // Fuller border shrubs rising through the grass carpet.
    for (let i = 0; i < 140; i++) {
      const u = rr(0, 1);
      const v = rr(0.06, 0.94);
      const a = start + 0.03 + 0.89 * u;
      const radius = 2.95 + 1.62 * v;
      const crown = Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
      const origin = new THREE.Vector3(
        radius * Math.sin(a),
        0.562 + 0.035 * crown,
        PLATFORM.z + radius * Math.cos(a),
      );
      for (let j = 0; j < 22; j++) {
        const angle = rr(0, Math.PI * 2);
        const reach = rr(0.12, 0.45);
        const height = rr(0.26, 0.66);
        const color = new THREE.Color().setHSL(rr(0.2, 0.3), rr(0.45, 0.75), rr(0.1, 0.27));
        const matrix = new THREE.Matrix4().makeRotationY(angle);
        matrix.scale(new THREE.Vector3(rr(0.65, 1.2), height, reach));
        leaves.push({ matrix: matrix.setPosition(origin), color });
      }
    }
  }

  const grassMesh = new THREE.InstancedMesh(
    tuftGeometry(),
    new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      vertexColors: true,
      roughness: 0.9,
    }),
    tufts.length,
  );
  grassMesh.material.userData.envI = 0.22;
  envMats.push(grassMesh.material);
  tufts.forEach(({ matrix, color }, i) => {
    grassMesh.setMatrixAt(i, matrix);
    grassMesh.setColorAt(i, color);
  });
  grassMesh.receiveShadow = true;
  root.add(grassMesh);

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
    [0, cm.rubble],
    [0.16, cm.granite],
  ]) {
    const geometry = shell(inset);
    const { position, uv } = geometry.attributes;
    for (let i = 0; i < uv.count; i++) {
      const y = position.getY(i);
      const radius = (W - inset) * Math.sqrt(Math.max(0, 1 - y / (H - inset)));
      uv.setXY(i, (uv.getX(i) - 0.5) * Math.PI * radius, y);
    }
    const mesh = new THREE.Mesh(geometry, material);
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

  // Looping waterfall cascade over the upper basin rim, aerated foam band, and expanding ripples.
  const cascadeTex = canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, 'rgba(185, 232, 248, 0.42)');
    bg.addColorStop(0.5, 'rgba(225, 246, 255, 0.56)');
    bg.addColorStop(1, 'rgba(245, 252, 255, 0.68)');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const x = rr(0, w);
      const y = rr(0, h);
      const len = rr(24, 96);
      const alpha = rr(0.18, 0.62);
      const width = rr(1.2, 4.2);
      const grad = g.createLinearGradient(0, y, 0, y + len);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(0.45, `rgba(255, 255, 255, ${alpha})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = grad;
      g.fillRect(x, y, width, len);
      if (y + len > h) g.fillRect(x, y - h, width, len);
    }
  });
  cascadeTex.wrapS = THREE.RepeatWrapping;
  cascadeTex.wrapT = THREE.RepeatWrapping;
  cascadeTex.repeat.set(7, 1.4);

  const cascadeMat = new THREE.MeshStandardMaterial({
    map: cascadeTex,
    emissive: 0x9de4fa,
    emissiveMap: cascadeTex,
    emissiveIntensity: 0.08,
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const cascade = new THREE.Mesh(
    new THREE.CylinderGeometry(1.412, 1.445, 0.285, 64, 8, true, -Math.PI / 2, Math.PI),
    cascadeMat,
  );
  cascade.position.set(0, 0.565, 0.05);
  cascade.userData.noAO = true;
  group.add(cascade);

  // Glassy crest spilling over the upper pool lip.
  const crest = new THREE.Mesh(new THREE.TorusGeometry(1.404, 0.016, 10, 48, Math.PI), cascadeMat);
  crest.rotation.x = Math.PI / 2;
  crest.position.set(0, 0.703, 0.05);
  crest.userData.noAO = true;
  group.add(crest);

  // Soft aerated splash foam right at the cascade base on the lower pool.
  const foam = new THREE.Mesh(
    new THREE.RingGeometry(1.4, 1.54, 48, 1, Math.PI, Math.PI),
    new THREE.MeshBasicMaterial({
      color: 0xeaf8ff,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  foam.rotation.x = -Math.PI / 2;
  foam.position.set(0, 0.427, 0.05);
  foam.userData.noAO = true;
  group.add(foam);

  // Concentric expanding ripples on both basins driven seamlessly in update(time).
  const ripples = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.985, 1, 48, 1, Math.PI, Math.PI),
      new THREE.MeshBasicMaterial({
        color: 0xdff5ff,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.428, 0.05);
    ring.userData.noAO = true;
    group.add(ring);
    ripples.push({ mesh: ring, min: 1.43, max: 1.9, phase: i / 3, speed: 0.45 });
  }
  for (let i = 0; i < 2; i++) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.975, 1, 40, 1, Math.PI, Math.PI),
      new THREE.MeshBasicMaterial({
        color: 0xdff5ff,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.708, 0.05);
    ring.userData.noAO = true;
    group.add(ring);
    ripples.push({ mesh: ring, min: 0.42, max: 1.28, phase: i / 2, speed: 0.38 });
  }

  buildStatue(group, cm);

  return (time) => {
    cascadeTex.offset.y = (time * 1.45) % 1;
    cascadeTex.offset.x = Math.sin(time * 1.2) * 0.025;
    foam.material.opacity = 0.34 + 0.1 * Math.sin(time * 4.2);
    const s = 1 + 0.014 * Math.sin(time * 3.4);
    foam.scale.set(s, s, 1);
    for (const r of ripples) {
      const t = (time * r.speed + r.phase) % 1;
      const radius = r.min + (r.max - r.min) * t;
      r.mesh.scale.set(radius, radius, 1);
      r.mesh.material.opacity = Math.sin(t * Math.PI) * 0.38 * (1 - t * 0.55);
    }
  };
}

/** The part of the picture the figure fills, in image pixels. */
function figureBounds(image) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  let [left, right, top, bottom] = [canvas.width, 0, canvas.height, 0];
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      if (data[(y * canvas.width + x) * 4 + 3] <= 128) continue;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y + 1);
    }
  }
  const sx = image.width / canvas.width;
  const sy = image.height / canvas.height;
  return { x: left * sx, y: top * sy, width: (right - left) * sx, height: (bottom - top) * sy };
}

/**
 * Warm light around the figure: blurred copies of its outline, brightest about the head.
 * The canvas is the figure's box widened by `spread`, so the light has room to fade out.
 */
function haloTexture(image, box, spread) {
  const width = 384;
  const height = Math.round((width * box.height * spread.y) / (box.width * spread.x));
  return canvasTex(width, height, (g) => {
    const w = width / spread.x;
    const h = height / spread.y;
    const x = (width - w) / 2;
    const y = (height - h) / 2;
    // Draw the picture off the canvas and keep only its shadow, offset back into place.
    g.shadowOffsetX = width * 2;
    for (const [blur, colour] of [
      [72, 'rgba(255, 214, 150, 0.9)'],
      [36, 'rgba(255, 232, 190, 0.8)'],
      [14, 'rgba(255, 246, 225, 0.6)'],
    ]) {
      g.shadowBlur = blur;
      g.shadowColor = colour;
      g.drawImage(image, box.x, box.y, box.width, box.height, x - width * 2, y, w, h);
    }
    g.shadowColor = 'transparent';
    const head = g.createRadialGradient(width / 2, y + h * 0.1, 0, width / 2, y + h * 0.1, w * 0.9);
    head.addColorStop(0, 'rgba(255, 238, 200, 0.6)');
    head.addColorStop(1, 'rgba(255, 238, 200, 0)');
    g.fillStyle = head;
    g.fillRect(0, 0, width, height);
    // Fade to nothing in an oval, so the light never ends on a straight edge.
    const oval = g.createRadialGradient(0, 0, 0.45, 0, 0, 1);
    oval.addColorStop(0, '#000');
    oval.addColorStop(1, 'transparent');
    g.globalCompositeOperation = 'destination-in';
    g.translate(width / 2, height / 2);
    g.scale(width / 2, height / 2);
    g.fillStyle = oval;
    g.fillRect(-1, -1, 2, 2);
  });
}

/** Mary and the infant Jesus on the grotto pedestal. */
function buildStatue(group, cm) {
  const statue = new THREE.Group();
  statue.position.set(0, 0, -0.95);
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
      [0.28, 0.68],
      [0.28, 0.71],
      [0.315, 0.72],
      [0.315, 0.735],
      [0.3, 0.74],
      [0.3, 0.76],
      [0.32, 0.765],
      [0.32, 0.79],
      [0.31, 0.8],
      [0, 0.8],
    ],
    cm.stoneLight,
  );
  // The statue is the picture itself, flat, turning on the pedestal to face the viewer.
  const image = cm.figure.map.image;
  const box = figureBounds(image);
  const height = 1.55;
  const width = (height * box.width) / box.height;
  const geometry = new THREE.PlaneGeometry(width, height);
  geometry.translate(0, height / 2, 0);
  const { uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(
      i,
      (box.x + uv.getX(i) * box.width) / image.width,
      1 - (box.y + (1 - uv.getY(i)) * box.height) / image.height,
    );
  }
  const figure = new THREE.Mesh(geometry, cm.figure);
  figure.position.y = 0.795;
  figure.castShadow = true;
  figure.userData.noAO = true;
  statue.add(figure);

  const spread = { x: 2.6, y: 1.55 };
  cm.halo.map = haloTexture(image, box, spread);
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(width * spread.x, height * spread.y),
    cm.halo,
  );
  halo.position.set(0, height / 2, -0.04);
  halo.userData.noAO = true;
  figure.add(halo);

  const at = new THREE.Vector3();
  figure.onBeforeRender = (renderer, scene, camera) => {
    figure.getWorldPosition(at);
    const turn = Math.atan2(camera.position.x - at.x, camera.position.z - at.z) - GROTTO.turn;
    // Held within the alcove, so its edges never swing into the stone.
    figure.rotation.y = THREE.MathUtils.clamp(turn, -0.9, 0.9);
    figure.updateMatrixWorld(true);
  };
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
  buildBorders(root, cm, textures, materials.envMats);
  const updateGrottoWater = buildGrotto(root, cm, materials);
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

  return updateGrottoWater;
}
