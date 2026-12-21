/**
 * THE SEAM OF WEIGHT LAYS THE RECKONER (INCOME SHARES 3, unit 4; the owner's ordered rule of 2026-12-20). A house added or
 * taken out in the town editor is worked unweighed and weighed at the seam (weightSeam.js); the making lays the income
 * reckoner last over the weigher's rows (weightPass.js :: layIncomeShares). After the seam, the stored income rows are the
 * reckoner's (the shares and the order), every row keeps its weight, and the seam laid again moves no row.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { reckonIncomeShares } from '../../../src/generators/economy/incomeShares.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { weightSeam } from '../../../src/domain/townEdit/weightSeam.js';
import { frozenSave } from './townEditTowns.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** census towns where the seam left unreckoned rows (measured on the 720) */
const CASES = [['r2r-thorp-52', 'Communal root cellar', 'Access to parish church'], ['r2r-town-0', 'Charcoal burner', 'Fish market'], ['r2r-city-3', 'Pawnbroker', 'Fish market']];
const pairs = (/** @type {any} */ s) => s.economicState.incomeSources.map((/** @type {any} */ r) => [r.source, r.percentage]);
const reckoned = (/** @type {any} */ s) => reckonIncomeShares(s).rows.map((r) => [r.source, r.percentage]);
/** @type {Map<string, any>} */
const towns = new Map();
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [seed] of CASES) {
    const size = /** @type {RegExpMatchArray} */ (seed.match(/^r2r-(\w+)-\d+$/))[1];
    towns.set(seed, generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: size }), null, { seed, customContent: {} }));
  }
}, 300_000);

describe('the seam of weight lays the reckoner, as the making does', () => {
  for (const [seed, name, gone] of CASES) {
    for (const change of [{ kind: 'add-institution', name, keepApart: true }, { kind: 'remove-institution', name: gone }]) {
      it(`${seed}, ${change.kind} ${change.name}: the stored rows are the reckoner's, each with its weight, and the seam again moves none`, () => {
        const t = towns.get(seed);
        const held = t.institutions.some((/** @type {any} */ i) => i.name === change.name);
        expect(held, `${seed} holds ${change.name}`).toBe(change.kind === 'remove-institution');
        const r = applyTownChange(frozenSave(t), change);
        expect(r.ok).toBe(true);
        const s = r.town.settlement;
        expect(pairs(s)).toEqual(reckoned(s));
        expect(reckonIncomeShares(s).gone).toEqual([]);
        for (const row of s.economicState.incomeSources) if (!row.isCriminal && !row.institution) expect(typeof row.weight, `${row.source} keeps its weight`).toBe('number');
        const again = weightSeam({ ok: true, settlement: structuredClone(s), delta: [], left: [] }).settlement;
        expect(pairs(again)).toEqual(pairs(s));
      });
    }
  }
});
