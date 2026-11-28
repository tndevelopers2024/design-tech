/** Query selector shorthand. */
export const $ = (selector) => document.querySelector(selector);

export const isMobile = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Update preloader progress bar and label. */
export function progress(value, label) {
  const bar = $('#lbar');
  const text = $('#ltext');
  if (bar) bar.style.width = `${(value * 100).toFixed(0)}%`;
  if (label && text) text.textContent = label;
}

/** Yield to the browser event loop between heavy texture/geometry steps. */
export const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
