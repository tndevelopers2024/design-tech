/**
 * Homepage works: pointing at, focusing or tapping a name shows that project's photos and
 * details; the inset photo swaps with the large one.
 */
export function wireShowcase() {
  const root = document.querySelector('[data-showcase]');
  if (!root) return;

  const items = [...root.querySelectorAll('.sw-item')];
  const stages = [...root.querySelectorAll('.sw-stage')];

  const show = (index) => {
    items.forEach((item, i) => {
      item.classList.toggle('is-on', i === index);
      item.querySelector('.sw-name').setAttribute('aria-pressed', String(i === index));
    });
    stages.forEach((stage, i) => stage.classList.toggle('is-on', i === index));
  };

  // Switch only once the mouse pauses on a name, so crossing the others on the way to the
  // details does not change project.
  let pause;
  items.forEach((item, i) => {
    const name = item.querySelector('.sw-name');
    item.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      clearTimeout(pause);
      pause = setTimeout(() => show(i), 90);
    });
    item.addEventListener('pointerleave', () => clearTimeout(pause));
    name.addEventListener('focus', () => show(i));
    name.addEventListener('click', () => show(i));
  });
  stages.forEach((stage) => {
    const swap = stage.querySelector('.sw-swap');
    swap.addEventListener('click', () => {
      swap.setAttribute('aria-pressed', String(stage.classList.toggle('is-swapped')));
    });
  });

  // Only now hide the others: until this runs, everything is visible.
  root.classList.add('is-live');
}
