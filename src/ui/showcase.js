/**
 * Homepage works: scrolling, pointing at, focusing or tapping a name shows that project's
 * photos and details; the inset photo swaps with the large one.
 */
import { reduceMotion } from '../utils/dom.js';

// Scrolling needed per project, as a share of the window height.
const STEP_SHARE = 0.4;
// Rows that slide under a resting pointer while scrolling must not count as pointing at them.
const HOVER_AFTER_SCROLL_MS = 300;

/**
 * Hold the showcase in place while the page scrolls through its projects. Only on wide
 * screens where all of it fits; elsewhere the names are tapped. Returns `goTo(index)`, which
 * moves the scroll position to a project chosen another way, so scrolling goes on from there.
 */
function wireScrollSteps(root, count, onStep) {
  const track = root.closest('[data-showcase-track]');
  const nav = document.getElementById('nav');
  const wide = matchMedia('(min-width: 821px)');
  let pinned = false;
  let top = 0;
  let step = 0;

  // How far into the held stretch the page is, in pixels (negative before it starts).
  const progress = () => top - track.getBoundingClientRect().top;

  const update = () => {
    const offset = progress();
    if (!pinned || offset < 0 || offset > step * count) return;
    onStep(Math.min(count - 1, Math.floor(offset / step)));
  };

  const measure = () => {
    const height = root.offsetHeight;
    const clearance = (nav?.offsetHeight || 0) + 16;
    const room = window.innerHeight - clearance;
    pinned = wide.matches && !reduceMotion && height <= room;
    top = Math.round(clearance + (room - height) / 2);
    step = Math.round(window.innerHeight * STEP_SHARE);
    track.classList.toggle('is-pinned', pinned);
    track.style.setProperty('--sw-top', `${top}px`);
    track.style.setProperty('--sw-height', `${height + step * count}px`);
  };

  new ResizeObserver(measure).observe(root);
  window.addEventListener('resize', measure);
  window.addEventListener('scroll', update, { passive: true });
  measure();

  return (index) => {
    const offset = progress();
    if (!pinned || offset < 0 || offset > step * count) return;
    window.scrollBy({ top: (index + 0.5) * step - offset, behavior: 'instant' });
  };
}

export function wireShowcase() {
  const root = document.querySelector('[data-showcase]');
  if (!root) return;

  const items = [...root.querySelectorAll('.sw-item')];
  const names = items.map((item) => item.querySelector('.sw-name'));
  const stages = [...root.querySelectorAll('.sw-stage')];
  let activeIndex = 0;
  let wantedIndex = 0;
  let requestId = 0;
  let hoverTimer;
  let lastScroll = -Infinity;

  const setActive = (index, active) => {
    items[index].classList.toggle('is-on', active);
    names[index].setAttribute('aria-pressed', String(active));
    stages[index].classList.toggle('is-on', active);
    stages[index].inert = !active;
  };

  const show = async (index, fromHover = false) => {
    clearTimeout(hoverTimer);
    if (index === wantedIndex) return;
    wantedIndex = index;
    const request = ++requestId;
    if (index === activeIndex) return;

    // Keep the current photos on screen while the requested project's images load.
    const images = [...stages[index].querySelectorAll('img')];
    await Promise.allSettled(
      images.map((image) => {
        image.loading = 'eager';
        return image.decode();
      }),
    );

    if (request !== requestId) return;
    if (fromHover && !items[index].matches(':hover')) {
      wantedIndex = activeIndex;
      return;
    }
    setActive(activeIndex, false);
    setActive(index, true);
    activeIndex = index;
  };

  const goTo = wireScrollSteps(root, items.length, (index) => show(index));
  window.addEventListener(
    'scroll',
    () => {
      lastScroll = performance.now();
    },
    { passive: true },
  );
  const choose = (index) => {
    goTo(index);
    show(index);
  };

  // A short entry delay filters out rows the pointer is just crossing.
  items.forEach((item, i) => {
    item.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      if (performance.now() - lastScroll < HOVER_AFTER_SCROLL_MS) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => show(i, true), 60);
    });
    item.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    names[i].addEventListener('focus', () => choose(i));
    names[i].addEventListener('click', () => choose(i));
  });
  stages.forEach((stage, i) => {
    stage.inert = i !== activeIndex;
    const swap = stage.querySelector('.sw-swap');
    swap.addEventListener('click', () => {
      swap.setAttribute('aria-pressed', String(stage.classList.toggle('is-swapped')));
    });
  });

  // Only now hide the others: until this runs, everything is visible.
  root.classList.add('is-live');
}
