#!/usr/bin/env node
/**
 * Prepares images for the pages (run `npm run images` after adding or replacing a photo):
 *   1. Smaller WebP copies of every photo in assets/images, in assets/images/<width>/,
 *      so pages can offer phones a lighter file through srcset.
 *   2. scripts/lib/image-manifest.json with each photo's size and available widths,
 *      which `npm run generate` uses for width, height and srcset attributes.
 * Sharing images are made by scripts/social-images.mjs.
 * Existing outputs that are newer than their source are kept, so re-runs are quick.
 */
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { RESPONSIVE_WIDTHS } from './lib/images.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const IMAGE_DIR = join(ROOT, 'assets/images');
const MANIFEST_PATH = join(ROOT, 'scripts/lib/image-manifest.json');

// Phones show these copies at 2–3 pixels per dot, so the 800px one can be compressed harder.
const webpOptions = (width) => ({ quality: width === 800 ? 62 : 78, effort: 6 });
// A copy is only worth making when it is clearly smaller than the original.
const MIN_REDUCTION = 0.85;

const isNewer = (output, input) =>
  existsSync(output) && statSync(output).mtimeMs >= statSync(input).mtimeMs;

async function resizeVariants(file, width) {
  const source = join(IMAGE_DIR, file);
  const widths = RESPONSIVE_WIDTHS.filter((target) => target <= width * MIN_REDUCTION);
  for (const target of widths) {
    const output = join(IMAGE_DIR, String(target), file);
    if (isNewer(output, source)) continue;
    await sharp(source).resize({ width: target }).webp(webpOptions(target)).toFile(output);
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

async function main() {
  for (const width of RESPONSIVE_WIDTHS)
    mkdirSync(join(IMAGE_DIR, String(width)), { recursive: true });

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
  console.log(`${files.length} images measured.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
