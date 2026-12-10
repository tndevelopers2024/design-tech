/** The mural and entrance glass use studio photos. The Madonna and lancets are artistic reconstructions. */
import * as THREE from 'three';
import { canvasTex } from '../../engine/textures.js';
import { rnd, rr } from '../../utils/random.js';

const repeat = (texture, x = 1, y = 1) => {
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(x, y);
  return texture;
};

const pick = (list) => list[Math.floor(rnd() * list.length)];

/** Rough black stone: small irregular pieces, a few catching the light. One tile is 1.6 m. */
function rubble(maxAniso) {
  const size = 512;
  return canvasTex(
    size,
    size,
    (g) => {
      g.fillStyle = '#2b2c2f';
      g.fillRect(0, 0, size, size);
      const stone = (x, y, radius, colour) => {
        const sides = 6;
        const turn = rr(0, Math.PI);
        g.fillStyle = colour;
        // Drawn again across each edge, so the tile repeats without a seam.
        const points = Array.from({ length: sides }, (_, i) => {
          const a = turn + (i / sides) * Math.PI * 2;
          const r = radius * rr(0.65, 1.15);
          return [Math.cos(a) * r, Math.sin(a) * r];
        });
        for (const dx of [-size, 0, size]) {
          for (const dy of [-size, 0, size]) {
            g.beginPath();
            for (const [px, py] of points) g.lineTo(x + dx + px, y + dy + py);
            g.fill();
          }
        }
      };
      const tones = ['#45474a', '#55575b', '#393b3e', '#65676a', '#4d4e50', '#323336'];
      for (let i = 0; i < 1500; i++) stone(rr(0, size), rr(0, size), rr(7, 15), pick(tones));
      for (let i = 0; i < 260; i++)
        stone(rr(0, size), rr(0, size), rr(2, 4), pick(['#9a9b97', '#b9b8b2']));
    },
    maxAniso,
  );
}

/**
 * Mosaic, laid out over a shell's (s, v) coordinates: v runs from one foot over the top to
 * the other, so coloured tiles thicken towards both edges (v = 0 and v = 1), like the
 * chapel's white shell that turns terracotta towards the ground.
 */
function mosaic(maxAniso, strength) {
  const W = 256;
  const H = 2048;
  const tile = 3;
  const colours = ['#b86f55', '#a0675c', '#8f5f63', '#c48a6e', '#7d5248', '#b5928a'];
  return canvasTex(
    W,
    H,
    (g) => {
      g.fillStyle = '#d9d5cf';
      g.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += tile) {
        const v = 1 - y / H;
        const edge = Math.min(v, 1 - v) * 2; // 0 at the feet, 1 at the top
        const density = Math.pow(Math.max(0, 1 - edge / strength), 1.6);
        for (let x = 0; x < W; x += tile) {
          const coloured = rnd() < density;
          g.fillStyle = coloured ? pick(colours) : rnd() < 0.5 ? '#f6f4f0' : '#eeebe6';
          g.fillRect(x + 0.15, y + 0.15, tile - 0.3, tile - 0.3);
        }
      }
    },
    maxAniso,
  );
}

/** Two-tone grey hexagonal pavers, as laid across the church compound. */
function hexPavers(maxAniso) {
  return repeat(
    canvasTex(
      512,
      512,
      (g, w, h) => {
        g.fillStyle = '#5c5853';
        g.fillRect(0, 0, w, h);
        const r = h / 6;
        const dx = w / 4;
        for (let row = -1; row < 5; row++) {
          for (let col = -1; col < 5; col++) {
            const cx = col * dx + (row % 2 ? dx / 2 : 0);
            const cy = row * r * 1.5;
            const shade = Math.floor(rr(137, 168));
            g.fillStyle = `rgb(${shade + 4},${shade},${shade - 6})`;
            g.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = Math.PI / 6 + (k * Math.PI) / 3;
              g.lineTo(cx + Math.cos(a) * (dx / Math.sqrt(3) - 1), cy + Math.sin(a) * (r - 1));
            }
            g.closePath();
            g.fill();
          }
        }
      },
      maxAniso,
    ),
  );
}

// The rear of the vault carries the painted trees. Feather the edges into the
// cream plaster and mirror the painting across the two sides of the curved roof.
/**
 * Brush strokes laid over a painting that was photographed too small, in its own colours, so it
 * stays crisp up close: dabs in the foliage and, if `centre` is given, loose flicks in the sky
 * that drift round it.
 */
function brushwork(g, width, height, count, centre) {
  const { data } = g.getImageData(0, 0, width, height);
  const size = width / 1024;
  g.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = rr(0, width);
    const y = rr(0, height);
    const k = (Math.floor(y) * width + Math.floor(x)) * 4;
    const [r, gr, b] = [data[k], data[k + 1], data[k + 2]];
    const leaf = gr > r * 0.94 && gr > b * 1.08;
    if (!leaf && !centre) continue;
    const light = leaf ? rr(0.75, 1.35) : rr(0.9, 1.14);
    const colour = `rgba(${r * light}, ${gr * light}, ${b * light}, ${leaf ? 0.65 : 0.35})`;
    g.beginPath();
    if (leaf) {
      g.fillStyle = colour;
      g.ellipse(x, y, rr(3, 7) * size, rr(1.5, 3) * size, rr(0, Math.PI), 0, Math.PI * 2);
      g.fill();
    } else {
      const angle = Math.atan2(y - centre.y, x - centre.x) + Math.PI / 2 + rr(-0.7, 0.7);
      const length = rr(5, 15) * size;
      const dx = Math.cos(angle) * length;
      const dy = Math.sin(angle) * length;
      g.strokeStyle = colour;
      g.lineWidth = rr(3, 8) * size;
      g.moveTo(x - dx, y - dy);
      g.quadraticCurveTo(x + dy * 0.4, y - dx * 0.4, x + dx, y + dy);
      g.stroke();
    }
  }
}

/** A tall slender tree as in the mural: a thin leaning trunk, airy clumps of leaves above. */
function paintTree(g, x, top, base, spread) {
  const lean = rr(-0.18, 0.18) * spread;
  const height = base - top;
  g.strokeStyle = '#2c2416';
  g.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const t = i / 12;
    g.lineWidth = Math.max(3, spread * 0.09 * (1 - t * 0.8));
    g.beginPath();
    g.moveTo(x + lean * t * t, base - height * t);
    g.lineTo(x + lean * (t + 1 / 12) ** 2, base - height * (t + 1 / 12));
    g.stroke();
  }
  const greens = ['#233a1c', '#33521f', '#486a2a', '#64803a', '#82984a', '#2c4a2e'];
  for (let clump = 0; clump < 11; clump++) {
    const t = 0.45 + (clump / 11) * 0.58;
    const cx = x + lean * t * t + rr(-0.55, 0.55) * spread;
    const cy = base - height * t + rr(-0.1, 0.1) * spread;
    const radius = spread * rr(0.22, 0.45) * (1.25 - t * 0.5);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x + lean * t * t, base - height * (t - 0.08));
    g.lineTo(cx, cy);
    g.stroke();
    for (let i = 0; i < 230; i++) {
      const a = rr(0, Math.PI * 2);
      const d = Math.sqrt(rr(0, 1)) * radius;
      // Lighter towards the upper side of each clump, where the golden sky catches it.
      const lit = Math.sin(a) < -0.2 ? 2 : 0;
      g.fillStyle = greens[Math.min(5, lit + Math.floor(rr(0, 4)))];
      g.beginPath();
      g.ellipse(
        cx + Math.cos(a) * d,
        cy + Math.sin(a) * d * 0.65,
        rr(5, 12),
        rr(2.5, 5),
        rr(-0.9, 0.9),
        0,
        Math.PI * 2,
      );
      g.fill();
    }
  }
}

/** The wall behind the altar: the studio's photograph of it, with a path into a dim meadow. */
function altarWall(photo, maxAniso) {
  return canvasTex(
    2048,
    2048,
    (g, w, h) => {
      g.imageSmoothingQuality = 'high';
      g.drawImage(photo, 0, 0, w, h);
      const meadow = (cx, cy, rx, ry, colour) => {
        g.fillStyle = colour;
        g.beginPath();
        g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
      };
      meadow(w * 0.2, h * 0.98, w * 0.34, h * 0.1, 'rgba(58, 78, 32, 0.75)');
      meadow(w * 0.82, h * 0.99, w * 0.36, h * 0.11, 'rgba(48, 68, 30, 0.75)');
      g.fillStyle = 'rgba(128, 100, 60, 0.7)';
      g.beginPath();
      g.moveTo(w * 0.3, h);
      g.bezierCurveTo(w * 0.42, h * 0.94, w * 0.58, h * 0.93, w * 0.5, h * 0.86);
      g.bezierCurveTo(w * 0.66, h * 0.92, w * 0.58, h * 0.95, w * 0.66, h);
      g.fill();
      // Soft banks of cloud in the golden sky.
      for (let i = 0; i < 90; i++) {
        const x = rr(w * 0.28, w * 0.76);
        const y = rr(h * 0.08, h * 0.66);
        const radius = rr(w * 0.025, w * 0.075);
        const cloud = g.createRadialGradient(x, y, 0, x, y, radius);
        const tint = pick(['255, 226, 160', '255, 240, 200', '214, 140, 60']);
        cloud.addColorStop(0, `rgba(${tint}, 0.3)`);
        cloud.addColorStop(1, `rgba(${tint}, 0)`);
        g.fillStyle = cloud;
        g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      // The photograph's high branches at the right shrink to a pale blot here: paint them out.
      const patch = g.createRadialGradient(w * 0.73, h * 0.28, 0, w * 0.73, h * 0.28, w * 0.13);
      patch.addColorStop(0.35, 'rgba(212, 162, 96, 1)');
      patch.addColorStop(1, 'rgba(212, 162, 96, 0)');
      g.fillStyle = patch;
      g.fillRect(w * 0.6, h * 0.15, w * 0.26, h * 0.26);
      brushwork(g, w, h, 30000, { x: w * 0.52, y: h * 0.62 });
      for (const [x, top, spread] of [
        [0.16, 0.5, 0.1],
        [0.27, 0.34, 0.12],
        [0.75, 0.42, 0.11],
        [0.86, 0.56, 0.09],
      ]) {
        paintTree(g, w * x, h * top, h * 0.93, w * spread);
      }
    },
    maxAniso,
  );
}

/** One angel wing, feathers hanging from a raised leading edge; it attaches at the upper right. */
export function wingTexture(maxAniso) {
  return canvasTex(
    512,
    768,
    (g) => {
      const edge = (t) => [
        (1 - t) ** 2 * 400 + 2 * (1 - t) * t * 230 + t * t * 95,
        (1 - t) ** 2 * 230 + 2 * (1 - t) * t * -40 + t * t * 230,
      ];
      const feather = (x, y, length, width, tilt, shade) => {
        g.save();
        g.translate(x, y);
        g.rotate(tilt);
        const fill = g.createLinearGradient(0, 0, 0, length);
        fill.addColorStop(0, '#fbfaf7');
        fill.addColorStop(1, shade);
        g.fillStyle = fill;
        g.strokeStyle = 'rgba(120, 122, 130, 0.55)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(0, -width * 0.3);
        g.bezierCurveTo(width, 0, width * 0.7, length * 0.8, 0, length);
        g.bezierCurveTo(-width * 0.7, length * 0.8, -width, 0, 0, -width * 0.3);
        g.fill();
        g.stroke();
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, length * 0.88);
        g.stroke();
        g.restore();
      };
      for (const [count, reach, width, shade] of [
        [13, 1, 30, '#c9cbd2'],
        [12, 0.6, 30, '#dcdcdf'],
        [11, 0.3, 28, '#eae8e4'],
      ]) {
        for (let i = count - 1; i >= 0; i--) {
          const t = i / (count - 1);
          const [x, y] = edge(t);
          feather(x, y, (230 + 290 * t) * reach, width, 0.12 - 0.16 * t, shade);
        }
      }
    },
    maxAniso,
  );
}

/** Face of the monstrance: a white sunburst with gold spokes and rings round the Host. */
export function monstranceTexture(maxAniso) {
  return canvasTex(
    512,
    512,
    (g) => {
      g.translate(256, 256);
      const disc = (radius, colour) => {
        g.fillStyle = colour;
        g.beginPath();
        g.arc(0, 0, radius, 0, Math.PI * 2);
        g.fill();
      };
      disc(254, '#a97d2c');
      disc(240, '#f4ecd6');
      g.strokeStyle = '#c4993f';
      for (let i = 0; i < 64; i++) {
        g.save();
        g.rotate((i / 64) * Math.PI * 2);
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(0, -112);
        g.lineTo(0, i % 2 ? -176 : -214);
        g.stroke();
        g.restore();
      }
      for (let i = 0; i < 8; i++) {
        g.save();
        g.rotate((i / 8) * Math.PI * 2);
        g.fillStyle = '#b9892f';
        g.beginPath();
        g.moveTo(-17, -100);
        g.lineTo(0, -238);
        g.lineTo(17, -100);
        g.fill();
        g.restore();
      }
      disc(116, '#a97d2c');
      disc(104, '#f0d589');
      disc(82, '#a97d2c');
      disc(68, '#fdf9ee');
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        g.fillStyle = '#7d5a1c';
        g.beginPath();
        g.arc(Math.cos(a) * 93, Math.sin(a) * 93, 5, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#d9cfae';
      g.fillRect(-4, -36, 8, 72);
      g.fillRect(-24, -18, 48, 8);
    },
    maxAniso,
  );
}

export async function createChapelTextures(maxAniso) {
  const loader = new THREE.TextureLoader();
  const names = [
    'glass',
    'madonna',
    'lancets',
    'granite',
    'landscape',
    'paving',
    'turf',
    'soil',
    'bark',
  ];
  const [crescent, figure, windowGlass, stone, backdrop, paving, turf, soil, bark] =
    await Promise.all(
      names.map(async (name) => {
        const texture = await loader.loadAsync('/assets/chapel/' + name + '.webp');
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = maxAniso;
        return texture;
      }),
    );
  return {
    // Poly Haven CC0 diffuse maps: grass_ground, brown_mud_leaves_01 and bark_brown_02.
    turf: repeat(turf, 0.36, 0.36),
    soil: repeat(soil, 0.65, 0.65),
    bark: repeat(bark, 1, 1),
    mosaicShell: mosaic(maxAniso, 0.48),
    mosaicArch: mosaic(maxAniso, 0.78),
    // Poly Haven concrete_floor_02 diffuse, converted to greyscale (CC0).
    paving: repeat(paving, 0.48, 0.48),
    tile: repeat(
      canvasTex(
        512,
        512,
        (g) => {
          g.fillStyle = '#b2cad3';
          g.fillRect(0, 0, 512, 512);
          for (let x = 0; x < 512; x += 16) {
            for (let y = 0; y < 512; y += 16) {
              g.fillStyle = pick(['#55b4ce', '#3589bb', '#9ddbea', '#58a9d1', '#77c4e2']);
              g.fillRect(x, y, 15, 15);
            }
          }
        },
        maxAniso,
      ),
      14,
      1,
    ),
    // Poly Haven granite_tile (CC0), mapped in metres along the curved alcove.
    granite: repeat(stone, 0.24, 0.24),
    rubble: repeat(rubble(maxAniso), 0.625, 0.625),
    hex: hexPavers(maxAniso),
    crescent,
    figure,
    windowGlass,
    backdrop,
    wing: wingTexture(maxAniso),
    monstrance: monstranceTexture(maxAniso),
  };
}
