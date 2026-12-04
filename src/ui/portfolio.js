import { PROJECT_CATEGORIES, getAllPortfolioEntries } from '../data/projects.js?v=44';
import { $, imgSizeAttrs } from '../utils/dom.js?v=44';
import { wireBackToTop, wireNavigation, wireReveals } from './chrome.js?v=29';
import { renderStaticSections } from './sections.js?v=57';

// Every project with photos is listed: recent commissions first, then the archive.
const ALL_PROJECTS = getAllPortfolioEntries().filter(({ images }) => images.length > 0);
const AVAILABLE_CATEGORIES = PROJECT_CATEGORIES.filter(
  ({ id }) => id === 'all' || ALL_PROJECTS.some((project) => project.category === id),
);

function renderFeature() {
  const host = $('#portfolioFeature');
  const project = ALL_PROJECTS.find((entry) => entry.images.length > 0);
  if (!host || !project) return;

  const image = project.images[0];
  host.innerHTML = `
    <a class="folio-feature-link" href="project?id=${encodeURIComponent(project.id)}">
      <div class="folio-cover">
        <img src="${image.src}" alt="${image.alt}" ${imgSizeAttrs(image.src)}
          ${image.coverPosition ? `style="object-position: ${image.coverPosition}"` : ''}
          fetchpriority="high" decoding="async">
      </div>
      <div class="folio-feature-caption">
        <div><span>Featured project</span><strong>${project.title}</strong></div>
      </div>
    </a>`;
}

function renderFilters(activeCategory, onSelect) {
  const host = $('#portfolioFilters');
  if (!host) return;

  host.innerHTML = AVAILABLE_CATEGORIES.map(
    (c) =>
      `<button type="button" aria-pressed="${c.id === activeCategory}" aria-controls="portfolioGrid" data-cat="${c.id}">${c.label}</button>`,
  ).join('');

  const buttons = host.querySelectorAll('button');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((button) => {
        button.setAttribute('aria-pressed', String(button === btn));
      });
      onSelect(btn.dataset.cat);
    });
  });
}

function renderGrid(categoryId = 'all') {
  const grid = $('#portfolioGrid');
  const countEl = $('#portfolioCount');
  if (!grid) return;

  const items =
    categoryId === 'all' ? ALL_PROJECTS : ALL_PROJECTS.filter((item) => item.category === categoryId);

  if (countEl) {
    countEl.textContent = `${items.length} ${items.length === 1 ? 'Commission' : 'Commissions'}`;
  }

  grid.innerHTML = items
    .map((p) => {
      const leadImage = p.images[0];
      const keyFact = p.facts[0];
      return `
      <a class="pcard${leadImage ? ' pcard-illustrated' : ''}" href="project?id=${encodeURIComponent(p.id)}">
        ${
          leadImage
            ? `<div class="pcard-media">
                 <img src="${leadImage.src}" alt="${leadImage.alt}" ${imgSizeAttrs(leadImage.src)}
                   ${leadImage.coverPosition ? `style="object-position: ${leadImage.coverPosition}"` : ''}
                   loading="lazy" decoding="async">
               </div>`
            : ''
        }
        <div class="pcard-body">
          <div class="pcard-top">
            <span class="pcard-idx">${p.indexLabel} / ${p.categoryLabel}</span>
            ${p.badge ? `<span class="pcard-badge">${p.badge}</span>` : ''}
          </div>
          <h3 class="pcard-title">${p.title}</h3>
          ${!leadImage && keyFact ? `<p class="pcard-fact">${keyFact.label} · ${keyFact.value}</p>` : ''}
          <div class="pcard-meta-row">
            <span class="pcard-loc">${p.location}</span>
          </div>
        </div>
      </a>`;
    })
    .join('');
}

function initPortfolioPage() {
  const requestedCategory = new URLSearchParams(window.location.search).get('cat');
  const validCategory = AVAILABLE_CATEGORIES.some((c) => c.id === requestedCategory)
    ? requestedCategory
    : 'all';

  renderStaticSections();
  renderFeature();
  renderFilters(validCategory, (category) => {
    const url = new URL(window.location.href);
    if (category === 'all') url.searchParams.delete('cat');
    else url.searchParams.set('cat', category);
    history.replaceState(history.state, '', url);
    renderGrid(category);
  });
  renderGrid(validCategory);
  wireNavigation();
  wireBackToTop();
  wireReveals();
}

initPortfolioPage();
