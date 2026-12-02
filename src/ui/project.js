import { PROCESS_STEPS, getProjectById } from '../data/projects.js?v=44';
import { $, imgSizeAttrs } from '../utils/dom.js?v=43';
import { wireBackToTop, wireNavigation, wireReveals } from './chrome.js?v=24';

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

function wireProjectGallery(images) {
  const gallery = $('#projectGallery');
  const viewer = $('#projectViewer');
  if (!gallery || typeof viewer?.showModal !== 'function') return;

  const image = $('#viewerImage');
  const caption = $('#viewerCaption');
  const original = $('#viewerOriginal');
  const previous = $('#viewerPrevious');
  const next = $('#viewerNext');
  let currentIndex = 0;
  previous.hidden = next.hidden = images.length === 1;

  function showImage(index) {
    currentIndex = (index + images.length) % images.length;
    const board = images[currentIndex];
    image.src = board.src;
    image.alt = board.alt;
    caption.textContent = `${currentIndex + 1} / ${images.length} · ${board.alt}`;
    original.href = board.src;
  }

  gallery.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-board]');
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showImage(Number(trigger.dataset.board));
    viewer.showModal();
  });
  previous.addEventListener('click', () => showImage(currentIndex - 1));
  next.addEventListener('click', () => showImage(currentIndex + 1));
  viewer.addEventListener('keydown', (event) => {
    if (images.length === 1 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showImage(currentIndex + (event.key === 'ArrowRight' ? 1 : -1));
  });
}

function renderProjectDetail() {
  const id = new URLSearchParams(window.location.search).get('id');
  const { project, prev, next, total } = getProjectById(id);

  document.title = `${project.title} — Design Tech Portfolio`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.content = `${project.title} (${project.location}): ${project.summary}`;

  const categoryEl = $('#projCategoryLabel');
  const titleEl = $('#projTitle');
  const locationEl = $('#projLocation');
  const leadEl = $('#projLead');
  const heroActionsEl = $('#projHeroActions');
  const coverEl = $('#projCover');
  const stripEl = $('#projFactsStrip');
  const dossierEl = $('#projDossierMeta');
  const actionsEl = $('#projActions');
  const contentEl = $('#projContent');
  const pagerEl = $('#projPager');

  const enquiryHref = `contact?type=${encodeURIComponent(project.enquiryType)}&practice=${encodeURIComponent(project.practiceScope)}#enquiry`;
  const heroMedia = project.images[0];
  const keyFact = project.facts[0];

  if (coverEl) {
    const cover = heroMedia
      ? `
        <div class="folio-cover">
          <img src="${heroMedia.src}" alt="${heroMedia.alt}" ${imgSizeAttrs(heroMedia.src)}
            ${heroMedia.coverPosition ? `style="object-position: ${heroMedia.coverPosition}"` : ''}
            fetchpriority="high" decoding="async">
        </div>`
      : `
        <div class="folio-cover folio-cover-fact">
          <div><span>${keyFact?.label || 'Project type'}</span><strong>${keyFact?.value || project.categoryLabel}</strong></div>
        </div>`;
    coverEl.innerHTML = `
      ${cover}
      <figcaption class="folio-feature-caption">
        <span>${project.status}</span>
        ${project.badge && project.badge !== project.status ? `<span>${project.badge}</span>` : ''}
      </figcaption>`;
  }

  if (heroActionsEl) {
    heroActionsEl.innerHTML = `
      <a class="hero-btn hero-btn-primary" href="${heroMedia ? '#projectGallery' : '#projectDetailsTitle'}">
        ${heroMedia ? 'Explore the gallery' : 'View project details'} <span aria-hidden="true">↓</span>
      </a>`;
  }

  if (categoryEl) categoryEl.textContent = project.categoryLabel;
  if (titleEl) titleEl.textContent = project.title;
  if (locationEl) locationEl.textContent = project.location;
  if (leadEl) leadEl.textContent = project.summary;

  if (stripEl) {
    stripEl.innerHTML = project.facts
      .map(
        (f) => `
      <div>
        <dt>${f.label}</dt>
        <dd>${f.value}</dd>
      </div>`,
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
          <span>Enquire about a similar project</span>
      </a>
      ${
        project.id === 'aranya-house'
          ? `<a class="cta cta-ghost" href="/">
               <span>Launch 3D Walkthrough</span>
             </a>`
          : ''
      }
      <a class="folio-link" href="portfolio?cat=${encodeURIComponent(project.category)}#commissions">
        Browse this category
      </a>`;
  }

  if (contentEl) {
    if (project.images.length > 0) {
      contentEl.innerHTML = `
        <section class="project-gallery" id="projectGallery" aria-labelledby="galleryHeading">
          <h2 id="galleryHeading">Project gallery</h2>
          <div class="project-boards${project.images.length === 1 ? ' project-boards-single' : ''}">
          ${project.images
            .map(
              (img, index) => `
            <figure class="project-fig">
              <a href="${img.src}" data-board="${index}" aria-label="Open image: ${img.alt}">
                <img src="${img.src}" alt="${img.alt}" ${imgSizeAttrs(img.src)} loading="lazy" decoding="async">
              </a>
              <figcaption>${img.alt}</figcaption>
            </figure>`,
            )
            .join('')}
          </div>
        </section>`;
      wireProjectGallery(project.images);
    } else {
      const practice = PRACTICE_DETAILS[project.practiceScope] || PRACTICE_DETAILS['Design Tech · Architecture'];
      contentEl.innerHTML = `
        <div class="project-spec-sheet">
          <div class="label">${project.practiceScope}</div>
          <h2>${practice.heading}</h2>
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

  if (contentEl && project.narrative) {
    const narrative = document.createElement('div');
    narrative.className = 'project-narrative';
    const heading = document.createElement('h2');
    heading.textContent = project.narrative.heading;
    narrative.append(heading);
    for (const text of project.narrative.paragraphs) {
      const paragraph = document.createElement('p');
      paragraph.textContent = text;
      narrative.append(paragraph);
    }
    contentEl.prepend(narrative);
  }

  if (pagerEl) {
    pagerEl.innerHTML = `
      <a class="pager-card pager-prev" href="project?id=${encodeURIComponent(prev.id)}">
        <span>← Previous · ${prev.indexLabel}</span>
        <b>${prev.title}</b>
        <em>${prev.location}</em>
      </a>
      <a class="pager-card pager-next" href="project?id=${encodeURIComponent(next.id)}">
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
