/**
 * The shared page chrome: <head>, header and navigation, the closing contact panel, the
 * footer, the corner buttons and the cookie consent banner. `npm run generate` writes
 * these into every page between <!-- @generated:name --> and <!-- @end:name --> markers,
 * so change them here (or in src/config/site.js), never in the pages themselves.
 */
import {
  CONTACT,
  FOUNDING_YEAR,
  LEGAL_NAME,
  SITE_NAME,
  SITE_URL,
  SOCIAL_PROFILES,
  TAGLINE,
  mailtoUrl,
  whatsappUrl,
} from '../../src/config/site.js';
import { escapeHtml as e, jsonLd, lines } from './html.mjs';
import { GSAP_SCRIPTS, IMPORT_MAP } from './vendor.mjs';

/** Bump when the favicon or app icons change, so browsers fetch the new files. */
const ICON_VERSION = '22';

export const DEFAULT_SOCIAL_IMAGE = {
  path: '/assets/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Dusk view of the Aranya House concept by Design Tech across its reflecting pool',
};

const NAV_LINKS = [
  { key: 'portfolio', href: '/portfolio', label: 'Portfolio' },
  { key: 'services', href: '/services', label: 'Services' },
  { key: 'about', href: '/about', label: 'About' },
  { key: 'studio', href: '/studio', label: 'Studio' },
  { key: 'contact', href: '/contact', label: 'Contact' },
];

// Runs before the stylesheets so a saved dark theme applies on first paint (no flash).
// Its exact text is hashed into the Content-Security-Policy by `npm run generate`.
const THEME_SCRIPT = `<script>
  (function () {
    try {
      var saved = localStorage.getItem('dt_theme');
      var theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      document.documentElement.dataset.theme = theme;
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.content = theme === 'dark' ? '#0b0b0a' : '#ffffff';
    } catch (e) {
      document.documentElement.dataset.theme = 'light';
    }
  })();
</script>`;

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const { address } = CONTACT;
const STUDIO_ADDRESS = `${address.street}, ${address.city} ${address.postalCodeLabel}`;

function logo() {
  return `<svg class="logo" viewBox="0 0 517 517" aria-hidden="true">
  <use class="lk" href="/assets/favicon.svg?v=${ICON_VERSION}#ink" />
  <use class="lr" href="/assets/favicon.svg?v=${ICON_VERSION}#accent" />
</svg>`;
}

function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ArchitectureFirm',
        '@id': ORGANIZATION_ID,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/assets/design-tech-logo.jpg`,
        image: `${SITE_URL}${DEFAULT_SOCIAL_IMAGE.path}`,
        foundingDate: String(FOUNDING_YEAR),
        email: CONTACT.email,
        telephone: CONTACT.landline.schema,
        address: {
          '@type': 'PostalAddress',
          streetAddress: address.street,
          addressLocality: address.city,
          addressRegion: address.region,
          postalCode: address.postalCode,
          addressCountry: address.country,
        },
        geo: { '@type': 'GeoCoordinates', ...CONTACT.geo },
        hasMap: CONTACT.mapsUrl,
        areaServed: ['Tamil Nadu', 'Kerala', 'Andhra Pradesh', 'Karnataka', 'New Delhi'],
        founder: [
          { '@type': 'Person', name: 'Ar. Sarath Chandrakanth' },
          { '@type': 'Person', name: 'Ar. Selvayalini Chandrakanth' },
        ],
        sameAs: SOCIAL_PROFILES.map(({ url }) => url),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        inLanguage: 'en-IN',
        publisher: { '@id': ORGANIZATION_ID },
      },
    ],
  };
}

/** Breadcrumb structured data, always starting at Home: trail = [{ name, path }]. */
function breadcrumbSchema(trail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...trail].map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path}`,
    })),
  };
}

function preloadImage(image) {
  if (!image) return '';
  const srcset = image.srcset
    ? ` imagesrcset="${e(image.srcset)}" imagesizes="${e(image.sizes)}"`
    : '';
  return `<link rel="preload" as="image" href="${e(image.src)}"${srcset} fetchpriority="high" />`;
}

function socialMeta(page, canonical) {
  const image = page.socialImage || DEFAULT_SOCIAL_IMAGE;
  const imageUrl = `${SITE_URL}${image.path}`;
  const description = e(page.socialDescription || page.description);
  return lines(
    `<meta property="og:type" content="${page.ogType || 'website'}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    '<meta property="og:locale" content="en_IN" />',
    `<meta property="og:title" content="${e(page.title)}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:image" content="${imageUrl}" />`,
    `<meta property="og:image:width" content="${image.width}" />`,
    `<meta property="og:image:height" content="${image.height}" />`,
    `<meta property="og:image:alt" content="${e(image.alt)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${e(page.title)}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${imageUrl}" />`,
    `<meta name="twitter:image:alt" content="${e(image.alt)}" />`,
  );
}

function walkthroughScripts() {
  return lines(
    `<script type="importmap">\n${JSON.stringify(IMPORT_MAP, null, 2)}\n</script>`,
    GSAP_SCRIPTS.map(
      ({ src, integrity }) =>
        `<script src="${src}" integrity="${integrity}" crossorigin="anonymous" referrerpolicy="no-referrer" defer></script>`,
    ),
  );
}

/**
 * Everything inside <head>. `page` is an entry from scripts/lib/pages.mjs (or a project
 * page); `page.preloadImage` is the hero image ({ src, srcset, sizes }) when there is one.
 */
export function renderHead(page) {
  const canonical = page.path ? `${SITE_URL}${page.path}` : null;
  const structuredData = [
    page.home ? organizationSchema() : null,
    page.breadcrumbTrail ? breadcrumbSchema(page.breadcrumbTrail) : null,
  ].filter(Boolean);

  return lines(
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />',
    `<title>${e(page.title)}</title>`,
    `<meta name="description" content="${e(page.description)}" />`,
    page.noindex ? '<meta name="robots" content="noindex, follow" />' : '',
    canonical ? `<link rel="canonical" href="${canonical}" />` : '',
    '<meta name="theme-color" content="#ffffff" />',
    THEME_SCRIPT,
    '<link rel="preload" href="/assets/fonts/marcellus-latin.woff2" as="font" type="font/woff2" crossorigin />',
    preloadImage(page.preloadImage),
    page.stylesheets.map((href) => `<link rel="stylesheet" href="${href}" />`),
    `<link rel="icon" href="/assets/favicon.ico?v=${ICON_VERSION}" sizes="32x32" />`,
    `<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg?v=${ICON_VERSION}" />`,
    `<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png?v=${ICON_VERSION}" />`,
    `<link rel="manifest" href="/site.webmanifest?v=${ICON_VERSION}" />`,
    canonical ? socialMeta(page, canonical) : '',
    structuredData.map(jsonLd),
    page.walkthrough ? walkthroughScripts() : '',
  );
}

/** Skip link, fixed site header and the mobile navigation drawer. */
export function renderHeader(page) {
  const navLink = ({ key, href, label }) =>
    key === page.nav
      ? `<a href="${href}" class="is-active" aria-current="page">${label}</a>`
      : `<a href="${href}">${label}</a>`;
  const brandLink = page.home ? 'href="#top" data-go="top"' : 'href="/"';

  return `<a class="skip-link" href="#main">Skip to main content</a>
<header class="nav nav-transparent" id="nav"${page.navSolidAt ? ` data-nav-solid-at="${page.navSolidAt}"` : ''}>
  <a class="brand" ${brandLink}>
    ${logo()}
    <div><b>${SITE_NAME}</b><small>Saidapet, Chennai · Est. ${FOUNDING_YEAR}</small></div>
  </a>
  <div class="nav-actions">
    <nav class="links" aria-label="Primary navigation">
      ${NAV_LINKS.map(navLink).join('\n')}
    </nav>
    <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="mobileNav">Menu</button>
  </div>
</header>
<nav class="mobile-nav" id="mobileNav" aria-label="Mobile navigation" hidden>
  ${NAV_LINKS.map(navLink).join('\n')}
</nav>`;
}

const SOCIAL_ICONS = {
  Instagram: `<rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
<path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
<line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>`,
  Facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>',
  LinkedIn: `<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
<rect x="2" y="9" width="4" height="12"></rect>
<circle cx="4" cy="4" r="2"></circle>`,
};

/** Social profile links (footer, and the contact page sidebar). */
export function renderSocialLinks(extraClass = '') {
  const links = SOCIAL_PROFILES.map(
    ({ name, url }) => `<a class="social-link" href="${e(url)}" target="_blank" rel="noopener noreferrer" aria-label="${SITE_NAME} on ${name} (opens in a new tab)">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    ${SOCIAL_ICONS[name]}
  </svg>
  <span>${name}</span>
</a>`,
  );
  return `<div class="social-links${extraClass}" aria-label="Social media">
${links.join('\n')}
</div>`;
}

function quickForm() {
  return `<form class="quick-form" id="quickForm" novalidate>
  <div class="quick-field">
    <label for="quickName">Name *</label>
    <input id="quickName" name="name" type="text" autocomplete="name" maxlength="100" required aria-describedby="quickNameError" />
    <p class="fld-err" id="quickNameError"></p>
  </div>
  <div class="quick-field">
    <label for="quickPhone">Phone *</label>
    <input id="quickPhone" name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="20" required aria-describedby="quickPhoneError" />
    <p class="fld-err" id="quickPhoneError"></p>
  </div>
  <div class="quick-field quick-wide">
    <label for="quickMessage">About your project</label>
    <textarea id="quickMessage" name="message" rows="3" maxlength="2000"></textarea>
  </div>
  <div class="quick-field quick-wide">
    <label class="quick-consent"><input name="consent" type="checkbox" required aria-describedby="quickConsentError" /><span>I agree to ${SITE_NAME} using these details to reply, as set out in the <a href="/privacy-policy">Privacy Policy</a>.</span></label>
    <p class="fld-err" id="quickConsentError"></p>
  </div>
  <div class="quick-wide hero-actions">
    <button class="hero-btn hero-btn-primary" type="submit" value="whatsapp">Send on WhatsApp</button>
    <button class="hero-btn hero-btn-secondary" type="submit" value="email">Send by email</button>
  </div>
  <p class="quick-wide quick-note">Opens WhatsApp or your email app with the message ready to send.</p>
</form>`;
}

function enquiryButtons() {
  return `<div class="hero-actions">
  <a class="hero-btn hero-btn-primary" href="#enquiry">Send an enquiry</a>
  <a class="hero-btn hero-btn-secondary" href="${e(whatsappUrl())}" target="_blank" rel="noopener noreferrer">WhatsApp the studio</a>
</div>`;
}

/** Closing panel on every page: short enquiry form (links on the contact page) and the map. */
function contactPanel(page) {
  return `<section class="sec project-contact" id="contact" aria-labelledby="projectContactTitle">
  <div class="wrap">
    <div class="project-contact-panel">
      <div class="project-contact-intro">
        <h2 id="projectContactTitle">Let’s build together.</h2>
        <p>Tell us about your site, the spaces you need, and your timeline.</p>
        ${page.enquiryPage ? enquiryButtons() : quickForm()}
      </div>
      <div class="project-contact-details">
        <div class="studio-map map-embed" data-map-src="${e(CONTACT.mapEmbedUrl)}" data-map-title="Map showing the ${SITE_NAME} studio in Saidapet, Chennai">
          <div class="map-embed-placeholder">
            <p>The map comes from Google Maps, which may set cookies when it loads.</p>
            <button class="hero-btn hero-btn-secondary" type="button" data-map-load>Show the map</button>
          </div>
        </div>
        <div>
          <h3>Visit the Chennai studio</h3>
          <p>${address.street}<br />${address.city} ${address.postalCodeLabel}, ${address.region}</p>
          <a href="${e(CONTACT.mapsUrl)}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
        </div>
      </div>
    </div>
  </div>
</section>`;
}

function footerColumn(title, links) {
  return `<div class="footer-col">
  <h2>${title}</h2>
  <ul>
    ${links.map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join('\n')}
  </ul>
</div>`;
}

function footer(year) {
  return `<footer class="site-footer" id="footer">
  <div class="footer-grid">
    <div class="footer-brand">
      <a class="footer-mark" href="/">
        ${logo()}
        <div>
          <b>${SITE_NAME}</b>
          <small>Architects &amp; Interiors · Est. ${FOUNDING_YEAR}</small>
        </div>
      </a>
      <p class="footer-summary">Architecture, interior design, and turnkey delivery across South India and New Delhi.</p>
      <div class="footer-contact-list">
        <p><b>Chennai Studio:</b> ${STUDIO_ADDRESS}</p>
        <p><b>Landline:</b> <a href="tel:${CONTACT.landline.tel}">${CONTACT.landline.label}</a></p>
        <p><b>Mobile:</b> <a href="tel:${CONTACT.mobile.tel}">${CONTACT.mobile.label}</a></p>
        <p><b>WhatsApp:</b> <a href="${e(whatsappUrl())}" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></p>
        <p><b>Email:</b> <a href="${mailtoUrl()}">${CONTACT.email}</a></p>
      </div>
      <p class="footer-link-wrap"><a class="footer-accent" href="/contact">Contact our team</a></p>
      ${renderSocialLinks(' footer-socials')}
    </div>
    ${footerColumn('Studio', [
      ['Home', '/'],
      ['Portfolio', '/portfolio'],
      ['Services', '/services'],
      ['About', '/about'],
      ['Practices', '/studio'],
      ['Contact', '/contact'],
    ])}
    ${footerColumn('Architecture &amp; Build', [
      ['Architectural Design', '/services#services'],
      ['Interior Design', '/services#services'],
      ['Project Management', '/services#services'],
      ['Turnkey Construction', '/services#services'],
      ['Renovation', '/services#services'],
      ['Consultancy', '/services#services'],
    ])}
    ${footerColumn('Group &amp; Sectors', [
      ['Design Tech', '/studio#practices'],
      ['Design Tech Projects', '/studio#practices'],
      ['DC Executions', '/studio#practices'],
      ['Convention &amp; Civic', '/portfolio?cat=convention'],
      ['Healthcare', '/portfolio?cat=hospital'],
      ['Residences', '/portfolio?cat=residential'],
    ])}
  </div>

  <div class="footer-bottom">
    <span>© <span data-current-year>${year}</span> ${LEGAL_NAME}. All rights reserved.</span>
    <div class="footer-bottom-meta">
      <a href="/privacy-policy">Privacy Policy</a>
      <span aria-hidden="true">·</span>
      <a href="/terms">Terms</a>
      <span aria-hidden="true">·</span>
      <button class="footer-link-button" type="button" data-consent-settings>Cookie settings</button>
      <span aria-hidden="true">·</span>
      <span>Chennai &amp; New Delhi</span>
    </div>
  </div>

  <div class="footer-mega" aria-hidden="true">
    <div class="footer-mega-lockup">
      ${logo()}
      <div class="footer-mega-word">${SITE_NAME}</div>
    </div>
    <div class="footer-mega-sub">${TAGLINE}</div>
  </div>
</footer>`;
}

const CORNER_DOCK = `<aside class="corner-dock" aria-label="Page tools">
  <button class="fab" id="backToTop" type="button" aria-label="Back to top">
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <circle class="fab-track" cx="18" cy="18" r="16" pathLength="100"></circle>
      <circle class="fab-ring" id="fabRing" cx="18" cy="18" r="16" pathLength="100"></circle>
    </svg>
    <span aria-hidden="true">↑</span>
  </button>
  <button class="theme-btn" id="themeBtn" type="button" aria-label="Switch to dark theme" aria-pressed="false">
    <span class="theme-dot" aria-hidden="true"></span>
    <span id="themeLabel">Dark</span>
  </button>
</aside>`;

// Shown by src/ui/consent.js only when analytics is configured and no choice is saved yet.
const CONSENT_UI = `<section class="consent-banner" id="consentBanner" aria-labelledby="consentTitle" hidden>
  <h2 id="consentTitle">Cookies on this site</h2>
  <p>With your permission we use Google Analytics cookies to see how the site is used, so we can improve it. Nothing is tracked unless you accept. <a href="/privacy-policy#cookies">How we use cookies</a></p>
  <div class="consent-actions">
    <button class="hero-btn hero-btn-primary" type="button" data-consent-choice="accept">Accept all</button>
    <button class="hero-btn hero-btn-secondary" type="button" data-consent-choice="reject">Reject all</button>
    <button class="hero-btn hero-btn-secondary" type="button" data-consent-settings>Settings</button>
  </div>
</section>
<dialog class="consent-dialog" id="consentDialog" aria-labelledby="consentDialogTitle">
  <form method="dialog">
    <h2 id="consentDialogTitle">Cookie settings</h2>
    <p>Choose which optional services may run. You can change this at any time with “Cookie settings” at the bottom of every page.</p>
    <fieldset class="consent-options">
      <legend class="sr-only">Optional services</legend>
      <label class="consent-option"><input type="checkbox" checked disabled /><b>Necessary</b><span>Keeps your theme and these choices in this browser. Always on.</span></label>
      <label class="consent-option" data-consent-option="analytics"><input type="checkbox" name="analytics" /><b>Analytics</b><span>Google Analytics counts visits and enquiries so we can improve the site. Sets cookies.</span></label>
      <label class="consent-option"><input type="checkbox" name="media" /><b>Maps</b><span>Shows the Google Map of our studio. Google may set cookies when the map loads.</span></label>
    </fieldset>
    <div class="consent-actions">
      <button class="hero-btn hero-btn-primary" type="submit" value="save">Save choices</button>
      <button class="hero-btn hero-btn-secondary" type="submit" value="accept">Accept all</button>
      <button class="hero-btn hero-btn-secondary" type="submit" value="reject">Reject all</button>
      <button class="hero-btn hero-btn-secondary" type="submit" value="cancel">Cancel</button>
    </div>
  </form>
</dialog>`;

/** Contact panel, footer, corner buttons, consent banner and the page's script. */
export function renderFooter(page, { year }) {
  return lines(
    contactPanel(page),
    footer(year),
    CORNER_DOCK,
    CONSENT_UI,
    `<script type="module" src="/${page.script}"></script>`,
  );
}
