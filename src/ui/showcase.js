/**
 * Homepage works: pointing at, focusing or tapping a name shows that project's photos and
 * details; the inset photo swaps with the large one.
 */
export function wireShowcase() {
  const root = document.querySelector('[data-showcase]');
  if (!root) return;

  const items = [...root.querySelectorAll('.sw-item')];
  const names = items.map((item) => item.querySelector('.sw-name'));
  const stages = [...root.querySelectorAll('.sw-stage')];
  let activeIndex = 0;
  let requestId = 0;
  let hoverTimer;

  const setActive = (index, active) => {
    items[index].classList.toggle('is-on', active);
    names[index].setAttribute('aria-pressed', String(active));
    stages[index].classList.toggle('is-on', active);
    stages[index].inert = !active;
  };

  const show = async (index, fromHover = false) => {
    clearTimeout(hoverTimer);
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

    if (request !== requestId || (fromHover && !items[index].matches(':hover'))) return;
    setActive(activeIndex, false);
    setActive(index, true);
    activeIndex = index;
  };

  // A short entry delay filters out rows the pointer is just crossing.
  items.forEach((item, i) => {
    item.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => show(i, true), 60);
    });
    item.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    names[i].addEventListener('focus', () => show(i));
    names[i].addEventListener('click', () => show(i));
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
