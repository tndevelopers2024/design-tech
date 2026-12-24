/**
 * Hosting configuration written by `npm run generate`: vercel.json (Vercel) and _headers
 * (the same headers for Netlify or Cloudflare Pages). Edit this file, not the outputs.
 *
 * The Content-Security-Policy allows only this site, the pinned CDN paths of the
 * walkthrough libraries, Google Tag Manager / Analytics (loaded only after cookie consent), FormSubmit
 * (enquiry form) and the Google Maps embed. Inline scripts are allowed by their SHA-256
 * hash, which the generator reads from the finished pages.
 */
import { SITE_HOST } from '../../src/config/site.js';
import { GSAP_BASE, THREE_BASE } from '../../src/config/vendor.js';

const GOOGLE_TAGS = ['https://www.googletagmanager.com', 'https://tagmanager.google.com'];
const ANALYTICS_ENDPOINTS = [
  'https://*.google-analytics.com',
  'https://*.analytics.google.com',
  'https://*.googletagmanager.com',
];
// Vercel's preview toolbar and comments (preview deployments only).
const VERCEL_TOOLBAR = {
  script: ['https://vercel.live'],
  connect: ['https://vercel.live', 'wss://ws-us3.pusher.com'],
  img: ['https://vercel.live', 'https://vercel.com'],
  frame: ['https://vercel.live'],
  style: ['https://vercel.live'],
  font: ['https://vercel.live', 'https://assets.vercel.com'],
};

function contentSecurityPolicy(scriptHashes, { preview }) {
  const extra = (kind) => (preview ? VERCEL_TOOLBAR[kind] : []);
  const directives = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      ...scriptHashes.map((hash) => `'${hash}'`),
      THREE_BASE,
      GSAP_BASE,
      ...GOOGLE_TAGS,
      ...extra('script'),
    ],
    // Inline style attributes are set by the animation library and Tag Manager preview.
    'style-src': [
      "'self'",
      "'unsafe-inline'",
      'https://tagmanager.google.com',
      'https://fonts.googleapis.com',
      ...extra('style'),
    ],
    'img-src': [
      "'self'",
      'data:',
      'blob:',
      ...ANALYTICS_ENDPOINTS,
      'https://ssl.gstatic.com',
      'https://www.gstatic.com',
      ...extra('img'),
    ],
    'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com', ...extra('font')],
    'connect-src': ["'self'", 'https://formsubmit.co', ...ANALYTICS_ENDPOINTS, ...extra('connect')],
    'frame-src': ['https://www.google.com', ...extra('frame')],
    'frame-ancestors': ["'self'"],
    'form-action': ["'self'"],
    'base-uri': ["'self'"],
    'object-src': ["'none'"],
    'manifest-src': ["'self'"],
    'upgrade-insecure-requests': [],
  };
  return Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(' '))
    .join('; ');
}

const SECURITY_HEADERS = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

const YEAR = 31536000;
const MONTH = 2592000;
const DAY = 86400;

// CSS and JS are versioned by `npm run build` (?v=<content hash>) and the font never
// changes, so they can be cached for a year. Images keep their names when replaced, so
// they are cached for a month (give a replaced photo a new file name to update it at once).
const CACHE_RULES = [
  { source: '/src/(.*)', value: `public, max-age=${YEAR}, immutable` },
  { source: '/assets/fonts/(.*)', value: `public, max-age=${YEAR}, immutable` },
  {
    source: '/assets/images/(.*)',
    value: `public, max-age=${MONTH}, stale-while-revalidate=${DAY}`,
  },
  { source: '/assets/og/(.*)', value: `public, max-age=${MONTH}, stale-while-revalidate=${DAY}` },
  {
    source: '/assets/:file([^/]+)',
    value: `public, max-age=${MONTH}, stale-while-revalidate=${DAY}`,
  },
];

const PRODUCTION_HOST = { type: 'host', value: SITE_HOST };

export function vercelConfig(scriptHashes) {
  return {
    $schema: 'https://openapi.vercel.sh/vercel.json',
    buildCommand: 'npm run build',
    outputDirectory: 'dist',
    cleanUrls: true,
    trailingSlash: false,
    redirects: [
      {
        source: '/:path(.*)',
        has: [{ type: 'host', value: `www.${SITE_HOST}` }],
        destination: `https://${SITE_HOST}/:path`,
        statusCode: 301,
      },
      // Project pages used to be /project?id=<id>.
      {
        source: '/project',
        has: [{ type: 'query', key: 'id', value: '(?<id>[a-z0-9-]+)' }],
        destination: '/projects/:id',
        statusCode: 301,
      },
      { source: '/project', destination: '/portfolio', statusCode: 301 },
      // The chapel walkthrough was previewed here for client approval; it now opens the project page.
      { source: '/chapel-preview(\\.html)?', destination: '/projects/st-joseph', statusCode: 301 },
    ],
    headers: [
      { source: '/(.*)', headers: SECURITY_HEADERS },
      {
        source: '/(.*)',
        has: [PRODUCTION_HOST],
        headers: [
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy(scriptHashes, { preview: false }),
          },
        ],
      },
      // Preview deployments, staging and local copies must never be indexed.
      {
        source: '/(.*)',
        missing: [PRODUCTION_HOST],
        headers: [
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy(scriptHashes, { preview: true }),
          },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      ...CACHE_RULES.map(({ source, value }) => ({
        source,
        headers: [{ key: 'Cache-Control', value }],
      })),
    ],
  };
}

/** The same rules in the _headers format (production policy; no host conditions there). */
export function headersFile(scriptHashes) {
  const block = (path, headers) =>
    [path, ...headers.map(({ key, value }) => `  ${key}: ${value}`)].join('\n');
  const toPattern = (source) => source.replace('(.*)', '*').replace(':file([^/]+)', '*');
  return `${[
    '# Generated by `npm run generate` from scripts/lib/headers.mjs. Do not edit by hand.',
    block('/*', [
      ...SECURITY_HEADERS,
      {
        key: 'Content-Security-Policy',
        value: contentSecurityPolicy(scriptHashes, { preview: false }),
      },
    ]),
    ...CACHE_RULES.filter(({ source }) => source !== '/assets/:file([^/]+)').map(
      ({ source, value }) => block(toPattern(source), [{ key: 'Cache-Control', value }]),
    ),
  ].join('\n\n')}\n`;
}
