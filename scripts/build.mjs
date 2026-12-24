#!/usr/bin/env node
/**
 * Production build into dist/ (what Vercel serves; see vercel.json):
 *   - copies the pages, project pages and public assets (and nothing else: no scripts,
 *     tests, docs or config files reach the live site),
 *   - bundles and minifies the CSS and JavaScript with esbuild,
 *   - adds ?v=<content hash> to stylesheet and script URLs so they can be cached for a year,
 *   - fills in the analytics IDs from the GTM_CONTAINER_ID / GA4_MEASUREMENT_ID environment
 *     variables (set them in Vercel for Production only, or in a local .env file).
 * Run `npm run generate` first if data or templates changed (`npm run check` verifies it).
 */
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { SITE_URL } from '../src/config/site.js';
import { PAGES, STYLESHEETS } from './lib/pages.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ENV_FILE = join(ROOT, '.env');
if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);

const DIST = join(ROOT, 'dist');
const PUBLIC_FILES = ['robots.txt', 'sitemap.xml', 'site.webmanifest'];
const PUBLIC_DIRS = ['assets', 'projects'];
const SCRIPT_ENTRIES = [...new Set(PAGES.map((page) => page.script).concat('src/ui/project.js'))];
const BROWSERS = ['chrome109', 'edge109', 'firefox115', 'safari15.4'];

const ANALYTICS_IDS = {
  gtmContainerId: { env: 'GTM_CONTAINER_ID', pattern: /^GTM-[A-Z0-9]{4,12}$/ },
  ga4MeasurementId: { env: 'GA4_MEASUREMENT_ID', pattern: /^G-[A-Z0-9]{4,16}$/ },
};

/** esbuild plugin: write the analytics IDs from the environment into src/config/site.js. */
const analyticsIds = {
  name: 'analytics-ids',
  setup(build) {
    build.onLoad({ filter: /src[\\/]config[\\/]site\.js$/ }, ({ path }) => {
      let contents = readFileSync(path, 'utf8');
      for (const [key, { env, pattern }] of Object.entries(ANALYTICS_IDS)) {
        const value = (process.env[env] || '').trim();
        if (!value) continue;
        if (!pattern.test(value)) throw new Error(`${env}="${value}" is not a valid ID.`);
        const field = new RegExp(`${key}: '[^']*'`);
        if (!field.test(contents)) throw new Error(`${key} not found in src/config/site.js`);
        contents = contents.replace(field, `${key}: '${value}'`);
        console.log(`  ${env} set`);
      }
      return { contents, loader: 'js' };
    });
  },
};

const hash = (path) => createHash('sha256').update(readFileSync(path)).digest('hex').slice(0, 10);

function copyPublicFiles() {
  for (const file of readdirSync(ROOT).filter((name) => name.endsWith('.html'))) {
    cpSync(join(ROOT, file), join(DIST, file));
  }
  for (const file of PUBLIC_FILES) cpSync(join(ROOT, file), join(DIST, file));
  for (const dir of PUBLIC_DIRS) cpSync(join(ROOT, dir), join(DIST, dir), { recursive: true });
}

async function bundle() {
  await esbuild.build({
    entryPoints: Object.values(STYLESHEETS).map((href) => join(ROOT, href)),
    outdir: join(DIST, 'src/styles'),
    bundle: true,
    minify: true,
    target: BROWSERS,
    external: ['/assets/*'],
    logLevel: 'warning',
  });
  await esbuild.build({
    entryPoints: SCRIPT_ENTRIES.map((file) => join(ROOT, file)),
    outbase: join(ROOT, 'src'),
    outdir: join(DIST, 'src'),
    entryNames: '[dir]/[name]',
    chunkNames: 'chunks/[name]-[hash]',
    bundle: true,
    splitting: true,
    format: 'esm',
    minify: true,
    target: BROWSERS,
    // Three.js comes from the CDN through the chapel page's import map.
    external: ['three', 'three/*'],
    plugins: [analyticsIds],
    logLevel: 'warning',
  });
}

/**
 * Link previews (WhatsApp, Facebook…) can only load images from an address that is live. On
 * Vercel that is the connected domain or, until there is one, the *.vercel.app address.
 * Canonical links and structured data always keep the real domain.
 */
const LIVE_HOST = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const LIVE_URL = LIVE_HOST ? `https://${LIVE_HOST}` : SITE_URL;

function useLiveAddress(html) {
  return html.replace(
    /(<meta\s+(?:property="og:(?:url|image)"|name="twitter:image")\s+content=")([^"]+)"/g,
    (match, tag, url) => `${tag}${url.replace(SITE_URL, LIVE_URL)}"`,
  );
}

/** Add ?v=<hash> to every /src/… stylesheet and script URL in the built pages. */
function versionAssetUrls() {
  const pages = [
    ...readdirSync(DIST).filter((name) => name.endsWith('.html')),
    ...readdirSync(join(DIST, 'projects')).map((name) => `projects/${name}`),
  ];
  for (const page of pages) {
    const path = join(DIST, page);
    const html = readFileSync(path, 'utf8').replace(
      /(href|src)="(\/src\/[^"?]+\.(?:css|js))"/g,
      (match, attr, url) => {
        const file = join(DIST, url);
        if (!existsSync(file)) throw new Error(`${page} refers to ${url}, which was not built`);
        return `${attr}="${url}?v=${hash(file)}"`;
      },
    );
    writeFileSync(path, useLiveAddress(html));
  }
  return pages.length;
}

function totalSize(dir) {
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (entry.isFile()) bytes += readFileSync(join(entry.parentPath, entry.name)).length;
  }
  return bytes;
}

async function main() {
  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST);
  copyPublicFiles();
  await bundle();
  const pages = versionAssetUrls();
  const kb = (bytes) => `${Math.round(bytes / 1024)} KB`;
  console.log(
    `Built ${pages} pages into ${relative(ROOT, DIST)}/ (CSS ${kb(totalSize(join(DIST, 'src/styles')))}, JS ${kb(
      totalSize(join(DIST, 'src')) - totalSize(join(DIST, 'src/styles')),
    )}).`,
  );
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
