/**
 * Site-wide facts and settings, shared by the page scripts and the Node generators
 * in scripts/. Change contact details, links and IDs here, then run `npm run generate`.
 */

/** Production origin: canonical URLs, sitemap, Open Graph and structured data use it. */
export const SITE_URL = 'https://designtechchennai.com';
export const SITE_HOST = new URL(SITE_URL).host;

export const SITE_NAME = 'Design Tech';
/** Name shown in the copyright line. Confirm the registered business name with the client. */
export const LEGAL_NAME = 'Design Tech';
export const FOUNDING_YEAR = 1991;
export const TAGLINE = 'Building your dreams into reality.';

const WHATSAPP_NUMBER = '919840334666';
const WHATSAPP_GREETING = 'Hello Design Tech, I would like to discuss a project.';

export const CONTACT = {
  email: 'designtechennai@gmail.com',
  landline: { label: '+91 44 4201 0687', tel: '+914442010687', schema: '+91-44-4201-0687' },
  mobile: { label: '+91 98403 34666', tel: '+919840334666' },
  whatsappLabel: '+91 98403 34666',
  address: {
    street: 'GC, Srivari Apartments, Saidapet',
    city: 'Chennai',
    postalCode: '600015',
    postalCodeLabel: '600 015',
    region: 'Tamil Nadu',
    country: 'IN',
  },
  geo: { latitude: 13.0213, longitude: 80.2231 },
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Srivari+Apartments+Saidapet+Chennai+600015',
  mapEmbedUrl:
    'https://www.google.com/maps?q=Srivari+Apartments+Saidapet+Chennai+600015&output=embed',
};

export const SOCIAL_PROFILES = [
  { name: 'Instagram', url: 'https://www.instagram.com/designtech_chennai/' },
  { name: 'Facebook', url: 'https://www.facebook.com/designtechennai' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/company/design-tech-chennai/' },
];

/**
 * Analytics stay off until the client's own IDs are filled in; even then nothing loads
 * until the visitor accepts analytics cookies. Prefer a Tag Manager container (GTM-…);
 * ga4MeasurementId (G-…) is only used when gtmContainerId is empty.
 */
export const ANALYTICS = {
  gtmContainerId: '',
  ga4MeasurementId: '',
};

/** FormSubmit delivers the contact page enquiries to the studio inbox. */
export const ENQUIRY_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT.email}`;
export const ENQUIRY_TIMEOUT_MS = 15000;

/** localStorage keys. */
export const STORAGE_KEYS = {
  theme: 'dt_theme',
  consent: 'dt_consent',
  internalTraffic: 'dt_internal',
};

export function whatsappUrl(text = WHATSAPP_GREETING) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export function mailtoUrl({ subject, body } = {}) {
  const params = [];
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${CONTACT.email}${params.length ? `?${params.join('&')}` : ''}`;
}

/** Clean URL of a project page, e.g. /projects/codissia. */
export function projectPath(id) {
  return `/projects/${encodeURIComponent(id)}`;
}

/** Root-relative URL for a site asset stored as a repository path, e.g. assets/images/x.webp. */
export function assetPath(path) {
  return path.startsWith('/') || /^[a-z]+:/i.test(path) ? path : `/${path}`;
}
