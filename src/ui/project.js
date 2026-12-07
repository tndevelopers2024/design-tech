/** Project pages (pre-rendered in projects/): open the gallery images in a viewer dialog. */
import { $ } from '../utils/dom.js';
import { wireReveals } from './chrome.js';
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
      event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) viewer.close();
  });
}

initSite();
wireProjectGallery();
wireReveals();
