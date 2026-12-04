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

const IMAGE_DIMS = {
  'assets/images/lsh-1.webp': [1600, 1184],
  'assets/images/lsh-2.webp': [1600, 1131],
  'assets/images/lister-1.webp': [1600, 1131],
  'assets/images/meenakshi-1.webp': [1600, 1131],
  'assets/images/meenakshi-2.webp': [1600, 1131],
  'assets/images/st-joseph-1.webp': [1600, 900],
  'assets/images/st-joseph-2.webp': [1600, 1200],
  'assets/images/st-joseph-3.webp': [1600, 1200],
  'assets/images/sacred-heart-1.webp': [1600, 1063],
  'assets/images/sacred-heart-2.webp': [1600, 1200],
  'assets/images/sacred-heart-3.webp': [934, 622],
  'assets/images/ransar-1.webp': [1600, 1170],
  'assets/images/ransar-2.webp': [1600, 1055],
  'assets/images/ransar-3.webp': [640, 427],
  'assets/images/ransar-4.webp': [1600, 1185],
  'assets/images/h-house-1.webp': [1600, 1200],
  'assets/images/h-house-2.webp': [1600, 1200],
  'assets/images/h-house-3.webp': [1600, 1200],
  'assets/images/h-house-4.webp': [1600, 1200],
  'assets/images/h-house-5.webp': [1600, 1200],
  'assets/images/madipakkam-courtyard-1.webp': [1600, 720],
  'assets/images/madipakkam-courtyard-2.webp': [720, 1600],
  'assets/images/madipakkam-courtyard-3.webp': [1600, 1056],
  'assets/images/madipakkam-courtyard-4.webp': [1600, 914],
  'assets/images/tfh-arena-1.webp': [1600, 1065],
  'assets/images/tfh-arena-2.webp': [1600, 1065],
  'assets/images/tfh-arena-3.webp': [1600, 1065],
  'assets/images/tfh-arena-4.webp': [1600, 1067],
  'assets/images/nandha-convention-1.webp': [1100, 825],
  'assets/images/nandha-convention-2.webp': [1600, 783],
  'assets/images/nandha-convention-3.webp': [1600, 751],
  'assets/images/nandha-convention-4.webp': [1064, 709],
  'assets/images/nandha-convention-5.webp': [1600, 1131],
  'assets/images/qualfis-1.webp': [1600, 900],
  'assets/images/qualfis-2.webp': [1600, 900],
  'assets/images/qualfis-3.webp': [1600, 1075],
  'assets/images/greenwood-residence-completed-oblique.webp': [1003, 978],
  'assets/images/greenwood-residence-completed-front.webp': [1003, 978],
  'assets/images/greenwood-residence-original-render.webp': [1080, 1080],
  'assets/images/greenwood-residence-sketch.webp': [1080, 1080],
  'assets/images/codissia-trade-fair-pyramid-entrance.webp': [1080, 566],
  'assets/images/codissia-trade-fair-hall-a.webp': [1080, 566],
  'assets/images/codissia-trade-fair-press-clipping.webp': [1080, 1080],
  'assets/images/tranquil-residencia-daytime-masterplan.webp': [1080, 1080],
  'assets/images/tranquil-residencia-night-masterplan.webp': [1080, 1080],
  'assets/images/tranquil-residencia-entrance.webp': [1080, 1080],
  'assets/images/tranquil-residencia-cottages-aerial.webp': [1080, 1080],
  'assets/images/tranquil-residencia-campus-at-sunset.webp': [1080, 1080],
  'assets/images/tranquil-residencia-housing-cluster.webp': [1080, 1080],
  'assets/images/tranquil-residencia-concept-masterplan.webp': [1080, 1080],
  'assets/images/tranquil-residencia-community-module.webp': [1080, 1080],
  'assets/images/tranquil-residencia-typical-block.webp': [1080, 1080],
  'assets/images/tranquil-residencia-accessible-cottage.webp': [1080, 1080],
  'assets/images/tranquil-residencia-environmental-strategies.webp': [1080, 1080],
  'assets/images/kamakshi-exterior-night.webp': [1440, 980],
  'assets/images/kamakshi-exterior-day.webp': [1440, 800],
  'assets/images/kamakshi-phase-one-interiors.webp': [1440, 1440],
  'assets/images/kamakshi-phase-two-render.webp': [1440, 1440],
  'assets/images/coimbatore-banquet-resort-courtyard.webp': [1440, 1440],
  'assets/images/coimbatore-banquet-resort-arrival.webp': [1440, 1440],
  'assets/images/coimbatore-banquet-resort-site-plan.webp': [1440, 1440],
  'assets/images/cri-pumps-exterior.webp': [1440, 1440],
  'assets/images/cri-pumps-construction.webp': [1440, 1440],
  'assets/images/cri-pumps-entrance-renders.webp': [1440, 1440],
  'assets/images/cri-pumps-machine-shop-renders.webp': [1440, 1440],
  'assets/images/cri-pumps-site-plan.webp': [1440, 1440],
  'assets/images/kilpauk-imh-courtyard-render.webp': [1440, 1440],
  'assets/images/kilpauk-imh-entrance-render.webp': [1440, 1440],
  'assets/images/kilpauk-imh-hexagonal-concept.webp': [1080, 1080],
  'assets/images/kilpauk-imh-site-option-1.webp': [1080, 1080],
  'assets/images/kilpauk-imh-octagonal-concept.webp': [1440, 1440],
  'assets/images/kilpauk-imh-site-option-2.webp': [1440, 1440],
  'assets/images/dindigul-completed.webp': [1080, 1080],
  'assets/images/dindigul-concept-render.webp': [1080, 1080],
  'assets/images/dindigul-comparison.webp': [1080, 1080],
  'assets/images/krishnagiri-aerial-terraces.webp': [1080, 1350],
  'assets/images/krishnagiri-isometric-terraces.webp': [1080, 1350],
  'assets/images/veltech-concept-development.webp': [1080, 1350],
  'assets/images/veltech-exterior-views.webp': [1080, 1350],
  'assets/images/veltech-aerial-approach.webp': [1080, 1350],
  'assets/images/veltech-circulation-study.webp': [1080, 1350],
  'assets/images/veltech-site-location.webp': [1080, 1350],
  'assets/images/veltech-zoning-overlay.webp': [1080, 1350],
  'assets/images/veltech-section-render.webp': [1080, 1350],
  'assets/images/veltech-upper-floor-plans.webp': [1080, 1350],
  'assets/images/veltech-site-ground-plans.webp': [1080, 1350],
  'assets/images/krishnagiri-site-board.webp': [1080, 1350],
  'assets/images/krishnagiri-sections-board.webp': [1080, 1350],
  'assets/images/krishnagiri-floor-plans-board.webp': [1080, 1350],
  'assets/images/krishnagiri-overhead.webp': [1080, 1080],
  'assets/images/krishnagiri-arrival.webp': [1080, 1080],
  'assets/images/krishnagiri-garden.webp': [1080, 1080],
  'assets/images/krishnagiri-waterside.webp': [1080, 1080],
  'assets/images/krishnagiri-front.webp': [1080, 1080],
  'assets/images/codissia-convention-existing-and-concept.webp': [1080, 1350],
  'assets/images/codissia-convention-facade-comparison.webp': [1080, 1350],
  'assets/images/codissia-convention-facade-proposal.webp': [1080, 1350],
  'assets/images/codissia-convention-floor-plans.webp': [1080, 1350],
  'assets/images/codissia-convention-site-plan.webp': [1080, 1350],
  'assets/images/codissia-convention-terrace-comparison.webp': [1080, 1350],
  'assets/images/founders.webp': [630, 774],
  'assets/images/healthcare-interior.webp': [566, 296],
  'assets/images/krishnagiri-aerial.webp': [640, 640],
  'assets/images/krishnagiri-site.webp': [512, 640],
  'assets/images/plate-material.webp': [1376, 768],
  'assets/images/plate-pavilion.webp': [1376, 768],
  'assets/images/practice-architecture.webp': [1376, 768],
  'assets/images/practice-commercial.webp': [1376, 768],
  'assets/images/practice-interiors.webp': [1376, 768],
  'assets/images/render-0.webp': [1920, 1080],
  'assets/images/render-1.webp': [1920, 1080],
  'assets/images/render-2.webp': [1920, 1080],
  'assets/images/render-3.webp': [1920, 1080],
  'assets/images/render-4.webp': [1920, 1080],
  'assets/images/service-architecture-editorial.webp': [1600, 900],
  'assets/images/service-construction-editorial.webp': [1600, 900],
  'assets/images/service-consultancy-editorial.webp': [1600, 900],
  'assets/images/service-interiors-editorial.webp': [1600, 900],
  'assets/images/service-pm-editorial.webp': [1600, 900],
  'assets/images/service-renovation-editorial.webp': [1600, 900],
  'assets/images/veltech-concept.webp': [512, 640],
  'assets/images/veltech-masterplan.webp': [512, 640],
  'assets/images/veltech-siteplan.webp': [512, 640],
};

/** Return explicit width/height HTML attributes for known local images to prevent CLS. */
export function imgSizeAttrs(src) {
  const dims = IMAGE_DIMS[src];
  return dims ? `width="${dims[0]}" height="${dims[1]}"` : '';
}
