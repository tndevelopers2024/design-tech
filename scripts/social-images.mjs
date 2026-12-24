#!/usr/bin/env node
/**
 * Draws the 1200×630 image that WhatsApp, Facebook, LinkedIn and others show for a shared
 * link: logo, title and a photo, for every page and project (`npm run social`). Run it after
 * changing a title, location or main photo. The text comes from scripts/lib/social.mjs.
 * Needs Google Chrome; set CHROME_PATH if it is not in the default macOS location.
 */
import { mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { escapeHtml as e } from './lib/html.mjs';
import { SOCIAL_IMAGE_SIZE, socialCards } from './lib/social.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OG_DIR = join(ROOT, 'assets/og');
const CHROME =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PHOTO = { width: 1280, height: 1260 };

const dataUri = (type, buffer) => `data:${type};base64,${buffer.toString('base64')}`;
const FONT = dataUri('font/woff2', readFileSync(join(ROOT, 'assets/fonts/marcellus-latin.woff2')));

function headingSize({ length }) {
  if (length > 44) return 44;
  if (length > 26) return 52;
  return 66;
}

async function cardHtml(card) {
  const photo = await sharp(join(ROOT, card.image))
    .resize({ width: PHOTO.width, height: PHOTO.height, fit: 'outside' })
    .jpeg({ quality: 92 })
    .toBuffer();
  return `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Marcellus; src: url(${FONT}); }
* { box-sizing: border-box; margin: 0; }
body { display: grid; grid-template-columns: 600px 600px; width: 1200px; height: 630px;
  font-family: Marcellus, serif; color: #242621; background: #f6f5f2; -webkit-text-stroke: 0.3px; }
.copy { display: flex; flex-direction: column; padding: 56px 52px 52px 60px; }
.brand { display: flex; align-items: center; gap: 18px; font-size: 25px; letter-spacing: 0.24em; text-transform: uppercase; }
.brand svg { width: 52px; height: 52px; }
.text { margin-block: auto; }
.label { font-size: 21px; letter-spacing: 0.06em; color: #79562f; }
h1 { margin: 16px 0 20px; font-weight: 400; font-size: ${headingSize(card.heading)}px; line-height: 1.12; text-wrap: balance; }
.line { font-size: 27px; line-height: 1.42; color: #454740; text-wrap: pretty; }
.site { font-size: 21px; color: #5b5d53; }
img { width: 600px; height: 630px; object-fit: cover; object-position: ${e(card.position || 'center')}; }
</style>
<div class="copy">
  <div class="brand"><svg viewBox="0 0 517 517"><path fill="#242621" fill-rule="evenodd" d="M264 0H386V128H517V250H389V517H0V128H264Z M127 254H264V391H127Z"/><path fill="#d4252b" d="M389 250H517L389 517Z"/></svg>Design Tech</div>
  <div class="text"><p class="label">${e(card.label)}</p><h1>${e(card.heading)}</h1><p class="line">${e(card.line)}</p></div>
  <p class="site">designtechchennai.com</p>
</div>
<img src="${dataUri('image/jpeg', photo)}" alt="">`;
}

async function draw(browser, card) {
  const page = await browser.newPage();
  await page.setViewport({ ...SOCIAL_IMAGE_SIZE, deviceScaleFactor: 1 });
  await page.setContent(await cardHtml(card), { waitUntil: 'load' });
  await page.evaluate(() =>
    document.fonts.ready.then(() => document.querySelector('img').decode()),
  );
  const fits = await page.evaluate(() => {
    const copy = document.querySelector('.copy');
    return copy.scrollHeight <= copy.clientHeight && copy.scrollWidth <= copy.clientWidth;
  });
  if (!fits) throw new Error(`The text of ${card.name} does not fit its sharing image.`);
  const shot = await page.screenshot({ type: 'png' });
  // WhatsApp skips large images: these stay well under 300 KB.
  await sharp(shot)
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(join(OG_DIR, `${card.name}.jpg`));
  await page.close();
}

async function main() {
  mkdirSync(OG_DIR, { recursive: true });
  const cards = socialCards();
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
  try {
    const queue = [...cards];
    const drawNext = async () => {
      while (queue.length) await draw(browser, queue.shift());
    };
    await Promise.all(Array.from({ length: 4 }, drawNext));
  } finally {
    await browser.close();
  }
  const names = new Set(cards.map(({ name }) => `${name}.jpg`));
  for (const file of readdirSync(OG_DIR)) if (!names.has(file)) rmSync(join(OG_DIR, file));
  console.log(`${cards.length} sharing images ready.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
