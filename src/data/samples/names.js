/**
 * data/samples/names.js: every sample of the site (EVERY_SAMPLE, data/sampleSettlements.js) by its id, its name, its size and its `slug`: the name of its files here and
 * its address in the Gallery, /gallery/<slug>. For whoever needs no more of it than that: a page with a "Visit", the site map, the card of a shared link.
 * WRITTEN BY scripts/sample-words.mjs. @enforced-by tests/data/sampleWords.test.js
 */
export const SAMPLE_NAMES = Object.freeze([
  { id: 'sample-cnocby', name: 'Cnocby', tier: 'village', slug: 'cnocby' },
  { id: 'sample-mossgate', name: 'Mossgate', tier: 'town', slug: 'mossgate' },
  { id: 'sample-blackcrag', name: 'Black Crag', tier: 'city', slug: 'black-crag' },
  { id: 'sample-falkenbrook', name: 'Falkenbrook', tier: 'village', slug: 'falkenbrook' },
]);
