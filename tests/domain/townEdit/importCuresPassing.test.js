/**
 * tests/domain/townEdit/importCuresPassing.test.js: WHAT PASSES THROUGH AFTER AN IMPORT WAS TAKEN OFF. NOTHING BEGINS TO PASS AT A REMOVAL (the chair's ruling of
 * 2026-12-25, on the owner's word): a ware that a maker here works from what was taken off stays made here, short or stopped, and no line of the exports says
 * "(transit)" of it that did not say so before. A finished ware that already passed through a place where nobody makes it goes on passing: it never rested on
 * that import. The one place that answers is domain/display/tradeListDisplay.js :: madeOfGoodsBroughtIn.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { tradeListsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';

const wire = (v) => JSON.parse(JSON.stringify(v));
/** The lines of the exports that only pass through once the import has left, and did not before, for places that buy the ware; and how many places were asked. */
const passing = (label, ware) => {
  const out = []; let asked = 0;
  const through = (/** @type {any} */ s) => tradeListsAsPrinted(s, { audience: 'owner' }).exports.filter((l) => ware.test(l) && /\(transit\)/.test(l));
  for (let i = 0; i < 9; i += 1) {
    const s = wire(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: ['city', 'metropolis', 'town'][i % 3], tradeRouteAccess: ['river', 'crossroads', 'port'][i % 3] }), null, { seed: `tr-${i}`, customContent: {} }));
    if (!s.economicState.primaryImports.includes(label)) continue;
    const without = applyTownChange({ id: 'save-1', settlement: s }, { kind: 'remove-import', label }).town.settlement;
    const was = through(s); asked += 1;
    out.push(...through(without).filter((l) => !was.includes(l)).map((l) => `${s.name}: ${l}`));
  }
  expect(asked, `NOT VACUOUS: ${label}`).toBeGreaterThan(1);
  return out;
};

beforeAll(loadGenerationLawPayloads, 600_000);

describe('a trade whose import was taken off does not begin to pass', () => {
  it('no fine metalwork begins to pass where precious metals or the materials of luxuries were taken off', () => { for (const label of ['Precious metals', 'Luxury materials']) expect([label, passing(label, /metalwork|jewel|luxury manufactured/i)]).toEqual([label, []]); }, 120_000);
  it('no wine begins to pass where grapes and must were taken off', () => { expect(passing('Grapes and must', /wine/i)).toEqual([]); }, 120_000);
});
