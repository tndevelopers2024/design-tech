import { isMobile } from '../utils/dom.js';

// Small or low-memory phones (iPhone SE 1st gen, compact Android) get a lighter scene so it
// builds faster and is less likely to be dropped by the browser for using too much memory.
// deviceMemory is only reported by Chromium browsers; iOS falls back to screen size.
const lowPower =
  isMobile && ((navigator.deviceMemory ?? 8) <= 4 || Math.min(screen.width, screen.height) < 375);

export const Q = lowPower
  ? { dpr: 1, tex: 512, shadow: 1024, ao: false, msaa: 0, trans: false, grass: 80, trees: 0.45 }
  : isMobile
    ? {
        dpr: 1.25,
        tex: 512,
        shadow: 2048,
        ao: false,
        msaa: 0,
        trans: false,
        grass: 120,
        trees: 0.6,
      }
    : { dpr: 1.25, tex: 1024, shadow: 4096, ao: true, msaa: 2, trans: true, grass: 320, trees: 1 };

/** Compute capped device pixel ratio for initial high-res stills. */
export function getPixelRatio(width, height) {
  return Math.min(devicePixelRatio, Q.dpr, Math.sqrt(2304000 / (width * height)));
}
