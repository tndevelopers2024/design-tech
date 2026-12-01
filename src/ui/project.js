import { PROCESS_STEPS, getProjectById } from '../data/projects.js';
import { $ } from '../utils/dom.js';
import { wireBackToTop, wireNavigation, wireReveals } from './chrome.js';

const CATEGORY_HERO_FALLBACKS = {
  convention: {
    src: 'assets/images/plate-pavilion.jpg',
    alt: 'Convention and exhibition pavilion architecture',
  },
  hospital: {
    src: 'assets/images/healthcare-interior.jpg',
    alt: 'Healthcare interior architecture',
  },
  sacred: {
    src: 'assets/images/practice-architecture.jpg',
    alt: 'Monumental sacred architectural court',
  },
  industrial: {
    src: 'assets/images/practice-commercial.jpg',
    alt: 'Industrial and corporate architecture',
  },
  residential: {
    src: 'assets/images/render-1.jpg',
    alt: 'Custom residential architecture render',
  },
};

const PRACTICE_DETAILS = {
  'Design Tech · Architecture': {
    heading: 'Architectural Consultancy & Master Planning',
    lead: 'Led by Ar. Sarath Chandrakanth—combining creative design vision, structural & MEP consultant coordination, and construction management.',
    capabilities: ['Architectural Design', 'Master Planning', 'Structural & Site Consultancy', 'Construction Management'],
  },
  'Design Tech Projects · Interiors': {
    heading: 'Bespoke Interior Design & Execution',
    lead: 'Led by Ar. Selvayalini Chandrakanth—guiding material palettes, bespoke joinery, spatial detailing, and on-site interior execution.',
    capabilities: ['Conceptual Interior Design', 'Space Planning & Detailing', 'Bespoke Joinery & Materials', 'On-site Interior Execution'],
  },
  'DC Executions · Commercial': {
    heading: 'Commercial Design & Turnkey Build',
    lead: 'Led by Ar. Dipen Chandrakanth and Ar. Selvayalini Chandrakanth—delivering end-to-end commercial interiors with hands-on technical execution.',
    capabilities: ['Commercial Design & Build', 'Design Development', 'Hands-on Site Execution', 'Turnkey Project Delivery'],
  },
};

function renderProjectDetail() {
  const id = new URLSearchParams(window.location.search).get('id');
  const { project, prev, next, total } = getProjectById(id);

  document.title = `${project.title} — Design Tech Portfolio`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.content = `${project.title} (${project.location}): ${project.summary}`;

  const categoryEl = $('#projCategoryLabel');
  const titleEl = $('#projTitle');
  const badgeEl = $('#projBadge');
  const leadEl = $('#projLead');
  const heroActionsEl = $('#projHeroActions');
  const heroImgEl = $('#projHeroImg');
  const stripEl = $('#projFactsStrip');
  const dossierEl = $('#projDossierMeta');
  const actionsEl = $('#projActions');
  const contentEl = $('#projContent');
  const pagerEl = $('#projPager');

  const enquiryHref = `contact.html?type=${encodeURIComponent(project.enquiryType)}&practice=${encodeURIComponent(project.practiceScope)}#enquiry`;
  const heroMedia = project.images[0] || CATEGORY_HERO_FALLBACKS[project.category] || {
    src: 'assets/images/plate-pavilion.jpg',
    alt: `${project.title} architectural study`,
  };

  if (heroImgEl) {
    heroImgEl.src = heroMedia.src;
    heroImgEl.alt = heroMedia.alt;
  }

  if (heroActionsEl) {
    heroActionsEl.innerHTML = `
      <a class="hero-btn hero-btn-primary" href="${enquiryHref}">
        <span>Enquire Similar Scope</span><span aria-hidden="true">→</span>
      </a>
      <a class="hero-btn hero-btn-secondary" href="portfolio.html?cat=${encodeURIComponent(project.category)}">
        <span>All ${project.categoryLabel}</span>
      </a>`;
  }

  if (categoryEl) categoryEl.textContent = project.categoryLabel;
  if (titleEl) titleEl.textContent = project.title;
  if (badgeEl) {
    if (project.badge) {
      badgeEl.textContent = project.badge;
      badgeEl.hidden = false;
    } else {
      badgeEl.hidden = true;
    }
  }
  if (leadEl) leadEl.textContent = project.summary;

  if (stripEl) {
    stripEl.innerHTML = project.facts
      .map(
        (f) => `
      <li class="scale-item">
        <span class="scale-ratio">${f.label}</span>
        <span class="scale-name">${f.value}</span>
      </li>`,
      )
      .join('');
  }

  if (dossierEl) {
    const rows = [
      ['Index', `${project.indexLabel} / ${String(total).padStart(2, '0')}`],
      ['Typology', project.categoryLabel],
      ['Location', project.location],
      ['Status', project.status],
      ['Practice', project.practiceScope],
    ];
    dossierEl.innerHTML = rows
      .map(
        ([label, value]) => `
      <div>
        <dt>${label}</dt>
        <dd>${value}</dd>
      </div>`,
      )
      .join('');
  }

  if (actionsEl) {
    actionsEl.innerHTML = `
      <a class="cta" href="${enquiryHref}">
        <span>Enquire about similar scope</span><span>→</span>
      </a>
      ${
        project.id === 'aranya-house'
          ? `<a class="cta cta-ghost" href="index.html">
               <span>Launch 3D Walkthrough</span><span>↗</span>
             </a>`
          : ''
      }
      <a class="cta cta-ghost" href="portfolio.html?cat=${encodeURIComponent(project.category)}">
        <span>More ${project.categoryLabel}</span><span>→</span>
      </a>`;
  }

  if (contentEl) {
    if (project.images.length > 0) {
      contentEl.innerHTML = `
        <div class="project-gallery">
          ${project.images
            .map(
              (img) => `
            <figure class="project-fig rv">
              <img src="${img.src}" alt="${img.alt}" loading="lazy" decoding="async">
              <figcaption>${img.alt}</figcaption>
            </figure>`,
            )
            .join('')}
        </div>`;
    } else {
      const practice = PRACTICE_DETAILS[project.practiceScope] || PRACTICE_DETAILS['Design Tech · Architecture'];
      contentEl.innerHTML = `
        <div class="project-spec-sheet rv">
          <div class="label">${project.practiceScope}</div>
          <h3>${practice.heading}</h3>
          <p class="lead">${practice.lead}</p>
          <ul class="project-cap-list">
            ${practice.capabilities.map((item, idx) => `<li><span>${String(idx + 1).padStart(2, '0')}</span><b>${item}</b></li>`).join('')}
          </ul>
          <dl class="project-delivery-grid">
            ${PROCESS_STEPS.map(
              (step) => `
              <div class="project-spec-cell">
                <dt>${step.num} · ${step.title}</dt>
                <dd>${step.description}</dd>
              </div>`,
            ).join('')}
          </dl>
        </div>`;
    }
  }

  if (pagerEl) {
    pagerEl.innerHTML = `
      <a class="pager-card pager-prev" href="project.html?id=${encodeURIComponent(prev.id)}">
        <span>← Previous · ${prev.indexLabel}</span>
        <b>${prev.title}</b>
        <em>${prev.location}</em>
      </a>
      <a class="pager-card pager-next" href="project.html?id=${encodeURIComponent(next.id)}">
        <span>Next · ${next.indexLabel} →</span>
        <b>${next.title}</b>
        <em>${next.location}</em>
      </a>`;
  }
}

renderProjectDetail();
wireNavigation();
wireBackToTop();
wireReveals();
