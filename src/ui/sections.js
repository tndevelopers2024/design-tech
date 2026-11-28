import { TYPOLOGIES } from '../data/portfolio.js';
import { $, reduceMotion } from '../utils/dom.js';

/** Render typology rows into the typologies grid. */
export function buildTypologies() {
  const host = $('#typ');
  if (!host) return;
  host.innerHTML = TYPOLOGIES.map(
    (t, i) =>
      `<div class="trow rv"><span class="i">${String(i + 1).padStart(2, '0')}</span><h4>${t[0]}</h4><p>${t[1]}</p><span class="k">${t[2]}</span></div>`,
  ).join('');
}

/** Populate portfolio frame cards with captured stills and build typologies. */
export function buildFrames(shots, imgs) {
  const host = $('#frames');
  if (host) {
    shots.forEach((s, i) => {
      const f = document.createElement('div');
      f.className = 'frame';
      f.innerHTML = `<div class="img" style="background-image:url(${imgs[i]})"></div><div class="shade"></div>
        <div class="tag">Real-time render · Replace with studio photography</div>
        <div class="ft"><h3>${s.title}</h3><div class="n">${String(i + 1).padStart(2, '0')} / ${String(shots.length).padStart(2, '0')}<br>${s.meta}</div></div>`;
      host.appendChild(f);
    });
  }
  buildTypologies();
}

/** Wire scroll-triggered reveals, number counters, and navigation links. */
export function wireSections() {
  const { gsap } = globalThis;

  document.querySelectorAll('.frame').forEach((f) => {
    gsap.from(f.querySelector('h3'), {
      y: 80,
      opacity: 0,
      duration: 1.4,
      ease: 'power3.out',
      scrollTrigger: { trigger: f, start: 'top 55%' },
    });
  });

  document.querySelectorAll('.rv').forEach((el) =>
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 1.3,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    }),
  );

  document.querySelectorAll('[data-n]').forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, {
      v: +el.dataset.n,
      duration: 2,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
      onUpdate: () => {
        el.textContent = Math.round(o.v);
      },
    });
  });

  document.querySelectorAll('[data-go]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const behavior = reduceMotion ? 'auto' : 'smooth';
      const target = a.dataset.go;
      if (target === 'top') scrollTo({ top: 0, behavior });
      else $(target).scrollIntoView({ behavior });
    }),
  );
}
