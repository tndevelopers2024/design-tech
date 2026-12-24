#!/usr/bin/env node
/**
 * Loads every page in headless Chrome and reports problems (`npm run test:browser`):
 *   - at the checklist widths (360–1920 px) and two landscape sizes: horizontal scrolling,
 *     console errors (including Content-Security-Policy violations) and failed requests;
 *   - exactly one <h1> per page;
 *   - axe-core accessibility checks (WCAG 2.2 A/AA and best practices) in light and dark;
 *   - on phones: body text under 16 px and tap targets under 44×44 px (warnings).
 *   - the chapel's 3D walkthrough starts when its button is pressed.
 * Serves dist/ (run `npm run build` first) unless --root . is given. Needs Google Chrome;
 * set CHROME_PATH if it is not in the default macOS location.
 */
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const SERVE_ROOT = args.includes('--root') ? args[args.indexOf('--root') + 1] : 'dist';
const PORT = 8091;
const BASE = `http://localhost:${PORT}`;
const CHROME =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const AXE_SOURCE = readFileSync(
  createRequire(import.meta.url).resolve('axe-core/axe.min.js'),
  'utf8',
);

const VIEWPORTS = [
  { width: 360, height: 780, phone: true },
  { width: 390, height: 844, phone: true },
  { width: 414, height: 896, phone: true },
  { width: 768, height: 1024, phone: true },
  { width: 844, height: 390, phone: true, label: 'phone landscape' },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];
const AXE_VIEWPORTS = [390, 1280];
const PARALLEL_PAGES = 4;

const errors = [];
const warnings = [];

function pagePaths() {
  const dir = join(ROOT, SERVE_ROOT);
  const top = readdirSync(dir)
    .filter((file) => file.endsWith('.html') && file !== '404.html')
    .map((file) => (file === 'index.html' ? '/' : `/${file.replace(/\.html$/, '')}`));
  const projects = readdirSync(join(dir, 'projects')).map(
    (file) => `/projects/${file.replace(/\.html$/, '')}`,
  );
  return [...top, '/missing-page-check', ...projects];
}

function startServer() {
  const server = spawn('python3', ['serve.py', String(PORT), '--root', SERVE_ROOT], { cwd: ROOT });
  return new Promise((resolve, reject) => {
    server.stdout.on('data', () => resolve(server));
    server.on('error', reject);
  });
}

async function pageChecks(page, path, viewport) {
  return page.evaluate((phone) => {
    const result = { overflow: 0, h1: 0, smallText: [], smallTargets: [] };
    result.overflow = document.documentElement.scrollWidth - window.innerWidth;
    result.h1 = document.querySelectorAll('h1').length;
    if (!phone) return result;
    const visible = (el) => {
      const box = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return box.width > 0 && box.height > 0 && style.visibility !== 'hidden';
    };
    for (const p of document.querySelectorAll('main p, main li, main dd')) {
      const size = parseFloat(getComputedStyle(p).fontSize);
      if (visible(p) && size < 16 && p.textContent.trim().length > 60) {
        result.smallText.push(`${p.className || p.localName} (${size}px)`);
      }
    }
    for (const el of document.querySelectorAll('a[href], button, input, select, textarea')) {
      if (!visible(el) || el.closest('p, li p, .footer-mega, [aria-hidden="true"]')) continue;
      if (el.classList.contains('skip-link')) continue;
      const target = el.type === 'checkbox' ? el.closest('label') || el : el;
      const box = target.getBoundingClientRect();
      if (box.width < 44 || box.height < 44) {
        // Inline text links inside sentences are exempt (WCAG 2.5.8).
        if (el.localName === 'a' && getComputedStyle(el).display === 'inline') continue;
        result.smallTargets.push(
          `${el.localName}${el.id ? `#${el.id}` : ''}.${el.className || ''} ${Math.round(box.width)}×${Math.round(box.height)}`,
        );
      }
    }
    result.smallText = [...new Set(result.smallText)].slice(0, 5);
    result.smallTargets = [...new Set(result.smallTargets)].slice(0, 8);
    return result;
  }, Boolean(viewport.phone));
}

async function runAxe(page) {
  await page.evaluate(AXE_SOURCE);
  return page.evaluate(async () => {
    const result = await window.axe.run(document, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
    });
    return result.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
    }));
  });
}

async function checkPage(browser, path) {
  const page = await browser.newPage();
  const problems = [];
  page.on('console', (message) => {
    // The missing-page check is expected to log its own 404.
    if (
      message.type() === 'error' &&
      !(path.includes('missing-page') && message.text().includes('404'))
    ) {
      problems.push(`console: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => problems.push(`script error: ${error.message}`));
  page.on('requestfailed', (request) => {
    const reason = request.failure()?.errorText || '';
    if (request.url().startsWith(BASE) && !reason.includes('ERR_ABORTED')) {
      problems.push(`request failed: ${request.url()} ${reason}`);
    }
  });
  page.on('response', (response) => {
    const url = response.url();
    if (url.startsWith(BASE) && response.status() >= 400 && !url.includes('missing-page-check')) {
      problems.push(`${response.status()} ${url}`);
    }
  });

  let loadedAsPhone = null;
  for (const viewport of VIEWPORTS) {
    await page.setViewport({
      width: viewport.width,
      height: viewport.height,
      isMobile: Boolean(viewport.phone),
      hasTouch: Boolean(viewport.phone),
    });
    // One load as a phone and one as a computer; the other sizes of each only resize it.
    if (viewport.phone !== loadedAsPhone) {
      loadedAsPhone = viewport.phone;
      await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle0', timeout: 60000 });
    } else {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    const label = viewport.label || `${viewport.width}px`;
    const result = await pageChecks(page, path, viewport);
    if (result.overflow > 1) problems.push(`horizontal scroll of ${result.overflow}px at ${label}`);
    if (result.h1 !== 1) problems.push(`${result.h1} <h1> elements (expected 1)`);
    if (result.smallText.length) {
      warnings.push(`${path} @${label}: text under 16px: ${result.smallText.join(', ')}`);
    }
    if (result.smallTargets.length) {
      warnings.push(`${path} @${label}: tap targets under 44px: ${result.smallTargets.join('; ')}`);
    }

    if (AXE_VIEWPORTS.includes(viewport.width)) {
      for (const theme of ['light', 'dark']) {
        await page.evaluate((t) => {
          document.documentElement.dataset.theme = t;
        }, theme);
        // Skip fades and reveals so contrast is measured on the final colours.
        await page.addStyleTag({
          content:
            '*, *::before, *::after { transition: none !important; animation: none !important; }',
        });
        await page.evaluate(() => {
          document.querySelectorAll('.rv').forEach((el) => el.classList.add('is-in'));
          window.scrollTo(0, document.body.scrollHeight);
        });
        await new Promise((resolve) => setTimeout(resolve, 300));
        for (const v of await runAxe(page)) {
          const line = `axe ${v.impact} ${v.id} (${theme}, ${label}): ${v.help} — ${v.nodes.join(' | ')}`;
          (['serious', 'critical'].includes(v.impact) ? problems : warnings).push(
            v.impact === 'serious' || v.impact === 'critical' ? line : `${path}: ${line}`,
          );
        }
      }
    }
  }
  await page.close();
  return [...new Set(problems)].map((problem) => `${path}: ${problem}`);
}

/** Press "Start 3D walkthrough" on the chapel page and wait for the first frame. */
async function checkWalkthrough(browser) {
  const path = '/projects/st-joseph';
  const page = await browser.newPage();
  const problems = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`${path} (3D): ${message.text()}`);
  });
  page.on('pageerror', (error) => problems.push(`${path} (3D): ${error.message}`));
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto(`${BASE}${path}`, { waitUntil: 'load' });
  await page.click('#walkthroughStart');
  await page
    .waitForSelector('html.scene-ready:not(.nogl)', { timeout: 60000 })
    .catch(() => problems.push(`${path}: the 3D walkthrough did not start`));
  await page.close();
  return problems;
}

async function main() {
  const server = await startServer();
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    // Real GPU rendering, so the 3D walkthrough page runs as it would for visitors.
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
  });
  try {
    const queue = pagePaths();
    const checkNext = async () => {
      while (queue.length) {
        const path = queue.shift();
        const problems = await checkPage(browser, path);
        errors.push(...problems);
        console.log(`${path} … ${problems.length ? `\n  ✖ ${problems.join('\n  ✖ ')}` : 'ok'}`);
      }
    };
    await Promise.all(Array.from({ length: PARALLEL_PAGES }, checkNext));
    errors.push(...(await checkWalkthrough(browser)));
  } finally {
    await browser.close();
    server.kill();
  }
  if (warnings.length) {
    console.log(
      `\nWarnings (${warnings.length}):\n${[...new Set(warnings)].map((w) => `  ⚠ ${w}`).join('\n')}`,
    );
  }
  if (errors.length) {
    console.error(`\nProblems (${errors.length}):\n${errors.map((e) => `  ✖ ${e}`).join('\n')}`);
    process.exitCode = 1;
  } else {
    console.log('\nAll pages passed.');
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
