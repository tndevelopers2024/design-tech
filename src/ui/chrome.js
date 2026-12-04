import { $, reduceMotion } from '../utils/dom.js';

let navWired = false;
let beforeNavigate = null;
const studioWhatsApp = 'https://wa.me/919840334666?text=Hello%20Design%20Tech%2C%20I%20would%20like%20to%20discuss%20a%20project.';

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

  const currentYear = new Date().getFullYear();

  host.insertAdjacentHTML('beforebegin', `
    <section class="sec project-contact" id="contact" aria-labelledby="projectContactTitle">
      <div class="wrap">
        <div class="project-contact-panel">
          <div class="project-contact-intro">
            <h2 id="projectContactTitle">Let’s build together.</h2>
            <p>Tell us about your site, the spaces you need, and your timeline.</p>
            ${document.getElementById('enquiryForm') ? `
            <div class="hero-actions">
              <a class="hero-btn hero-btn-primary" href="#enquiry">Send an enquiry</a>
              <a class="hero-btn hero-btn-secondary" href="${studioWhatsApp}" target="_blank" rel="noopener noreferrer">WhatsApp the studio</a>
            </div>` : `
            <form class="quick-form" id="quickForm">
              <label>Name<input name="name" type="text" autocomplete="name" required></label>
              <label>Phone<input name="phone" type="tel" autocomplete="tel" required pattern="[0-9+ ()\\-]{8,18}" title="Enter a phone number with 8 or more digits"></label>
              <label class="quick-wide">About your project<textarea name="message" rows="3"></textarea></label>
              <label class="quick-wide quick-consent"><input name="consent" type="checkbox" required><span>I agree to Design Tech using these details to reply, as set out in the <a href="privacy-policy">Privacy Policy</a>.</span></label>
              <div class="quick-wide hero-actions">
                <button class="hero-btn hero-btn-primary" type="submit" value="whatsapp">Send on WhatsApp</button>
                <button class="hero-btn hero-btn-secondary" type="submit" value="email">Send by email</button>
              </div>
              <p class="quick-wide quick-note">Opens WhatsApp or your email app with the message ready to send.</p>
            </form>`}
          </div>
          <div class="project-contact-details">
            <iframe class="studio-map" title="Map showing the Design Tech studio area in Saidapet, Chennai" src="https://www.google.com/maps?q=Srivari+Apartments+Saidapet+Chennai+600015&amp;output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
            <div>
              <h3>Visit the Chennai studio</h3>
              <p>GC, Srivari Apartments, Saidapet<br>Chennai 600 015, Tamil Nadu</p>
              <a href="https://www.google.com/maps/search/?api=1&amp;query=Srivari+Apartments+Saidapet+Chennai+600015" target="_blank" rel="noopener noreferrer">Open in Maps</a>
            </div>
          </div>
        </div>
      </div>
    </section>`);

  // The short form only prepares a message; the visitor sends it from their own app.
  document.getElementById('quickForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const name = data.get('name').trim();
    const text = [`Name: ${name}`, `Phone: ${data.get('phone').trim()}`, '', data.get('message').trim()].join('\n');
    const subject = `Project enquiry from ${name}`;
    if (event.submitter?.value === 'email') {
      window.location.href = `mailto:designtechennai@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    } else {
      window.open(`https://wa.me/919840334666?text=${encodeURIComponent(`${subject}\n\n${text}`)}`, '_blank', 'noopener');
    }
  });

  host.innerHTML = `
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="footer-mark" href="/">
          <svg class="logo" viewBox="0 0 517 517" aria-hidden="true">
            <use class="lk" href="assets/favicon.svg?v=22#ink" />
            <use class="lr" href="assets/favicon.svg?v=22#accent" />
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
          <p><b>WhatsApp:</b> <a href="${studioWhatsApp}" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></p>
          <p><b>Email:</b> <a href="mailto:designtechennai@gmail.com">designtechennai@gmail.com</a></p>
        </div>
        <p class="footer-link-wrap"><a class="footer-accent" href="contact">Contact our team</a></p>
        <div class="social-links footer-socials" aria-label="Social media">
          <a class="social-link" href="https://www.instagram.com/designtech_chennai/" target="_blank" rel="noopener noreferrer" aria-label="Design Tech on Instagram">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
            </svg>
            <span>Instagram</span>
          </a>
          <a class="social-link" href="https://www.facebook.com/designtechennai" target="_blank" rel="noopener noreferrer" aria-label="Design Tech on Facebook">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
            </svg>
            <span>Facebook</span>
          </a>
          <a class="social-link" href="https://www.linkedin.com/company/design-tech-chennai/" target="_blank" rel="noopener noreferrer" aria-label="Design Tech on LinkedIn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
              <rect x="2" y="9" width="4" height="12"></rect>
              <circle cx="4" cy="4" r="2"></circle>
            </svg>
            <span>LinkedIn</span>
          </a>
        </div>
      </div>

      <div class="footer-col">
        <h2>Studio</h2>
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="portfolio">Portfolio</a></li>
          <li><a href="services">Services</a></li>
          <li><a href="about">About</a></li>
          <li><a href="studio">Practices</a></li>
          <li><a href="contact">Contact</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h2>Architecture &amp; Build</h2>
        <ul>
          <li><a href="services#services">Architectural Design</a></li>
          <li><a href="services#services">Interior Design</a></li>
          <li><a href="services#services">Project Management</a></li>
          <li><a href="services#services">Turnkey Construction</a></li>
          <li><a href="services#services">Renovation</a></li>
          <li><a href="services#services">Consultancy</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h2>Group &amp; Sectors</h2>
        <ul>
          <li><a href="studio#practices">Design Tech</a></li>
          <li><a href="studio#practices">Design Tech Projects</a></li>
          <li><a href="studio#practices">DC Executions</a></li>
          <li><a href="portfolio?cat=convention">Convention &amp; Civic</a></li>
          <li><a href="portfolio?cat=hospital">Healthcare</a></li>
          <li><a href="portfolio?cat=residential">Residences</a></li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <span>© ${currentYear} Design Tech. All rights reserved.</span>
      <div class="footer-bottom-meta">
        <a href="privacy-policy">Privacy Policy</a>
        <span>·</span>
        <a href="terms">Terms</a>
        <span>·</span>
        <span>Chennai &amp; New Delhi</span>
      </div>
    </div>

    <div class="footer-mega" aria-hidden="true">
      <div class="footer-mega-lockup">
        <svg class="logo" viewBox="0 0 517 517" aria-hidden="true">
          <use class="lk" href="assets/favicon.svg?v=22#ink" />
          <use class="lr" href="assets/favicon.svg?v=22#accent" />
        </svg>
        <div class="footer-mega-word">Design Tech</div>
      </div>
      <div class="footer-mega-sub">Building your dreams into reality.</div>
    </div>`;
}

/** Wire smooth anchor scrolling, theme toggle, and mobile navigation drawer (idempotent). */
export function wireNavigation() {
  renderFooter();
  if (navWired) return;
  navWired = true;

  const transparentNav = $('.nav-transparent');
  if (transparentNav) {
    const solidSection = document.getElementById(transparentNav.dataset.navSolidAt);
    const syncNavBackground = () => {
      const solid = solidSection
        ? solidSection.getBoundingClientRect().top <= transparentNav.getBoundingClientRect().bottom
        : window.scrollY > 16;
      transparentNav.classList.toggle('is-scrolled', solid);
    };
    window.addEventListener('scroll', syncNavBackground, { passive: true });
    window.addEventListener('pageshow', syncNavBackground);
    if (solidSection) {
      new ResizeObserver(syncNavBackground).observe(document.body);
    }
    syncNavBackground();
  }

  const themeBtn = $('#themeBtn');
  const themeLabel = $('#themeLabel');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const root = document.documentElement;
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let theme;
  let themeTransition;

  const syncThemeUI = (next) => {
    theme = next;
    const isDark = theme === 'dark';
    root.dataset.theme = theme;
    if (themeMeta) themeMeta.content = isDark ? '#0b0b0a' : '#ffffff';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(isDark));
      themeBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    }
    if (themeLabel) themeLabel.textContent = isDark ? 'Light' : 'Dark';
  };

  syncThemeUI(root.dataset.theme === 'dark' ? 'dark' : 'light');

  const toggleTheme = () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('dt_theme', theme);
    } catch {
      // Ignore storage errors in restricted contexts.
    }

    // Apply the latest choice immediately if the user clicks during the wipe.
    if (themeTransition || motionPreference.matches || !document.startViewTransition) {
      themeTransition?.skipTransition();
      syncThemeUI(theme);
      return;
    }

    const { left, top, width, height } = themeBtn.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty('--theme-reveal-origin', `${x}px ${y}px`);
    root.style.setProperty('--theme-reveal-radius', `${Math.ceil(radius)}px`);
    root.classList.add('theme-transition');

    themeTransition = document.startViewTransition(() => syncThemeUI(theme));
    // A resize or a repeated click can skip the animation while still applying the theme.
    themeTransition.ready.catch(() => {});
    const clearThemeTransition = () => {
      themeTransition = null;
      root.classList.remove('theme-transition');
      root.style.removeProperty('--theme-reveal-origin');
      root.style.removeProperty('--theme-reveal-radius');
    };
    themeTransition.finished.then(clearThemeTransition, clearThemeTransition);
  };

  themeBtn?.addEventListener('click', toggleTheme);
  root.addEventListener('click', (event) => {
    // The browser can redirect clicks to the root while the page is being captured.
    if (!themeTransition || event.target !== root) return;
    const { left, right, top, bottom } = themeBtn.getBoundingClientRect();
    const { clientX, clientY } = event;
    if (clientX >= left && clientX <= right && clientY >= top && clientY <= bottom) {
      toggleTheme();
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
    const mobileLayout = matchMedia('(max-width: 820px)');
    mobileLayout.addEventListener?.('change', ({ matches }) => {
      if (!matches) closeMenu();
    });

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
    const firstSection = $('#story')?.nextElementSibling;
    const threshold = firstSection ? firstSection.offsetTop - window.innerHeight * 0.25 : 320;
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

