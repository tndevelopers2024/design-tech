import { $ } from '../utils/dom.js';

/** Show the hero immediately: no loading screen or opening animation. */
export function revealSite({ state, levels }) {
  const { ScrollTrigger } = globalThis;

  state.introDone = true;
  state.intro = 1;
  state.heroIn = 1;
  state.exp = 1;
  Object.assign(levels, { sky: 1, interior: 1, land: 1, accent: 1 });

  const nav = $('#nav');
  const hud = $('#hud');
  const caps = $('#caps');
  const firstSection = $('#story')?.nextElementSibling;

  if (nav) nav.style.opacity = 1;

  const pastWalkthrough = firstSection
    ? window.scrollY >= firstSection.offsetTop - window.innerHeight * 0.4
    : false;
  if (hud) hud.style.opacity = pastWalkthrough ? 0 : 1;
  if (caps) caps.style.opacity = pastWalkthrough ? 0 : 1;

  // The animation loop has just started: drop the loader once its first frame is on screen.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => document.documentElement.classList.add('scene-ready')),
  );

  ScrollTrigger?.refresh();
}
