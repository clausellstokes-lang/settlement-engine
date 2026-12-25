/**
 * data/samples/names.js: every sample of the site (EVERY_SAMPLE, data/sampleSettlements.js) by its id, its name and the name of its files here, for whoever
 * needs no more of it: the home page asks which rows of the Gallery are the site's own without fetching the samples' whole table.
 * WRITTEN BY scripts/sample-words.mjs. @enforced-by tests/data/sampleWords.test.js
 */
export const SAMPLE_NAMES = Object.freeze([
  { id: 'sample-cnocby', name: 'Cnocby', slug: 'cnocby' },
  { id: 'sample-mossgate', name: 'Mossgate', slug: 'mossgate' },
  { id: 'sample-blackcrag', name: 'Black Crag', slug: 'black-crag' },
]);
