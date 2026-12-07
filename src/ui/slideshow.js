/**
 * Completed-building photos on the homepage: they fade from one building to the next, with previous, next and
 * pause buttons and swiping. Nothing moves on its own for visitors who prefer reduced motion.
 */
const SLIDE_MS = 6000;
const SWIPE_PX = 40;

export function wireSlideshow() {
  const stage = document.getElementById('slides');
  const slides = [...(stage?.querySelectorAll('.slide') || [])];
  if (slides.length < 2) return;
  const pause = document.querySelector('[data-slide-pause]');
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let timer;

  const show = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === current);
      slide.inert = i !== current;
    });
  };

  const schedule = () => {
    clearInterval(timer);
    // Announce slide changes only when the visitor is the one making them.
    stage.setAttribute('aria-live', paused ? 'polite' : 'off');
    pause.textContent = paused ? 'Play' : 'Pause';
    if (paused) return;
    timer = setInterval(() => {
      // Hold still in a background tab or while a keyboard user is on a caption link.
      if (!document.hidden && !stage.contains(document.activeElement)) show(current + 1);
    }, SLIDE_MS);
  };

  const step = (direction) => {
    show(current + direction);
    schedule();
  };

  document.querySelector('[data-slide-previous]').addEventListener('click', () => step(-1));
  document.querySelector('[data-slide-next]').addEventListener('click', () => step(1));
  pause.addEventListener('click', () => {
    paused = !paused;
    schedule();
  });

  let startX = null;
  stage.addEventListener('pointerdown', (event) => {
    startX = event.pointerType === 'mouse' ? null : event.clientX;
  });
  stage.addEventListener('pointerup', (event) => {
    if (startX === null) return;
    const distance = event.clientX - startX;
    if (Math.abs(distance) > SWIPE_PX) step(distance < 0 ? 1 : -1);
    startX = null;
  });

  schedule();
}
