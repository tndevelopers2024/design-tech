import { STORAGE_KEYS } from '../config/site.js';
import { $, reduceMotion } from '../utils/dom.js';

const THEME_COLORS = { light: '#ffffff', dark: '#0b0b0a' };

let navWired = false;
let beforeNavigate = null;

/** Set callback invoked before smooth scrolling (used to finish intro if still running). */
export function setBeforeNavigate(fn) {
  beforeNavigate = fn;
}

/** The footer year is written at build time; keep it current if the page is older. */
export function updateCurrentYear() {
  const year = String(new Date().getFullYear());
  document.querySelectorAll('[data-current-year]').forEach((el) => {
    el.textContent = year;
  });
}

/** Wire smooth anchor scrolling, theme toggle, and mobile navigation drawer (idempotent). */
export function wireNavigation() {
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
    if (themeMeta) themeMeta.content = THEME_COLORS[theme];
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(isDark));
      themeBtn.setAttribute(
        'aria-label',
        isDark ? 'Switch to light theme' : 'Switch to dark theme',
      );
    }
    if (themeLabel) themeLabel.textContent = isDark ? 'Light' : 'Dark';
  };

  syncThemeUI(root.dataset.theme === 'dark' ? 'dark' : 'light');

  const toggleTheme = () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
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
      if (!localStorage.getItem(STORAGE_KEYS.theme)) {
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
  observeOnScroll(items, (el) => el.classList.add('is-in'), {
    threshold: 0.06,
    rootMargin: '0px 0px -20px 0px',
  });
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
