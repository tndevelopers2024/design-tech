/** Project pages (pre-rendered in projects/): gallery viewer, and the chapel's 3D walkthrough. */
import { GSAP_SCRIPTS } from '../config/vendor.js';
import { $ } from '../utils/dom.js';
import { wireReveals } from './chrome.js';
import { enableNoGLFallback } from './sections.js';
import { initSite } from './site.js';

function wireProjectGallery() {
  const gallery = $('#projectGallery');
  const viewer = $('#projectViewer');
  if (!gallery || typeof viewer?.showModal !== 'function') return;

  const boards = [...gallery.querySelectorAll('[data-board]')].map((link) => ({
    src: link.getAttribute('href'),
    alt: link.querySelector('img')?.alt || '',
  }));
  const image = $('#viewerImage');
  const caption = $('#viewerCaption');
  const original = $('#viewerOriginal');
  const previous = $('#viewerPrevious');
  const next = $('#viewerNext');
  let currentIndex = 0;
  previous.hidden = next.hidden = boards.length === 1;

  function showImage(index) {
    currentIndex = (index + boards.length) % boards.length;
    const board = boards[currentIndex];
    image.src = board.src;
    image.alt = board.alt;
    caption.textContent = `${currentIndex + 1} / ${boards.length} · ${board.alt}`;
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
    if (boards.length === 1 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showImage(currentIndex + (event.key === 'ArrowRight' ? 1 : -1));
  });
  // Close when the backdrop (outside the dialog box) is tapped.
  viewer.addEventListener('click', (event) => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    const inside =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom;
    if (!inside) viewer.close();
  });
}

function loadScript({ src, integrity }) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    Object.assign(script, {
      src,
      integrity,
      crossOrigin: 'anonymous',
      referrerPolicy: 'no-referrer',
    });
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.append(script);
  });
}

/** Put the page back to its plain layout when the 3D scene cannot run. */
function cancelWalkthrough(status) {
  enableNoGLFallback();
  document.body.classList.remove('has-walkthrough');
  window.scrollTo({ top: 0, behavior: 'instant' });
  status.textContent = 'The 3D walkthrough could not start on this device. The photos are below.';
}

/** St. Joseph's Chapel: download and open the 3D walkthrough (about 5 MB) on request only. */
function wireWalkthrough() {
  const start = $('#walkthroughStart');
  if (!start) return;
  const status = $('#walkthroughStatus');
  start.hidden = false;
  start.addEventListener('click', async () => {
    start.hidden = true;
    document.body.classList.add('has-walkthrough');
    // The walkthrough begins at the top; an old #gallery link must not scroll past it.
    history.replaceState(history.state, '', location.pathname + location.search);
    window.scrollTo({ top: 0, behavior: 'instant' });
    $('#main').focus({ preventScroll: true });
    try {
      for (const script of GSAP_SCRIPTS) await loadScript(script);
      const [{ main }, scene] = await Promise.all([
        import('../main.js'),
        import('../scenes/chapel/index.js'),
      ]);
      await main(scene);
    } catch (error) {
      console.error(error);
      enableNoGLFallback();
    }
    if (document.documentElement.classList.contains('nogl')) cancelWalkthrough(status);
  });
}

initSite();
wireProjectGallery();
wireReveals();
wireWalkthrough();
