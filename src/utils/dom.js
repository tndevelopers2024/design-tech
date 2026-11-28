/** Query selector shorthand. */
export const $ = (selector) => document.querySelector(selector);

export const isMobile = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Update preloader progress bar, percentage readout, and status label. */
export function progress(value, label) {
  const clamped = Math.max(0, Math.min(1, value));
  const pct = Math.round(clamped * 100);
  const bar = $('#lbar');
  const text = $('#ltext');
  const pctEl = $('#lpct');

  if (bar) bar.style.width = `${pct}%`;
  if (pctEl) pctEl.textContent = `${String(pct).padStart(2, '0')}%`;
  if (label && text) text.textContent = label;
}

/** Yield to the browser event loop between heavy texture/geometry steps. */
export const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
