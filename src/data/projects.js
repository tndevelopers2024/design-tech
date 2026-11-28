export const CASE_STUDIES = [
  {
    num: '01',
    title: 'Krishnagiri Residence',
    meta: [
      ['Typology', 'Farmhouse retreat'],
      ['Location', 'Krishnagiri, Tamil Nadu'],
      ['Scope', 'Architecture'],
    ],
    body: 'A farmhouse on naturally contoured, hilly ground that falls gently to a river. The plan steps with the terrain to frame uninterrupted views of hills, farmland and water, while the design works with the slope — tiered forms, natural drainage, retained edges and cooler air moving through the site — to build strong indoor–outdoor relationships.',
    images: [
      {
        src: 'assets/images/krishnagiri-aerial.jpg',
        alt: 'Aerial render of the Krishnagiri Residence among trees, with tiled courtyard and terracotta roofs',
        main: true,
      },
      {
        src: 'assets/images/krishnagiri-site.jpg',
        alt: 'Site plan of the Krishnagiri Residence beside the river with a 6 m approach road',
      },
    ],
  },
  {
    num: '02',
    title: 'Veltech University Auditorium',
    meta: [
      ['Typology', 'Institutional · Auditorium'],
      ['Location', 'Avadi, Chennai'],
      ['Stage', 'Concept, massing & master plan (7.2 Acres · 21,558 Sq.ft)'],
    ],
    body: 'A campus auditorium off the Chennai Outer Ring Road. Hand sketches of a tensile, sweeping roof grew into a sculpted massing over a fan-shaped hall, with a plaza, drop-off, food court and an open-air theatre around a water body arranged in the master plan.',
    images: [
      {
        src: 'assets/images/veltech-concept.jpg',
        alt: 'Concept sketches and massing models for the Veltech University Auditorium',
        main: true,
      },
      {
        src: 'assets/images/veltech-siteplan.jpg',
        alt: 'Site plan and ground floor plan of the Veltech University Auditorium',
      },
      {
        src: 'assets/images/veltech-masterplan.jpg',
        alt: 'Master plan and zoning on an aerial view of the Veltech campus, Avadi',
      },
    ],
  },
  {
    num: '03',
    title: 'Healthcare Interiors',
    meta: [
      ['Typology', 'Hospital'],
      ['Scope', 'Healthcare interiors'],
      ['Sector', 'Healthcare'],
    ],
    body: 'Calm, practical clinical spaces: clear bed layouts, medical services built into the walls, and hard-wearing, easy-to-clean finishes, all in a quiet palette that puts patient comfort first.',
    wide: true,
    images: [
      {
        src: 'assets/images/healthcare-interior.jpg',
        alt: 'A hospital ward interior by Design Tech Projects',
        main: true,
      },
    ],
  },
];

export const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Listen',
    description: 'Your brief, site and ambitions — the vision every space starts with.',
  },
  {
    num: '02',
    title: 'Design',
    description: 'Concepts, massing and detailed design, tested against budget and climate.',
  },
  {
    num: '03',
    title: 'Coordinate',
    description: 'The right consultants, drawings and approvals, brought together.',
  },
  {
    num: '04',
    title: 'Build',
    description: 'Construction and interiors managed through to handover.',
  },
];

export const SERVICES = [
  {
    index: '01',
    title: 'Architecture',
    description: 'Crafting visionary and functional designs that transcend spaces.',
    image: 'assets/images/service-architecture.jpg',
    alt: 'Cantilevered architectural scale model with brass drafting instruments in studio light',
  },
  {
    index: '02',
    title: 'Interior Design',
    description: 'Elevating interiors with creative flair and personalized aesthetics.',
    image: 'assets/images/service-interiors.jpg',
    alt: 'Contemporary living room interior with ribbed oak ceiling, travertine floor, and sculpted brass pendant',
  },
  {
    index: '03',
    title: 'Project Management',
    description: 'Navigating projects with precision, ensuring timelines and budgets are met seamlessly.',
    image: 'assets/images/service-pm.jpg',
    alt: 'Architectural project management desk with rolled blueprints, schedule charts, brass ruler, and stone samples',
  },
  {
    index: '04',
    title: 'Construction',
    description: 'Building dreams into reality with quality craftsmanship and attention to detail.',
    image: 'assets/images/service-construction.jpg',
    alt: 'Contemporary concrete and steel building construction illuminated at twilight',
  },
  {
    index: '05',
    title: 'Renovation',
    description: 'Transforming spaces with a blend of modernity and preservation, revitalizing the old into the new.',
    image: 'assets/images/service-renovation.jpg',
    alt: 'Adaptive courtyard renovation blending carved heritage timber and brick with steel-framed glass',
  },
  {
    index: '06',
    title: 'Consultancy',
    description: 'Providing expert guidance, leveraging industry insights for informed decision-making in the realm of architecture and design.',
    image: 'assets/images/service-consultancy.jpg',
    alt: 'Architectural consultancy material palette with travertine, slate, walnut, brass hardware, and drawings',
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

export const FEATURED_PROJECTS = [
  {
    id: 'codissia',
    category: 'convention',
    categoryLabel: 'Convention & Exhibition',
    title: 'CODISSIA Trade Fair Complex',
    location: 'Coimbatore, Tamil Nadu',
    status: 'Phase I Completed (Jan 2000) · Phase II Ongoing',
    badge: 'Limca Book of Records',
    summary:
      'Anchored along a central axis with common amenities equidistant to the halls, the pillar-free exhibition hall entered the Limca Book of Records (2007) for structural span and daylight integration.',
    facts: [
      { label: 'Land Area', value: '53 Acres' },
      { label: 'Built-up (Phase I & II)', value: '2 Lakhs Sq.ft each' },
      { label: 'Master Plan', value: '5 Lakhs Sq.ft' },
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
    status: 'Completed',
    summary:
      'A 500-bed Phase I trauma, cardiac, paediatric, and cancer-care complex paired with a 430-bed Phase II wing oriented on a north–south axis. A 15m landscaped courtyard delivers stack-effect cooling and 7m natural light penetration, cutting artificial lighting energy costs by 40%.',
    facts: [
      { label: 'Phase II Built-up', value: '22,054 Sq.m (G+3)' },
      { label: 'Capacity', value: '500 Beds (Ph I) · 430 Beds (Ph II)' },
      { label: 'Energy Savings', value: '40% via Courtyard Stack Effect' },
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
      'Portfolio of large-format auditoria and exhibition centres including Nandha Auditorium (37,920 sq.ft, Erode), Tex-Valley (2 Lakhs sq.ft on 5.5 acres), SIDCO Guindy (52,420 sq.ft), Veltech Auditorium (21,558 sq.ft on 7.2 acres), and India Habitat Centre (New Delhi).',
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
    title: 'Courtyard Residence & Coimbatore / Dindigul Homes',
    location: 'Madipakkam (Chennai), Coimbatore & Dindigul',
    status: 'Completed (2024)',
    summary:
      'A climate-responsive courtyard residence in Madipakkam alongside bespoke private homes and renovations—including the CRI Pumps Residence and ATT Colony Renovation in Coimbatore and Dindigul Residence.',
    facts: [
      { label: 'Madipakkam Plot', value: '2,800 Sq.ft' },
      { label: 'Built-up Area', value: '4,560 Sq.ft' },
      { label: 'Completion', value: '2024' },
    ],
  },
];

export const TESTIMONIAL_HIGHLIGHTS = [
  {
    num: '01',
    sector: 'Convention & Exhibition',
    badge: 'Limca Book of Records · 2007',
    highlight:
      'Pillar-free structural span and natural daylight integration across Phase I, anchored along a central equidistant amenities axis for a 53-acre master plan.',
    detail:
      'Two Lakhs Sq.ft per phase across completed Phase I (Jan 2000) and ongoing Phase II expansion.',
    client: 'CODISSIA Trade Fair Complex',
    meta: 'Coimbatore, Tamil Nadu · 53 Acres',
  },
  {
    num: '02',
    sector: 'Healthcare · Super Speciality',
    badge: '40% Daylight Energy Savings',
    highlight:
      'A 15m landscaped stack-effect courtyard delivers 7m natural light penetration across a 930-bed multi-phase clinical campus.',
    detail:
      'Expanded from a 500-bed Phase I complex to include a 430-bed, 22,054 Sq.m G+3 Phase II wing oriented north–south.',
    client: 'Dr. Kamakshi Memorial Hospital',
    meta: 'Pallikaranai, Chennai · 930 Total Beds',
  },
  {
    num: '03',
    sector: 'Industrial Campuses',
    badge: 'Units 1 & 2 Repeat Mandate',
    highlight:
      'Twin industrial manufacturing estates entrusted from site master planning through factory architecture and daylight-first worker interiors.',
    detail:
      'Combined 3.5 Lakhs Sq.ft built-up across 22 acres in Keeranatham and Kurumpapalayam (Completed 2003–2004).',
    client: 'Ransar Industries / CRI Pumps',
    meta: 'Coimbatore, Tamil Nadu · 22 Acres',
  },
  {
    num: '04',
    sector: 'Healthcare Engineering',
    badge: 'Post-Tension Structural Solution',
    highlight:
      'Overcame tight floor-height limits with post-tension slabs to create clean, column-free ICU, twin OTs, wards, and diagnostics.',
    detail:
      'Clean clinical service routing integrated within an 18,000 Sq.ft Stilt + 4 floor urban hospital footprint.',
    client: 'Lakshmi Sundaravadanan Hospital',
    meta: 'Poonamallee High Rd, Chennai · 100 Beds',
  },
  {
    num: '05',
    sector: 'Sacred Architecture',
    badge: 'Completed · ₹51 Lakhs Budget',
    highlight:
      'Three nested parabolic concrete shells aligned along a red-marble Eucharist axis over a cascading water court and stained glass glow.',
    detail:
      'Delivered as a self-contained sanctuary commission on a 39,320 Sq.ft site in Chengalpet (Jan 2016).',
    client: 'St. Joseph’s Chapel & Grotto',
    meta: 'Chengalpet, Tamil Nadu · 39,320 Sq.ft',
  },
  {
    num: '06',
    sector: 'Commercial Design & Build',
    badge: 'DC Executions · Turnkey Build',
    highlight:
      'Brand-aligned corporate and commercial interiors delivered seamlessly from space planning through hands-on on-site execution.',
    detail:
      'Single-point design development and turnkey site delivery co-led by Design Tech Projects and DC Executions.',
    client: 'Qualfis Food · South Zone',
    meta: 'South India · Turnkey Interior Execution',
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
