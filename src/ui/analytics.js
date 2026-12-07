/**
 * Google Tag Manager (preferred) or Google Analytics 4, loaded only after the visitor
 * accepts analytics cookies. Conversions are sent as dataLayer / GA4 events:
 *   phone_click, email_click, whatsapp_click — clicks on tel:, mailto: and wa.me links
 *   generate_lead — an enquiry sent from the contact form, or prepared in the short form
 * Team members can exclude their own visits by opening any page once with ?internal=1
 * (and ?internal=0 to undo); those visits are tagged traffic_type=internal, which a GA4
 * "Internal traffic" data filter removes from reports.
 */
import { ANALYTICS, STORAGE_KEYS } from '../config/site.js';
import { analyticsConfigured, hasConsent, onConsentChange } from './consent.js';

const TAG_HOST = 'https://www.googletagmanager.com';
const INTERNAL_PARAM = 'internal';
let loaded = false;

function isInternalTraffic() {
  try {
    const flag = new URLSearchParams(location.search).get(INTERNAL_PARAM);
    if (flag === '1') localStorage.setItem(STORAGE_KEYS.internalTraffic, '1');
    if (flag === '0') localStorage.removeItem(STORAGE_KEYS.internalTraffic);
    return localStorage.getItem(STORAGE_KEYS.internalTraffic) === '1';
  } catch {
    return false;
  }
}

// gtag.js expects the arguments object itself, not an array.
function gtag() {
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

function addScript(src) {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.append(script);
}

function load() {
  if (loaded || !analyticsConfigured() || !hasConsent('analytics')) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  const internal = isInternalTraffic();
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  if (ANALYTICS.gtmContainerId) {
    if (internal) window.dataLayer.push({ traffic_type: 'internal' });
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    addScript(`${TAG_HOST}/gtm.js?id=${encodeURIComponent(ANALYTICS.gtmContainerId)}`);
  } else {
    addScript(`${TAG_HOST}/gtag/js?id=${encodeURIComponent(ANALYTICS.ga4MeasurementId)}`);
    gtag('js', new Date());
    gtag('config', ANALYTICS.ga4MeasurementId, internal ? { traffic_type: 'internal' } : {});
  }
}

/** Send an event; does nothing unless analytics is configured and accepted. */
export function trackEvent(name, params = {}) {
  if (!loaded) return;
  if (ANALYTICS.gtmContainerId) window.dataLayer.push({ event: name, ...params });
  else gtag('event', name, params);
}

/** Remove Google Analytics cookies after consent is withdrawn. */
function clearAnalyticsCookies() {
  const host = location.hostname;
  const domains = ['', host, `.${host}`, `.${host.replace(/^www\./, '')}`];
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim();
    if (!/^_g(a|id)/.test(name)) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`;
    }
  }
}

const CONTACT_LINKS = [
  { event: 'phone_click', test: (href) => href.startsWith('tel:') },
  { event: 'email_click', test: (href) => href.startsWith('mailto:') },
  { event: 'whatsapp_click', test: (href) => href.startsWith('https://wa.me/') },
];

function wireContactClicks() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    const match = CONTACT_LINKS.find(({ test }) => test(href));
    if (!match) return;
    const area = link.closest('header, footer, section, aside');
    trackEvent(match.event, { link_location: area?.id || area?.localName || 'page' });
  });
}

export function initAnalytics() {
  load();
  onConsentChange((consent, previous) => {
    if (consent.analytics) load();
    else if (previous?.analytics && loaded) {
      // Scripts cannot be unloaded: clear their cookies and reload without them.
      clearAnalyticsCookies();
      location.reload();
    }
  });
  wireContactClicks();
}
