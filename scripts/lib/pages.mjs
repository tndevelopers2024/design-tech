/**
 * Every hand-written page and the metadata the generator writes into it. Titles must be
 * 50–60 characters and descriptions 140–160 (`npm run check` fails otherwise).
 */

/** Stylesheets, in the order pages load them. */
export const STYLESHEETS = {
  main: '/src/styles/main.css',
  pages: '/src/styles/pages.css',
  contact: '/src/styles/contact.css',
  inner: '/src/styles/inner.css',
  mobile: '/src/styles/mobile.css',
};

export const SUBPAGE_STYLES = ['main', 'pages', 'inner', 'mobile'];

/** Sizes of the hero image beside the page title (full width on phones). */
export const HERO_IMAGE_SIZES = '(max-width: 820px) 100vw, 50vw';

export const PAGES = [
  {
    file: 'index.html',
    path: '/',
    nav: null,
    home: true,
    title: 'Architects & Interior Designers in Chennai | Design Tech',
    description:
      'Design Tech (Est. 1991, Chennai) delivers residential, hospital, convention, sacred, and commercial architecture, interiors, and turnkey builds across India.',
    socialDescription:
      'Architecture, interior design, and turnkey project management across South India and New Delhi since 1991. Explore the St. Joseph’s Chapel 3D walkthrough.',
    walkthrough: true,
    navSolidAt: 'studio',
    styles: ['main', 'pages', 'mobile'],
    script: 'src/ui/home.js',
    sitemap: { changefreq: 'monthly', priority: '1.0' },
  },
  {
    file: 'portfolio.html',
    path: '/portfolio',
    nav: 'portfolio',
    breadcrumb: 'Portfolio',
    title: 'Architecture & Interior Portfolio India | Design Tech',
    description:
      "Explore Design Tech's built and ongoing commissions across India—convention halls, hospitals, sacred spaces, campuses, and residences since 1991.",
    styles: ['main', 'pages', 'mobile'],
    script: 'src/ui/portfolio.js',
    preloadFeature: true,
    sitemap: { changefreq: 'monthly', priority: '0.9' },
  },
  {
    file: 'services.html',
    path: '/services',
    nav: 'services',
    breadcrumb: 'Services',
    title: 'Turnkey Architecture & Interior Services | Design Tech',
    description:
      'End-to-end architectural design, bespoke interiors, project management, turnkey construction, and consultancy across 10 building typologies in India.',
    styles: SUBPAGE_STYLES,
    script: 'src/ui/pages.js',
    heroImage: {
      src: '/assets/images/service-architecture-daylight.webp',
      alt: 'White Chennai house with a recessed entrance and a red brick screen in tree shade',
    },
    sitemap: { changefreq: 'monthly', priority: '0.9' },
  },
  {
    file: 'about.html',
    path: '/about',
    nav: 'about',
    breadcrumb: 'About',
    title: 'Architecture Firm Since 1991 in Chennai | Design Tech',
    description:
      "Founded in 1991 in New Delhi and based in Saidapet, Chennai since 1996. Discover Design Tech's 35-year journey, values, and principal architects.",
    styles: SUBPAGE_STYLES,
    script: 'src/ui/pages.js',
    heroImage: {
      src: '/assets/images/plate-material.webp',
      alt: 'Architectural material study of stone, timber, brass, and drawings',
    },
    sitemap: { changefreq: 'monthly', priority: '0.8' },
  },
  {
    file: 'studio.html',
    path: '/studio',
    nav: 'studio',
    breadcrumb: 'Studio',
    title: 'Chennai & Delhi Architecture Practices | Design Tech',
    description:
      'Meet Design Tech, Design Tech Projects, and DC Executions—our three specialist practices delivering architecture, interiors, and commercial turnkey builds.',
    styles: SUBPAGE_STYLES,
    script: 'src/ui/pages.js',
    heroImage: {
      src: '/assets/images/practice-architecture.webp',
      alt: 'Design Tech architectural courtyard residence',
    },
    sitemap: { changefreq: 'monthly', priority: '0.8' },
  },
  {
    file: 'contact.html',
    path: '/contact',
    nav: 'contact',
    breadcrumb: 'Contact',
    enquiryPage: true,
    title: 'Contact Architects in Saidapet Chennai | Design Tech',
    description:
      'Start an architecture, interior design, or commercial build brief with Design Tech in Saidapet, Chennai or New Delhi. Call, WhatsApp, or enquire online.',
    styles: ['main', 'pages', 'contact', 'inner', 'mobile'],
    script: 'src/ui/contact.js',
    heroImage: {
      src: '/assets/images/practice-interiors.webp',
      alt: 'Design Tech Chennai studio interior space',
    },
    sitemap: { changefreq: 'monthly', priority: '0.9' },
  },
  {
    file: 'privacy-policy.html',
    path: '/privacy-policy',
    nav: null,
    breadcrumb: 'Privacy Policy',
    title: 'Privacy Policy & DPDP Data Rights | Design Tech Chennai',
    description:
      'How Design Tech handles project enquiry details, cookies and maps on this site, and how to use your DPDP Act rights to access, correct or delete your data.',
    styles: SUBPAGE_STYLES,
    script: 'src/ui/pages.js',
    heroImage: { src: '/assets/images/service-consultancy.webp', alt: '' },
    sitemap: { changefreq: 'yearly', priority: '0.3' },
  },
  {
    file: 'terms.html',
    path: '/terms',
    nav: null,
    breadcrumb: 'Terms & Conditions',
    title: 'Website Terms & Conditions of Use | Design Tech Chennai',
    description:
      'The terms for using the Design Tech website: ownership of our drawings, renders and photographs, how project information may be used, enquiries and links.',
    styles: SUBPAGE_STYLES,
    script: 'src/ui/pages.js',
    heroImage: { src: '/assets/images/service-pm.webp', alt: '' },
    sitemap: { changefreq: 'yearly', priority: '0.3' },
  },
  {
    file: '404.html',
    path: null,
    nav: null,
    noindex: true,
    title: 'Page Not Found (404) | Design Tech Architects Chennai',
    description:
      "Sorry, this page could not be found. It may have moved or been renamed. Browse Design Tech's portfolio, services and studio pages, or contact our team.",
    styles: SUBPAGE_STYLES,
    script: 'src/ui/pages.js',
    heroImage: { src: '/assets/images/plate-pavilion.webp', alt: '' },
  },
];
