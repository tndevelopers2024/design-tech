/**
 * Image attributes for generated markup: width and height (no layout shift), srcset and
 * sizes (phones download the smaller copies made by `npm run images`).
 */
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { escapeHtml } from './html.mjs';

/** Widths of the smaller copies kept in assets/images/<width>/. */
export const RESPONSIVE_WIDTHS = [640, 800, 1024, 1600];

const MANIFEST_URL = new URL('./image-manifest.json', import.meta.url);

let manifest;

function loadManifest() {
  if (!manifest) {
    if (!existsSync(MANIFEST_URL)) {
      throw new Error('scripts/lib/image-manifest.json is missing: run `npm run images` first.');
    }
    manifest = JSON.parse(readFileSync(fileURLToPath(MANIFEST_URL), 'utf8'));
  }
  return manifest;
}

/** Size and available widths of a photo, e.g. { width: 1600, height: 900, widths: [640, 1024] }. */
export function imageInfo(src) {
  const info = loadManifest()[src];
  if (!info) throw new Error(`${src} is not in the image manifest: run \`npm run images\`.`);
  return info;
}

/** URL of the copy of an image at the given width (the original when width is its own). */
export function variantPath(src, width) {
  const info = imageInfo(src);
  if (width === info.width) return src;
  return src.replace(/\/([^/]+)$/, `/${width}/$1`);
}

/** `src srcset sizes width height` attributes for an <img>. */
export function imageAttrs(src, sizes) {
  const { width, height, widths } = imageInfo(src);
  const attrs = [`src="${escapeHtml(src)}"`];
  if (widths.length) {
    const srcset = [...widths.map((w) => `${variantPath(src, w)} ${w}w`), `${src} ${width}w`];
    attrs.push(`srcset="${escapeHtml(srcset.join(', '))}"`, `sizes="${escapeHtml(sizes)}"`);
  }
  attrs.push(`width="${width}"`, `height="${height}"`);
  return attrs.join(' ');
}

/** Same srcset and sizes for <link rel="preload" as="image">, so the preload is reused. */
export function preloadAttrs(src, sizes) {
  const { width, widths } = imageInfo(src);
  if (!widths.length) return { src };
  const srcset = [...widths.map((w) => `${variantPath(src, w)} ${w}w`), `${src} ${width}w`].join(
    ', ',
  );
  return { src, srcset, sizes };
}

/**
 * Class that sets an image's focal point, from an object-position value in the data
 * ("center 70%" → "focus-center-70"). The classes live at the end of src/styles/pages.css.
 */
export function focusClass(position) {
  if (!position || position === 'center') return '';
  return `focus-${position.replace(/%/g, '').trim().split(/\s+/).join('-')}`;
}
