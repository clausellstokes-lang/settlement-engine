/**
 * round2AfterPlace.test.js: A PLACE THAT CHANGED UNDER ITS HOUSES (docs/chair/2026-12-25/round-2/after.md, classes 8 and 9).
 *   8  the water does the hauling only where a house stands that boats use;
 *   9  a house kept in a place too small for it stands by its maker's choice, and Outlook says so; many are named in one row, the sentence once.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { byDesignItemsOf } from '../../../src/domain/display/validationOnPage.js';
import { choicesShown } from '../../../src/domain/display/outlookShown.js';
import { institutionSizes } from '../../../src/domain/townEdit/institutionSizes.js';
import { INSTITUTION_TIERS } from '../../../src/data/institutionalCatalog.js';
import { CHANGES, SIZES, changedBy, forged, loadForge } from '../../helpers/changedSettlements.js';

const rank = (/** @type {string} */ size) => INSTITUTION_TIERS.indexOf(/** @type {any} */ (size));
const HAULS = /current does most of the hauling|carries what the fields produce/;
const BOATS = /landing|ferry|boatyard|boat house|shipyard|barge|dock|wharf|harbour/i;
beforeAll(async () => { await loadForge(); });

test('the water does the hauling only where boats land, at a birth and after the land has changed', () => {
  let hauled = 0;
  for (let i = 0; i < 60; i += 1) {
    const s = forged(`round2-river-${i}`, SIZES[i % SIZES.length], null, i % 2 ? { terrainOverride: 'riverside', tradeRouteAccess: 'river' } : {});
    const towns = i % 2 ? [s] : [changedBy(s, { kind: 'change-place', terrain: 'riverside', route: 'river', resources: 'land' })];
    for (const t of towns.filter(Boolean)) {
      if (!HAULS.test([t.settlementReason].flat().join(' '))) continue;
      hauled += 1;
      expect(t.institutions.some((/** @type {any} */ h) => BOATS.test(h.name) && !/airship/i.test(h.name)), `settlement ${i}: ${[t.settlementReason].flat()[0]}`).toBe(true);
    }
  }
  expect(hauled).toBeGreaterThan(2);
}, 120000);

describe('houses kept in a place too small for them', () => {
  test('each is marked as its maker’s choice, and Outlook names it', () => {
    let kept = 0;
    for (let i = 0; i < 24; i += 1) {
      const s = forged(`round2-smaller-${i}`, SIZES[2 + (i % 4)]);
      const small = changedBy(s, CHANGES.smaller(s, i));
      const above = small.institutions.filter((/** @type {any} */ h) => { const sizes = institutionSizes(h.name); const was = s.institutions.find((/** @type {any} */ x) => x.name === h.name); return sizes && was && rank(sizes.smallest) > rank(small.tier) && rank(sizes.smallest) <= rank(s.tier); });
      for (const h of above) expect([h.outOfTier, h.nativeTier], h.name).toEqual([true, institutionSizes(h.name)?.smallest]);
      const rows = byDesignItemsOf(small.economicViability, small);
      expect(above.map((/** @type {any} */ h) => h.name).filter((/** @type {string} */ name) => !rows.some((r) => r.institution === name))).toEqual([]);
      // none of them is a plain warning of the check any more
      expect(small.structuralViolations.filter((/** @type {any} */ v) => v.type === 'tier_violation' && v.severity !== 'by_design' && above.some((/** @type {any} */ h) => h.name === v.institution))).toEqual([]);
      kept += above.length;
      const back = changedBy(small, { kind: 'change-place', size: s.tier, population: s.population });
      expect(back.institutions).toEqual(s.institutions);
    }
    expect(kept).toBeGreaterThan(40);
  }, 120000);
  test('up to three stand in rows of their own; more are named in one row for each sentence, A to Z', () => {
    const row = (/** @type {string} */ name, size = 'city') => ({ type: 'out_of_tier', institution: name, severity: 'by_design', reason: `${name} is a ${size}-tier institution in a village settlement. This is a deliberate override. The settlement has infrastructure beyond its normal scale.` });
    expect(choicesShown([row('Theatre'), row('Garrison'), row('Auction house')]).map((r) => r.institution)).toEqual(['Auction house', 'Garrison', 'Theatre']);
    const many = choicesShown([row('Theatre'), row('Garrison'), row('Auction house'), row('Town hall', 'town'), row('Craft guilds (5-15)')]);
    expect(many.map((r) => [r.institution, r.reason])).toEqual([
      ['Auction house, Craft guilds, Garrison, Theatre', 'Usually found in a city; here they stand in a village.'],
      ['Town hall', 'Usually found in a town; here it stands in a village.'],
    ]);
  });
});
