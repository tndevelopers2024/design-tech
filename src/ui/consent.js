/**
 * Cookie consent: optional services (analytics, Google Maps) run only after the visitor
 * agrees. Choices are stored in localStorage and can be changed from "Cookie settings".
 * The banner only appears when analytics is configured; the map asks on its own placeholder.
 */
import { ANALYTICS, STORAGE_KEYS } from '../config/site.js';

// Bump when the categories change, so everyone is asked again.
const CONSENT_VERSION = 1;
const listeners = new Set();

export const analyticsConfigured = () =>
  Boolean(ANALYTICS.gtmContainerId || ANALYTICS.ga4MeasurementId);

/** The saved choice, or null when the visitor has not chosen yet. */
export function getConsent() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.consent));
    return saved?.version === CONSENT_VERSION ? saved : null;
  } catch {
    // Storage blocked (private mode, strict settings): behave as if nothing was chosen.
    return null;
  }
}

export const hasConsent = (category) => Boolean(getConsent()?.[category]);

export function saveConsent({ analytics = false, media = false }) {
  const previous = getConsent();
  const consent = {
    version: CONSENT_VERSION,
    analytics: Boolean(analytics),
    media: Boolean(media),
    savedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEYS.consent, JSON.stringify(consent));
  } catch {
    // The choice still applies to this page view.
  }
  listeners.forEach((listener) => listener(consent, previous));
  return consent;
}

export function onConsentChange(listener) {
  listeners.add(listener);
}

const CHOICES = {
  accept: { analytics: true, media: true },
  reject: { analytics: false, media: false },
};

/** Wire the banner, the settings dialog and every "Cookie settings" button. */
export function wireConsent() {
  const banner = document.getElementById('consentBanner');
  const dialog = document.getElementById('consentDialog');
  const form = dialog?.querySelector('form');

  dialog?.querySelector('[data-consent-option="analytics"]')?.toggleAttribute(
    'hidden',
    !analyticsConfigured(),
  );
  if (banner && analyticsConfigured() && !getConsent()) banner.hidden = false;

  const choose = (choice) => {
    saveConsent(choice);
    if (banner) banner.hidden = true;
  };

  banner?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-consent-choice]');
    if (button) choose(CHOICES[button.dataset.consentChoice]);
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-consent-settings]') || !dialog?.showModal) return;
    const current = getConsent() || CHOICES.reject;
    form.elements.analytics.checked = current.analytics;
    form.elements.media.checked = current.media;
    dialog.showModal();
  });

  dialog?.addEventListener('close', () => {
    const action = dialog.returnValue;
    if (CHOICES[action]) choose(CHOICES[action]);
    if (action === 'save') {
      choose({ analytics: form.elements.analytics.checked, media: form.elements.media.checked });
    }
    dialog.returnValue = '';
  });
}
