# Design Tech

Interactive 3D architectural showcase for **Design Tech** (Chennai, Est. 1993) featuring **Aranya House**, built with pure HTML5, modular CSS, and native ES Modules (Three.js + GSAP ScrollTrigger) with zero build steps.

## Folder Structure

```text
design-tech/
├── index.html                  # Semantic HTML entry point & import map
├── assets/
│   └── favicon.svg             # Brand mark icon
└── src/
    ├── main.js                 # Application bootstrap & render loop
    ├── config/
    │   ├── cameraPath.js       # Walkthrough spline keyframes & interpolation
    │   └── quality.js          # Device tier configuration & DPR scaling
    ├── data/
    │   ├── portfolio.js        # Concept stills, typologies & chapter markers
    │   └── projects.js         # Built/ongoing project archive & services data
    ├── engine/
    │   ├── postprocessing.js   # EffectComposer (GTAO, Bloom, ACES, Color Grade)
    │   ├── renderer.js         # WebGL2 initialization & no-GL fallback
    │   ├── sky.js              # Procedural sky shader & PMREM environment
    │   └── textures.js         # Procedural PBR & foliage texture synthesis
    ├── scene/
    │   ├── architecture.js     # Aranya House shell, pool/Reflector, frames & stair
    │   ├── geometry.js         # UV-mapped box, rounded box, lathe & glass helpers
    │   ├── interiors.js        # Living, dining, kitchen, annex & upper suite
    │   ├── landscape.js        # Site shrubs, grass beds, perimeter trees & lights
    │   ├── lighting.js         # Sky hemisphere, directional shadows & RectAreaLights
    │   ├── materials.js        # PBR material library & emissive/light registry
    │   ├── terrain.js          # Ground plane & distant horizon mountain rings
    │   ├── vegetation.js       # Procedural tree, palm, shrub & grass builders
    │   └── wordmark.js         # 3D backdrop typography
    ├── styles/
    │   ├── main.css            # Stylesheet entry point
    │   ├── base.css            # Design tokens, reset & canvas base
    │   ├── loader.css          # Preloader & intro logo animation styles
    │   ├── layout.css          # Navigation, HUD rail & floating captions
    │   ├── sections.css        # Work, typologies, studio, principals & contact
    │   └── responsive.css      # Mobile layout breakpoints
    ├── ui/
    │   ├── intro.js            # Opening logo reveal & lighting timeline
    │   ├── scroll.js           # ScrollTrigger walkthrough synchronization
    │   └── sections.js         # Portfolio frames, typologies & scroll reveals
    └── utils/
        ├── dom.js              # DOM selector, media queries & loader progress
        ├── noise.js            # Tileable value noise & fBm
        └── random.js           # Deterministic Mulberry32 PRNG
```

## Running Locally

Because native ES Modules (`<script type="module">`) require HTTP(S), serve the root directory with any static file server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
