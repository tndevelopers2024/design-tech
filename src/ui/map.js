/**
 * Google Maps loads only when the visitor asks for it (the placeholder button), or on
 * later visits once they have allowed maps. The iframe is created lazily, so it only
 * downloads near the viewport.
 */
import { getConsent, hasConsent, onConsentChange, saveConsent } from './consent.js';

function loadMap(container) {
  if (container.dataset.loaded) return null;
  container.dataset.loaded = 'true';
  const frame = document.createElement('iframe');
  frame.src = container.dataset.mapSrc;
  frame.title = container.dataset.mapTitle;
  frame.loading = 'lazy';
  frame.referrerPolicy = 'no-referrer-when-downgrade';
  frame.allowFullscreen = true;
  container.replaceChildren(frame);
  return frame;
}

export function wireMapEmbeds() {
  const maps = [...document.querySelectorAll('[data-map-src]')];
  if (!maps.length) return;
  const loadAll = () => maps.forEach(loadMap);

  if (hasConsent('media')) loadAll();
  onConsentChange((consent) => {
    if (consent.media) loadAll();
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-map-load]');
    if (!button) return;
    const container = button.closest('[data-map-src]');
    saveConsent({ ...getConsent(), media: true });
    // Keep keyboard focus on the map that replaced the button.
    container?.querySelector('iframe')?.focus();
  });
}
