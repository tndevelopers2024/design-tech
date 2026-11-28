import { TYPOLOGIES } from '../data/portfolio.js';
import { FEATURED_PROJECTS, PROJECT_CATEGORIES, SERVICES } from '../data/projects.js';
import { $, reduceMotion } from '../utils/dom.js';

let navWired = false;
let beforeNavigate = null;

function renderProjectList(categoryId = 'all') {
  const list = $('#projList');
  if (!list) return;

  const items =
    categoryId === 'all'
      ? FEATURED_PROJECTS
      : FEATURED_PROJECTS.filter((p) => p.category === categoryId);

  list.innerHTML = items
    .map(
      (p) => `
      <article class="proj-item">
        <div>
          <div class="proj-meta">
            <span>${p.categoryLabel}</span>
            ${p.badge ? `<span class="proj-badge">${p.badge}</span>` : ''}
          </div>
          <h4>${p.title}</h4>
          <div class="proj-loc">${p.location}</div>
        </div>
        <div>
          <p class="proj-summary">${p.summary}</p>
          <div class="proj-status">${p.status}</div>
        </div>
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
      </article>`,
    )
    .join('');
}

function renderServices() {
  const host = $('#servicesGrid');
  if (!host) return;
  host.innerHTML = SERVICES.map(
    (s) => `
      <div class="sitem rv">
        <span class="si">${s.index}</span>
        <h3>${s.title}</h3>
        <p>${s.description}</p>
      </div>`,
  ).join('');
}

function renderProjectFilters() {
  const host = $('#projFilters');
  if (!host) return;

  host.innerHTML = PROJECT_CATEGORIES.map(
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

/** Render typology rows into the typologies grid. */
export function buildTypologies() {
  const host = $('#typ');
  if (!host) return;
  host.innerHTML = TYPOLOGIES.map(
    (t, i) =>
      `<div class="trow rv"><span class="i">${String(i + 1).padStart(2, '0')}</span><h4>${t[0]}</h4><p>${t[1]}</p><span class="k">${t[2]}</span></div>`,
  ).join('');
}

/** Render all data-driven HTML sections (archive, services, typologies). */
export function renderStaticSections() {
  renderProjectFilters();
  renderProjectList('all');
  renderServices();
  buildTypologies();
}

/** Populate portfolio frame cards with captured 3D concept stills. */
export function buildFrames(shots, imgs) {
  const host = $('#frames');
  if (!host) return;
  shots.forEach((s, i) => {
    const f = document.createElement('div');
    f.className = 'frame';
    f.innerHTML = `<div class="img" style="background-image:url(${imgs[i]})"></div><div class="shade"></div>
      <div class="tag">Real-time render · Aranya House Concept</div>
      <div class="ft"><h3>${s.title}</h3><div class="n">${String(i + 1).padStart(2, '0')} / ${String(shots.length).padStart(2, '0')}<br>${s.meta}</div></div>`;
    host.appendChild(f);
  });
}

/** Set callback invoked before smooth scrolling (used to finish intro if still running). */
export function setBeforeNavigate(fn) {
  beforeNavigate = fn;
}

/** Wire smooth anchor scrolling and mobile navigation drawer (idempotent). */
export function wireNavigation() {
  if (navWired) return;
  navWired = true;

  const menuBtn = $('#menuBtn');
  const mobileNav = $('#mobileNav');

  const closeMenu = () => {
    if (!menuBtn || !mobileNav) return;
    mobileNav.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const open = mobileNav.hidden;
      mobileNav.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
    });
  }

  document.querySelectorAll('[data-go]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      closeMenu();
      beforeNavigate?.();
      const behavior = reduceMotion ? 'auto' : 'smooth';
      const target = a.dataset.go;
      if (target === 'top') scrollTo({ top: 0, behavior });
      else $(target)?.scrollIntoView({ behavior });
    }),
  );
}

/** Wire scroll-triggered reveals, number counters, and navigation links. */
export function wireSections() {
  const { gsap } = globalThis;

  document.querySelectorAll('.frame').forEach((f) => {
    gsap.from(f.querySelector('h3'), {
      y: 60,
      opacity: 0,
      duration: 1.0,
      ease: 'power3.out',
      scrollTrigger: { trigger: f, start: 'top 65%', once: true },
    });
  });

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
