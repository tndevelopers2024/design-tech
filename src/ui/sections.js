/**
 * Behaviour for the pre-rendered homepage and services sections (the markup itself is
 * written into the pages by `npm run generate`), plus the 3D walkthrough fallback.
 */
import { reduceMotion } from '../utils/dom.js';
import { setBeforeNavigate, wireNavigation } from './chrome.js';

export { setBeforeNavigate, wireNavigation };

/** Start the auto-scrolling services carousel on the homepage (no-op elsewhere). */
export function wireServices() {
  const carousel = document.querySelector('.services-carousel');
  const track = carousel?.querySelector('#servicesGrid');
  if (carousel && track) wireServicesCarousel(carousel, track);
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
  const copies = () =>
    cards.map((card) => {
      const copy = card.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      return copy;
    });
  track.prepend(...copies());
  track.append(...copies());
  // Load every card up front so none slides into view blank.
  track.querySelectorAll('img').forEach((img) => {
    img.loading = 'eager';
  });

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

  track.addEventListener(
    'scroll',
    () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(settleLoop, 140);
    },
    { passive: true },
  );

  carousel.querySelector('[data-services-previous]').onclick = () => advance(-1);
  carousel.querySelector('[data-services-next]').onclick = () => advance(1);
  pause.onclick = () => {
    paused = !paused;
    pause.textContent = paused ? 'Play' : 'Pause';
  };

  track.addEventListener(
    'touchstart',
    () => {
      touching = true;
    },
    { passive: true },
  );
  ['touchend', 'touchcancel'].forEach((type) =>
    track.addEventListener(
      type,
      () => {
        touching = false;
        holdUntil = performance.now() + 900;
      },
      { passive: true },
    ),
  );
  track.addEventListener(
    'wheel',
    () => {
      holdUntil = performance.now() + 900;
    },
    { passive: true },
  );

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

/** Highlight the hovered typology row on the services page. */
export function wireTypologies() {
  const host = document.getElementById('typ');
  if (!host) return;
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

/** Keep the site available when the optional 3D scene cannot run. */
export function enableNoGLFallback() {
  document.documentElement.classList.add('nogl');
  setBeforeNavigate(null);

  document.querySelectorAll('[data-n]').forEach((el) => {
    el.textContent = el.dataset.n;
  });

  const anchor = document.getElementById(location.hash.slice(1));
  anchor?.scrollIntoView();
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
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.75,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 97%', once: true },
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
