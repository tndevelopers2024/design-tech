export const ARCHITECTURAL_PLATES = [
  {
    src: '/assets/images/plate-pavilion.webp',
    caption: 'Studio vision piece',
    line: 'A pavilion of stone, concrete and light',
  },
];

/**
 * Completed buildings shown below the homepage walkthrough, in order. `image` is a photo of that project in
 * assets/images; `title` and `location` override the project's own when set. To swap a
 * photo or a building, edit this list and run `npm run generate`.
 */
export const HOME_SLIDES = [
  { id: 'st-joseph', image: 'st-joseph-1', location: 'Chengalpet, Tamil Nadu' },
  { id: 'codissia', image: 'codissia-trade-fair-pyramid-entrance' },
  { id: 'kamakshi', image: 'kamakshi-exterior-night', title: 'Dr. Kamakshi Memorial Hospital' },
  {
    id: 'madipakkam-courtyard',
    image: 'madipakkam-courtyard-3',
    title: 'Private Residence',
    location: 'Chennai & Coimbatore',
  },
];

export const TYPOLOGIES = [
  ['Independent Houses', 'Custom villas and courtyard residences crafted for climate and terrain.', 'Residential'],
  ['Convention & Exhibition', 'Column-free exhibition halls and large-span convention complexes.', 'Civic · Commercial'],
  ['Auditoria', 'Performance and assembly halls tuned for acoustics and sightlines.', 'Cultural'],
  ['Indoor Stadium', 'Long-span athletic arenas and spectator facilities.', 'Sport'],
  ['Schools & Colleges', 'Institutional buildings and cohesive campus master plans.', 'Institutional'],
  ['Churches & Temples', 'Sacred spaces shaped by natural light, water, and acoustics.', 'Religious'],
  ['Hospitals', 'Super-speciality hospitals designed for daylight and clinical flow.', 'Healthcare'],
  ['Commercial & Industrial', 'Offices, factories, and turnkey workplaces built for efficiency.', 'Workplace · Industrial'],
  ['Crematorium', 'Civic sanctuaries composed with landscape restraint and ventilation.', 'Civic'],
  ['Product & Master Plans', 'From 1:1 bespoke furniture detailing to 53-acre campus plans.', 'Object · Masterplan'],
];

/** Practice options in the enquiry form ("Not sure" lets the studio decide). */
export const PRACTICE_SCOPES = ['Architecture', 'Interiors', 'Commercial', 'Not sure'];

/** Walkthrough chapters: scroll position (camera key), number and name shown in the rail. */
export const CHAPTERS = [
  [0, '01', 'Exterior'],
  [5.5, '02', 'Interior'],
  [10.5, '03', 'Upper Suite'],
  [14.5, '04', 'Overview'],
];
