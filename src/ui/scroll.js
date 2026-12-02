import { NK } from '../config/cameraPath.js';
import { $ } from '../utils/dom.js';

/** Drive the camera walkthrough until the first content section. */
export function setupScrollWalkthrough({ state, clock, frame, renderer }) {
  const { gsap, ScrollTrigger } = globalThis;
  const story = $('#story');
  const firstSection = story.nextElementSibling;

  story.style.setProperty('--story-length', NK * 88 + 100);
  const anchor = document.getElementById(location.hash.slice(1));
  anchor?.scrollIntoView();

  gsap.registerPlugin(ScrollTrigger);

  ScrollTrigger.create({
    trigger: '#story',
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (s) => {
      state.target = s.progress;
    },
  });

  function syncWalkthrough(trigger) {
    if (renderer.getContext().isContextLost()) return;
    const active = trigger.scroll() < trigger.start;
    if (state.active === active) return;
    state.active = active;
    if (active) state.p = state.target;
    $('#caps').style.visibility = active ? 'visible' : 'hidden';
    clock.getDelta();
    renderer.setAnimationLoop(active ? frame : null);
  }

  ScrollTrigger.create({
    trigger: firstSection,
    start: 'top 1px',
    end: 'max',
    onUpdate: syncWalkthrough,
    onRefresh: syncWalkthrough,
  });

  const setWalkthroughTransition = (progress) => {
    const hud = $('#hud');
    const caps = $('#caps');
    const o = state.introDone ? Math.max(0, 1 - progress) : 0;
    if (hud) hud.style.opacity = o;
    if (caps) caps.style.opacity = Math.max(0, 1 - progress * 1.4);
  };

  ScrollTrigger.create({
    trigger: firstSection,
    start: 'top bottom',
    end: 'top 40%',
    scrub: true,
    onUpdate: (s) => setWalkthroughTransition(s.progress),
    onLeave: () => setWalkthroughTransition(1),
    onEnterBack: (s) => setWalkthroughTransition(s.progress),
    onLeaveBack: () => setWalkthroughTransition(0),
  });
}
