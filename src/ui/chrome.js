import { $, reduceMotion } from '../utils/dom.js';

let navWired = false;
let beforeNavigate = null;

/** Set callback invoked before smooth scrolling (used to finish intro if still running). */
export function setBeforeNavigate(fn) {
  beforeNavigate = fn;
}

/** Populate a consistent studio footer across every page. */
function renderFooter() {
  const host = document.querySelector('footer');
  if (!host || host.dataset.rendered === '1') return;
  host.dataset.rendered = '1';
  host.classList.add('site-footer');

  host.innerHTML = `
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="footer-mark" href="index.html">
          <svg class="logo" viewBox="0 0 517 517" aria-hidden="true">
            <path class="lk" fill-rule="evenodd" d="M265 0H385V130H517V250H385V517H0V130H265Z M125 253H265V390H125Z" />
            <path class="lr" d="M385 250H517L385 517Z" />
          </svg>
          <div>
            <b>Design Tech</b>
            <small>Architects &amp; Interiors · Est. 1991</small>
          </div>
        </a>
        <p class="footer-summary">Architecture, interior design, and turnkey delivery across South India and New Delhi.</p>
        <div class="footer-contact-list">
          <p><b>Chennai Studio:</b> GC, Srivari Apartments, Saidapet, Chennai 600 015</p>
          <p><b>Landline:</b> <a href="tel:+914442010687">+91 44 4201 0687</a></p>
          <p><b>Mobile:</b> <a href="tel:+919840334666">+91 98403 34666</a></p>
          <p><b>Email:</b> <a href="mailto:designtechennai@gmail.com">designtechennai@gmail.com</a></p>
        </div>
        <p class="footer-link-wrap"><a class="footer-accent" href="contact.html">Contact our team</a></p>
      </div>

      <div class="footer-col">
        <h5>Studio</h5>
        <ul>
          <li><a href="index.html">Home</a></li>
          <li><a href="portfolio.html">Portfolio</a></li>
          <li><a href="services.html">Services</a></li>
          <li><a href="about.html">About</a></li>
          <li><a href="studio.html">Practices</a></li>
          <li><a href="contact.html">Contact</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h5>Architecture &amp; Build</h5>
        <ul>
          <li><a href="services.html#services">Architectural Design</a></li>
          <li><a href="services.html#services">Interior Design</a></li>
          <li><a href="services.html#services">Project Management</a></li>
          <li><a href="services.html#services">Turnkey Construction</a></li>
          <li><a href="services.html#services">Renovation</a></li>
          <li><a href="services.html#services">Consultancy</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h5>Group &amp; Sectors</h5>
        <ul>
          <li><a href="studio.html#practices">Design Tech</a></li>
          <li><a href="studio.html#practices">Design Tech Projects</a></li>
          <li><a href="studio.html#practices">DC Executions</a></li>
          <li><a href="portfolio.html?cat=convention">Convention &amp; Civic</a></li>
          <li><a href="portfolio.html?cat=hospital">Healthcare</a></li>
          <li><a href="portfolio.html?cat=residential">Residences</a></li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <span>© 2026 Design Tech. All rights reserved.</span>
      <div class="footer-bottom-meta">
        <a href="https://www.instagram.com/designtech_chennai/" target="_blank" rel="noopener">@designtech_chennai</a>
        <span>·</span>
        <span>Chennai &amp; New Delhi</span>
      </div>
    </div>

    <div class="footer-mega" aria-hidden="true">
      <div class="footer-mega-word">Design Tech</div>
      <div class="footer-mega-sub">Building your dreams into reality.</div>
    </div>`;
}

/** Wire smooth anchor scrolling, theme toggle, and mobile navigation drawer (idempotent). */
export function wireNavigation() {
  renderFooter();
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

    document.addEventListener('click', (e) => {
      if (!mobileNav.hidden && !mobileNav.contains(e.target) && !menuBtn.contains(e.target)) {
        closeMenu();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileNav.hidden) {
        closeMenu();
        menuBtn.focus();
      }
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

/** Wire the floating back-to-top progress button and return its update callback. */
export function wireBackToTop({ isBlocked = () => false } = {}) {
  const fab = $('#backToTop');
  const fabRing = $('#fabRing');

  function updateFab() {
    if (!fab) return;
    const work = $('#work');
    const threshold = work ? work.offsetTop - window.innerHeight * 0.25 : 320;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    fab.classList.toggle('is-in', window.scrollY > threshold && !isBlocked());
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

  return updateFab;
}

function observeOnScroll(items, onVisible, options) {
  if (!items.length) return;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(onVisible);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      onVisible(entry.target);
      observer.unobserve(entry.target);
    });
  }, options);

  items.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      onVisible(el);
    } else {
      observer.observe(el);
    }
  });
}

/** Reveal .rv elements cleanly on scroll via IntersectionObserver. */
export function wireReveals() {
  const items = [...document.querySelectorAll('.rv')];
  if (!items.length) return;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('has-reveal');
  }
  observeOnScroll(
    items,
    (el) => el.classList.add('is-in'),
    { threshold: 0.06, rootMargin: '0px 0px -20px 0px' },
  );
}

/** Animate numeric [data-n] stat counters when they enter the viewport. */
export function wireCounters() {
  const items = [...document.querySelectorAll('[data-n]')];
  const animateCount = (el) => {
    const target = Number(el.dataset.n) || 0;
    if (reduceMotion) {
      el.textContent = String(target);
      return;
    }
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  observeOnScroll(items, animateCount, { threshold: 0.2 });
}

