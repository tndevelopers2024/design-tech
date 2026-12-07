/** Surface details sampled from the studio’s church presentation, images 11 and 13. */
import * as THREE from 'three';
import { canvasTex } from '../../engine/textures.js';
import { rnd, rr } from '../../utils/random.js';

const repeat = (texture, x = 1, y = 1) => {
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(x, y);
  return texture;
};

const pick = (list) => list[Math.floor(rnd() * list.length)];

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
function vaultPainting(tree, maxAniso) {
  return canvasTex(
    1024,
    1024,
    (g, w, h) => {
      g.fillStyle = '#e1cda4';
      g.fillRect(0, 0, w, h);
      for (const side of [-1, 1]) {
        g.save();
        if (side === 1) {
          g.translate(0, h);
          g.scale(1, -1);
        }
        g.drawImage(tree, 0, 0, 410, 480);
        const fade = (x, y) => {
          const gradient = g.createLinearGradient(0, 0, x, y);
          gradient.addColorStop(0.48, 'rgba(225,205,164,0)');
          gradient.addColorStop(1, '#e1cda4');
          g.fillStyle = gradient;
          g.fillRect(0, 0, 411, 481);
        };
        fade(410, 0);
        fade(0, 480);
        g.restore();
      }
    },
    maxAniso,
  );
}

export async function createChapelTextures(maxAniso) {
  const loader = new THREE.TextureLoader();
  const names = [
    'glass',
    'figure',
    'lancets',
    'stone',
    'landscape',
    'tree',
    'paving',
    'turf',
    'soil',
    'bark',
  ];
  const [crescent, figure, windowGlass, stone, backdrop, tree, paving, turf, soil, bark] =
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
    granite: repeat(stone, 9, 6),
    hex: hexPavers(maxAniso),
    crescent,
    figure,
    windowGlass,
    backdrop,
    mural: vaultPainting(tree.image, maxAniso),
  };
}
