/**
 * domain/region/edgeId.js: how a link between two settlements is named. A leaf that imports nothing: `graph.js` (the campaign's map, which
 * re-exports both) and `domain/events/canonRelationshipLinkage.js` (which the first page loads) name a link through it, so the first page
 * does not load the map to name one. @guarded-by tests/build/vendorPdfLazy.test.js (the first page's weight).
 */

/** @param {unknown} value */
export function stablePart(value) {
  return String(value || 'unknown')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80) || 'unknown';
}

/**
 * @param {unknown} from
 * @param {unknown} to
 */
export function edgeIdFor(from, to) {
  return `edge.${stablePart(from)}.${stablePart(to)}`;
}
