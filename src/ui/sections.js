import { ARCHITECTURAL_PLATES, SCALES, TYPOLOGIES } from '../data/portfolio.js';
import {
  CASE_STUDIES,
  ENQUIRY_TYPES,
  FEATURED_PROJECTS,
  PROCESS_STEPS,
  PROJECT_CATEGORIES,
  SERVICES,
  TESTIMONIAL_HIGHLIGHTS,
} from '../data/projects.js';
import { $, reduceMotion } from '../utils/dom.js';

let navWired = false;
let interactiveWired = false;
let beforeNavigate = null;

function renderScales() {
  const host = $('#scaleList');
  if (!host) return;
  host.innerHTML = SCALES.map(
    (s) => `
      <li class="scale-item rv">
        <span class="scale-ratio">${s.ratio}</span>
        <span class="scale-name">${s.name}</span>
      </li>`,
  ).join('');
}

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
  host.innerHTML = CASE_STUDIES.map((cs) => {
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
          </div>
          <div class="cs-media">
            <figure class="cs-fig" data-frame>
              <img src="${lead.src}" alt="${lead.alt}" loading="lazy" decoding="async">
            </figure>
            ${
              rest.length > 0
                ? `<div class="cs-rest${rest.length === 1 ? ' cs-rest-1' : ''}">
                    ${rest
                      .map(
                        (img) => `
                      <figure class="cs-fig" data-frame>
                        <img src="${img.src}" alt="${img.alt}" loading="lazy" decoding="async">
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
      ? FEATURED_PROJECTS
      : FEATURED_PROJECTS.filter((p) => p.category === categoryId);

  if (countEl) {
    countEl.textContent = `${items.length} ${items.length === 1 ? 'Commission' : 'Commissions'}`;
  }

  list.innerHTML = items
    .map((p, idx) => {
      const open = idx === 0;
      const panelId = `proj-panel-${p.id}`;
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
    host.innerHTML = SERVICES.map(
      (s) => `
      <article class="sitem rv">
        <figure class="sitem-media">
          <img src="${s.image}" alt="${s.alt}" loading="lazy" decoding="async">
        </figure>
        <div class="sitem-body">
          <span class="si">${s.index}</span>
          <h3>${s.title}</h3>
          <p>${s.description}</p>
        </div>
      </article>`,
    ).join('');
  }

  const processHost = $('#processGrid');
  if (processHost) {
    processHost.innerHTML = PROCESS_STEPS.map(
      (step) => `
      <li class="process-step rv">
        <span>${step.num}</span>
        <h4>${step.title}</h4>
        <p>${step.description}</p>
      </li>`,
    ).join('');
  }
}

function renderTestimonials() {
  const host = $('#testimonialsGrid');
  if (!host) return;

  host.innerHTML = TESTIMONIAL_HIGHLIGHTS.map(
    (item) => `
      <article class="tcard rv">
        <div class="tcard-top">
          <span class="tcard-num">${item.num} · ${item.sector}</span>
          <span class="tcard-badge">${item.badge}</span>
        </div>
        <blockquote class="tcard-quote">${item.highlight}</blockquote>
        <p class="tcard-detail">${item.detail}</p>
        <div class="tcard-foot">
          <strong class="tcard-client">${item.client}</strong>
          <span class="tcard-meta">${item.meta}</span>
        </div>
      </article>`,
  ).join('');

  const cards = host.querySelectorAll('.tcard');
  cards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
      host.classList.add('has-hover');
      cards.forEach((c) => c.classList.toggle('is-on', c === card));
    });
  });
  host.addEventListener('mouseleave', () => {
    host.classList.remove('has-hover');
    cards.forEach((c) => c.classList.remove('is-on'));
  });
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

/** Render typology rows into the typologies grid with interactive hover focus. */
export function buildTypologies() {
  const host = $('#typ');
  if (!host) return;
  host.innerHTML = TYPOLOGIES.map(
    (t, i) =>
      `<div class="trow rv"><span class="i">${String(i + 1).padStart(2, '0')}</span><h4>${t[0]}</h4><p>${t[1]}</p><span class="k">${t[2]}</span></div>`,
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
  renderScales();
  renderPlate('#plateTop', ARCHITECTURAL_PLATES[0]);
  renderCaseStudies();
  renderPlate('#plateMid', ARCHITECTURAL_PLATES[1]);
  renderProjectFilters();
  renderProjectList('all');
  renderServices();
  buildTypologies();
  renderTestimonials();
  wireInteractiveControls();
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

/** Wire the enquiry slide-over drawer and floating back-to-top button. */
function wireInteractiveControls() {
  if (interactiveWired) return;
  interactiveWired = true;

  const panel = $('#cpanel');
  const openBtn = $('#openEnquiry');
  const closeBtn = $('#cpanelClose');
  const scrim = $('#cpanelScrim');
  const typesHost = $('#enquiryTypes');
  const form = $('#enquiryForm');
  const doneBox = $('#enquiryDone');
  const doneClose = $('#enquiryDoneClose');
  const nameInput = $('#fldName');
  const phoneInput = $('#fldPhone');
  const emailInput = $('#fldEmail');
  const locationInput = $('#fldLocation');
  const msgInput = $('#fldMessage');
  const nameWrap = $('#fldNameWrap');
  const phoneWrap = $('#fldPhoneWrap');
  const emailWrap = $('#fldEmailWrap');
  const errName = $('#errName');
  const errEmail = $('#errEmail');
  const errContact = $('#errContact');

  let selectedType = ENQUIRY_TYPES[0];

  if (typesHost) {
    typesHost.innerHTML = ENQUIRY_TYPES.map(
      (type, idx) =>
        `<button type="button" class="${idx === 0 ? 'is-on' : ''}" aria-pressed="${idx === 0}" data-type="${type}">${type}</button>`,
    ).join('');

    typesHost.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedType = btn.dataset.type;
        typesHost.querySelectorAll('button').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-on', active);
          b.setAttribute('aria-pressed', String(active));
        });
      });
    });
  }

  const resetErrors = () => {
    [nameWrap, phoneWrap, emailWrap].forEach((w) => w?.classList.remove('has-err'));
    if (errName) errName.textContent = '';
    if (errEmail) errEmail.textContent = '';
    if (errContact) errContact.textContent = '';
  };

  const openPanel = () => {
    if (!panel) return;
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    updateFab();
    setTimeout(() => nameInput?.focus(), 250);
  };

  const closePanel = () => {
    if (!panel) return;
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    updateFab();
    setTimeout(() => {
      if (form) form.hidden = false;
      if (doneBox) doneBox.hidden = true;
      resetErrors();
    }, 350);
  };

  openBtn?.addEventListener('click', openPanel);
  closeBtn?.addEventListener('click', closePanel);
  scrim?.addEventListener('click', closePanel);
  doneClose?.addEventListener('click', closePanel);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel?.classList.contains('is-open')) {
      closePanel();
    }
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    resetErrors();

    const name = nameInput?.value.trim() || '';
    const phone = phoneInput?.value.trim() || '';
    const email = emailInput?.value.trim() || '';
    const siteLocation = locationInput?.value.trim() || '';
    const message = msgInput?.value.trim() || '';

    let valid = true;
    if (!name) {
      valid = false;
      nameWrap?.classList.add('has-err');
      if (errName) errName.textContent = 'Please tell us your name';
    }
    if (!phone && !email) {
      valid = false;
      phoneWrap?.classList.add('has-err');
      emailWrap?.classList.add('has-err');
      if (errContact) errContact.textContent = 'A phone number or email, so we can reply';
    }
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      valid = false;
      emailWrap?.classList.add('has-err');
      if (errEmail) errEmail.textContent = 'That email doesn’t look right';
    }
    if (!valid) return;

    const body = [
      `Name: ${name}`,
      `Phone: ${phone || '—'}`,
      `Email: ${email || '—'}`,
      `Project: ${selectedType}`,
      `Location: ${siteLocation || '—'}`,
      '',
      message,
    ].join('\n');

    const subject = `Project enquiry — ${selectedType} — ${name}`;
    const mailUrl = `mailto:designtechennai@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    form.hidden = true;
    if (doneBox) doneBox.hidden = false;
    window.location.href = mailUrl;
  });

  const fab = $('#backToTop');
  const fabRing = $('#fabRing');
  function updateFab() {
    if (!fab) return;
    const work = $('#work');
    const threshold = work ? work.offsetTop - window.innerHeight * 0.25 : window.innerHeight;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const drawerOpen = panel?.classList.contains('is-open');
    fab.classList.toggle('is-in', window.scrollY > threshold && !drawerOpen);
    if (fabRing) {
      fabRing.style.strokeDashoffset = String(100 - ratio * 100);
    }
  }

  window.addEventListener('scroll', updateFab, { passive: true });
  window.addEventListener('resize', updateFab, { passive: true });
  fab?.addEventListener('click', () => {
    beforeNavigate?.();
    scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
  updateFab();
}

/** Wire smooth anchor scrolling, theme toggle, and mobile navigation drawer (idempotent). */
export function wireNavigation() {
  if (navWired) return;
  navWired = true;

  const themeBtn = $('#themeBtn');
  const themeLabel = $('#themeLabel');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const syncThemeUI = (theme) => {
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = theme;
    if (themeMeta) themeMeta.content = isDark ? '#0b0b0a' : '#ffffff';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(isDark));
      themeBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    }
    if (themeLabel) themeLabel.textContent = isDark ? 'Light' : 'Dark';
  };

  syncThemeUI(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

  themeBtn?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    syncThemeUI(next);
    try {
      localStorage.setItem('dt_theme', next);
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  });

  const colorSchemeMedia = matchMedia('(prefers-color-scheme: dark)');
  colorSchemeMedia.addEventListener?.('change', (e) => {
    try {
      if (!localStorage.getItem('dt_theme')) {
        syncThemeUI(e.matches ? 'dark' : 'light');
      }
    } catch {
      syncThemeUI(e.matches ? 'dark' : 'light');
    }
  });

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
