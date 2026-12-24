# Design Tech website

Website of **Design Tech**, an architecture and interiors studio in Chennai (est. 1991): a static site of
hand-written and generated HTML, CSS and ES modules, with a Three.js walkthrough of St. Joseph's Chapel.

- **Client:** Design Tech, Design Tech Projects and DC Executions
- **Built by:** TechieNutpam
- **Hosting:** Vercel (production domain: `designtechchennai.com`)

## Stack

HTML, CSS and JavaScript modules without a framework. Node scripts generate the shared page parts and
esbuild bundles the production files. Three.js 0.160 and GSAP 3.12 are used only by the chapel
walkthrough, and download only when a visitor presses **Start 3D walkthrough**.

## Set up and run

You need Node 26 (see `.nvmrc`), Python 3 and, for the browser tests, Google Chrome.

```bash
npm install       # also turns on the pre-commit checks in .githooks/
npm run dev       # http://localhost:8080, serves the source files
npm run preview   # builds, then serves dist/ the way Vercel does
```

Restart `npm run dev` after changing redirects or headers.

## Commands

| Command                | What it does                                                              |
| ---------------------- | ------------------------------------------------------------------------- |
| `npm run generate`     | Rewrites the shared page parts, project pages, sitemap and header files   |
| `npm run images`       | Makes the smaller image copies and size list                              |
| `npm run social`       | Makes the 1200×630 link-preview images (needs Google Chrome)              |
| `npm run build`        | Builds the production site into `dist/`                                   |
| `npm run lint`         | ESLint, HTML validation, Prettier, generated files, camera path and links |
| `npm run format`       | Formats every file with Prettier                                          |
| `npm test`             | Unit tests for the form checks                                            |
| `npm run test:browser` | Checks every built page in Chrome (run `npm run build` first)             |

## Where to change things

| To change                                  | Edit                                                        | Then run                        |
| ------------------------------------------ | ----------------------------------------------------------- | ------------------------------- |
| Phone, email, address, social links        | `src/config/site.js`                                        | `npm run generate`              |
| Projects, services, order of the portfolio | `src/data/projects.js`, `src/data/portfolio.js`             | `npm run generate`              |
| Header, footer, contact panel, map         | `scripts/lib/partials.mjs`                                  | `npm run generate`              |
| Page titles, descriptions, top photos      | `scripts/lib/pages.mjs`                                     | `npm run generate`              |
| Security headers and redirects             | `scripts/lib/headers.mjs`                                   | `npm run generate`              |
| Photos (WebP, in `assets/images/`)         | Add the file and refer to it in the data                    | `npm run images`, then generate |
| Text of a single page                      | The page's `.html`, outside the `@generated` comments       |                                 |
| Chapel walkthrough                         | `src/scenes/chapel/`, text in `scripts/lib/walkthrough.mjs` | `npm run check`                 |

Do not edit `projects/*.html`, `sitemap.xml`, `vercel.json` or `_headers` by hand: they are generated.

## Environment variables

Both are optional. Copy `.env.example` to `.env` for a local build, or set them in Vercel for
Production only.

| Name                 | Purpose                                              |
| -------------------- | ---------------------------------------------------- |
| `GTM_CONTAINER_ID`   | Google Tag Manager container (preferred)             |
| `GA4_MEASUREMENT_ID` | Google Analytics 4 ID, used when no container is set |

On Vercel, link previews use the project's live address (`VERCEL_PROJECT_PRODUCTION_URL`), so they work
before the domain is connected and switch to it afterwards.

Analytics loads only after the visitor accepts cookies. Google Maps loads only after a click.
The contact form is delivered by FormSubmit to the studio's inbox.

## Deployment

Vercel runs `npm run build` and serves `dist/`. Before going live:

1. Get the client's written approval of `privacy-policy.html` and `terms.html`, which are marked as drafts.
2. Password-protect staging; it is already hidden from search engines.
3. Set the analytics ID, connect the domain, and send a test enquiry from the live site.
