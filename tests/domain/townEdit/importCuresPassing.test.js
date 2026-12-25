/**
 * tests/domain/townEdit/importCuresPassing.test.js: WHAT PASSES THROUGH AFTER AN IMPORT WAS TAKEN OFF. A trade whose own import, or the ware its makers work, was
 * taken off is neither made here nor passes: no line of the exports says "(transit)" of it. The one place that answers is domain/facts/passingHere.js ::
 * passingTradeOf, which must ask supply/goodsTownInputs.js :: struckLines.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { tradeListsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';

const wire = (v) => JSON.parse(JSON.stringify(v));
/** The lines of the exports that only pass through, before the import leaves and after it, for places that buy the ware. */
const passing = (label, ware) => {
  const out = [];
  for (let i = 0; i < 9; i += 1) {
    const s = wire(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: ['city', 'metropolis', 'town'][i % 3], tradeRouteAccess: ['river', 'crossroads', 'port'][i % 3] }), null, { seed: `tr-${i}`, customContent: {} }));
    if (!s.economicState.primaryImports.includes(label)) continue;
    const without = applyTownChange({ id: 'save-1', settlement: s }, { kind: 'remove-import', label }).town.settlement;
    out.push(...tradeListsAsPrinted(without, { audience: 'owner' }).exports.filter((l) => ware.test(l) && /\(transit\)/.test(l)).map((l) => `${s.name}: ${l}`));
  }
  return out;
};

beforeAll(loadGenerationLawPayloads, 600_000);

describe('a trade whose import was taken off does not pass', () => {
  it('no fine metalwork passes where precious metals or the materials of luxuries were taken off', () => { for (const label of ['Precious metals', 'Luxury materials']) expect([label, passing(label, /metalwork|jewel|luxury manufactured/i)]).toEqual([label, []]); }, 120_000);
  it('no wine passes where grapes and must were taken off', () => { expect(passing('Grapes and must', /wine/i)).toEqual([]); }, 120_000);
});
