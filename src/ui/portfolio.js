import { PROJECT_CATEGORIES, getAllPortfolioEntries } from '../data/projects.js';
import { $ } from '../utils/dom.js';
import { wireNavigation, wireReveals } from './chrome.js';
import { renderStaticSections } from './sections.js';

const ALL_PROJECTS = getAllPortfolioEntries();

function renderFilters(activeCategory, onSelect) {
  const host = $('#portfolioFilters');
  if (!host) return;

  host.innerHTML = PROJECT_CATEGORIES.map(
    (c) =>
      `<button class="fbtn${c.id === activeCategory ? ' active' : ''}" type="button" role="tab" aria-selected="${c.id === activeCategory}" data-cat="${c.id}">${c.label}</button>`,
  ).join('');

  host.querySelectorAll('.fbtn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat;
      host.querySelectorAll('.fbtn').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      onSelect(cat);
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
      <a class="pcard" href="project.html?id=${encodeURIComponent(p.id)}">
        ${
          leadImage
            ? `<div class="pcard-media">
                 <img src="${leadImage.src}" alt="${leadImage.alt}" loading="lazy" decoding="async">
               </div>`
            : `<div class="pcard-media pcard-placeholder">
                 <div class="pcard-plate-inner">
                   <small>${keyFact ? keyFact.label : p.categoryLabel}</small>
                   <strong>${keyFact ? keyFact.value : p.status}</strong>
                 </div>
               </div>`
        }
        <div class="pcard-body">
          <div class="pcard-top">
            <span class="pcard-idx">${p.indexLabel} · ${p.categoryLabel}</span>
            ${p.badge ? `<span class="proj-badge">${p.badge}</span>` : ''}
          </div>
          <h3 class="pcard-title">${p.title}</h3>
          <div class="pcard-meta-row">
            <span class="pcard-loc">${p.location}</span>
            <span class="pcard-arrow" aria-hidden="true">→</span>
          </div>
        </div>
      </a>`;
    })
    .join('');
}

function initPortfolioPage() {
  const requestedCategory = new URLSearchParams(window.location.search).get('cat');
  const validCategory = PROJECT_CATEGORIES.some((c) => c.id === requestedCategory)
    ? requestedCategory
    : 'all';

  renderStaticSections();
  renderFilters(validCategory, (cat) => renderGrid(cat));
  renderGrid(validCategory);
  wireNavigation();
  wireReveals();
}

initPortfolioPage();
