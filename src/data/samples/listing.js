/**
 * data/samples/listing.js: WHAT THE GALLERY SHOWS OF EACH EXAMPLE OF THE SITE (SAMPLE WORDS I, 2026-12-25), by its address there. One place for its words:
 * the staff's press writes them to the settlement it shares (lib/samplesInGallery.js), the page drawn without the server's row wears them
 * (lib/sampleDossier.js), and so does the card of a link to it (api/_galleryMeta.js).
 *
 *   summary      one line for the Gallery's list, at most 160 signs, plain text
 *   description  the page "Description" of the settlement, as the Gallery keeps one (`<p>`, `<em>`, `<strong>`, lists)
 *   tags         at most ten, a few words each; the Gallery keeps them in small letters
 *   picture      the address of a picture of its own; empty, the painting of its size stands, as for every settlement without one
 *   pictureAlt   what that picture shows
 *
 * EVERY CLAUSE IS TRUE OF THE RECORD beside this file. These are the words of the example's card (data/sampleSettlements.js), held by
 * tests/data/foundingWorldBones.test.js; whoever writes others here reads the record first. @enforced-by tests/data/sampleListing.test.js
 */
/** @typedef {{ summary: string, description: string, tags: readonly string[], picture: string, pictureAlt: string }} Listing */

/** @type {Readonly<Record<string, Listing>>} */
export const SAMPLE_LISTING = Object.freeze({
  cnocby: {
    summary: 'A mountain village on a through road. The good timber was cut faster than it could grow back, and the village lives by its farms, common grazing and mill.',
    description: '<p>A mountain village on a through road. The good timber was cut faster than it could grow back, and the village lives by its farms, common grazing and mill.</p>',
    tags: ['mountain road', 'exhausted timber', 'farms and grazing'],
    picture: '',
    pictureAlt: '',
  },
  mossgate: {
    summary: 'The merchants and the church hold power in this harbour town. It has docks and a harbour master, and all its iron comes from elsewhere.',
    description: '<p>The merchants and the church hold power in this harbour town. It has docks and a harbour master, and all its iron comes from elsewhere.</p>',
    tags: ['coastal trade', 'merchants and church', 'imported iron'],
    picture: '',
    pictureAlt: '',
  },
  'black-crag': {
    summary: 'A mountain city at a crossroads, where the merchants are a power and the iron mines are worked out.',
    description: '<p>A mountain city at a crossroads, where the merchants are a power and the iron mines are worked out.</p>',
    tags: ['crossroads', 'merchant power', 'exhausted iron'],
    picture: '',
    pictureAlt: '',
  },
  // THE FILM'S VILLAGE (2026-12-26). FOR THE CHAIR TO LOOK AT: it has no card, so these words are its own, first set down when it was chosen.
  falkenbrook: {
    summary: 'A forest village with a toll bridge, where the alehouse keeper rules. Someone here has sold the place out, and every family wonders who it was.',
    description: '<p>A forest village with a toll bridge, where the alehouse keeper rules. Someone here has sold the place out, and every family wonders who it was.</p>',
    tags: ['toll bridge', 'alehouse keeper', 'recent betrayal'],
    picture: '',
    pictureAlt: '',
  },
});
