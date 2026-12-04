import { ARCHITECTURAL_PLATES, ARANYA_GALLERY, TYPOLOGIES } from '../data/portfolio.js?v=9';
import {
  CASE_STUDIES,
  getHomeWorks,
  getAllPortfolioEntries,
  PROCESS_STEPS,
  PROJECT_CATEGORIES,
  SERVICES,
} from '../data/projects.js?v=53';
import { $, imgSizeAttrs, reduceMotion } from '../utils/dom.js?v=46';
import { setBeforeNavigate, wireBackToTop, wireNavigation } from './chrome.js?v=28';

export { setBeforeNavigate, wireNavigation };

let interactiveWired = false;

const PORTFOLIO_PROJECTS = getAllPortfolioEntries({ includeArchive: false });

function renderPlate(selector, plate) {
  const host = $(selector);
  if (!host || !plate) return;
  host.setAttribute('data-plate', '');
  host.innerHTML = `
    <div class="plate-img" style="background-image:url('${plate.src}')"></div>
    <div class="plate-shade"></div>
    <div class="plate-cap">
      <span>${plate.caption}</span>
      <span>${plate.line}</span>
    </div>`;
}

function renderCaseStudies() {
  const host = $('#caseStudies');
  if (!host) return;
  const works = host.dataset.set === 'home' ? getHomeWorks() : CASE_STUDIES;
  host.innerHTML = works.map((cs) => {
    const [lead, ...rest] = cs.images;
    return `
      <article class="cs-item">
        <div class="cs-grid">
          <div class="cs-text rv">
            <span class="cs-n">${cs.num}</span>
            <h3 class="cs-title">${cs.title}</h3>
            <dl class="cs-meta">
              ${cs.meta
                .map(
                  ([label, val]) => `
                <div>
                  <dt>${label}</dt>
                  <dd>${val}</dd>
                </div>`,
                )
                .join('')}
            </dl>
            <p class="cs-body">${cs.body}</p>
            ${
              cs.id
                ? `<div class="cs-action"><a class="firm-link" href="project?id=${encodeURIComponent(cs.id)}">View project →</a></div>`
                : ''
            }
          </div>
          <div class="cs-media">
            <figure class="cs-fig" data-frame>
              <img src="${lead.src}" alt="${lead.alt}" style="object-position: ${cs.position || 'center'}" ${imgSizeAttrs(lead.src)} loading="lazy" decoding="async">
            </figure>
            ${
              rest.length > 0
                ? `<div class="cs-rest${rest.length === 1 ? ' cs-rest-1' : ''}">
                    ${rest
                      .map(
                        (img) => `
                      <figure class="cs-fig" data-frame>
                        <img src="${img.src}" alt="${img.alt}" style="object-position: ${cs.position || 'center'}" ${imgSizeAttrs(img.src)} loading="lazy" decoding="async">
                      </figure>`,
                      )
                      .join('')}
                  </div>`
                : ''
            }
          </div>
        </div>
      </article>`;
  }).join('');
}

function renderProjectList(categoryId = 'all') {
  const list = $('#projList');
  const countEl = $('#projCount');
  if (!list) return;

  const items =
    categoryId === 'all'
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter((p) => p.category === categoryId);

  if (countEl) {
    countEl.textContent = `${items.length} ${items.length === 1 ? 'Commission' : 'Commissions'}`;
  }

  list.innerHTML = items
    .map((p, idx) => {
      const open = idx === 0;
      const panelId = `proj-panel-${p.id}`;
      const [cover] = p.images;
      return `
      <article class="proj-item${open ? ' is-open' : ''}">
        <button class="proj-trigger" type="button" aria-expanded="${open}" aria-controls="${panelId}">
          <span class="proj-idx">${String(idx + 1).padStart(2, '0')}</span>
          <div class="proj-head-main">
            <h4>${p.title}</h4>
            <div class="proj-subline">
              <span class="proj-loc">${p.location}</span>
              ${p.badge ? `<span class="proj-badge">${p.badge}</span>` : ''}
            </div>
          </div>
          <div class="proj-head-right">
            <span class="proj-cat">${p.categoryLabel}</span>
            <span class="proj-toggle" aria-hidden="true"></span>
          </div>
        </button>
        <div class="proj-panel" id="${panelId}"${open ? '' : ' hidden'}>
          ${cover ? `
            <div class="proj-preview">
              <img src="${cover.src}" alt="${cover.alt}" ${imgSizeAttrs(cover.src)}
                ${cover.coverPosition ? `style="object-position: ${cover.coverPosition}"` : ''}
                loading="lazy" decoding="async">
            </div>` : ''}
          <p class="proj-summary">${p.summary}</p>
          <div class="proj-status">${p.status}</div>
          <dl class="proj-facts">
            ${p.facts
              .map(
                (f) => `
              <div class="proj-fact">
                <dt><span>${f.label}</span></dt>
                <dd><b>${f.value}</b></dd>
              </div>`,
              )
              .join('')}
          </dl>
          <div class="cs-action">
            <a class="firm-link" href="project?id=${encodeURIComponent(p.id)}">View project dossier →</a>
          </div>
        </div>
      </article>`;
    })
    .join('');

  const rows = list.querySelectorAll('.proj-item');
  rows.forEach((item) => {
    const trigger = item.querySelector('.proj-trigger');
    const panel = item.querySelector('.proj-panel');

    item.addEventListener('mouseenter', () => {
      list.classList.add('has-hover');
      rows.forEach((r) => r.classList.toggle('is-on', r === item));
    });

    trigger?.addEventListener('click', () => {
      const isOpen = item.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', String(isOpen));
      if (panel) panel.hidden = !isOpen;
      globalThis.ScrollTrigger?.refresh();
    });
  });

  list.onmouseleave = () => {
    list.classList.remove('has-hover');
    rows.forEach((r) => r.classList.remove('is-on'));
  };
}

function renderServices() {
  const host = $('#servicesGrid');
  if (host) {
    const carousel = host.closest('.services-carousel');
    host.innerHTML = SERVICES.map(
      (s) => `
      <article class="sitem${carousel ? '' : ' rv'}">
        <figure class="sitem-media">
          <img src="${s.image}" alt="${s.alt}" ${imgSizeAttrs(s.image)} loading="lazy" decoding="async">
        </figure>
        <div class="sitem-body">
          <span class="si">${s.index}</span>
          <h3>${s.title}</h3>
          <p>${s.description}</p>
        </div>
      </article>`,
    ).join('');
    if (carousel) wireServicesCarousel(carousel, host);
  }

  const processHost = $('#processGrid');
  if (processHost) {
    processHost.innerHTML = PROCESS_STEPS.map(
      (step) => `
      <li class="process-step rv">
        <span>${step.num}</span>
        <h3>${step.title}</h3>
        <p>${step.description}</p>
      </li>`,
    ).join('');
  }
}

function wireServicesCarousel(carousel, track) {
  if (carousel.dataset.wired) return;
  carousel.dataset.wired = 'true';
  const pause = carousel.querySelector('[data-services-pause]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  let inView = false;
  let touching = false;
  let holdUntil = 0;
  let scrollTimer;

  const cards = [...track.children];
  const copies = () => cards.map((card) => {
    const copy = card.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    return copy;
  });
  track.prepend(...copies());
  track.append(...copies());
  // Load every card up front so none slides into view blank.
  track.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });

  const [first, second] = cards;
  const firstCopy = track.firstElementChild;
  const loopStart = () => first.offsetLeft - firstCopy.offsetLeft;
  track.scrollTo({ left: loopStart(), behavior: 'instant' });

  const cardStep = () => second.offsetLeft - first.offsetLeft;

  // Map any offset back into the middle copy; all three copies look identical.
  function wrap(left) {
    const start = loopStart();
    const span = cardStep() * cards.length;
    return start + ((((left - start) % span) + span) % span);
  }

  function settleLoop() {
    const left = wrap(track.scrollLeft);
    if (Math.abs(left - track.scrollLeft) > 1) track.scrollTo({ left, behavior: 'instant' });
  }

  function advance(direction) {
    settleLoop();
    holdUntil = performance.now() + 900;
    track.scrollTo({
      left: track.scrollLeft + cardStep() * direction,
      behavior: motion.matches ? 'instant' : 'smooth',
    });
  }

  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(settleLoop, 140);
  }, { passive: true });

  carousel.querySelector('[data-services-previous]').onclick = () => advance(-1);
  carousel.querySelector('[data-services-next]').onclick = () => advance(1);
  pause.onclick = () => {
    paused = !paused;
    pause.textContent = paused ? 'Play' : 'Pause';
  };

  track.addEventListener('touchstart', () => { touching = true; }, { passive: true });
  ['touchend', 'touchcancel'].forEach((type) => track.addEventListener(type, () => {
    touching = false;
    holdUntil = performance.now() + 900;
  }, { passive: true }));
  track.addEventListener('wheel', () => { holdUntil = performance.now() + 900; }, { passive: true });

  const updateMotionControl = () => {
    pause.hidden = motion.matches;
    // Snapping would pull each small drift step back to the nearest card.
    track.style.scrollSnapType = motion.matches ? '' : 'none';
  };
  motion.addEventListener('change', updateMotionControl);
  updateMotionControl();
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
  }).observe(track);

  const speed = 40; // pixels per second
  let position = track.scrollLeft;
  let previous = performance.now();

  function drift(now) {
    const elapsed = Math.min(now - previous, 50);
    previous = now;
    if (inView && !paused && !touching && !motion.matches && now > holdUntil) {
      // Keep a fractional position, and resync if something else scrolled the track.
      if (Math.abs(track.scrollLeft - position) > 2) position = track.scrollLeft;
      position = wrap(position + (speed * elapsed) / 1000);
      track.scrollLeft = position;
    }
    requestAnimationFrame(drift);
  }
  requestAnimationFrame(drift);
}

function renderProjectFilters() {
  const host = $('#projFilters');
  if (!host) return;

  const categories = PROJECT_CATEGORIES.filter(
    ({ id }) => id === 'all' || PORTFOLIO_PROJECTS.some((project) => project.category === id),
  );
  host.innerHTML = categories.map(
    (c, idx) =>
      `<button class="fbtn${idx === 0 ? ' active' : ''}" type="button" role="tab" aria-selected="${idx === 0}" data-cat="${c.id}">${c.label}</button>`,
  ).join('');

  host.querySelectorAll('.fbtn').forEach((btn) => {
    btn.addEventListener('click', () => {
      host.querySelectorAll('.fbtn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      renderProjectList(btn.dataset.cat);
      globalThis.ScrollTrigger?.refresh();
    });
  });
}

/** Render typology rows into the typologies grid with interactive hover focus. */
export function buildTypologies() {
  const host = $('#typ');
  if (!host) return;
  host.innerHTML = TYPOLOGIES.map(
    (t, i) =>
      `<div class="trow rv"><span class="i">${String(i + 1).padStart(2, '0')}</span><h3>${t[0]}</h3><p>${t[1]}</p><span class="k">${t[2]}</span></div>`,
  ).join('');

  const rows = host.querySelectorAll('.trow');
  rows.forEach((row) => {
    row.addEventListener('mouseenter', () => {
      host.classList.add('has-hover');
      rows.forEach((r) => r.classList.toggle('is-on', r === row));
    });
  });
  host.addEventListener('mouseleave', () => {
    host.classList.remove('has-hover');
    rows.forEach((r) => r.classList.remove('is-on'));
  });
}

/** Render all data-driven HTML sections. */
export function renderStaticSections() {
  renderPlate('#plateTop', ARCHITECTURAL_PLATES[0]);
  renderCaseStudies();
  renderAranyaGallery();
  renderProjectFilters();
  renderProjectList('all');
  renderServices();
  buildTypologies();
  wireInteractiveControls();
}

/** Populate the homepage gallery independently of the WebGL walkthrough. */
function renderAranyaGallery() {
  const host = $('#frames');
  if (!host) return;
  const frames = document.createDocumentFragment();
  ARANYA_GALLERY.forEach((s, i) => {
    const f = document.createElement('div');
    f.className = 'frame';
    f.style.setProperty('--stack-index', i + 1);
    f.innerHTML = `<img class="img" src="${s.src}" alt="${s.alt}" width="1600" height="900" decoding="async" loading="lazy"><div class="shade"></div>
      <div class="ft"><h3>${s.title}</h3><div class="n">${String(i + 1).padStart(2, '0')} / ${String(ARANYA_GALLERY.length).padStart(2, '0')}<br>${s.meta}</div></div>`;
    frames.appendChild(f);
  });
  host.replaceChildren(frames);
}

/** Keep the site available when the optional 3D scene cannot run. */
export function enableNoGLFallback() {
  document.documentElement.classList.add('nogl');
  document.body.classList.remove('locked');
  $('#loader').classList.add('gone');
  setBeforeNavigate(null);

  document.querySelectorAll('[data-n]').forEach((el) => {
    el.textContent = el.dataset.n;
  });

  const anchor = document.getElementById(location.hash.slice(1));
  anchor?.scrollIntoView();
}

/** Wire floating back-to-top button. */
function wireInteractiveControls() {
  if (interactiveWired) return;
  interactiveWired = true;
  wireBackToTop();
}

/** Wire scroll-triggered reveals, number counters, and navigation links. */
export function wireSections() {
  const { gsap } = globalThis;

  if (!reduceMotion) {
    document.querySelectorAll('[data-frame]').forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: 'inset(16% 10% 16% 10%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 38%', scrub: true },
        },
      );
      const img = el.querySelector('img');
      if (img) {
        gsap.fromTo(
          img,
          { scale: 1.14, yPercent: -3 },
          {
            scale: 1,
            yPercent: 0,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'center center', scrub: true },
          },
        );
      }
    });

    document.querySelectorAll('[data-plate]').forEach((el) => {
      const plateImg = el.querySelector('.plate-img');
      if (!plateImg) return;
      gsap.fromTo(
        plateImg,
        { yPercent: -10, scale: 1.12 },
        {
          yPercent: 10,
          scale: 1,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );
    });
  }

  document.querySelectorAll('.rv').forEach((el) => {
    const triggerEl = el.closest('.cgrid') || el;
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.75,
      ease: 'power3.out',
      scrollTrigger: { trigger: triggerEl, start: 'top 97%', once: true },
    });
  });

  document.querySelectorAll('[data-n]').forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, {
      v: +el.dataset.n,
      duration: 1.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate: () => {
        el.textContent = Math.round(o.v);
      },
    });
  });

  wireNavigation();
}
