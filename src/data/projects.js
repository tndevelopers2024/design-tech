import { PROJECT_PHOTOS } from './photos.js';

export const CASE_STUDIES = [
  {
    id: 'krishnagiri-res',
    num: '01',
    title: 'Krishnagiri Residence',
    meta: [
      ['Typology', 'Farmhouse retreat'],
      ['Location', 'Krishnagiri, Tamil Nadu'],
      ['Scope', 'Architecture'],
    ],
    body: 'A hillside farmhouse with river views and natural cross-ventilation.',
    images: [
      {
        src: '/assets/images/krishnagiri-overhead.webp',
        alt: 'Aerial render of the Krishnagiri Residence among trees, with tiled courtyard and terracotta roofs',
        main: true,
      },
      {
        src: '/assets/images/krishnagiri-site-board.webp',
        alt: 'Site plan of the Krishnagiri Residence beside the river with a 6 m approach road',
      },
    ],
  },
  {
    id: 'veltech-auditorium',
    num: '02',
    title: 'Veltech University Auditorium',
    meta: [
      ['Typology', 'Institutional · Auditorium'],
      ['Location', 'Avadi, Chennai'],
      ['Stage', 'Concept, massing & master plan'],
    ],
    body: 'A fan-shaped hall with a tensile roof and an open-air water theatre.',
    images: [
      {
        src: '/assets/images/veltech-concept-development.webp',
        alt: 'Early roof sketches and digital massing studies of the Veltech University Auditorium',
        main: true,
      },
      {
        src: '/assets/images/veltech-site-ground-plans.webp',
        alt: 'Site plan and ground floor plan of the Veltech University Auditorium',
      },
      {
        src: '/assets/images/veltech-zoning-overlay.webp',
        alt: 'Zoning map showing the auditorium, plaza, food court, parking and landscape',
      },
    ],
  },
  {
    id: 'healthcare-interiors',
    num: '03',
    title: 'Healthcare Interiors',
    meta: [
      ['Typology', 'Hospital'],
      ['Scope', 'Healthcare interiors'],
      ['Sector', 'Healthcare'],
    ],
    body: 'Hospital wards with clear layouts and durable finishes.',
    wide: true,
    images: [
      {
        src: '/assets/images/kamakshi-phase-one-interiors.webp',
        alt: 'Phase I interiors at Dr. Kamakshi Memorial Hospital, including a general ward, waiting area and scan room',
        main: true,
      },
    ],
  },
];

export const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Listen',
    description: 'Site, brief, and project vision.',
  },
  {
    num: '02',
    title: 'Design',
    description: 'Concepts tested for climate and budget.',
  },
  {
    num: '03',
    title: 'Coordinate',
    description: 'Consultants, drawings, and approvals aligned.',
  },
  {
    num: '04',
    title: 'Build',
    description: 'Construction and interiors through handover.',
  },
];

export const SERVICES = [
  {
    index: '01',
    title: 'Architecture',
    description: 'Context-responsive buildings and master planning.',
    image: '/assets/images/h-house-1.webp',
    // Photo for the arched cards on the homepage.
    card: {
      src: '/assets/images/h-house-2.webp',
      alt: 'Stone entrance of H-House under a steep pitched roof',
    },
    alt: 'Rear lawn of H-House with its stone wall and upper-floor glazing',
  },
  {
    index: '02',
    title: 'Interior Design',
    description: 'Bespoke spatial planning, joinery, and finishes.',
    image: '/assets/images/h-house-5.webp',
    // Photo for the arched cards on the homepage.
    card: {
      src: '/assets/images/h-house-5.webp',
      alt: 'Open-to-sky bathroom at H-House with a slate wall and a tree',
    },
    alt: 'Open-to-sky bathroom at H-House with a slate wall and a tree',
  },
  {
    index: '03',
    title: 'Project Management',
    description: 'Schedule, cost, and site execution control.',
    image: '/assets/images/service-project-management-site.webp',
    // Photo for the arched cards on the homepage.
    card: {
      src: '/assets/images/service-project-management-site.webp',
      alt: 'Design review on site beside a hospital CT scan area under refurbishment',
    },
    alt: 'Design review on site beside a hospital CT scan area under refurbishment',
  },
  {
    index: '04',
    title: 'Construction',
    description: 'Turnkey civil and interior build delivery.',
    image: '/assets/images/service-construction-site.webp',
    // Photo for the arched cards on the homepage.
    card: {
      src: '/assets/images/service-construction-site.webp',
      alt: 'Workers fixing formwork and reinforcement on an upper floor under a crane',
    },
    alt: 'Workers fixing formwork and reinforcement on an upper floor under a crane',
  },
  {
    index: '05',
    title: 'Renovation',
    description: 'Adaptive reuse preserving structure and light.',
    image: '/assets/images/service-renovation-site.webp',
    // Photo for the arched cards on the homepage.
    card: {
      src: '/assets/images/service-renovation-site.webp',
      alt: 'New concrete frame and steel canopy being added to an existing building',
    },
    alt: 'New concrete frame and steel canopy being added to an existing building',
  },
  {
    index: '06',
    title: 'Consultancy',
    description: 'Advisory across structural and MEP planning.',
    image: '/assets/images/service-consultancy-codissia.webp',
    // Photo for the arched cards on the homepage.
    card: {
      src: '/assets/images/service-consultancy-codissia.webp',
      alt: 'Hall B entrance of the CODISSIA Trade Fair Complex in Coimbatore',
    },
    alt: 'Hall B entrance of the CODISSIA Trade Fair Complex in Coimbatore',
  },
];

export const PROJECT_CATEGORIES = [
  { id: 'all', label: 'All Projects' },
  { id: 'convention', label: 'Convention & Auditoria' },
  { id: 'hospital', label: 'Healthcare' },
  { id: 'sacred', label: 'Sacred Spaces' },
  { id: 'industrial', label: 'Industrial & Corporate' },
  { id: 'residential', label: 'Residences' },
];

/** Completed works selected for the homepage showcase. */
const HOME_PICKS = [
  {
    id: 'codissia',
    meta: [
      ['Typology', 'Convention & exhibition'],
      ['Location', 'Coimbatore, Tamil Nadu'],
      ['Completed', 'Phase I, 2000'],
    ],
    body: 'A pillar-free exhibition hall, entered in the Limca Book of Records.',
    images: ['codissia-trade-fair-pyramid-entrance', 'codissia-trade-fair-hall-a'],
    focus: ['0% 50%', '0% 50%'],
  },
  {
    id: 'kamakshi',
    meta: [
      ['Typology', 'Super-speciality hospital'],
      ['Location', 'Pallikaranai, Chennai'],
      ['Completed', 'Phase I, 2013'],
    ],
    body: 'A 140-bed first phase, with a 430-bed expansion designed around a daylit courtyard.',
    images: ['kamakshi-exterior-night', 'kamakshi-exterior-day'],
    focus: [null, '25% 50%'],
  },
  {
    id: 'greenwood-residence',
    meta: [
      ['Typology', 'Private residence'],
      ['Location', 'Navalur, Chennai'],
      ['Completed', '2014'],
    ],
    body: 'Crisp white volumes with exposed brick and shaded balconies.',
    images: ['greenwood-residence-completed-front', 'greenwood-residence-completed-oblique'],
    focus: ['center 66%', 'center 22%'],
  },
  {
    id: 'st-joseph',
    meta: [
      ['Typology', 'Sacred architecture'],
      ['Location', 'Chengalpet, Tamil Nadu'],
      ['Completed', 'January 2016'],
    ],
    body: 'Three nested concrete arches shelter the chapel entrance and a grotto above cascading water.',
    images: ['st-joseph-1', 'st-joseph-3'],
  },
  {
    id: 'cri-pumps-factory-chinnavedampatti',
    meta: [
      ['Typology', 'Industrial factory'],
      ['Location', 'Chinnavedampatti, Coimbatore'],
      ['Completed', 'February 2006'],
    ],
    body: 'Service drives connect dedicated machine shops with areas for storage and dispatch.',
    images: ['cri-pumps-exterior', 'cri-pumps-construction'],
  },
  {
    id: 'madipakkam-courtyard',
    meta: [
      ['Typology', 'Private residences'],
      ['Location', 'Madipakkam, Chennai & Coimbatore'],
      ['Completed', '2024'],
    ],
    body: 'A climate-responsive courtyard home in Madipakkam, alongside private homes and renovations in Coimbatore.',
    images: ['madipakkam-courtyard-1', 'madipakkam-courtyard-3'],
  },
];

export const FEATURED_PROJECTS = [
  {
    id: 'codissia',
    category: 'convention',
    categoryLabel: 'Convention & Exhibition',
    title: 'CODISSIA Trade Fair Complex',
    location: 'Coimbatore, Tamil Nadu',
    status: 'Phase I completed in January 2000',
    badge: 'Limca Book of Records',
    summary:
      'Designed and executed by Design Tech, the Coimbatore trade fair complex has a 5 lakh sq ft master plan. Its 2 lakh sq ft first phase was completed in January 2000 and includes a pillar-free exhibition hall.',
    facts: [
      { label: 'Master Plan', value: '5 lakh sq ft' },
      { label: 'Phase I Built-up Area', value: '2 lakh sq ft' },
      { label: 'Phase I Completion', value: 'January 2000' },
    ],
    narrative: {
      heading: 'A pillar-free exhibition hall',
      paragraphs: [
        'The master plan organizes the exhibition halls and shared amenities along a central axis. The long-span structure keeps the exhibition floor free of interior columns, giving organizers an open layout for large trade fairs.',
        'The hall’s entry in the Limca Book of Records was reported on 19 August 2007. The gallery includes the original press clipping and photographs of the complex.',
      ],
    },
    images: [
      {
        src: '/assets/images/codissia-trade-fair-pyramid-entrance.webp',
        alt: 'Exterior photograph showing the pyramidal entrance, stepped approach and landscaped banks',
      },
      {
        src: '/assets/images/codissia-trade-fair-hall-a.webp',
        alt: 'Exterior photograph of Hall A viewed from the landscaped pedestrian approach',
      },
      {
        src: '/assets/images/codissia-trade-fair-press-clipping.webp',
        alt: 'Press clipping dated 19 August 2007 covering the pillar-free hall and its Limca Book of Records recognition',
      },
    ],
  },
  {
    id: 'tfh-arena',
    category: 'convention',
    categoryLabel: 'Convention & Campus',
    title: 'The Father House Arena (TFH)',
    location: 'South India',
    status: '2026 – Ongoing',
    summary:
      'A 32% plot-coverage multi-block campus uniting a 31,336 sq.ft Congregation Hall (with a 16,500 sq.ft hall and 1,750 sq.ft stage), School & Kitchen block, and Admin/Dormitory facilities.',
    facts: [
      { label: 'Site Area', value: '3.5 Acres (1,51,860 Sq.ft)' },
      { label: 'Total Built-up', value: '83,626.5 Sq.ft' },
      { label: 'Plot Coverage', value: '32%' },
    ],
  },
  {
    id: 'kamakshi',
    category: 'hospital',
    categoryLabel: 'Healthcare · Super Speciality',
    title: 'Dr. Kamakshi Memorial Hospital (Phase I & II)',
    location: 'Pallikaranai, Chennai',
    status: 'Phase I completed in 2013',
    summary:
      'Phase I of the hospital was completed in 2013 with 140 beds and 8,000 m² of built-up area on a 2.7-acre site in Pallikaranai. The Phase II expansion was designed for 430 beds.',
    facts: [
      { label: 'Site Area', value: '2.7 acres' },
      { label: 'Phase I', value: '140 beds · 8,000 m²' },
      { label: 'Phase II', value: '430 beds' },
    ],
    narrative: {
      heading: 'A hospital campus developed in phases',
      paragraphs: [
        'Completed in 2013, Phase I provided 140 beds. The gallery documents the hospital frontage and interiors, including the scan room, general ward, waiting area and circulation core.',
        'The 430-bed Phase II wing was planned along a north–south axis. A landscaped courtyard was designed to bring daylight into the building and support natural ventilation.',
      ],
    },
    images: [
      {
        src: '/assets/images/kamakshi-exterior-night.webp',
        alt: 'Night photograph of the hospital showing the illuminated façade',
      },
      {
        src: '/assets/images/kamakshi-exterior-day.webp',
        alt: 'Daytime photograph of the completed hospital frontage in Pallikaranai',
      },
      {
        src: '/assets/images/kamakshi-phase-one-interiors.webp',
        alt: 'Phase I interiors showing a circulation core, scan room, waiting area and general ward',
      },
      {
        src: '/assets/images/kamakshi-phase-two-render.webp',
        alt: 'Aerial architectural render of the Phase II expansion',
      },
    ],
  },
  {
    id: 'lsh',
    category: 'hospital',
    categoryLabel: 'Healthcare',
    title: 'Lakshmi Sundaravadanan Hospital',
    location: 'Poonamallee High Road, Chennai',
    status: 'Completed',
    summary:
      'Solved restricted floor-height constraints using a post-tension slab system, routing clinical services cleanly while creating a column-free interior across ICU, twin OTs, wards, and diagnostics.',
    facts: [
      { label: 'Structure', value: 'Stilt + 4 Floors (Post-Tension)' },
      { label: 'Built-up Area', value: '18,000 Sq.ft' },
      { label: 'Capacity', value: '100 Beds' },
    ],
  },
  {
    id: 'lister',
    category: 'hospital',
    categoryLabel: 'Healthcare',
    title: 'Lister Hospital',
    location: 'Kanyakumari, Tamil Nadu',
    status: 'Concept Proposal',
    summary:
      'Integrated undulating site contours directly with road level via a carefully graded ramp system, bringing natural daylight even into the basement clinical zones.',
    facts: [
      { label: 'Levels', value: 'G + 6 Floors' },
      { label: 'Built-up Area', value: '45,000 Sq.ft' },
      { label: 'Capacity', value: '230 Beds' },
    ],
  },
  {
    id: 'meenakshi',
    category: 'hospital',
    categoryLabel: 'Healthcare Interiors',
    title: 'Chennai Meenakshi Memorial Hospital (Phase I)',
    location: 'Chennai, Tamil Nadu',
    status: 'Completed',
    summary:
      'Holistic interior transformation within an existing structure for a multi-speciality trauma centre, balancing proportion, colour, and modular adaptability for future clinical expansion.',
    facts: [
      { label: 'Scope', value: 'Turnkey Hospital Interiors' },
      { label: 'Spaces', value: 'ICU · Reception · Labs · Wards' },
      { label: 'Focus', value: 'Adaptive Trauma Care' },
    ],
  },
  {
    id: 'st-joseph',
    category: 'sacred',
    categoryLabel: 'Sacred Architecture',
    title: 'St. Joseph’s Chapel & Grotto',
    location: 'Chengalpet, Tamil Nadu',
    status: 'Completed (Jan 2016)',
    badge: '3D Walkthrough',
    summary:
      'Abstracted from Noah’s Ark through three nested parabolic concrete shells—housing the outer shell, entrance arch, and a grotto set over a cascading water feature—aligned on a red-marble Eucharist axis with stained glass and blue, purple, and red mosaic.',
    facts: [
      { label: 'Complex Land Area', value: '39,320 Sq.ft' },
      { label: 'Chapel Built-up', value: '1,975 Sq.ft' },
      { label: 'Project Cost', value: '₹51 Lakhs' },
    ],
  },
  {
    id: 'sacred-heart',
    category: 'sacred',
    categoryLabel: 'Sacred Architecture',
    title: 'Sacred Heart Shrine & St. Patrick’s Church',
    location: 'Egmore & St. Thomas Mount, Chennai',
    status: 'Completed (Sep 2013)',
    summary:
      'Landmark church and shrine commissions in Chennai combining serene liturgical planning, natural ventilation, and enduring masonry proportions.',
    facts: [
      { label: 'Shrine Land Area', value: '2,200 Sq.m' },
      { label: 'Shrine Built-up', value: '1,990 Sq.m' },
      { label: 'Completion', value: 'September 2013' },
    ],
  },
  {
    id: 'ransar',
    category: 'industrial',
    categoryLabel: 'Industrial Campus',
    title: 'Ransar Industries / CRI Pumps (Units 1 & 2)',
    location: 'Keeranatham & Kurumpapalayam, Coimbatore',
    status: 'Completed (2003–2004)',
    summary:
      'End-to-end campus master planning, factory architecture, and interiors engineered to maximize natural sunlight, cross-ventilation, and worker comfort across twin manufacturing estates.',
    facts: [
      { label: 'Combined Land', value: '22 Acres (12 + 10 Acres)' },
      { label: 'Combined Built-up', value: '3.5 Lakhs Sq.ft (1.5L + 2.0L)' },
      { label: 'Master Plan (Unit 1)', value: '4 Lakhs Sq.ft' },
    ],
  },
  {
    id: 'qualfis',
    category: 'industrial',
    categoryLabel: 'Corporate & Commercial Interiors',
    title: 'Qualfis Food · South Zone & Commercial Executions',
    location: 'South India',
    status: 'Completed',
    summary:
      'Commercial workplace and brand-aligned interior architecture executed from concept space planning to turnkey site delivery through Design Tech Projects and DC Executions.',
    facts: [
      { label: 'Client', value: 'Qualfis Food' },
      { label: 'Region', value: 'South Zone' },
      { label: 'Delivery', value: 'Turnkey Interior Execution' },
    ],
  },
  {
    id: 'nandha-convention',
    category: 'convention',
    categoryLabel: 'Auditoria & Convention Proposals',
    title: 'Nandha, Agasthiya & Veltech Auditoria · SIDCO & Tex-Valley',
    location: 'Erode & Chennai, Tamil Nadu',
    status: 'Ongoing & Conceptual',
    summary:
      'Portfolio of large-format auditoria and exhibition centres including Nandha Auditorium (37,920 sq.ft, Erode), Tex-Valley (2 Lakhs sq.ft on 5.5 acres), SIDCO Guindy (52,420 sq.ft), Veltech Auditorium, and India Habitat Centre (New Delhi).',
    facts: [
      { label: 'Nandha Auditorium', value: '37,920 Sq.ft (Ongoing)' },
      { label: 'Tex-Valley Erode', value: '2 Lakhs Sq.ft · 5.5 Acres' },
      { label: 'SIDCO Guindy', value: '52,420 Sq.ft · 3 Acres' },
    ],
  },
  {
    id: 'krishnagiri-res',
    category: 'residential',
    categoryLabel: 'Individual Residence',
    title: 'Krishnagiri Residence',
    location: 'Krishnagiri, Tamil Nadu',
    status: 'Completed / Concept Study',
    summary:
      'Stepped farmhouse retreat on contoured riverside terrain, pairing tiled courtyards, terracotta roofs, natural drainage, and cross-ventilated hillside views.',
    narrative: {
      heading: 'A farmhouse shaped by the land, not imposed on it.',
      paragraphs: [
        'Nestled in the contoured terrain of Krishnagiri, this residence is shaped by light, breeze, and topography—where sloping roofs, deep sit-outs, and layered terraces create a seamless dialogue between indoors and outdoors. Designed as a quiet retreat, every view, level, and material choice responds to nature, encouraging a slower, grounded way of living.',
        'Set within the contoured hills of Krishnagiri, this residence unfolds radially around a central core—opening every space to layered views of river, terrain and sky. Thoughtfully placed sit-outs, terraces and semi-open transitions dissolve the boundary between inside and outside, creating a slow, immersive way of living with nature.',
      ],
    },
    images: [
      {
        src: '/assets/images/krishnagiri-overhead.webp',
        alt: 'Overhead render showing the tiled roofs, courtyard and riverbank',
      },
      {
        src: '/assets/images/krishnagiri-arrival.webp',
        alt: 'Arrival view with a shaded sit-out and terracotta roof',
      },
      {
        src: '/assets/images/krishnagiri-garden.webp',
        alt: 'Garden-facing view of the sloping roofs and sheltered veranda',
      },
      {
        src: '/assets/images/krishnagiri-waterside.webp',
        alt: 'Waterside view showing the stepped terraces and raised deck',
      },
      {
        src: '/assets/images/krishnagiri-front.webp',
        alt: 'Front elevation with a deep sit-out beneath the tiled roof',
      },
      {
        src: '/assets/images/krishnagiri-aerial-terraces.webp',
        alt: 'Aerial render of the radial farmhouse showing its flat roof terraces and riverside setting',
      },
      {
        src: '/assets/images/krishnagiri-isometric-terraces.webp',
        alt: 'Isometric render showing the circular core, brick walls and stepped outdoor terraces',
      },
      {
        src: '/assets/images/krishnagiri-site-board.webp',
        alt: 'Site plan showing the contoured riverfront plot, farmhouse and six-metre approach road',
      },
      {
        src: '/assets/images/krishnagiri-sections-board.webp',
        alt: 'Two architectural sections through the farmhouse showing the roof slopes, terraces and floor levels',
      },
      {
        src: '/assets/images/krishnagiri-floor-plans-board.webp',
        alt: 'Ground and terrace floor plans showing the radial layout around the central core',
      },
    ],
    facts: [
      { label: 'Typology', value: 'Farmhouse Retreat' },
      { label: 'Site Context', value: 'Contoured Riverside Terrain' },
      { label: 'Approach', value: '6m Access Road' },
    ],
  },
  {
    id: 'h-house',
    category: 'residential',
    categoryLabel: 'Individual Residence',
    title: 'H-House',
    location: 'Kelambakkam, Chennai',
    status: 'Completed (April 2017)',
    summary:
      'An expansive 2.5-acre estate residence organized around a foyer, pooja mandapam, private study, timber decks, and twin reflecting water and lily ponds.',
    facts: [
      { label: 'Land Area', value: '2.5 Acres' },
      { label: 'Built-up Area', value: '7,000 Sq.ft' },
      { label: 'Completion', value: 'April 2017' },
    ],
  },
  {
    id: 'madipakkam-courtyard',
    category: 'residential',
    categoryLabel: 'Individual Residence',
    title: 'Courtyard Residence & Coimbatore Homes',
    location: 'Madipakkam (Chennai) & Coimbatore',
    status: 'Completed (2024)',
    summary:
      'A climate-responsive courtyard residence in Madipakkam alongside bespoke private homes and renovations—including the CRI Pumps Residence and ATT Colony Renovation in Coimbatore.',
    facts: [
      { label: 'Madipakkam Plot', value: '2,800 Sq.ft' },
      { label: 'Built-up Area', value: '4,560 Sq.ft' },
      { label: 'Completion', value: '2024' },
    ],
  },
];

export const ENQUIRY_TYPES = [
  'Residence',
  'Interiors',
  'Institutional',
  'Commercial',
  'Religious',
  'Healthcare',
  'Other',
];

// Display these commissions first, in portfolio and project pager order.
const RECENT_PROJECTS = [
  {
    id: 'codissia-convention-hall',
    category: 'convention',
    categoryLabel: 'Convention & Exhibition',
    title: 'CODISSIA Convention Hall',
    location: 'CODISSIA Trade Fair Complex, Coimbatore',
    status: 'Design proposal',
    badge: 'Design proposal',
    summary:
      'A proposal to retain the existing hall’s geometry and canopy rhythm while expanding convention capacity, adding a food court, and turning the terrace into a public event space.',
    facts: [
      { label: 'Scope', value: 'Convention hall transformation' },
      { label: 'Façade', value: 'Wood-toned cladding and expansive glazing' },
      { label: 'Terrace', value: 'Integrated seating and stepped planters' },
    ],
    narrative: {
      heading: 'Preserving the original geometry. Reimagining the entire experience!',
      paragraphs: [
        "What if transformation wasn't about starting over, but making the most of what already exists?",
        'Our proposal for CODISSIA Convention Hall, Coimbatore, explores this very idea — retaining its iconic geometry and canopy rhythm while elevating the overall architectural experience through contemporary materials, expansive glazing and improved spatial functionality.',
        "Building upon the existing structural framework, we reimagined the façade with warm wood-toned cladding, expansive glazing and refined proportions. The intervention also significantly enhanced the convention centre's capacity while integrating a vibrant food court, transforming the existing structure into a more functional and prominent architectural landmark.",
        'The transformation extended to the open terrace, where existing inverted RCC beams presented structural challenges that could not be modified or removed. Instead of treating them as limitations, we incorporated these elements into bespoke seating arrangements and stepped landscape planters, complemented by warm architectural strip lighting.',
        'This approach turned structural constraints into functional design elements, creating a versatile public event space while adding a distinctive spatial character to the terrace.',
        'From reimagining the façade and expanding convention capacity to transforming structural limitations into meaningful design opportunities, every intervention is driven by thoughtful architecture.',
        "Because great architecture doesn't erase the existing. It builds upon it.",
      ],
    },
    images: [
      {
        src: '/assets/images/codissia-convention-facade-proposal.webp',
        alt: 'Proposed convention hall entrance with a broad canopy, wood-toned cladding and a full-height glazed façade',
        coverPosition: 'center 70%',
      },
      {
        src: '/assets/images/codissia-convention-existing-and-concept.webp',
        alt: 'Existing Hall F entrance and an annotated concept overlay showing the proposed canopy, angled columns and glazing',
      },
      {
        src: '/assets/images/codissia-convention-facade-comparison.webp',
        alt: 'Existing side canopy above a rendering of the proposed façade, entrance and landscaped approach',
      },
      {
        src: '/assets/images/codissia-convention-terrace-comparison.webp',
        alt: 'Existing terrace beams above a rendering of the proposed terrace seating, stepped planters and warm strip lighting',
      },
      {
        src: '/assets/images/codissia-convention-site-plan.webp',
        alt: 'CODISSIA site plan showing the existing exhibition halls and proposed food court and landscape',
      },
      {
        src: '/assets/images/codissia-convention-floor-plans.webp',
        alt: 'Proposed ground, first and terrace floor plans showing the circular layout, dining space and convention seating',
      },
    ],
  },
  {
    id: 'greenwood-residence',
    category: 'residential',
    categoryLabel: 'Individual Residence',
    title: 'Greenwood Residence',
    location: 'Navalur, Chennai',
    status: 'Completed (2014)',
    badge: 'Completed (2014)',
    summary:
      'Completed in 2014, this Navalur home pairs crisp white volumes with exposed brick and shaded balconies.',
    facts: [
      { label: 'Typology', value: 'Private residence' },
      { label: 'Completion', value: '2014' },
      { label: 'Façade', value: 'White volumes and exposed brick' },
    ],
    narrative: {
      heading: 'From Sketch to Completed Home',
      paragraphs: [
        'Compare the original sketch and rendering with photographs of the completed home.',
      ],
    },
    images: [
      {
        src: '/assets/images/greenwood-residence-completed-oblique.webp',
        alt: 'Street-side photograph of the completed Greenwood Residence, with white walls and exposed brick behind a row of trees',
      },
      {
        src: '/assets/images/greenwood-residence-completed-front.webp',
        alt: 'Front photograph of the completed residence showing its terraces and brick-panelled façade',
      },
      {
        src: '/assets/images/greenwood-residence-original-render.webp',
        alt: 'Original exterior rendering with dark façade frames, brick infill and glass balcony railings',
      },
      {
        src: '/assets/images/greenwood-residence-sketch.webp',
        alt: 'Architectural perspective sketch of Greenwood Residence showing the entrance and stacked balconies',
      },
    ],
  },
];

const EXTRA_PROJECT_ENTRIES = [
  {
    id: 'tranquil-residencia',
    category: 'residential',
    categoryLabel: 'Senior Living · Master Planning',
    title: 'Tranquil Residencia',
    location: 'Malaysia',
    status: 'Proposal completed in March 2019',
    badge: 'Design proposal',
    summary:
      'A senior living community proposal in Malaysia that brings together independent cottages, assisted living, landscaped walking routes and spaces for social activities.',
    facts: [
      { label: 'Master Plan', value: '36 acres' },
      { label: 'Proposal Completed', value: 'March 2019' },
      { label: 'Programme', value: 'Independent and assisted senior living' },
    ],
    narrative: {
      heading: 'A community designed for active retirement',
      paragraphs: [
        'Designed for Asian retirees seeking an active lifestyle, Tranquil Residencia groups homes around shared courtyards. Walking routes connect cottages and assisted-living residences to gardens, dining and recreation spaces.',
        'The cottage design includes ramps, wider doors, wheelchair turning space and slip-resistant floors. The proposal also explores rooftop solar, terrace gardens, greywater reuse and greenhouse farming.',
      ],
    },
    images: [
      {
        src: '/assets/images/tranquil-residencia-daytime-masterplan.webp',
        alt: 'Daytime aerial render of the senior living master plan, showing housing clusters around a central pavilion',
        coverPosition: 'center 82%',
      },
      {
        src: '/assets/images/tranquil-residencia-night-masterplan.webp',
        alt: 'Nighttime aerial render showing illuminated residential clusters and pathways',
      },
      {
        src: '/assets/images/tranquil-residencia-entrance.webp',
        alt: 'Proposed entrance with a curved gateway and landscaped pedestrian approach',
      },
      {
        src: '/assets/images/tranquil-residencia-cottages-aerial.webp',
        alt: 'Aerial render of individual cottages, water and shared outdoor spaces',
      },
      {
        src: '/assets/images/tranquil-residencia-campus-at-sunset.webp',
        alt: 'Sunset render showing cottages, circular housing blocks and shared domed pavilions',
      },
      {
        src: '/assets/images/tranquil-residencia-housing-cluster.webp',
        alt: 'Aerial render of three circular residential blocks linked by a shared pavilion',
      },
      {
        src: '/assets/images/tranquil-residencia-concept-masterplan.webp',
        alt: '36-acre master plan and concept diagrams showing the development of circular housing blocks',
      },
      {
        src: '/assets/images/tranquil-residencia-community-module.webp',
        alt: 'Diagrams mapping housing clusters, assisted living, gardens and community amenities',
      },
      {
        src: '/assets/images/tranquil-residencia-typical-block.webp',
        alt: 'Typical residential block plan, unit layout and section through the courtyard',
      },
      {
        src: '/assets/images/tranquil-residencia-accessible-cottage.webp',
        alt: 'Cottage layout showing ramp access, grab bars and wheelchair-clearance features',
      },
      {
        src: '/assets/images/tranquil-residencia-environmental-strategies.webp',
        alt: 'Environmental design board showing terrace gardens, solar panels, greywater reuse and greenhouse farming',
      },
    ],
  },
  {
    id: 'coimbatore-banquet-hall-resort',
    category: 'convention',
    categoryLabel: 'Events & Hospitality',
    title: 'Banquet Hall and Resort',
    location: 'Coimbatore, Tamil Nadu',
    status: 'Design proposal',
    badge: 'Design proposal',
    summary:
      'A proposal for a banquet hall and resort on an 8.3-acre site in Coimbatore, with 100,000 sq ft of built-up area and landscaped spaces for events and relaxation.',
    facts: [
      { label: 'Site Area', value: '8.3 acres' },
      { label: 'Built-up Area', value: '100,000 sq ft' },
      { label: 'Programme', value: 'Banquet hall and resort' },
    ],
    narrative: {
      heading: 'A landscape for gatherings and retreats',
      paragraphs: [
        'The banquet and dining halls are arranged around a courtyard, with grand foyers connecting the event spaces to the landscaped grounds. A grand lawn, open pavilion and open-air theatre provide additional settings for gatherings.',
        'The resort and its amenities occupy a separate part of the site. Landscaped courtyards, planted walkways and reflecting pools create quieter spaces between the buildings.',
      ],
    },
    images: [
      {
        src: '/assets/images/coimbatore-banquet-resort-courtyard.webp',
        alt: 'Banquet hall render showing patterned brickwork, a covered walkway and reflecting pools',
        coverPosition: 'center 0%',
      },
      {
        src: '/assets/images/coimbatore-banquet-resort-arrival.webp',
        alt: 'Proposed arrival court with a screened canopy, glazed façade and landscaped water features',
      },
      {
        src: '/assets/images/coimbatore-banquet-resort-site-plan.webp',
        alt: 'Site plan showing the banquet and dining halls, grand lawn, open-air theatre, resort and parking',
      },
    ],
  },
  {
    id: 'cri-pumps-factory-chinnavedampatti',
    category: 'industrial',
    categoryLabel: 'Industrial · Manufacturing',
    title: 'CRI Pumps Factory Building',
    location: 'Chinnavedampatti, Coimbatore',
    status: 'Completed (February 2006)',
    badge: 'Completed (2006)',
    summary:
      'Completed in February 2006, the factory was planned around dedicated machine shops, administrative offices and spaces for storage and dispatch.',
    facts: [
      { label: 'Typology', value: 'Industrial factory' },
      { label: 'Completion', value: 'February 2006' },
      { label: 'Programme', value: 'Machine shops, offices and storage' },
    ],
    narrative: {
      heading: 'Planning for factory operations',
      paragraphs: [
        'The factory layout prioritizes day-to-day operations. Dedicated machine shops are linked by service drives, with the administration block near the approach and separate areas for tools, storage and finished goods.',
        'The gallery brings together the site plan, design renderings and construction photographs to show how the factory was planned and built.',
      ],
    },
    images: [
      {
        src: '/assets/images/cri-pumps-exterior.webp',
        alt: 'Exterior view of the factory with a truck approach and landscaped frontage',
        coverPosition: 'center 5%',
      },
      {
        src: '/assets/images/cri-pumps-construction.webp',
        alt: 'Entrance sketch and site photographs showing the factory frontage and service drive',
      },
      {
        src: '/assets/images/cri-pumps-entrance-renders.webp',
        alt: 'Renderings of the factory entry, canopy and internal drive',
      },
      {
        src: '/assets/images/cri-pumps-machine-shop-renders.webp',
        alt: 'Renderings of the machine shops, tool room and access routes',
      },
      {
        src: '/assets/images/cri-pumps-site-plan.webp',
        alt: 'Colour-coded site plan showing machine shops, the administration block, storage and site circulation',
      },
    ],
  },
  {
    id: 'institute-for-mental-health-kilpauk',
    category: 'hospital',
    categoryLabel: 'Healthcare · Mental Health',
    title: 'Institute for Mental Health',
    location: 'Kilpauk, Chennai',
    status: 'Design proposal',
    badge: 'Design proposal',
    summary:
      'A proposal for a 1,000-bed mental health campus on 25 acres in Kilpauk. Hexagonal ward clusters connect landscaped courtyards, sensory gardens and therapy rooms while preserving patient privacy.',
    facts: [
      { label: 'Site Area', value: '25 acres' },
      { label: 'Proposed Capacity', value: '1,000 beds' },
      { label: 'Planning', value: 'Hexagonal ward clusters' },
    ],
    narrative: {
      heading: 'Spaces for healing and care',
      paragraphs: [
        'Design Tech’s proposal organizes male and female inpatient wards into clusters that balance privacy with clear connections to shared facilities. The arrangement is designed to support accessible routes and ease of movement across the campus.',
        'Sensory gardens and dedicated rooms for occupational therapy offer places for outdoor activity and sensory stimulation. Centrally positioned monitoring and key facilities are intended to make the campus easier to navigate and supervise.',
        'The primary site plan accommodates 1,000 beds. The alternative shown in the gallery studies a different cluster arrangement with 1,008 beds.',
      ],
    },
    images: [
      {
        src: '/assets/images/kilpauk-imh-courtyard-render.webp',
        alt: 'Aerial render of the proposed ward cluster with terracotta roofs around landscaped courtyards',
        coverPosition: 'center 56%',
      },
      {
        src: '/assets/images/kilpauk-imh-entrance-render.webp',
        alt: 'Front aerial render showing the main entrance and radiating ward wings',
      },
      {
        src: '/assets/images/kilpauk-imh-hexagonal-concept.webp',
        alt: 'Hexagonal ward concept showing a central courtyard, therapy rooms and the cluster plan',
      },
      {
        src: '/assets/images/kilpauk-imh-site-option-1.webp',
        alt: 'Site plan option 1 showing the 1,000-bed layout, sensory gardens and central monitoring',
      },
      {
        src: '/assets/images/kilpauk-imh-octagonal-concept.webp',
        alt: 'Alternative octagonal ward concept with indoor and outdoor therapy zones',
      },
      {
        src: '/assets/images/kilpauk-imh-site-option-2.webp',
        alt: 'Alternative site plan option 2 showing 1,008 beds and a different ward-cluster arrangement',
      },
    ],
  },
  {
    id: 'dindigul-residence',
    category: 'residential',
    categoryLabel: 'Individual Residence',
    title: 'Dindigul Residence',
    location: 'Dindigul, Tamil Nadu',
    status: 'Completed (2024)',
    badge: 'Completed (2024)',
    summary:
      'Completed in 2024, this residence pairs clean white forms with exposed brick and earthy textures.',
    facts: [
      { label: 'Typology', value: 'Private residence' },
      { label: 'Completion', value: '2024' },
      { label: 'Façade', value: 'White volumes and exposed brick' },
    ],
    narrative: {
      heading: 'From Render to Reality',
      paragraphs: [
        'Compare the original concept renders with the completed residence. The design blends modern minimalism with earthy textures, using exposed brick to warm the crisp white façades and deep balcony recesses.',
      ],
    },
    images: [
      {
        src: '/assets/images/dindigul-completed.webp',
        alt: 'Completed street façade with white volumes, exposed brick and recessed balconies',
      },
      {
        src: '/assets/images/dindigul-concept-render.webp',
        alt: 'Concept render showing the white façade, brickwork and shaded balconies',
      },
      {
        src: '/assets/images/dindigul-comparison.webp',
        alt: 'Comparison board pairing the completed 2024 residence with an exterior render',
      },
    ],
  },
  {
    id: 'veltech-auditorium',
    category: 'convention',
    categoryLabel: 'Institutional · Auditorium',
    title: 'Veltech University Auditorium',
    location: 'Veltech University, Avadi',
    status: 'Concept, Massing & Master Plan',
    summary:
      'A campus auditorium off the Chennai Outer Ring Road. Hand sketches of a tensile, sweeping roof grew into a sculpted massing over a fan-shaped hall, with a plaza, drop-off, food court and an open-air theatre around a water body arranged in the master plan.',
    facts: [
      { label: 'Site Area', value: '15,348 m²' },
      { label: 'Built-up Area', value: '4,452 m²' },
      { label: 'Stage', value: 'Concept, Massing & Master Plan' },
    ],
    narrative: {
      heading: 'An auditorium shaped for performance',
      paragraphs: [
        'This auditorium brings together a dynamic hyperboloid roof, layered seating decks, and a double-height performance stage. It is designed for large gatherings, performances, and institutional events.',
        'The campus plan includes a food court, plaza, and parking zones. From zoning and concept sketches to final renders, the design emphasizes accessibility, circulation, and a distinctive architectural identity.',
      ],
    },
    images: [
      {
        src: '/assets/images/veltech-section-render.webp',
        alt: 'Cross-section of the seating decks and double-height stage above an exterior render of the auditorium',
        coverPosition: 'center 100%',
      },
      {
        src: '/assets/images/veltech-upper-floor-plans.webp',
        alt: 'First-floor and balcony plans showing layered seating, lobbies and circulation',
      },
      {
        src: '/assets/images/veltech-site-ground-plans.webp',
        alt: 'Site and ground-floor plans showing the plaza, food court, parking and auditorium layout',
      },
      {
        src: '/assets/images/veltech-concept-development.webp',
        alt: 'Early roof sketches and digital massing studies of the auditorium',
      },
      {
        src: '/assets/images/veltech-exterior-views.webp',
        alt: 'Exterior renders showing the sweeping roof and the main entrance',
      },
      {
        src: '/assets/images/veltech-aerial-approach.webp',
        alt: 'Aerial and street-level renders of the auditorium and landscaped approach',
      },
      {
        src: '/assets/images/veltech-circulation-study.webp',
        alt: 'Campus diagram showing sun path, airflow, and pedestrian and vehicle routes',
      },
      {
        src: '/assets/images/veltech-site-location.webp',
        alt: 'Aerial map outlining the proposed auditorium site off Chennai Outer Ring Road',
      },
      {
        src: '/assets/images/veltech-zoning-overlay.webp',
        alt: 'Zoning map showing the auditorium, plaza, food court, parking and landscape',
      },
    ],
  },
  {
    id: 'healthcare-interiors',
    category: 'hospital',
    categoryLabel: 'Healthcare Interiors',
    title: 'Healthcare Interiors',
    location: 'South India',
    status: 'Completed · Design Tech Projects',
    summary:
      'Calm, practical clinical spaces: clear bed layouts, medical services built into the walls, and hard-wearing, easy-to-clean finishes, all in a quiet palette that puts patient comfort first.',
    facts: [
      { label: 'Typology', value: 'Hospital' },
      { label: 'Scope', value: 'Healthcare Interiors' },
      { label: 'Practice', value: 'Design Tech Projects' },
    ],
  },
  {
    id: 'aranya-house',
    category: 'residential',
    categoryLabel: 'Concept Residence · Prototype',
    title: 'Aranya House Concept',
    location: 'Chennai Context',
    status: 'Interactive 3D Architectural Prototype',
    summary:
      'A 640 m² two-level concept residence imagined for the Design Tech interactive experience. Deep white concrete frames hold glowing rooms stacked and shifted around a long reflecting pool, oak soffits, honed marble floors, and a cantilevered stair.',
    facts: [
      { label: 'Built-up Area', value: '640 m²' },
      { label: 'Levels', value: '2 Levels · 4.0 m Ceiling' },
      { label: 'Palette', value: 'Concrete · Oak · Marble' },
    ],
    images: [
      {
        src: '/assets/images/render-0.webp',
        alt: 'Axial twilight view of Aranya House across the front reflecting pool',
      },
      {
        src: '/assets/images/render-1.webp',
        alt: 'Oblique exterior view showing cantilevered suite box and stone plinth',
      },
      {
        src: '/assets/images/render-2.webp',
        alt: 'Close-up of white concrete overhang, slatted oak louvers, and warm lighting',
      },
      {
        src: '/assets/images/render-3.webp',
        alt: 'Side flank wall and recessed canopy soffit in daylight-twilight transition',
      },
      {
        src: '/assets/images/render-4.webp',
        alt: 'Aerial view of Aranya House green roof, causeway, and landscape',
      },
    ],
  },
];

const CATEGORY_ENQUIRY_MAP = {
  convention: { type: 'Institutional', practice: 'Design Tech · Architecture' },
  hospital: { type: 'Healthcare', practice: 'Design Tech · Architecture' },
  sacred: { type: 'Religious', practice: 'Design Tech · Architecture' },
  industrial: { type: 'Commercial', practice: 'Design Tech · Architecture' },
  residential: { type: 'Residence', practice: 'Design Tech · Architecture' },
};

const PRACTICE_OVERRIDES = {
  meenakshi: { type: 'Healthcare', practice: 'Design Tech Projects · Interiors' },
  'healthcare-interiors': { type: 'Healthcare', practice: 'Design Tech Projects · Interiors' },
  qualfis: { type: 'Commercial', practice: 'DC Executions · Commercial' },
};

/** Project that opens the portfolio: first in the list and in the page banner. */
const LEAD_PROJECT_ID = 'h-house';

/** Projects shown with 3D models rather than photos of the finished building; listed last. */
const MODEL_PROJECT_IDS = new Set([
  'codissia-convention-hall',
  'krishnagiri-res',
  'veltech-auditorium',
  'institute-for-mental-health-kilpauk',
  'coimbatore-banquet-hall-resort',
  'tranquil-residencia',
  'tfh-arena',
  'lister',
  'qualfis',
  'nandha-convention',
  'aranya-house',
]);

/** All portfolio projects with normalized metadata and images: photographed buildings, then models. */
export function getAllPortfolioEntries() {
  const caseById = new Map(CASE_STUDIES.filter((cs) => cs.id).map((cs) => [cs.id, cs]));
  const archive = [...FEATURED_PROJECTS, ...EXTRA_PROJECT_ENTRIES];
  const recentIds = [
    'krishnagiri-res',
    'veltech-auditorium',
    'dindigul-residence',
    'institute-for-mental-health-kilpauk',
    'cri-pumps-factory-chinnavedampatti',
    'coimbatore-banquet-hall-resort',
    'kamakshi',
    'tranquil-residencia',
    'codissia',
  ];
  const entries = [
    ...RECENT_PROJECTS,
    ...recentIds.flatMap((id) => archive.filter((project) => project.id === id)),
    ...archive.filter(({ id }) => !recentIds.includes(id)),
  ];
  const combined = [
    ...entries.filter(({ id }) => id === LEAD_PROJECT_ID),
    ...entries.filter(({ id }) => id !== LEAD_PROJECT_ID && !MODEL_PROJECT_IDS.has(id)),
    ...entries.filter(({ id }) => MODEL_PROJECT_IDS.has(id)),
  ];

  return combined.map((entry, idx) => {
    const cs = caseById.get(entry.id);
    const images = entry.images || cs?.images || PROJECT_PHOTOS[entry.id] || [];
    const enquiry = PRACTICE_OVERRIDES[entry.id] ||
      CATEGORY_ENQUIRY_MAP[entry.category] || {
        type: 'Other',
        practice: 'Design Tech · Architecture',
      };
    return {
      ...entry,
      indexLabel: String(idx + 1).padStart(2, '0'),
      images,
      caseStudyNum: cs?.num || null,
      caseStudyMeta: cs?.meta || null,
      enquiryType: enquiry.type,
      practiceScope: enquiry.practice,
    };
  });
}

/** Look up a single project entry by slug id along with previous and next entries. */
export function getProjectById(id) {
  const entries = getAllPortfolioEntries();
  const idx = entries.findIndex((item) => item.id === id);
  const currentIdx = idx >= 0 ? idx : entries.findIndex(({ id }) => id === FEATURED_PROJECTS[0].id);
  return {
    project: entries[currentIdx],
    prev: entries[(currentIdx - 1 + entries.length) % entries.length],
    next: entries[(currentIdx + 1) % entries.length],
    total: entries.length,
  };
}

export function getHomeWorks() {
  return HOME_PICKS.map((pick, i) => {
    const { project } = getProjectById(pick.id);
    return {
      ...pick,
      num: String(i + 1).padStart(2, '0'),
      title: project.title,
      images: pick.images.map((name) =>
        project.images.find(({ src }) => src.endsWith(`/${name}.webp`)),
      ),
    };
  });
}
