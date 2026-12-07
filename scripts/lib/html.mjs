const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape text for an HTML text node or a double-quoted attribute. */
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ESCAPES[char]);
}

/** Join template parts, dropping empty values so optional blocks leave no blank lines. */
export function lines(...parts) {
  return parts
    .flat()
    .filter((part) => part !== null && part !== undefined && part !== false && part !== '')
    .join('\n');
}

/** Serialise structured data for a JSON-LD script block (no "</script>" can appear in it). */
export function jsonLd(data) {
  const json = JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">\n${json}\n</script>`;
}
