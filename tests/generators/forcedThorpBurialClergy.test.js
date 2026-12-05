// @vitest-environment node
/**
 * forcedThorpBurialClergy.test.js — FORCED-A (1) (the chair's ruling of 2026-12-05 on the owner's question about forced
 * houses): THE THORP BURIAL GROUND SAYS NO CLERGY IS NEAR ONLY WHERE NO HOUSE OF WORSHIP STANDS. Its three "no clergy" lines
 * (`data/institutionDescVariants.js :: DESC_VARIANT_SIBLINGS`, W2-FIX-DATA-5's family) excluded only `church access`, so beside
 * a Parish church or a Monastery the user forced into a thorp they still said no clergy lives near enough to speak. Each now
 * also excludes `church` (the faith reading's `hasChurch`: a cathedral, a parish church, a monastery or friary, a temple or a
 * chapel; never a shrine and never "Access to parish church"), and its twin drops its `needs` (it needed `church access`,
 * which a standing church makes false, so nothing was admitted and the stored line was kept): the twin is reached only where
 * its original is refused, and in both cases a priest can say the words. MEASURED BEFORE BUILDING (the chair's gate): 0 births move on ACCEPT A's Create 600, the golden master's
 * 525, the espionage fence's 360 and the hook corpus's 60 (no natural thorp holds such a house).
 * On FAITH's two forced seeds (DEFAULT_CONFIG, a thorp, one house required).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import { DESC_VARIANT_SIBLINGS } from '../../src/data/institutionDescVariants.js';
import { institutionDescShown } from '../../src/domain/display/institutionDescShown.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';

/** The shelf a house stands on, at the first tier that holds it. @param {string} name */
const shelfOf = (name) => {
  for (const tier of Object.values(/** @type {any} */ (institutionalCatalog))) for (const [shelf, v] of Object.entries(tier)) if (v && /** @type {any} */ (v)[name]) return shelf;
  return null;
};
/** A thorp born with one house required. @param {string} seed @param {string} name */
const forcedThorp = (seed, name) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'thorp',
  _institutionToggles: { [`thorp::${shelfOf(name)}::${name}`]: { require: true } } }), null, { seed, customContent: {} });
const NO_CLERGY = /No clergy (?:lives|is) near enough|because there is nobody else to say them/;
/** The three sets' twins (a priest says the words when one can be brought). */
const TWINS = Object.values(DESC_VARIANT_SIBLINGS).filter((set) => NO_CLERGY.test(String(set[0]?.text))).map((set) => set[set.length - 1].text);
const burialOf = (/** @type {any} */ s) => (s.institutions || []).find((/** @type {any} */ i) => /burial ground/i.test(String(i.name)));

/** @type {Record<string, any>} */ const T = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  T.niederbach = forcedThorp('forced-up-thorp-129', 'Monastery or friary');
  T.innisfell = forcedThorp('forced-up-thorp-65', 'Parish church');
}, 300000);

describe('FORCED-A (1): a forced house of worship stands, and the thorp\'s burial ground does not say no clergy is near', () => {
  it('THE DECLARATION: each of the three "no clergy" lines excludes a church as well as church access; its one twin declares nothing', () => {
    const sets = Object.values(DESC_VARIANT_SIBLINGS).filter((set) => NO_CLERGY.test(String(set[0]?.text)));
    expect(sets.length).toBe(3);
    for (const set of sets) {
      expect(set[0].excludes, set[0].text).toEqual(['church access', 'church']);
      // one twin, declaring nothing: reached only where its original is refused
      expect(set.slice(1).map((row) => [row.twinOf === set[0].text, row.needs ?? null, row.excludes ?? null]), set[0].text).toEqual([[true, null, null]]);
    }
  });
  for (const [key, house] of /** @type {Array<[string, string]>} */ ([['niederbach', 'Monastery or friary'], ['innisfell', 'Parish church']])) {
    it(`${key}: the forced ${house} stands, and the burial ground PRINTS its twin, not "no clergy", on the owner's page and the players'`, () => {
      const s = T[key];
      expect(s.institutions.some((/** @type {any} */ i) => i.name === house), `anti-vacuity: the force was honoured (${house})`).toBe(true);
      const burial = burialOf(s);
      expect(burial, 'anti-vacuity: the thorp holds its burial ground').toBeTruthy();
      // the forced thorp's own birth now draws the twin (only a FORCED house of worship moves a line: 0 natural births move),
      // and the page prints it, the owner's on the record and the players' on the floor (domain/display/institutionDescShown.js)
      expect(TWINS, String(burial.desc)).toContain(String(burial.desc).trim());
      const served = projectShareVeil(toPublicSafe(s), writeShareVeil(null, []));
      for (const [audience, record, house_] of /** @type {Array<['owner' | 'reader', any, any]>} */ ([['owner', s, burial], ['reader', served, burialOf(served)]])) {
        const shown = institutionDescShown(house_, record, { audience });
        expect(TWINS, `${audience}: ${shown}`).toContain(shown);
        expect(NO_CLERGY.test(shown), `${audience}: ${shown}`).toBe(false); // anchored: the line above asserts the same line is the twin
      }
    });
  }
});
