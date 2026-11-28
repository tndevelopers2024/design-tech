import { $ } from '../utils/dom.js';

/** Run the orchestrated brand reveal, lighting ramp, and camera approach timeline. */
export function startIntro({ state, levels, skipImmediately = false }) {
  const { gsap, ScrollTrigger } = globalThis;

  const wm = $('#wm');
  if (wm && !wm.hasChildNodes()) {
    'DESIGN TECH'.split('').forEach((ch) => {
      const span = document.createElement('span');
      span.textContent = ch === ' ' ? '\u00a0' : ch;
      wm.appendChild(span);
    });
  }

  function finishIntro() {
    state.introDone = true;
    state.intro = 1;
    state.heroIn = 1;
    state.exp = 1;
    Object.assign(levels, { sky: 1, interior: 1, land: 1, accent: 1 });

    const introLogo = $('#introLogo');
    const nav = $('#nav');
    const hud = $('#hud');
    const caps = $('#caps');
    const skip = $('#skip');
    const chapter = document.querySelector('.chapter');
    const work = $('#work');

    if (introLogo) {
      introLogo.style.opacity = 0;
      introLogo.style.visibility = 'hidden';
    }
    if (nav) nav.style.opacity = 1;
    if (skip) skip.style.display = 'none';
    document.body.classList.remove('locked');

    const pastWalkthrough = work ? window.scrollY >= work.offsetTop - window.innerHeight * 0.4 : false;
    if (hud) hud.style.opacity = pastWalkthrough ? 0 : 1;
    if (caps) caps.style.opacity = pastWalkthrough ? 0 : 1;
    if (chapter) chapter.style.opacity = pastWalkthrough ? 0 : 1;

    ScrollTrigger.refresh();
  }

  if (skipImmediately) {
    finishIntro();
    return { progress: () => {} };
  }

  try {
    sessionStorage.setItem('dt_intro_seen', '1');
  } catch {
    // Ignore storage errors in restricted contexts.
  }

  gsap.set('#introLogo .lk', { opacity: 0, y: 60, svgOrigin: '258 258' });
  gsap.set('#introLogo .lr', { opacity: 0, x: 60 });
  gsap.set('#tf', { opacity: 0 });
  state.heroIn = 0;

  const tl = gsap.timeline({ delay: 0.4, onComplete: finishIntro });
  tl.to(state, { exp: 1, duration: 5, ease: 'power2.inOut' }, 0)
    .to(levels, { sky: 1, duration: 4, ease: 'power2.inOut' }, 0)
    .to(state, { intro: 1, duration: 8, ease: 'power3.inOut' }, 0)
    .to(levels, { interior: 1, duration: 2.6, ease: 'power2.out' }, 2.4)
    .to(levels, { land: 1, duration: 2.2, ease: 'power2.out' }, 3.6)
    .to(levels, { accent: 1, duration: 1.6, ease: 'power2.out' }, 4.8)
    .to('#introLogo', { opacity: 1, duration: 0.6 }, 0.6)
    .to('#introLogo .lk', { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out' }, 0.7)
    .to('#introLogo .lr', { opacity: 1, x: 0, duration: 1.1, ease: 'power3.out' }, 1.5)
    .to('#tf', { opacity: 1, duration: 1 }, 3.0)
    .to('#wm span', { opacity: 1, y: 0, duration: 0.9, stagger: 0.05, ease: 'power3.out' }, 1.9)
    .to('#tg', { opacity: 1, duration: 1 }, 2.6)
    .to('#introLogo', { opacity: 0, y: -30, duration: 1.2, ease: 'power2.in' }, 4.6)
    .to(state, { heroIn: 1, duration: 1.6, ease: 'power2.out' }, 6.0)
    .to('#skip', { opacity: 0, pointerEvents: 'none', duration: 0.4 }, 6.0)
    .to('#nav', { opacity: 1, duration: 1.2 }, 6.4)
    .to('#hud', { opacity: 1, duration: 1.2 }, 6.8);

  const skipBtn = $('#skip');
  if (skipBtn) {
    skipBtn.onclick = () => tl.progress(1);
  }

  return tl;
}
