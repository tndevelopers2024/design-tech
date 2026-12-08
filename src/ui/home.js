/** Homepage: shared behaviour, the sections below the walkthrough, then the 3D scene. */
import { enableNoGLFallback, wireServices } from './sections.js';
import { wireShowcase } from './showcase.js';
import { initSite } from './site.js';

initSite();
wireServices();
wireShowcase();

// The walkthrough (Three.js, ~1 MB) loads after the page is usable; if it cannot run,
// the static hero and sections are shown instead.
Promise.all([import('../main.js'), import('../scenes/chapel/index.js')])
  .then(([{ main }, scene]) => main(scene))
  .catch((error) => {
    console.error(error);
    enableNoGLFallback();
  });
