import { isMobile } from '../utils/dom.js';

export const Q = isMobile
  ? { dpr: 1.25, tex: 512, shadow: 2048, ao: false, msaa: 0, trans: false, grass: 120, trees: 0.6 }
  : { dpr: 1.25, tex: 1024, shadow: 4096, ao: true, msaa: 2, trans: true, grass: 320, trees: 1 };

/** Compute capped device pixel ratio for initial high-res stills. */
export function getPixelRatio(width, height) {
  return Math.min(devicePixelRatio, Q.dpr, Math.sqrt(2304000 / (width * height)));
}
