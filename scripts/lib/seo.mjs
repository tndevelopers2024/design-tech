/** Length targets from the web development standards checklist (section 4). */
export const TITLE_RANGE = [50, 60];
export const DESCRIPTION_RANGE = [140, 160];

const BRAND_SUFFIX = ' | Design Tech';

/** Hand-written titles for projects whose names are too long or too short for the pattern. */
const TITLE_OVERRIDES = {
  'coimbatore-banquet-hall-resort': 'Banquet Hall and Resort in Coimbatore | Design Tech',
  'h-house': 'H-House Estate Residence, Kelambakkam | Design Tech',
  'healthcare-interiors': 'Hospital & Healthcare Interiors, South India | Design Tech',
  'nandha-convention': 'Nandha, Agasthiya & Veltech Auditoria | Design Tech',
  qualfis: 'Qualfis Food Office Interiors, South India | Design Tech',
  'tranquil-residencia': 'Tranquil Residencia Senior Living, Malaysia | Design Tech',
};

const inRange = (text, [min, max]) => text.length >= min && text.length <= max;

/** Return a readable problem description, or null when the text length is within range. */
export function checkLength(label, text, range) {
  if (inRange(text, range)) return null;
  return `${label} is ${text.length} characters (target ${range[0]}–${range[1]}): "${text}"`;
}

/** First candidate whose length is within range; otherwise the longest one that still fits. */
function pickCandidate(candidates, [min, max]) {
  const unique = [...new Set(candidates.filter(Boolean))];
  return (
    unique.find((text) => inRange(text, [min, max])) ||
    unique.filter((text) => text.length <= max).sort((a, b) => b.length - a.length)[0] ||
    unique.sort((a, b) => a.length - b.length)[0]
  );
}

/** A 50–60 character title with the brand at the end. */
export function projectTitle(project) {
  if (TITLE_OVERRIDES[project.id]) return TITLE_OVERRIDES[project.id];
  const place = project.location.split(/[,(&]/)[0].trim();
  const city = project.location.split(',').at(-1).trim();
  return pickCandidate(
    [
      `${project.title}${BRAND_SUFFIX}`,
      `${project.title}, ${place}${BRAND_SUFFIX}`,
      `${project.title}, ${city}${BRAND_SUFFIX}`,
      `${project.title}, ${project.location}${BRAND_SUFFIX}`,
      `${project.title} in ${city}${BRAND_SUFFIX}`,
      `${project.title} · ${project.categoryLabel}${BRAND_SUFFIX}`,
    ],
    TITLE_RANGE,
  );
}

/** Split prose into sentences without breaking abbreviations such as "sq.ft" or "St.". */
function splitSentences(text) {
  return text.split(/(?<=[\p{L}\p{N}’']{3,}[.!?])\s+(?=[\p{Lu}\p{N}“‘"])/u);
}

function trimToWords(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:–—-]+$/u, '')}…`;
}

/** A 140–160 character description built from the project summary. */
export function projectDescription(project) {
  const range = DESCRIPTION_RANGE;
  const [min, max] = range;
  const summary = project.summary.replace(/\s+/g, ' ').trim();
  if (inRange(summary, range)) return summary;

  if (summary.length > max) {
    let text = '';
    for (const sentence of splitSentences(summary)) {
      const next = `${text} ${sentence}`.trim();
      if (next.length > max) break;
      text = next;
    }
    return text.length >= min ? text : trimToWords(summary, max);
  }

  return pickCandidate(
    [
      `${summary} ${project.categoryLabel} by Design Tech, architects in Chennai.`,
      `${summary} A Design Tech project in ${project.location}.`,
      `${summary} Designed by Design Tech, architects in Chennai.`,
      `${summary} Design Tech, Chennai.`,
    ],
    range,
  );
}
