/**
 * Static page for one portfolio project, written to projects/<id>.html by
 * `npm run generate`. src/ui/project.js only adds the gallery viewer on top.
 */
import { PROCESS_STEPS } from '../../src/data/projects.js';
import { projectPath } from '../../src/config/site.js';
import { escapeHtml, lines } from './html.mjs';
import { focusClass, imageAttrs } from './images.mjs';
import { HERO_IMAGE_SIZES } from './pages.mjs';
import {
  WALKTHROUGH_PROJECT_ID,
  WALKTHROUGH_START,
  WALKTHROUGH_STATUS,
  WALKTHROUGH_STORY,
} from './walkthrough.mjs';

const PRACTICE_DETAILS = {
  'Design Tech · Architecture': {
    heading: 'Architectural Consultancy & Master Planning',
    lead: 'Led by Ar. Sarath Chandrakanth—combining creative design vision, structural & MEP consultant coordination, and construction management.',
    capabilities: [
      'Architectural Design',
      'Master Planning',
      'Structural & Site Consultancy',
      'Construction Management',
    ],
  },
  'Design Tech Projects · Interiors': {
    heading: 'Bespoke Interior Design & Execution',
    lead: 'Led by Ar. Selvayalini Chandrakanth—guiding material palettes, bespoke joinery, spatial detailing, and on-site interior execution.',
    capabilities: [
      'Conceptual Interior Design',
      'Space Planning & Detailing',
      'Bespoke Joinery & Materials',
      'On-site Interior Execution',
    ],
  },
  'DC Executions · Commercial': {
    heading: 'Commercial Design & Turnkey Build',
    lead: 'Led by Ar. Dipen Chandrakanth and Ar. Selvayalini Chandrakanth—delivering end-to-end commercial interiors with hands-on technical execution.',
    capabilities: [
      'Commercial Design & Build',
      'Design Development',
      'Hands-on Site Execution',
      'Turnkey Project Delivery',
    ],
  },
};

export const GALLERY_IMAGE_SIZES = '(max-width: 820px) 100vw, 45vw';

const e = escapeHtml;

function cover(project) {
  const image = project.images[0];
  const fact = project.facts[0];
  const media = image
    ? `<div class="folio-cover">
        <img ${imageAttrs(image.src, HERO_IMAGE_SIZES)}${
          image.coverPosition ? ` class="${focusClass(image.coverPosition)}"` : ''
        } alt="${e(image.alt)}" fetchpriority="high" decoding="async" />
      </div>`
    : `<div class="folio-cover folio-cover-fact">
        <div><span>${e(fact?.label || 'Project type')}</span><strong>${e(fact?.value || project.categoryLabel)}</strong></div>
      </div>`;
  const badge =
    project.badge && project.badge !== project.status ? `<span>${e(project.badge)}</span>` : '';

  return `<figure class="hero-banner-media folio-feature" id="projCover">
    ${media}
    <figcaption class="folio-feature-caption">
      <span>${e(project.status)}</span>
      ${badge}
    </figcaption>
  </figure>`;
}

function definitionList(rows) {
  return rows
    .map(([label, value]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`)
    .join('\n');
}

function narrative(project) {
  if (!project.narrative) return '';
  return `<div class="project-narrative">
    <h2>${e(project.narrative.heading)}</h2>
    ${project.narrative.paragraphs.map((text) => `<p>${e(text)}</p>`).join('\n')}
  </div>`;
}

function gallery(project) {
  const single = project.images.length === 1 ? ' project-boards-single' : '';
  return `<section class="project-gallery" id="projectGallery" aria-labelledby="galleryHeading">
    <h2 id="galleryHeading">Project gallery</h2>
    <div class="project-boards${single}">
      ${project.images
        .map(
          (image, index) => `<figure class="project-fig">
        <a href="${e(image.src)}" data-board="${index}" aria-label="Open image ${index + 1} of ${project.images.length}: ${e(image.alt)}">
          <img ${imageAttrs(image.src, GALLERY_IMAGE_SIZES)} alt="${e(image.alt)}" loading="lazy" decoding="async" />
        </a>
        <figcaption>${e(image.alt)}</figcaption>
      </figure>`,
        )
        .join('\n')}
    </div>
  </section>`;
}

function specSheet(project) {
  const practice =
    PRACTICE_DETAILS[project.practiceScope] || PRACTICE_DETAILS['Design Tech · Architecture'];
  return `<div class="project-spec-sheet">
    <div class="label">${e(project.practiceScope)}</div>
    <h2>${e(practice.heading)}</h2>
    <p class="lead">${e(practice.lead)}</p>
    <ul class="project-cap-list">
      ${practice.capabilities
        .map(
          (item, idx) =>
            `<li><span>${String(idx + 1).padStart(2, '0')}</span><b>${e(item)}</b></li>`,
        )
        .join('\n')}
    </ul>
    <dl class="project-delivery-grid">
      ${PROCESS_STEPS.map(
        (step) => `<div class="project-spec-cell">
        <dt>${e(step.num)} · ${e(step.title)}</dt>
        <dd>${e(step.description)}</dd>
      </div>`,
      ).join('\n')}
    </dl>
  </div>`;
}

function actions(project) {
  const enquiryHref = `/contact?type=${encodeURIComponent(project.enquiryType)}&practice=${encodeURIComponent(project.practiceScope)}#enquiry`;
  return lines(
    `<a class="cta" href="${e(enquiryHref)}"><span>Enquire about a similar project</span></a>`,
    `<a class="folio-link" href="/portfolio?cat=${encodeURIComponent(project.category)}#commissions">Browse this category</a>`,
  );
}

function pager(prev, next) {
  const card = (
    entry,
    className,
    label,
  ) => `<a class="pager-card ${className}" href="${projectPath(entry.id)}">
    <span>${label}</span>
    <b>${e(entry.title)}</b>
    <em>${e(entry.location)}</em>
  </a>`;
  return lines(
    card(prev, 'pager-prev', `← Previous · ${prev.indexLabel}`),
    card(next, 'pager-next', `Next · ${next.indexLabel} →`),
  );
}

function viewer(project) {
  const first = project.images[0];
  if (!first) return '';
  return `<dialog class="project-viewer" id="projectViewer" aria-labelledby="viewerTitle">
  <div class="viewer-bar">
    <h2 id="viewerTitle">Project gallery</h2>
    <form method="dialog"><button type="submit" autofocus aria-label="Close gallery">Close <span aria-hidden="true">×</span></button></form>
  </div>
  <img id="viewerImage" src="${e(first.src)}" alt="${e(first.alt)}" />
  <p id="viewerCaption" aria-live="polite"></p>
  <div class="viewer-controls">
    <button type="button" id="viewerPrevious" aria-label="Previous image">←</button>
    <a id="viewerOriginal" href="${e(first.src)}" target="_blank" rel="noopener">Open full image</a>
    <button type="button" id="viewerNext" aria-label="Next image">→</button>
  </div>
</dialog>`;
}

/** Main content of a project page (between the generated header and footer). */
export function renderProjectMain({ project, prev, next, total }) {
  const hasImages = project.images.length > 0;
  const walkthrough = project.id === WALKTHROUGH_PROJECT_ID;
  const dossier = [
    ['Index', `${project.indexLabel} / ${String(total).padStart(2, '0')}`],
    ['Typology', project.categoryLabel],
    ['Location', project.location],
    ['Status', project.status],
    ['Practice', project.practiceScope],
  ];

  return `<main id="main" tabindex="-1">
  ${walkthrough ? WALKTHROUGH_STORY : ''}
  <section class="sec page-hero project-hero" id="projectIntro">
    <div class="wrap">
      <div class="hero-banner">
        <div class="hero-banner-copy">
          <nav class="hero-crumb project-trail" aria-label="Breadcrumb">
            <a href="/portfolio#commissions">← Portfolio</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">${e(project.categoryLabel)}</span>
          </nav>
          <h1 class="h1 page-hero-title">${e(project.title)}</h1>
          <p class="project-place">${e(project.location)}</p>
          <p class="lead page-hero-lead">${e(project.summary)}</p>
          <div class="hero-actions">
            ${walkthrough ? WALKTHROUGH_START : ''}
            <a class="hero-btn ${walkthrough ? 'hero-btn-secondary' : 'hero-btn-primary'}" href="${hasImages ? '#projectGallery' : '#projectDetailsTitle'}">${
              hasImages ? 'Explore the gallery' : 'View project details'
            } <span aria-hidden="true">↓</span></a>
          </div>
          ${walkthrough ? WALKTHROUGH_STATUS : ''}
        </div>
        ${cover(project)}
      </div>
      <dl class="project-facts-strip">
        ${definitionList(project.facts.map((fact) => [fact.label, fact.value]))}
      </dl>
    </div>
  </section>

  <section class="sec project-body-sec">
    <div class="wrap project-layout">
      <aside class="project-dossier" aria-labelledby="projectDetailsTitle">
        <h2 id="projectDetailsTitle" class="project-dossier-head">Project details</h2>
        <dl class="project-meta-list">
          ${definitionList(dossier)}
        </dl>
        <div class="project-actions">
          ${actions(project)}
        </div>
      </aside>
      <div class="project-content">
        ${narrative(project)}
        ${hasImages ? gallery(project) : specSheet(project)}
      </div>
    </div>
  </section>

  <section class="sec project-pager-sec">
    <div class="wrap">
      <nav class="project-pager" aria-label="Browse commissions">
        ${pager(prev, next)}
      </nav>
    </div>
  </section>
</main>`;
}

/** Dialog appended after the footer (outside <main>). */
export function renderProjectViewer(project) {
  return viewer(project);
}
