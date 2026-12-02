# Design Tech

Interactive 3D architectural showcase and studio website for **Design Tech** (Chennai & New Delhi, Est. 1991) featuring **Aranya House**, built with pure HTML5, modular CSS, and native ES Modules (Three.js + GSAP ScrollTrigger) with zero build steps.

## Ownership & Practices

- **Client / Brand:** Design Tech, Design Tech Projects, DC Executions (`designtechennai@gmail.com`)
- **Tech Stack:** HTML5, CSS3 (custom properties, light/dark themes), Vanilla ES Modules, Three.js (`0.160.0`), GSAP (`3.12.5`)
- **Environment Variables:** None required (pure static site; no server-side secrets)

## Folder Structure

```text
design-tech/
├── index.html                  # Interactive 3D walkthrough & studio overview
├── portfolio.html              # Filterable commission catalog & case studies
├── project.html                # Individual commission dossier (?id=...)
├── services.html               # Turnkey services, delivery process & typologies
├── about.html                  # Story, philosophy & leadership
├── studio.html                 # Group practices & Chennai/Delhi overview
├── contact.html                # Direct contacts, WhatsApp & DPDP-compliant brief form
├── privacy-policy.html         # Draft Privacy Policy & DPDP Act disclosures
├── terms.html                  # Draft Terms & Conditions
├── 404.html                    # Branded fallback page
├── site.webmanifest            # PWA web app manifest
├── robots.txt                  # Search engine crawl rules & sitemap pointer
├── sitemap.xml                 # Indexable page sitemap
├── _headers                    # Static security & cache headers (Cloudflare/Netlify)
├── vercel.json                 # Static security & cache headers (Vercel)
├── assets/                     # Favicons, OG image & compressed WebP media
└── src/
    ├── main.js                 # Application bootstrap & render loop
    ├── config/                 # Camera path & quality presets
    ├── data/                   # Portfolio shots, commissions & services data
    ├── engine/                 # Three.js renderer, postprocessing, sky & textures
    ├── scene/                  # 3D architecture, interiors, lighting & landscape
    ├── styles/                 # Modular CSS (tokens, layout, sections, pages)
    ├── ui/                     # Navigation, footer, scroll, contact & page controllers
    └── utils/                  # DOM, image dimensions, noise & PRNG helpers
```

## Running Locally

Use the local preview server to load ES modules and support clean URLs such as `/portfolio`.

```bash
python3 serve.py
```

Then open `http://localhost:8080` in your browser.

## Deployment Notes

- Zero build step required — deploy the repository root directly to Cloudflare Pages, Netlify, Vercel, or any static host.
- Before switching the production domain live:
  1. Replace `https://designtechchennai.com` in `<link rel="canonical">`, `og:url`/`og:image`, JSON-LD schema, `robots.txt`, and `sitemap.xml` if using a different production domain.
  2. Obtain written client sign-off on `privacy-policy.html` and `terms.html`.
  3. Set staging deployments to `noindex` + password protection until client go-live approval.
