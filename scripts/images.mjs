#!/usr/bin/env node
/**
 * Prepares images for the pages (run `npm run images` after adding or replacing a photo):
 *   1. Smaller WebP copies of every photo in assets/images, in assets/images/<width>/,
 *      so pages can offer phones a lighter file through srcset.
 *   2. scripts/lib/image-manifest.json with each photo's size and available widths,
 *      which `npm run generate` uses for width, height and srcset attributes.
 *   3. A 1200×630 social sharing image for each project, in assets/og/<id>.jpg.
 * Existing outputs that are newer than their source are kept, so re-runs are quick.
 */
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { getAllPortfolioEntries } from '../src/data/projects.js';
import { RESPONSIVE_WIDTHS } from './lib/images.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const IMAGE_DIR = join(ROOT, 'assets/images');
const OG_DIR = join(ROOT, 'assets/og');
const MANIFEST_PATH = join(ROOT, 'scripts/lib/image-manifest.json');

const WEBP_OPTIONS = { quality: 78, effort: 5 };
const OG_SIZE = { width: 1200, height: 630 };
// A copy is only worth making when it is clearly smaller than the original.
const MIN_REDUCTION = 0.85;

const isNewer = (output, input) => existsSync(output) && statSync(output).mtimeMs >= statSync(input).mtimeMs;

async function resizeVariants(file, width) {
  const source = join(IMAGE_DIR, file);
  const widths = RESPONSIVE_WIDTHS.filter((target) => target <= width * MIN_REDUCTION);
  for (const target of widths) {
    const output = join(IMAGE_DIR, String(target), file);
    if (isNewer(output, source)) continue;
    await sharp(source).resize({ width: target }).webp(WEBP_OPTIONS).toFile(output);
  }
  return widths;
}

/** Remove copies whose original was deleted or which are no longer needed. */
function removeStaleVariants(manifest) {
  for (const width of RESPONSIVE_WIDTHS) {
    const dir = join(IMAGE_DIR, String(width));
    for (const file of readdirSync(dir)) {
      const entry = manifest[`/assets/images/${file}`];
      if (!entry || !entry.widths.includes(width)) rmSync(join(dir, file));
    }
  }
}

/** Crop around the image's focal point (the same one the page uses for object-position). */
function focalPosition(coverPosition = 'center') {
  const [x = 'center', y = 'center'] = coverPosition.split(/\s+/);
  const vertical = /^\d+%$/.test(y) ? Number.parseInt(y, 10) : { top: 0, bottom: 100 }[y] ?? 50;
  if (vertical <= 25) return x === 'left' ? 'northwest' : 'north';
  if (vertical >= 75) return 'south';
  return x === 'left' ? 'west' : 'centre';
}

async function writeSocialImages() {
  mkdirSync(OG_DIR, { recursive: true });
  const ids = new Set();
  for (const project of getAllPortfolioEntries()) {
    const image = project.images[0];
    if (!image) continue;
    ids.add(project.id);
    const source = join(ROOT, image.src);
    const output = join(OG_DIR, `${project.id}.jpg`);
    if (isNewer(output, source)) continue;
    await sharp(source)
      .resize({ ...OG_SIZE, fit: 'cover', position: focalPosition(image.coverPosition) })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 80, mozjpeg: true })
      .toFile(output);
  }
  for (const file of readdirSync(OG_DIR)) {
    if (!ids.has(basename(file, '.jpg'))) rmSync(join(OG_DIR, file));
  }
  return ids.size;
}

async function main() {
  for (const width of RESPONSIVE_WIDTHS) mkdirSync(join(IMAGE_DIR, String(width)), { recursive: true });

  const manifest = {};
  const files = readdirSync(IMAGE_DIR)
    .filter((file) => file.endsWith('.webp'))
    .sort();
  for (const file of files) {
    const { width, height } = await sharp(join(IMAGE_DIR, file)).metadata();
    const widths = await resizeVariants(file, width);
    manifest[`/assets/images/${file}`] = { width, height, widths };
  }
  removeStaleVariants(manifest);
  writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);

  const socialImages = await writeSocialImages();
  console.log(`${files.length} images measured, ${socialImages} project sharing images ready.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
