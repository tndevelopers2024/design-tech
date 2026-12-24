import * as THREE from 'three';
import { Q } from '../config/quality.js';
import { tick } from '../utils/dom.js';
import { hash2, fbm } from '../utils/noise.js';
import { rr } from '../utils/random.js';

/** Generate a CanvasTexture with anisotropic filtering and optional sRGB color space. */
export function canvasTex(width, height, draw, maxAniso = 8, srgb = true) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = maxAniso;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

async function makeTex(size, maxAniso, fn, { nStr = 2, rough = true, normal = true } = {}) {
  const N = size * size;
  const col = new Uint8ClampedArray(N * 4);
  const ro = rough ? new Uint8ClampedArray(N * 4) : null;
  const H = new Float32Array(N);
  const o = { r: 0, g: 0, b: 0, h: 0, ro: 0.8 };

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      fn(x / size, v, o);
      const i = y * size + x;
      const i4 = i * 4;
      col[i4] = o.r * 255;
      col[i4 + 1] = o.g * 255;
      col[i4 + 2] = o.b * 255;
      col[i4 + 3] = 255;
      H[i] = o.h;
      if (ro) {
        const q = o.ro * 255;
        ro[i4] = q;
        ro[i4 + 1] = q;
        ro[i4 + 2] = q;
        ro[i4 + 3] = 255;
      }
    }
    if ((y & 127) === 127) await tick();
  }

  const mk = (data, srgb) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    c.getContext('2d').putImageData(new ImageData(data, size, size), 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = maxAniso;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const out = { map: mk(col, true) };
  if (ro) out.rough = mk(ro, false);
  if (normal) {
    const nm = new Uint8ClampedArray(N * 4);
    const k = (nStr * size) / 256;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = H[y * size + ((x + 1) % size)] - H[y * size + ((x - 1 + size) % size)];
        const dy = H[((y + 1) % size) * size + x] - H[((y - 1 + size) % size) * size + x];
        let nx = -dx * k;
        let ny = dy * k;
        let nz = 1;
        const len = Math.hypot(nx, ny, nz);
        nx /= len;
        ny /= len;
        nz /= len;
        const i4 = (y * size + x) * 4;
        nm[i4] = (nx * 0.5 + 0.5) * 255;
        nm[i4 + 1] = (ny * 0.5 + 0.5) * 255;
        nm[i4 + 2] = (nz * 0.5 + 0.5) * 255;
        nm[i4 + 3] = 255;
      }
    }
    out.normal = mk(nm, false);
  }
  await tick();
  return out;
}

/** Synthesize all procedural PBR textures and foliage/artwork sprites. */
export async function createTextures(maxAniso) {
  const S = Q.tex;
  const S2 = Q.tex / 2;

  const tConcrete = await makeTex(
    S,
    maxAniso,
    (u, v, o) => {
      const n = fbm(u * 4, v * 4, 5, 4, 4, 11);
      const m = fbm(u * 24, v * 24, 3, 24, 24, 5);
      const pu = (u * 2) % 1;
      const pv = (v * 4) % 1;
      const seam =
        Math.min(pu, 1 - pu) * 1.5 < 0.004 || Math.min(pv, 1 - pv) * 0.75 < 0.004 ? 1 : 0;
      let hole = 0;
      for (const a of [0.2, 0.8]) {
        for (const b of [0.25, 0.75]) {
          const dx = (pu - a) * 1.5;
          const dy = (pv - b) * 0.75;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 0.014) hole = Math.max(hole, 1 - d / 0.014);
        }
      }
      const b = 0.8 + (n - 0.5) * 0.16 + (m - 0.5) * 0.06 - seam * 0.12 - hole * 0.35;
      o.r = b;
      o.g = b * 0.985;
      o.b = b * 0.955;
      o.h = n * 0.5 + m * 0.3 - seam * 0.6 - hole * 0.8;
      o.ro = 0.74 + (m - 0.5) * 0.25 + seam * 0.1;
    },
    { nStr: 1.6 },
  );

  const tStone = await makeTex(
    S,
    maxAniso,
    (u, v, o) => {
      const rows = 6;
      const r = Math.floor(v * rows);
      const pv = v * rows - r;
      const nb = 2 + Math.floor(hash2(r, 3, 9) * 3);
      const off = hash2(r, 7, 9);
      const cu = (u * nb + off) % nb;
      const c = Math.floor(cu);
      const pu = cu - c;
      const joint =
        Math.min(pu, 1 - pu) * (3 / nb) < 0.005 || Math.min(pv, 1 - pv) * (3 / rows) < 0.005
          ? 1
          : 0;
      const tint = (hash2(r, c, 21) - 0.5) * 0.09;
      const strata = fbm(u * 2, v * 30, 4, 2, 30, 3);
      const pores = fbm(u * 40, v * 40, 2, 40, 40, 8);
      const pit = pores > 0.7 ? (pores - 0.7) * 3 : 0;
      const b = 0.8 + tint + (strata - 0.5) * 0.16 - pit * 0.3 - joint * 0.32;
      o.r = b * 1.03;
      o.g = b * 0.925;
      o.b = b * 0.79;
      o.h = strata * 0.35 - pit * 0.7 - joint * 0.9 + tint;
      o.ro = 0.62 + pit * 0.3 + joint * 0.2;
    },
    { nStr: 2.2 },
  );

  const tSlate = await makeTex(
    S2,
    maxAniso,
    (u, v, o) => {
      const rows = 26;
      const r = Math.floor(v * rows);
      const pv = v * rows - r;
      const nb = 3 + Math.floor(hash2(r, 1, 4) * 4);
      const off = hash2(r, 2, 4);
      const cu = (u * nb + off) % nb;
      const c = Math.floor(cu);
      const pu = cu - c;
      const relief = hash2(r, c, 5);
      const n = fbm(u * 8, v * 8, 4, 8, 8, 6);
      const fine = fbm(u * 60, v * 12, 2, 60, 12, 2);
      const jy = Math.min(pv, 1 - pv);
      const jx = Math.min(pu, 1 - pu) * (rows / nb);
      const edge = Math.min(jy, jx);
      const joint = edge < 0.06 ? 1 : 0;
      const b = 0.17 + relief * 0.08 + (n - 0.5) * 0.08 + (fine - 0.5) * 0.05 - joint * 0.1;
      o.r = b * 1.06;
      o.g = b;
      o.b = b * 0.92;
      o.h = relief * 0.8 + n * 0.3 + fine * 0.3 - joint + Math.min(edge, 0.2) * 1.5;
      o.ro = 0.82 - relief * 0.2;
    },
    { nStr: 3 },
  );

  const tOak = await makeTex(
    S,
    maxAniso,
    (u, v, o) => {
      const planks = 10;
      const pi = Math.floor(u * planks);
      const pu = u * planks - pi;
      const segs = 2 + Math.floor(hash2(pi, 0, 3) * 2);
      const vo = hash2(pi, 1, 3);
      const sv = (v * segs + vo) % segs;
      const si = Math.floor(sv);
      const ps = sv - si;
      const tint = (hash2(pi, si, 7) - 0.5) * 0.12;
      const w = fbm(u * 6, v * 2, 3, 6, 2, 13);
      const grain = Math.abs(Math.sin((pu * 9 + w * 5 + hash2(pi, si, 8) * 10) * Math.PI));
      const fine = fbm(u * 120, v * 6, 2, 120, 6, 4);
      const g = Math.pow(grain, 0.35);
      const joint =
        Math.min(pu, 1 - pu) * 0.2 < 0.0012 || Math.min(ps, 1 - ps) * (2 / segs) < 0.0012 ? 1 : 0;
      const b = 0.58 + tint + g * 0.08 + (fine - 0.5) * 0.12 - joint * 0.25;
      o.r = b * 1.12;
      o.g = b * 0.8;
      o.b = b * 0.56;
      o.h = g * 0.2 + fine * 0.25 - joint * 0.8;
      o.ro = 0.5 + (1 - g) * 0.15 + joint * 0.2;
    },
    { nStr: 1.2 },
  );

  const marbleFn = (joints) => (u, v, o) => {
    const t = fbm(u * 3, v * 3, 6, 3, 3, joints ? 31 : 77);
    const t2 = fbm(u * 6, v * 6, 4, 6, 6, 17);
    const vv =
      1 -
      Math.min(1, Math.abs(Math.sin((u * 2 + v + t * 3.2) * Math.PI * 2)) / (joints ? 0.05 : 0.08));
    const vv2 = 1 - Math.min(1, Math.abs(Math.sin((-u + v * 3 + t2 * 4) * Math.PI * 2)) / 0.025);
    let joint = 0;
    if (joints) {
      const pu = (u * 2) % 1;
      const pv = (v * 2) % 1;
      joint = Math.min(pu, 1 - pu) * 1.2 < 0.0016 || Math.min(pv, 1 - pv) * 1.2 < 0.0016 ? 1 : 0;
    }
    const b = 0.93 + (t - 0.5) * 0.05 - vv * (joints ? 0.22 : 0.32) - vv2 * 0.1 - joint * 0.2;
    o.r = b;
    o.g = b - 0.015 * vv - 0.005;
    o.b = b - 0.05 * vv - 0.012;
    o.h = -vv * 0.1 - joint * 0.6;
    o.ro = 0.12 + vv * 0.08 + joint * 0.3;
  };
  const tMarble = await makeTex(S, maxAniso, marbleFn(true), { nStr: 1 });
  const tMarbleSlab = await makeTex(S2, maxAniso, marbleFn(false), { nStr: 0.6 });

  const tGrass = await makeTex(
    S2,
    maxAniso,
    (u, v, o) => {
      const n = fbm(u * 6, v * 6, 5, 6, 6, 2);
      const m = fbm(u * 64, v * 64, 2, 64, 64, 9);
      const rip = Math.sin((v * 22 + fbm(u * 4, v * 4, 3, 4, 4, 5) * 3) * Math.PI * 2);
      const b = 0.78 + (n - 0.5) * 0.3 + (m - 0.5) * 0.3;
      o.r = 0.56 * b;
      o.g = 0.47 * b;
      o.b = 0.4 * b;
      o.h = m * 0.6 + n * 0.2 + rip * 0.15;
      o.ro = 0.97;
    },
    { nStr: 3 },
  );

  const tPlaster = await makeTex(
    S2,
    maxAniso,
    (u, v, o) => {
      const n = fbm(u * 5, v * 5, 5, 5, 5, 41);
      const b = 0.9 + (n - 0.5) * 0.05;
      o.r = b;
      o.g = b * 0.975;
      o.b = b * 0.94;
      o.h = n * 0.3;
      o.ro = 0.9;
    },
    { nStr: 0.8 },
  );

  const tFabric = await makeTex(
    256,
    maxAniso,
    (u, v, o) => {
      const w = Math.sin(u * Math.PI * 2 * 48) * Math.sin(v * Math.PI * 2 * 48);
      const n = fbm(u * 16, v * 16, 3, 16, 16, 3);
      const b = 0.92 + w * 0.03 + (n - 0.5) * 0.06;
      o.r = o.g = o.b = b;
      o.h = w * 0.5 + n * 0.3;
      o.ro = 0.95;
    },
    { nStr: 2 },
  );

  const tWater = await makeTex(
    256,
    maxAniso,
    (u, v, o) => {
      const n = fbm(u * 6, v * 6, 5, 6, 6, 91);
      o.r = o.g = o.b = 1;
      o.h = n;
      o.ro = 0;
    },
    { nStr: 4, rough: false },
  );

  const tTile = canvasTex(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#4aa7ae';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
          g.fillStyle = `hsl(${184 + rr(-4, 4)},${45 + rr(-6, 6)}%,${44 + rr(-5, 5)}%)`;
          g.fillRect(i * 32 + 1, j * 32 + 1, 30, 30);
        }
      }
    },
    maxAniso,
  );
  tTile.wrapS = tTile.wrapT = THREE.RepeatWrapping;

  const tFrond = canvasTex(
    512,
    128,
    (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.lineCap = 'round';
      for (let x = 6; x < w - 4; x += 5) {
        const t = x / w;
        const L = Math.sin(Math.min(1, t * 1.25) * Math.PI) * 58 + 6;
        for (const s of [-1, 1]) {
          g.strokeStyle = `rgb(${46 + rr(-10, 16)},${78 + rr(-12, 22)},${30 + rr(-8, 10)})`;
          g.lineWidth = 3.2 * (1 - t * 0.6);
          g.beginPath();
          g.moveTo(x, h / 2);
          g.quadraticCurveTo(x + 10, h / 2 + s * L * 0.55, x + 22 + rr(-4, 4), h / 2 + s * L);
          g.stroke();
        }
      }
      g.strokeStyle = '#6b6a3a';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(0, h / 2);
      g.lineTo(w, h / 2);
      g.stroke();
    },
    maxAniso,
  );

  const tLeaf = canvasTex(
    256,
    256,
    (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        const x = rr(20, w - 20);
        const y = rr(20, h - 20);
        if (Math.hypot(x - w / 2, y - h / 2) > w * 0.46) continue;
        g.save();
        g.translate(x, y);
        g.rotate(rr(0, Math.PI * 2));
        const l = rr(14, 26);
        g.fillStyle = `rgb(${38 + rr(-10, 22)},${66 + rr(-14, 30)},${28 + rr(-8, 14)})`;
        g.beginPath();
        g.ellipse(0, 0, l, l * 0.42, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = 'rgba(160,190,110,.35)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(-l, 0);
        g.lineTo(l, 0);
        g.stroke();
        g.restore();
      }
    },
    maxAniso,
  );

  const tBlob = canvasTex(
    128,
    128,
    (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, 'rgba(0,0,0,.75)');
      gr.addColorStop(0.6, 'rgba(0,0,0,.28)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    },
    maxAniso,
    false,
  );

  const tArt = canvasTex(
    1024,
    680,
    (g, w, h) => {
      g.fillStyle = '#e8e1d4';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2500; i++) {
        g.fillStyle = `rgba(${rr(150, 200)},${rr(140, 180)},${rr(120, 160)},.05)`;
        g.fillRect(rr(0, w), rr(0, h), rr(2, 30), rr(1, 3));
      }
      g.fillStyle = '#b9763f';
      g.beginPath();
      g.arc(w * 0.62, h * 0.46, h * 0.3, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#1f2523';
      g.fillRect(w * 0.12, h * 0.62, w * 0.76, h * 0.07);
      g.strokeStyle = '#2b2b28';
      g.lineWidth = 10;
      g.beginPath();
      g.arc(w * 0.34, h * 0.62, h * 0.34, Math.PI, 0);
      g.stroke();
      g.fillStyle = '#8d9a8a';
      g.fillRect(w * 0.7, h * 0.18, w * 0.06, h * 0.44);
    },
    maxAniso,
  );

  return {
    tConcrete,
    tStone,
    tSlate,
    tOak,
    tMarble,
    tMarbleSlab,
    tGrass,
    tPlaster,
    tFabric,
    tWater,
    tTile,
    tFrond,
    tLeaf,
    tBlob,
    tArt,
  };
}
