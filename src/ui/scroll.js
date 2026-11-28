import { NK } from '../config/cameraPath.js';
import { $ } from '../utils/dom.js';

/** Bind ScrollTrigger to drive the camera walkthrough and toggle rendering above #work. */
export function setupScrollWalkthrough({ state, clock, frame, renderer }) {
  const { gsap, ScrollTrigger } = globalThis;

  $('#story').style.height = `${NK * 88 + 100}vh`;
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
    const active = trigger.scroll() < trigger.start;
    if (state.active === active) return;
    state.active = active;
    if (active) state.p = state.target;
    $('#caps').style.visibility = active ? 'visible' : 'hidden';
    clock.getDelta();
    renderer.setAnimationLoop(active ? frame : null);
  }

  ScrollTrigger.create({
    trigger: '#work',
    start: 'top 1px',
    end: 'max',
    onUpdate: syncWalkthrough,
    onRefresh: syncWalkthrough,
  });

  ScrollTrigger.create({
    trigger: '#work',
    start: 'top bottom',
    end: 'top 40%',
    scrub: true,
    onUpdate: (s) => {
      const o = state.introDone ? 1 - s.progress : 0;
      $('#hud').style.opacity = o;
      document.querySelector('.chapter').style.opacity = state.introDone ? o : 1;
    },
  });
}
