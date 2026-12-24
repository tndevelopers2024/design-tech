/**
 * Data-driven page sections, rendered into the pages at build time (so they work and are
 * indexed without JavaScript). Each function fills one <!-- @generated:name --> region;
 * the page scripts in src/ui only add behaviour on top.
 */
import {
  CASE_STUDIES,
  ENQUIRY_TYPES,
  PROCESS_STEPS,
  PROJECT_CATEGORIES,
  SERVICES,
  getAllPortfolioEntries,
  getHomeWorks,
} from '../../src/data/projects.js';
import {
  ARCHITECTURAL_PLATES,
  HOME_SLIDES,
  PRACTICE_SCOPES,
  TYPOLOGIES,
} from '../../src/data/portfolio.js';
import { projectPath } from '../../src/config/site.js';
import { escapeHtml as e } from './html.mjs';
import { focusClass, imageAttrs } from './images.mjs';

const SIZES = {
  caseLead: '(max-width: 820px) 100vw, 45vw',
  caseRest: '(max-width: 820px) 50vw, 22vw',
  work: '(max-width: 820px) 100vw, 62vw',
  card: '(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 33vw',
  feature: '(max-width: 820px) calc(100vw - 32px), 50vw',
  service: '(max-width: 600px) 85vw, 420px',
  plate: '100vw',
};

const padIndex = (n) => String(n).padStart(2, '0');

/** <img> with responsive attributes, focal point class and loading hints. */
function img(image, sizes, { lazy = true, extraClass = '', position } = {}) {
  const classes = [extraClass, focusClass(position ?? image.coverPosition)]
    .filter(Boolean)
    .join(' ');
  return `<img ${imageAttrs(image.src, sizes)}${classes ? ` class="${classes}"` : ''} alt="${e(image.alt)}"${
    lazy ? ' loading="lazy"' : ' fetchpriority="high"'
  } decoding="async" />`;
}

/** Projects shown in the portfolio grid: photographed buildings first, then 3D models. */
export function portfolioProjects() {
  return getAllPortfolioEntries().filter(({ images }) => images.length > 0);
}

function portfolioCategories() {
  const projects = portfolioProjects();
  return PROJECT_CATEGORIES.filter(
    ({ id }) => id === 'all' || projects.some((project) => project.category === id),
  );
}

function caseStudy(cs) {
  const [lead, ...rest] = cs.images;
  const meta = cs.meta.map(
    ([label, value]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`,
  );
  const action = cs.id
    ? `<div class="cs-action"><a class="firm-link" href="${projectPath(cs.id)}">View project<span class="sr-only">: ${e(cs.title)}</span> <span aria-hidden="true">→</span></a></div>`
    : '';
  const restFigures = rest.length
    ? `<div class="cs-rest${rest.length === 1 ? ' cs-rest-1' : ''}">
        ${rest.map((image) => `<figure class="cs-fig" data-frame>${img(image, SIZES.caseRest, { position: cs.position })}</figure>`).join('\n')}
      </div>`
    : '';
  return `<article class="cs-item">
  <div class="cs-grid">
    <div class="cs-text rv">
      <span class="cs-n">${e(cs.num)}</span>
      <h3 class="cs-title">${e(cs.title)}</h3>
      <dl class="cs-meta">${meta.join('\n')}</dl>
      <p class="cs-body">${e(cs.body)}</p>
      ${action}
    </div>
    <div class="cs-media">
      <figure class="cs-fig" data-frame>${img(lead, SIZES.caseLead, { position: cs.position })}</figure>
      ${restFigures}
    </div>
  </div>
</article>`;
}

/**
 * Homepage works as one showcase: a numbered list of names, and beside it the chosen project's
 * photos (one large, one inset) with its details. src/ui/showcase.js switches on scroll, hover, focus or
 * tap; without JavaScript every project is simply shown in turn.
 */
function showcase(works) {
  const items = works.map(
    (cs, i) => `<li class="sw-item${i === 0 ? ' is-on' : ''}">
  <h3><button class="sw-name" type="button" aria-pressed="${i === 0}" aria-controls="sw-${cs.id}"><span class="sw-num" aria-hidden="true">${e(cs.num)}</span><span>${e(cs.title)}</span></button></h3>
</li>`,
  );
  const stages = works.map((cs, i) => {
    const [typology, location, completed] = cs.meta.map(([, value]) => e(value));
    const photos = cs.images.map(
      (image, n) =>
        `<figure class="sw-photo">${img(image, SIZES.work, { position: cs.focus?.[n] ?? undefined })}</figure>`,
    );
    return `<div class="sw-stage${i === 0 ? ' is-on' : ''}" id="sw-${cs.id}">
  <div class="sw-frame">
    ${photos.join('\n')}
    <a class="sw-open" href="${projectPath(cs.id)}" tabindex="-1" aria-hidden="true"></a>
    <button class="sw-swap" type="button" aria-pressed="false"><span class="sr-only">Show the other photo of ${e(cs.title)} large</span></button>
  </div>
  <div class="sw-card">
    <p class="sw-card-title">${e(cs.title)}</p>
    <p class="sw-facts">${typology}<br />${location}<br />Completed ${completed}</p>
    <p>${e(cs.body)}</p>
    <a class="firm-link" href="${projectPath(cs.id)}">View project<span class="sr-only">: ${e(cs.title)}</span> <span aria-hidden="true">→</span></a>
  </div>
</div>`;
  });
  return `<div class="sw-track" data-showcase-track><div class="showcase rv" data-showcase>
  <ul class="sw-list">
    ${items.join('\n')}
  </ul>
  <div class="sw-stages">
    ${stages.join('\n')}
  </div>
</div></div>`;
}

/** Selected works on the homepage, or the case studies on the portfolio page. */
export function renderCaseStudies(set) {
  if (set === 'home') return showcase(getHomeWorks());
  return CASE_STUDIES.map(caseStudy).join('\n');
}

/** Service cards; on the homepage they sit in the auto-scrolling carousel (no reveal). */
export function renderServices({ carousel }) {
  return SERVICES.map(
    (service) => `<article class="sitem${carousel ? '' : ' rv'}">
  <figure class="sitem-media">${img(carousel ? service.card : { src: service.image, alt: service.alt }, SIZES.service)}</figure>
  <div class="sitem-body">
    <span class="si">${e(service.index)}</span>
    <h3>${e(service.title)}</h3>
    <p>${e(service.description)}</p>
  </div>
</article>`,
  ).join('\n');
}

export function renderProcessSteps() {
  return PROCESS_STEPS.map(
    (step) => `<li class="process-step rv">
  <span>${e(step.num)}</span>
  <h3>${e(step.title)}</h3>
  <p>${e(step.description)}</p>
</li>`,
  ).join('\n');
}

export function renderTypologies() {
  return TYPOLOGIES.map(
    ([title, text, kind], index) =>
      `<div class="trow rv"><span class="i">${padIndex(index + 1)}</span><h3>${e(title)}</h3><p>${e(text)}</p><span class="k">${e(kind)}</span></div>`,
  ).join('\n');
}

/** Full-width mood image between the portfolio grid and the case studies. */
export function renderPlate() {
  const [plate] = ARCHITECTURAL_PLATES;
  return `${img({ src: plate.src, alt: '' }, SIZES.plate, { extraClass: 'plate-img' })}
<div class="plate-shade"></div>
<div class="plate-cap">
  <span>${e(plate.caption)}</span>
  <span>${e(plate.line)}</span>
</div>`;
}

/** Portfolio hero: the first project, linked to its page. Its image is the page's LCP. */
export function renderPortfolioFeature() {
  const [project] = portfolioProjects();
  const image = portfolioFeatureImage();
  return `<a class="folio-feature-link" href="${projectPath(project.id)}">
  <div class="folio-cover">${img(image, SIZES.feature, { lazy: false })}</div>
  <div class="folio-feature-caption">
    <div><span>Featured project</span><strong>${e(project.title)}</strong></div>
  </div>
</a>`;
}

/**
 * Image the portfolio hero shows (its <head> preloads it): the project's second photo when
 * there is one, as the first is already on its card just below.
 */
export function portfolioFeatureImage() {
  const { images } = portfolioProjects()[0];
  return images[1] ?? images[0];
}

export function renderPortfolioFilters() {
  return portfolioCategories()
    .map(
      ({ id, label }) =>
        `<button type="button" aria-pressed="${id === 'all'}" aria-controls="portfolioGrid" data-cat="${e(id)}">${e(label)}</button>`,
    )
    .join('\n');
}

export function commissionCount(count) {
  return `${count} ${count === 1 ? 'Commission' : 'Commissions'}`;
}

export function renderPortfolioCount() {
  return commissionCount(portfolioProjects().length);
}

export function renderPortfolioGrid() {
  return portfolioProjects()
    .map((project) => {
      const [lead] = project.images;
      const badge = project.badge ? `<span class="pcard-badge">${e(project.badge)}</span>` : '';
      return `<a class="pcard pcard-illustrated" href="${projectPath(project.id)}" data-cat="${e(project.category)}">
  <div class="pcard-media">${img(lead, SIZES.card)}</div>
  <div class="pcard-body">
    <div class="pcard-top">
      <span class="pcard-idx">${e(project.indexLabel)} / ${e(project.categoryLabel)}</span>
      ${badge}
    </div>
    <h3 class="pcard-title">${e(project.title)}</h3>
    <div class="pcard-meta-row"><span class="pcard-loc">${e(project.location)}</span></div>
  </div>
</a>`;
    })
    .join('\n');
}

/** Toggle buttons for the enquiry form; the first option starts selected. */
function chips(items) {
  return items
    .map(
      (item, index) =>
        `<button type="button"${index === 0 ? ' class="is-on"' : ''} aria-pressed="${index === 0}" data-val="${e(item)}">${e(item)}</button>`,
    )
    .join('\n');
}

export const renderEnquiryTypes = () => chips(ENQUIRY_TYPES);
export const renderPracticeTypes = () => chips(PRACTICE_SCOPES);

/** Homepage slides with the project details and the photo's description filled in. */
function homeSlides() {
  const projects = getAllPortfolioEntries();
  return HOME_SLIDES.map((slide) => {
    const project = projects.find((entry) => entry.id === slide.id);
    const image = project?.images.find(({ src }) => src.endsWith(`/${slide.image}.webp`));
    if (!image) throw new Error(`HOME_SLIDES: ${slide.id} has no photo named ${slide.image}`);
    return {
      id: slide.id,
      image,
      title: slide.title || project.title,
      location: slide.location || project.location,
    };
  });
}

/** Completed-building photos below the walkthrough; the first shows without JavaScript. */
export function renderHomeSlides() {
  const slides = homeSlides();
  return slides
    .map(({ id, image, title, location }, index) => {
      const first = index === 0;
      return `<figure class="slide slide-${e(id)}${first ? ' is-active' : ''}" role="group" aria-roledescription="slide" aria-label="${index + 1} of ${slides.length}"${first ? '' : ' inert'}>
  <img ${imageAttrs(image.src, '100vw')} alt="${e(image.alt)}" loading="lazy" decoding="async" />
  <figcaption><a href="${projectPath(id)}"><b>${e(title)}</b><span>${e(location)}</span></a></figcaption>
</figure>`;
    })
    .join('\n');
}
