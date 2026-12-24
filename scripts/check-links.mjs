#!/usr/bin/env node
/**
 * Checks every link, image, script and stylesheet in the pages (part of `npm run check`):
 * internal targets must exist, #anchors must match an id (browsers handle #top), and links that open a new tab on
 * another site need rel="noopener noreferrer". External sites are not contacted.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const EXTERNAL = /^(?:https?:)?\/\/|^(?:mailto|tel|data|blob):/;

const pages = [
  ...readdirSync(ROOT).filter((name) => name.endsWith('.html')),
  ...readdirSync(join(ROOT, 'projects')).map((name) => `projects/${name}`),
];
const sources = new Map(pages.map((file) => [file, readFileSync(join(ROOT, file), 'utf8')]));
const ids = new Map(
  [...sources].map(([file, html]) => [
    file,
    new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id)),
  ]),
);
const problems = new Set();
let checked = 0;

/** File a root-relative URL is served from (/about → about.html). */
function targetFile(path, page) {
  if (!path) return page;
  if (path === '/') return 'index.html';
  const file = path.replace(/^\//, '');
  return /\.[a-z0-9]+$/i.test(file) ? file : `${file}.html`;
}

function checkUrl(page, raw) {
  const url = raw.replaceAll('&amp;', '&').trim();
  if (!url || EXTERNAL.test(url)) return;
  checked += 1;
  const [beforeHash, hash] = url.split('#');
  const file = targetFile(beforeHash.split('?')[0], page);
  if (!existsSync(join(ROOT, file))) problems.add(`${page}: ${url} does not exist`);
  else if (hash && hash !== 'top' && ids.has(file) && !ids.get(file).has(hash)) {
    problems.add(`${page}: ${url} has no matching id in ${file}`);
  }
}

for (const [page, html] of sources) {
  for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) checkUrl(page, url);
  for (const [, set] of html.matchAll(/\s(?:imagesrcset|srcset)="([^"]*)"/g)) {
    for (const candidate of set.split(',')) checkUrl(page, candidate.trim().split(/\s+/)[0]);
  }
  for (const [tag] of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
    if (/href="https?:/.test(tag) && !/rel="noopener noreferrer"/.test(tag)) {
      problems.add(`${page}: needs rel="noopener noreferrer": ${tag.replace(/\s+/g, ' ')}`);
    }
  }
}

if (problems.size) {
  console.error([...problems].map((problem) => `✖ ${problem}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Links are fine (${checked} checked in ${pages.length} pages).`);
}
