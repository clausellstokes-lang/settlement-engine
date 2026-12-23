/**
 * samplePages.js: the address of a finished example, from its card's name.
 *
 * Every card of src/data/sampleSettlements.js has one page to read, `/samples/<slug>`; the slug is the
 * card's name in small letters with hyphens. The router's own pattern (lib/routes.js) names the same three,
 * and tests/lib/samplePages.test.js holds the two and the data files together.
 *
 * @module lib/samplePages
 */

/** @param {{ name?: string } | null | undefined} sample @returns {string} */
export function sampleSlug(sample) {
  return String(sample?.name ?? '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

/** @param {{ name?: string } | null | undefined} sample @returns {string} */
export const samplePath = (sample) => `/samples/${sampleSlug(sample)}`;
