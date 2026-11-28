/** Query selector shorthand. */
export const $ = (selector) => document.querySelector(selector);

export const isMobile = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Update preloader progress bar, perimeter ring, numeric readout, and label. */
export function progress(value, label) {
  const clamped = Math.max(0, Math.min(1, value));
  const pct = Math.round(clamped * 100);
  const loader = $('#loader');
  const bar = $('#lbar');
  const text = $('#ltext');
  const pctEl = $('#lpct');
  const ring = $('#lring');

  if (loader) loader.style.setProperty('--lp', String(pct));
  if (bar) bar.style.width = `${pct}%`;
  if (ring) ring.style.strokeDashoffset = `${100 - pct}`;
  if (pctEl) pctEl.innerHTML = `${String(pct).padStart(2, '0')}<span>%</span>`;
  if (label && text) text.textContent = label;
}

/** Yield to the browser event loop between heavy texture/geometry steps. */
export const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
