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
