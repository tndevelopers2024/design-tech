/**
 * Third-party libraries loaded from CDNs, used only by the chapel walkthrough. The
 * versions are pinned, the classic scripts carry Subresource Integrity hashes, and the
 * Content-Security-Policy allows exactly these paths (see scripts/lib/headers.mjs).
 * To upgrade, change the version, then copy the new SRI hashes from cdnjs.com.
 */
const THREE_VERSION = '0.160.0';
const GSAP_VERSION = '3.12.5';

export const THREE_BASE = `https://cdn.jsdelivr.net/npm/three@${THREE_VERSION}/`;
export const GSAP_BASE = `https://cdnjs.cloudflare.com/ajax/libs/gsap/${GSAP_VERSION}/`;

/** Import map (in the chapel page's <head>) that lets src/main.js `import 'three'`. */
export const IMPORT_MAP = {
  imports: {
    three: `${THREE_BASE}build/three.module.js`,
    'three/addons/': `${THREE_BASE}examples/jsm/`,
  },
};

/** Loaded in this order by src/ui/project.js when the walkthrough starts. */
export const GSAP_SCRIPTS = [
  {
    src: `${GSAP_BASE}gsap.min.js`,
    integrity:
      'sha512-7eHRwcbYkK4d9g/6tD/mhkf++eoTHwpNM9woBxtPUBWm67zeAfFC+HrdoE2GanKeocly/VxeLvIqwvCdk7qScg==',
  },
  {
    src: `${GSAP_BASE}ScrollTrigger.min.js`,
    integrity:
      'sha512-onMTRKJBKz8M1TnqqDuGBlowlH0ohFzMXYRNebz+yOcc5TQr/zAKsthzhuv0hiyUKEiQEQXEynnXCvNTOk50dg==',
  },
];
