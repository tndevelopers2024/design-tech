/**
 * Mesh builders for the chapel's curved shells, arch rims, windows and glass.
 */
import * as THREE from 'three';
import {
  FLOOR,
  LEAN,
  SHELL,
  WINDOWS,
  inWindow,
  sectionSampler,
  vaultSection,
  vaultX,
  windowApex,
  windowOutline,
  zAt,
} from './form.js';

/** Half-width of a lancet window's opening at height y. */
function windowHalfWidth(win, y) {
  const half = win.width / 2;
  if (y <= win.spring) return half;
  const radius = win.width;
  const offset = radius - half;
  const dy = Math.min(radius, y - win.spring);
  return Math.max(0, Math.sqrt(radius * radius - dy * dy) - offset);
}

/**
 * LED string lights along an arch rim (as lit at night): small glowing beads following
 * the curve `outer` metres outside it, on the arch's leaning front face.
 */
export function ledString({
  halfWidth,
  height,
  power,
  outer,
  front,
  lean = LEAN,
  base = FLOOR,
  spacing = 0.18,
}) {
  const curve = archCurve(halfWidth + outer, height + outer, power, 400);
  const points = [];
  let carried = 0;
  for (let i = 1; i < curve.length; i++) {
    carried += Math.hypot(curve[i].x - curve[i - 1].x, curve[i].y - curve[i - 1].y);
    if (carried >= spacing) {
      carried = 0;
      const { x, y } = curve[i];
      points.push(new THREE.Vector3(x, base + y, lean * y + front));
    }
  }
  return points;
}

/** Indexed grid surface; point(u, v, out) fills out with a position. UVs are (u, v). */
export function gridGeometry(nu, nv, point) {
  const positions = new Float32Array((nu + 1) * (nv + 1) * 3);
  const uvs = new Float32Array((nu + 1) * (nv + 1) * 2);
  const p = new THREE.Vector3();
  let k = 0;
  for (let i = 0; i <= nu; i++) {
    const row = point.row?.(i / nu);
    for (let j = 0; j <= nv; j++) {
      point(i / nu, j / nv, p, row);
      positions.set([p.x, p.y, p.z], k * 3);
      uvs.set([i / nu, j / nv], k * 2);
      k += 1;
    }
  }
  const index = [];
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j;
      const b = a + nv + 1;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** The main vault surface, `offset` metres inside the outer face. */
export function vaultGeometry(offset = 0, nu = 170, nv = 140) {
  const point = (s, v, out, section) => {
    const q = section(v);
    out.set(q.x, FLOOR + q.y, zAt(s, q.y));
  };
  point.row = (s) => vaultSection(s, offset);
  return gridGeometry(nu, nv, point);
}

/**
 * Window openings as an alpha mask over a vault surface's (s, v) coordinates, so the cut
 * edges are clean and sunlight falls through them (shadows respect the mask).
 */
export function windowMask(offset = 0, width = 1024, height = 512) {
  const data = new Uint8Array(width * height * 4).fill(255);
  const point = { x: 0, y: 0 };
  for (let i = 0; i < width; i++) {
    const s = (i + 0.5) / width;
    const section = vaultSection(s, offset);
    for (let j = 0; j < height; j++) {
      section((j + 0.5) / height, point);
      const z = zAt(s, point.y);
      if (WINDOWS.some((win) => inWindow(win, z, point.y))) {
        const k = (j * width + i) * 4;
        data[k] = data[k + 1] = data[k + 2] = 0;
      }
    }
  }
  const texture = new THREE.DataTexture(data, width, height);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * A thick rim following a parabolic arch: `outer`/`inner` metres either side of the curve,
 * from `back` to `front` metres along z (the arch plane leans by `lean` per metre up).
 */
export function archBand({
  halfWidth,
  height,
  power,
  outer,
  inner,
  back,
  front,
  lean = LEAN,
  base = FLOOR,
  steps = 120,
}) {
  const section = sectionSampler(halfWidth, height, power);
  const curve = [];
  for (let i = 0; i <= steps; i++) curve.push(section(i / steps, { x: 0, y: 0 }));
  const rings = curve.map((p, i) => {
    const a = curve[Math.max(0, i - 1)];
    const b = curve[Math.min(steps, i + 1)];
    let nx = b.y - a.y;
    let ny = a.x - b.x;
    const len = Math.hypot(nx, ny) || 1;
    nx /= len;
    ny /= len;
    // Point the normal away from the arch's interior.
    if (nx * p.x + ny * (p.y - height * 0.4) < 0) {
      nx = -nx;
      ny = -ny;
    }
    const o = { x: p.x + nx * outer, y: Math.max(0, p.y + ny * outer) };
    const n = { x: p.x - nx * inner, y: Math.max(0, p.y - ny * inner) };
    return [
      [o.x, o.y, back],
      [o.x, o.y, front],
      [n.x, n.y, front],
      [n.x, n.y, back],
    ].map(([x, y, dz]) => new THREE.Vector3(x, base + y, lean * y + dz));
  });

  const positions = [];
  const quad = (a, b, c, d) => positions.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i < steps; i++) {
    const r0 = rings[i];
    const r1 = rings[i + 1];
    for (let f = 0; f < 4; f++) {
      const g = (f + 1) % 4;
      quad(r0[f].toArray(), r1[f].toArray(), r1[g].toArray(), r0[g].toArray());
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** Points along an arch curve from the left foot to the right foot. */
export function archCurve(halfWidth, height, power, steps = 90) {
  const section = sectionSampler(halfWidth, height, power);
  return Array.from({ length: steps + 1 }, (_, i) => section(i / steps, { x: 0, y: 0 }));
}

/** Flat polygon in an arch's leaning plane, from [x, y] points (y above the floor). */
export function leaningPolygon(points, { depth = 0, lean = LEAN, base = FLOOR, holes = [] } = {}) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const hole of holes)
    shape.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y))));
  const geometry = new THREE.ShapeGeometry(shape, 1);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  const box = new THREE.Box2().setFromPoints(points.map(([x, y]) => new THREE.Vector2(x, y)));
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    position.setXYZ(i, x, base + y, lean * y + depth);
    uv.setXY(
      i,
      (x - box.min.x) / (box.max.x - box.min.x),
      (y - box.min.y) / (box.max.y - box.min.y),
    );
  }
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * The side windows: a white reveal from the outside face (which stands upright, so it
 * projects like a hood near the top) through to the inner shell, plus the glass.
 */
export function buildWindows(parent, { reveal, frame, glass, wood }) {
  for (const side of [-1, 1]) {
    for (const [column, win] of WINDOWS.entries()) {
      // Sample the jambs along the curved vault as well as the pointed arch.
      const corners = windowOutline(win);
      const outline = corners.flatMap(([z, y], i) => {
        const [nextZ, nextY] = corners[(i + 1) % corners.length];
        const steps = Math.ceil(Math.hypot(nextZ - z, nextY - y) / 0.12);
        return Array.from({ length: steps }, (_, j) => [
          THREE.MathUtils.lerp(z, nextZ, j / steps),
          THREE.MathUtils.lerp(y, nextY, j / steps),
        ]);
      });
      const plane = vaultX(win.z, win.base) + 0.03;
      const indices = [];
      const outside = outline.map(([z, y]) => [side * plane, FLOOR + y, z]);
      const inside = outline.map(([z, y]) => [side * (vaultX(z, y, SHELL) - 0.04), FLOOR + y, z]);
      const loop = [...outline.keys()];
      for (const i of loop) {
        const j = (i + 1) % outline.length;
        const n = outline.length;
        indices.push(i, j, n + j, i, n + j, n + i);
      }
      const hood = new THREE.BufferGeometry();
      hood.setAttribute(
        'position',
        new THREE.Float32BufferAttribute([...outside, ...inside].flat(), 3),
      );
      hood.setIndex(indices);
      hood.computeVertexNormals();
      const hoodMesh = new THREE.Mesh(hood, reveal);
      hoodMesh.castShadow = hoodMesh.receiveShadow = true;
      parent.add(hoodMesh);

      // A white frame round the upright face, 12 cm wide.
      const centre = new THREE.Vector2(win.z, (win.base + windowApex(win)) / 2);
      const grown = outline.map(([z, y]) => {
        const d = new THREE.Vector2(z, y).sub(centre).normalize().multiplyScalar(0.12);
        return [z + d.x, Math.max(win.base - 0.12, y + d.y)];
      });
      // The inside lip covers the sampled edge of the shell opening.
      const lip = grown.map(([z, y]) => [side * (vaultX(z, y, SHELL) - 0.04), FLOOR + y, z]);
      const trim = new THREE.BufferGeometry();
      trim.setAttribute(
        'position',
        new THREE.Float32BufferAttribute([...inside, ...lip].flat(), 3),
      );
      trim.setIndex(indices);
      trim.computeVertexNormals();
      parent.add(new THREE.Mesh(trim, frame));

      const ring = [];
      for (let i = 0; i < outline.length; i++) {
        const j = (i + 1) % outline.length;
        const a = [side * plane, FLOOR + outline[i][1], outline[i][0]];
        const b = [side * plane, FLOOR + outline[j][1], outline[j][0]];
        const c = [side * plane, FLOOR + grown[j][1], grown[j][0]];
        const d = [side * plane, FLOOR + grown[i][1], grown[i][0]];
        ring.push(...a, ...b, ...c, ...a, ...c, ...d);
      }
      const frameGeometry = new THREE.BufferGeometry();
      frameGeometry.setAttribute('position', new THREE.Float32BufferAttribute(ring, 3));
      frameGeometry.computeVertexNormals();
      parent.add(new THREE.Mesh(frameGeometry, frame));

      const shape = new THREE.Shape(outline.map(([z, y]) => new THREE.Vector2(z, y)));
      const pane = new THREE.ShapeGeometry(shape, 1);
      const position = pane.attributes.position;
      const uv = pane.attributes.uv;
      const apex = windowApex(win);
      for (let i = 0; i < position.count; i++) {
        const z = position.getX(i);
        const y = position.getY(i);
        position.setXYZ(i, side * (plane - 0.08), FLOOR + y, z);
        // Five scenes per wall in a two-row atlas. Orient each for a viewer
        // in the nave and inset the edges to keep neighbouring colours out.
        const u = 0.5 + (side * (z - win.z)) / win.width;
        const v = (y - win.base) / (apex - win.base);
        const row = side > 0 ? 1 : 0;
        uv.setXY(i, (column + 0.015 + 0.97 * u) / WINDOWS.length, (row + 0.01 + 0.98 * v) / 2);
      }
      pane.computeVertexNormals();
      const paneMesh = new THREE.Mesh(pane, glass);
      paneMesh.userData.noAO = true;
      parent.add(paneMesh);

      // Teak window frame and two transoms just inside the glass.
      const woodX = side * (plane - 0.12);
      const inset = outline.map(([z, y]) => {
        const d = new THREE.Vector2(z, y).sub(centre).normalize().multiplyScalar(-0.09);
        return [z + d.x, Math.max(win.base + 0.09, y + d.y)];
      });
      const woodRing = [];
      for (let i = 0; i < outline.length; i++) {
        const j = (i + 1) % outline.length;
        const a = [woodX, FLOOR + outline[i][1], outline[i][0]];
        const b = [woodX, FLOOR + outline[j][1], outline[j][0]];
        const c = [woodX, FLOOR + inset[j][1], inset[j][0]];
        const d = [woodX, FLOOR + inset[i][1], inset[i][0]];
        woodRing.push(...a, ...b, ...c, ...a, ...c, ...d);
      }
      const woodGeometry = new THREE.BufferGeometry();
      woodGeometry.setAttribute('position', new THREE.Float32BufferAttribute(woodRing, 3));
      woodGeometry.computeVertexNormals();
      parent.add(new THREE.Mesh(woodGeometry, wood));
      for (const f of [0.12, 0.46]) {
        const y = win.base + (apex - win.base) * f;
        const half = windowHalfWidth(win, y);
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.018, half * 2), wood);
        bar.position.set(woodX, FLOOR + y, win.z);
        parent.add(bar);
      }
    }
  }
}
