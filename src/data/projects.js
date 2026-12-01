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
    body: 'Stepped hillside farmhouse framing river and mountain views with natural cross-ventilation.',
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
    id: 'veltech-auditorium',
    num: '02',
    title: 'Veltech University Auditorium',
    meta: [
      ['Typology', 'Institutional · Auditorium'],
      ['Location', 'Avadi, Chennai'],
      ['Stage', 'Concept, massing & master plan (7.2 Acres · 21,558 Sq.ft)'],
    ],
    body: 'Fan-shaped campus hall with a sweeping tensile roof, plaza, and open-air water theatre.',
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
    id: 'healthcare-interiors',
    num: '03',
    title: 'Healthcare Interiors',
    meta: [
      ['Typology', 'Hospital'],
      ['Scope', 'Healthcare interiors'],
      ['Sector', 'Healthcare'],
    ],
    body: 'Calm clinical wards integrating medical services, clear bed layouts, and durable finishes.',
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
    image: 'assets/images/service-architecture.jpg',
    alt: 'Cantilevered architectural scale model with brass drafting instruments in studio light',
  },
  {
    index: '02',
    title: 'Interior Design',
    description: 'Bespoke spatial planning, joinery, and finishes.',
    image: 'assets/images/service-interiors.jpg',
    alt: 'Contemporary living room interior with ribbed oak ceiling, travertine floor, and sculpted brass pendant',
  },
  {
    index: '03',
    title: 'Project Management',
    description: 'Schedule, cost, and site execution control.',
    image: 'assets/images/service-pm.jpg',
    alt: 'Architectural project management desk with rolled blueprints, schedule charts, brass ruler, and stone samples',
  },
  {
    index: '04',
    title: 'Construction',
    description: 'Turnkey civil and interior build delivery.',
    image: 'assets/images/service-construction.jpg',
    alt: 'Contemporary concrete and steel building construction illuminated at twilight',
  },
  {
    index: '05',
    title: 'Renovation',
    description: 'Adaptive reuse preserving structure and light.',
    image: 'assets/images/service-renovation.jpg',
    alt: 'Adaptive courtyard renovation blending carved heritage timber and brick with steel-framed glass',
  },
  {
    index: '06',
    title: 'Consultancy',
    description: 'Advisory across structural and MEP planning.',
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

export const ENQUIRY_TYPES = [
  'Residence',
  'Interiors',
  'Institutional',
  'Commercial',
  'Religious',
  'Healthcare',
  'Other',
];

const EXTRA_PROJECT_ENTRIES = [
  {
    id: 'veltech-auditorium',
    category: 'convention',
    categoryLabel: 'Institutional · Auditorium',
    title: 'Veltech University Auditorium',
    location: 'Avadi, Chennai',
    status: 'Concept, Massing & Master Plan',
    summary:
      'A campus auditorium off the Chennai Outer Ring Road. Hand sketches of a tensile, sweeping roof grew into a sculpted massing over a fan-shaped hall, with a plaza, drop-off, food court and an open-air theatre around a water body arranged in the master plan.',
    facts: [
      { label: 'Site Area', value: '7.2 Acres' },
      { label: 'Built-up Area', value: '21,558 Sq.ft' },
      { label: 'Stage', value: 'Concept, Massing & Master Plan' },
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
    badge: '3D Walkthrough',
    summary:
      'A 640 m² two-level concept residence imagined for the Design Tech interactive experience. Deep white concrete frames hold glowing rooms stacked and shifted around a long reflecting pool, oak soffits, honed marble floors, and a cantilevered stair.',
    facts: [
      { label: 'Built-up Area', value: '640 m²' },
      { label: 'Levels', value: '2 Levels · 4.0 m Ceiling' },
      { label: 'Palette', value: 'Concrete · Oak · Marble' },
    ],
    images: [
      { src: 'assets/images/render-0.jpg', alt: 'Axial twilight view of Aranya House across the front reflecting pool' },
      { src: 'assets/images/render-1.jpg', alt: 'Oblique exterior view showing cantilevered suite box and stone plinth' },
      { src: 'assets/images/render-2.jpg', alt: 'Close-up of white concrete overhang, slatted oak louvers, and warm lighting' },
      { src: 'assets/images/render-3.jpg', alt: 'Side flank wall and recessed canopy soffit in daylight-twilight transition' },
      { src: 'assets/images/render-4.jpg', alt: 'Aerial view of Aranya House green roof, causeway, and landscape' },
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

/** Return all portfolio commissions and case studies with normalized metadata and images. */
export function getAllPortfolioEntries() {
  const caseById = new Map(CASE_STUDIES.filter((cs) => cs.id).map((cs) => [cs.id, cs]));
  const combined = [...FEATURED_PROJECTS, ...EXTRA_PROJECT_ENTRIES];

  return combined.map((entry, idx) => {
    const cs = caseById.get(entry.id);
    const images = entry.images || cs?.images || [];
    const enquiry = PRACTICE_OVERRIDES[entry.id] || CATEGORY_ENQUIRY_MAP[entry.category] || {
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
  const currentIdx = idx >= 0 ? idx : 0;
  return {
    project: entries[currentIdx],
    prev: entries[(currentIdx - 1 + entries.length) % entries.length],
    next: entries[(currentIdx + 1) % entries.length],
    total: entries.length,
  };
}
