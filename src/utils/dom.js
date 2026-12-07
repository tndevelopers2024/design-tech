/** Query selector shorthand. */
export const $ = (selector) => document.querySelector(selector);

export const isMobile = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Yield to the browser event loop between heavy texture/geometry steps. */
export const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
