/** What goes on each page's sharing image (assets/og/<name>.jpg, made by `npm run social`). */
import { getAllPortfolioEntries } from '../../src/data/projects.js';
import { PAGES } from './pages.mjs';
import { portfolioFeatureImage } from './sections.mjs';

export const SOCIAL_IMAGE_SIZE = { width: 1200, height: 630 };

/** Projects whose first image is a presentation board with text: use a plain photo instead. */
const CARD_PHOTOS = {
  'cri-pumps-factory-chinnavedampatti': '/assets/images/cri-pumps-banner.webp',
  meenakshi: '/assets/images/meenakshi-reception.webp',
};

export const pageCardName = ({ file }) =>
  file === 'index.html' ? 'home' : file.replace('.html', '');

/** One card per page and project: { name, label, heading, line, image, position }. */
export function socialCards() {
  const pages = PAGES.filter((page) => page.card).map((page) => ({
    name: pageCardName(page),
    label: 'Architects & Interiors · Est. 1991',
    ...page.card,
    image: (page.preloadFeature ? portfolioFeatureImage() : page.heroImage).src,
  }));
  const projects = getAllPortfolioEntries()
    .filter(({ images }) => images.length)
    .map((project) => ({
      name: project.id,
      label: project.categoryLabel,
      heading: project.title,
      line: project.location,
      image: CARD_PHOTOS[project.id] ?? project.images[0].src,
      position: CARD_PHOTOS[project.id] ? 'center' : project.images[0].coverPosition,
    }));
  return [...pages, ...projects];
}
