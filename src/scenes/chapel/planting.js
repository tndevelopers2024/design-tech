import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm } from '../../utils/noise.js';
import { rr } from '../../utils/random.js';
import { Q } from '../../config/quality.js';
import { gridGeometry } from './builders.js';
import { TREES } from './layout.js';

const noise = (x, z) => fbm(x, z, 3, 128, 128, 37);

// Project in metres so the grain follows the ground across differently sized beds.
function groundMesh(root, geometry, material) {
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i), position.getZ(i));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  root.add(mesh);
}

// A small spray of bent blades with darker bases, reused at different scales.
export function tuftGeometry() {
  const blades = [];
  for (let i = 0; i < 9; i++) {
    const angle = rr(0, Math.PI * 2);
    const lean = rr(0.015, 0.095);
    const height = rr(0.045, 0.14);
    const blade = gridGeometry(2, 1, (u, v, out) => {
      out.set((v - 0.5) * 0.015 * (1 - u), height * u, lean * (0.15 + u * u));
    });
    blade.rotateY(angle);
    const colors = [];
    for (let j = 0; j < blade.attributes.uv.count; j++) {
      const light = 0.44 + 0.56 * blade.attributes.uv.getX(j);
      colors.push(light, light, light);
    }
    blade.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    blades.push(blade);
  }
  return mergeGeometries(blades);
}

function lawnPoint(side, u, v, out) {
  const z = -22 + 21.6 * v;
  const taper = Math.min(1, Math.sqrt(Math.min(v, 1 - v) * 24));
  const width = (2.45 + 0.48 * (noise(z, side) - 0.5)) * taper;
  const x = side * (8.35 + (2 * u - 1) * width + 0.16 * Math.sin(z));
  const edge = Math.min(1, u * 15, (1 - u) * 15, v * 55, (1 - v) * 55);
  return out.set(x, 0.016 + edge * (0.026 + 0.075 * noise(x, z)), z);
}

export function plantGround(root, textures, envMats) {
  const turf = new THREE.MeshStandardMaterial({
    map: textures.turf,
    emissiveMap: textures.turf,
    emissive: 0x455130,
    bumpMap: textures.turf,
    bumpScale: 0.018,
    side: THREE.DoubleSide,
    vertexColors: true,
    roughness: 1,
  });
  const soil = new THREE.MeshStandardMaterial({
    map: textures.soil,
    bumpMap: textures.soil,
    bumpScale: 0.025,
    side: THREE.DoubleSide,
    vertexColors: true,
    roughness: 1,
  });
  const count = Math.round(8500 * Q.trees);
  const perTree = Math.round(85 * Q.trees);
  const grass = new THREE.InstancedMesh(
    tuftGeometry(),
    new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      vertexColors: true,
      roughness: 0.95,
    }),
    count * 2 + perTree * TREES.length,
  );
  for (const material of [turf, soil, grass.material]) {
    material.userData.envI = 0.19;
    envMats.push(material);
  }
  const dummy = new THREE.Object3D();
  const point = new THREE.Vector3();
  let index = 0;
  function plant(position, scale) {
    const moisture = noise(position.x, position.z);
    dummy.position.copy(position);
    dummy.position.y -= 0.009;
    dummy.rotation.y = rr(0, Math.PI * 2);
    dummy.scale.setScalar(scale * (0.55 + moisture));
    dummy.updateMatrix();
    grass.setMatrixAt(index, dummy.matrix);
    grass.setColorAt(
      index++,
      new THREE.Color().setHSL(0.14 + moisture * 0.13, rr(0.36, 0.65), rr(0.19, 0.36)),
    );
  }
  for (const side of [-1, 1]) {
    const bed = gridGeometry(34, 150, (u, v, out) => lawnPoint(side, u, v, out));
    const colors = [];
    const positions = bed.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const wet = noise(positions.getX(i), positions.getZ(i));
      colors.push(0.86 - 0.58 * wet, 0.62 + 0.54 * wet, 0.34);
    }
    bed.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    groundMesh(root, bed, turf);
    for (let i = 0; i < count; i++) {
      lawnPoint(side, rr(0, 1), rr(0, 1), point);
      plant(point, rr(0.42, 1.02));
    }
  }
  const leaf = gridGeometry(4, 2, (u, v, out) => {
    const width = 0.025 * Math.sin(Math.PI * u);
    out.set(0.11 * u, 0.009 * u * u + Math.abs(v - 0.5) * width, (2 * v - 1) * width);
  });
  const litter = new THREE.InstancedMesh(
    leaf,
    new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      roughness: 1,
      envMapIntensity: 0.18,
    }),
    TREES.length * 55,
  );
  let fallen = 0;
  for (const [x, z] of TREES) {
    const radius = rr(1.45, 2.05);
    const edge = (a) => radius * (0.93 + 0.09 * Math.sin(3 * a + x) + 0.055 * Math.cos(7 * a + z));
    const bed = gridGeometry(64, 8, (u, v, out) => {
      const a = u * Math.PI * 2;
      const r = edge(a) * v;
      out.set(x + r * Math.cos(a), 0.016 + 0.105 * (1 - v), z + r * Math.sin(a));
    });
    const shade = [];
    for (let i = 0; i < bed.attributes.uv.count; i++) {
      const light = THREE.MathUtils.smoothstep(bed.attributes.uv.getY(i), 0.08, 0.72);
      shade.push(light, light, light);
    }
    bed.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3));
    groundMesh(root, bed, soil);
    for (let i = 0; i < 55; i++) {
      const a = rr(0, Math.PI * 2);
      const v = rr(0.32, 1.18);
      const r = edge(a) * v;
      dummy.position.set(
        x + r * Math.cos(a),
        0.019 + 0.105 * Math.max(0, 1 - v),
        z + r * Math.sin(a),
      );
      dummy.rotation.y = rr(0, Math.PI * 2);
      dummy.scale.setScalar(rr(0.52, 1.18));
      dummy.updateMatrix();
      litter.setMatrixAt(fallen, dummy.matrix);
      litter.setColorAt(fallen++, new THREE.Color().setHSL(rr(0.065, 0.17), 0.56, rr(0.06, 0.21)));
    }
    for (let i = 0; i < perTree; i++) {
      const a = rr(0, Math.PI * 2);
      const v = rr(0.48, 1);
      const r = edge(a) * v;
      point.set(x + r * Math.cos(a), 0.016 + 0.105 * (1 - v), z + r * Math.sin(a));
      plant(point, rr(0.7, 2.2));
    }
  }
  grass.receiveShadow = true;
  litter.receiveShadow = true;
  root.add(grass, litter);
}

// Uneven buttresses taper into the trunk and extend into the soil as exposed roots.
export function trunkGeometry(x, z, fork, radius) {
  const phase = rr(0, Math.PI * 2);
  const trunk = gridGeometry(48, 24, (u, v, out) => {
    const angle = u * Math.PI * 2;
    const y = v * v * fork.y;
    const ridge = Math.max(0, Math.cos(6 * angle + phase + y * 0.6 + 0.35 * Math.sin(3 * angle)));
    const flare = (0.34 + 1.55 * ridge ** 4) * Math.exp(-y * 4.3);
    const r = radius * (1 - 0.52 * v * v + flare + 0.07 * Math.sin(5 * angle + y));
    out.set(
      THREE.MathUtils.lerp(x, fork.x, v * v) + r * Math.sin(angle),
      y,
      z + r * Math.cos(angle) + 0.08 * Math.sin(Math.PI * v),
    );
  });
  const { uv, position } = trunk.attributes;
  for (let i = 0; i < uv.count; i++) uv.setY(i, position.getY(i) / 1.8);
  const parts = [trunk];
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI * 2 - phase) / 6;
    const length = rr(0.78, 1.19);
    const bend = rr(-0.38, 0.38);
    const root = gridGeometry(12, 10, (u, v, out) => {
      const a = angle + bend * Math.sin(u * Math.PI);
      const depth = 0.16 * (1 - u) ** 1.5;
      const lateral = -depth * Math.cos(v * Math.PI * 2);
      const r = radius * 0.55 + length * u;
      out.set(
        x + r * Math.sin(a) + lateral * Math.cos(a),
        0.04 + 0.23 * (1 - u) ** 3 + depth * Math.sin(v * Math.PI * 2),
        z + r * Math.cos(a) - lateral * Math.sin(a),
      );
    });
    parts.push(root);
  }
  return mergeGeometries(parts);
}
