#!/usr/bin/env node
/**
 * Writes everything that is generated from src/config, src/data and scripts/lib:
 *   - the shared regions of every page (<!-- @generated:name --> … <!-- @end:name -->),
 *   - one static page per project in projects/<id>.html,
 *   - sitemap.xml, vercel.json and _headers (with the inline-script hashes for the CSP).
 * Output is formatted with Prettier. `--check` changes nothing and fails if any output
 * is out of date or a page breaks the SEO length rules (used by `npm run check`).
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as prettier from 'prettier';
import { SITE_URL, projectPath } from '../src/config/site.js';
import { getAllPortfolioEntries, getProjectById } from '../src/data/projects.js';
import { headersFile, vercelConfig } from './lib/headers.mjs';
import { escapeHtml } from './lib/html.mjs';
import { imageAttrs, preloadAttrs } from './lib/images.mjs';
import { HERO_IMAGE_SIZES, PAGES, STYLESHEETS, SUBPAGE_STYLES } from './lib/pages.mjs';
import { renderFooter, renderHead, renderHeader, renderSocialLinks } from './lib/partials.mjs';
import { renderProjectMain, renderProjectViewer } from './lib/project-page.mjs';
import * as sections from './lib/sections.mjs';
import { SOCIAL_IMAGE_SIZE, pageCardName, socialCards } from './lib/social.mjs';
import { WALKTHROUGH_PROJECT_ID, WALKTHROUGH_SHELL } from './lib/walkthrough.mjs';
import {
  DESCRIPTION_RANGE,
  TITLE_RANGE,
  checkLength,
  projectDescription,
  projectTitle,
} from './lib/seo.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CHECK = process.argv.includes('--check');
const REGION = /<!-- @generated:([a-z-]+) -->[\s\S]*?<!-- @end:\1 -->/g;

const year = new Date().getFullYear();
const problems = [];
const outputs = new Map();

/** Content of each named region a page can contain. */
const REGIONS = {
  head: (page) => renderHead(page),
  header: (page) => renderHeader(page),
  footer: (page) => renderFooter(page, { year }),
  'hero-image': (page) =>
    `<img ${imageAttrs(page.heroImage.src, page.heroSizes ?? HERO_IMAGE_SIZES)} alt="${escapeHtml(page.heroImage.alt)}" fetchpriority="high" decoding="async" />`,
  'case-studies-home': () => sections.renderCaseStudies('home'),
  'case-studies': () => sections.renderCaseStudies('all'),
  'services-carousel': () => sections.renderServices({ carousel: true }),
  'services-grid': () => sections.renderServices({ carousel: false }),
  'process-steps': () => sections.renderProcessSteps(),
  typologies: () => sections.renderTypologies(),
  plate: () => sections.renderPlate(),
  'portfolio-feature': () => sections.renderPortfolioFeature(),
  'portfolio-filters': () => sections.renderPortfolioFilters(),
  'portfolio-count': () => sections.renderPortfolioCount(),
  'portfolio-grid': () => sections.renderPortfolioGrid(),
  'enquiry-types': () => sections.renderEnquiryTypes(),
  'practice-types': () => sections.renderPracticeTypes(),
  'social-links': () => renderSocialLinks(),
  'home-slides': () => sections.renderHomeSlides(),
};

function fillRegions(html, page, file) {
  return html.replace(REGION, (_, name) => {
    const render = REGIONS[name];
    if (!render) {
      problems.push(`${file}: unknown region "${name}"`);
      return _;
    }
    return `<!-- @generated:${name} -->\n${render(page)}\n<!-- @end:${name} -->`;
  });
}

/** Page metadata as the head template expects it. */
function heroPreload(page) {
  if (page.preloadFeature) {
    return preloadAttrs(sections.portfolioFeatureImage().src, HERO_IMAGE_SIZES);
  }
  return page.heroImage && preloadAttrs(page.heroImage.src, page.heroSizes ?? HERO_IMAGE_SIZES);
}

function withDefaults(page) {
  return {
    ...page,
    stylesheets: page.styles.map((key) => STYLESHEETS[key]),
    breadcrumbTrail: page.breadcrumb ? [{ name: page.breadcrumb, path: page.path }] : null,
    preloadImage: heroPreload(page),
    socialImage: page.card && {
      path: `/assets/og/${pageCardName(page)}.jpg`,
      ...SOCIAL_IMAGE_SIZE,
      alt: `Design Tech: ${page.card.line}`,
    },
  };
}

function checkSeo(file, page) {
  problems.push(
    ...[
      checkLength(`${file} title`, page.title, TITLE_RANGE),
      checkLength(`${file} description`, page.description, DESCRIPTION_RANGE),
    ].filter(Boolean),
  );
}

function projectPage(entry) {
  const { project } = entry;
  const cover = project.images[0];
  const walkthrough = project.id === WALKTHROUGH_PROJECT_ID;
  const page = {
    walkthrough,
    navSolidAt: walkthrough ? 'projectIntro' : undefined,
    path: projectPath(project.id),
    nav: 'portfolio',
    title: projectTitle(project),
    description: projectDescription(project),
    socialImage: {
      path: `/assets/og/${project.id}.jpg`,
      ...SOCIAL_IMAGE_SIZE,
      alt: `${project.title}, ${project.location}, by Design Tech`,
    },
    ogType: 'article',
    stylesheets: SUBPAGE_STYLES.map((key) => STYLESHEETS[key]),
    breadcrumbTrail: [
      { name: 'Portfolio', path: '/portfolio' },
      { name: project.title, path: projectPath(project.id) },
    ],
    preloadImage: cover && preloadAttrs(cover.src, HERO_IMAGE_SIZES),
    script: 'src/ui/project.js',
  };
  const html = `<!doctype html>
<html lang="en">
  <head>
    <!-- @generated:head --><!-- @end:head -->
  </head>
  <body class="page-sub page-project" data-project-id="${escapeHtml(project.id)}">
    ${walkthrough ? WALKTHROUGH_SHELL : ''}
    <!-- @generated:header --><!-- @end:header -->
    ${renderProjectMain(entry)}
    <!-- @generated:footer --><!-- @end:footer -->
    ${renderProjectViewer(project)}
  </body>
</html>`;
  return { page, html };
}

async function format(file, source) {
  const parser = file.endsWith('.json') ? 'json' : file.endsWith('.html') ? 'html' : null;
  if (!parser) return source;
  const options = (await prettier.resolveConfig(join(ROOT, file))) || {};
  return prettier.format(source, { ...options, parser });
}

function sitemap(paths) {
  const urls = paths.map(
    ({ path, changefreq, priority }) => `  <url>
    <loc>${SITE_URL}${path}</loc>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}

/** SHA-256 hashes of every inline script that runs (JSON-LD data blocks never run). */
function inlineScriptHashes(htmlFiles) {
  const hashes = new Set();
  for (const html of htmlFiles) {
    for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/\bsrc=/.test(attrs) || /application\/ld\+json/.test(attrs)) continue;
      hashes.add(`sha256-${createHash('sha256').update(body).digest('base64')}`);
    }
  }
  return [...hashes].sort();
}

function checkFocusClasses(htmlFiles) {
  const css = readFileSync(join(ROOT, 'src/styles/pages.css'), 'utf8');
  const used = new Set(htmlFiles.flatMap((html) => html.match(/\bfocus-[a-z0-9-]+/g) || []));
  for (const name of used) {
    if (!css.includes(`img.${name} `)) {
      problems.push(`src/styles/pages.css has no rule for the focal point class .${name}`);
    }
  }
}

function checkUnique(label, entries) {
  const seen = new Map();
  for (const [file, value] of entries) {
    if (seen.has(value)) problems.push(`${file} has the same ${label} as ${seen.get(value)}`);
    seen.set(value, file);
  }
}

async function main() {
  const seoEntries = [];

  for (const page of PAGES) {
    const source = readFileSync(join(ROOT, page.file), 'utf8');
    const full = withDefaults(page);
    checkSeo(page.file, full);
    if (!page.noindex) seoEntries.push([page.file, full]);
    outputs.set(page.file, await format(page.file, fillRegions(source, full, page.file)));
  }

  const projectFiles = new Set();
  for (const { id } of getAllPortfolioEntries()) {
    const file = `projects/${id}.html`;
    projectFiles.add(file);
    const { page, html } = projectPage(getProjectById(id));
    checkSeo(file, page);
    seoEntries.push([file, page]);
    outputs.set(file, await format(file, fillRegions(html, page, file)));
  }

  checkUnique(
    'title',
    seoEntries.map(([file, page]) => [file, page.title]),
  );
  checkUnique(
    'description',
    seoEntries.map(([file, page]) => [file, page.description]),
  );

  for (const { name } of socialCards()) {
    if (!existsSync(join(ROOT, `assets/og/${name}.jpg`))) {
      problems.push(`assets/og/${name}.jpg is missing: run \`npm run social\``);
    }
  }

  const htmlFiles = [...outputs.values()];
  checkFocusClasses(htmlFiles);
  const hashes = inlineScriptHashes(htmlFiles);

  const sitemapEntries = [
    ...PAGES.filter((page) => page.path && !page.noindex).map((page) => ({
      path: page.path,
      ...page.sitemap,
    })),
    ...getAllPortfolioEntries().map(({ id }) => ({
      path: projectPath(id),
      changefreq: 'yearly',
      priority: '0.6',
    })),
  ];
  outputs.set('sitemap.xml', sitemap(sitemapEntries));
  outputs.set('vercel.json', await format('vercel.json', JSON.stringify(vercelConfig(hashes))));
  outputs.set('_headers', headersFile(hashes));

  const projectDir = join(ROOT, 'projects');
  const staleProjects = existsSync(projectDir)
    ? readdirSync(projectDir)
        .map((name) => `projects/${name}`)
        .filter((file) => !projectFiles.has(file))
    : [];

  if (CHECK) {
    for (const [file, content] of outputs) {
      const path = join(ROOT, file);
      if (!existsSync(path) || readFileSync(path, 'utf8') !== content) {
        problems.push(`${file} is out of date: run \`npm run generate\``);
      }
    }
    for (const file of staleProjects)
      problems.push(`${file} has no project data: run \`npm run generate\``);
  } else {
    mkdirSync(projectDir, { recursive: true });
    for (const file of staleProjects) rmSync(join(ROOT, file));
    for (const [file, content] of outputs) {
      const path = join(ROOT, file);
      if (!existsSync(path) || readFileSync(path, 'utf8') !== content) writeFileSync(path, content);
    }
  }

  if (problems.length) {
    console.error(problems.map((problem) => `✖ ${problem}`).join('\n'));
    process.exitCode = 1;
    return;
  }
  console.log(
    CHECK
      ? `Generated files are up to date (${outputs.size} checked).`
      : `Generated ${outputs.size} files (${projectFiles.size} project pages).`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
