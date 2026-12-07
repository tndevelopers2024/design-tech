/** Behaviour shared by every page: navigation, theme, footer, consent, analytics, map, short form. */
import { initAnalytics } from './analytics.js';
import { updateCurrentYear, wireBackToTop, wireNavigation } from './chrome.js';
import { wireConsent } from './consent.js';
import { wireMapEmbeds } from './map.js';
import { wireQuickForm } from './quick-form.js';

export function initSite() {
  wireNavigation();
  wireBackToTop();
  updateCurrentYear();
  wireConsent();
  initAnalytics();
  wireMapEmbeds();
  wireQuickForm();
}
