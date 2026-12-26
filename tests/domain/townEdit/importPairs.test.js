/**
 * tests/domain/townEdit/importPairs.test.js: WITHOUT SUBSTITUTION. Where a recipe takes either of two wares, a stand-in for the one its maker took off the imports
 * counts only where the settlement has it: its own ground gives it, somebody here makes it from what is here, or a line that still stands on the imports names it.
 * Asked of every pair of the recipes that a label of the imports names, over forged villages, towns and cities.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { GOODS_TABLE } from '../../../src/data/goodsTable.js';
import { SUPPLY_RECIPES } from '../../../src/data/supplyRecipes.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { PRICE_STEPS } from '../../../src/domain/display/priceWords.js';
import { tradeListsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { goodsAccountOf } from '../../../src/domain/supply/goodsAccount.js';
import { goodsPlanOf, goodsTownOf, struckLines, WARE_OF_GOOD, waresBroughtBy } from '../../../src/domain/supply/goodsTownInputs.js';
import { waresMadeBy } from '../../../src/domain/supply/supplyMarks.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';

const wire = (v) => JSON.parse(JSON.stringify(v));
const born = (settType, seed) => wire(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, selectedStresses: [], selectedStressesRandom: false }), null, { seed, customContent: {} }));
const wares = (goods) => [...new Set(goods.flatMap((good) => WARE_OF_GOOD.get(good) ?? []))];
const off = (s, label) => wire(applyTownChange({ id: 'save-1', settlement: s }, { kind: 'remove-import', label }).town.settlement);
const markOf = (s, house) => { const m = s.economicState.supplyMarks.find((x) => x.house === house); return m && m.state !== 'bought' ? m : null; };

let towns;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  towns = Array.from({ length: 20 }, (_, i) => born(['village', 'town', 'city', 'village', 'town'][i % 5], `pp-${i}`));
}, 600_000);

describe('one of two wares taken off', () => {
  it('with no stand-in here the institution is short or stopped, and what it makes is dearer or not sold; with one here it works on; no row joins', () => {
    const seen = { none: new Set(), here: new Set() };
    for (const s of towns) for (const label of s.economicState.primaryImports) {
      const without = off(s, label);
      const gone = new Set(struckLines(without.config, without.economicState.primaryImports).flatMap((line) => line.wares));
      if (!gone.size) continue;
      const [was, now] = [s, without].map((x) => tradeListsAsPrinted(x, { audience: 'owner' }));
      // a line the page left out beside the one taken off ("Incense" beside "Incense and votive candles") is no new one: it stood on the record, and is still brought in (2026-12-25, slips-economy)
      const stood = new Set(s.economicState.primaryImports);
      // ROUND 2, wealth: what an institution lacks for want of the good now stands among the needs, first; the land's own wants gain none
      const lacks = new Set(now.wanted);
      for (const list of ['exports', 'imports', 'needed', 'local']) expect([label, now[list].filter((row) => !was[list].includes(row) && !(list === 'imports' && stood.has(row)) && !(list === 'needed' && lacks.has(row)))]).toEqual([label, []]);
      const town = goodsTownOf(without, without.economicState.foodSecurity);
      const plan = goodsPlanOf(town, { calm: true });
      const { goods } = goodsAccountOf(town);
      const named = new Set(without.economicState.primaryImports.flatMap(waresBroughtBy));
      // made here counts only of what is here itself; a fire is found anywhere
      const has = (w) => w === 'grain' || (plan.land[w] || 0) + plan.home[w] > 0 || named.has(w)
        || ((plan.makes[w] || 0) > 0 && (GOODS_TABLE[w].of || []).every(({ any }) => any.some((i) => GOODS_TABLE[i].fuel || (!gone.has(i) && has(i)))));
      const step = (x, ware) => PRICE_STEPS.indexOf(x.economicState.priceSteps.find((r) => r.ware === ware)?.step ?? 'usual');
      for (const { id, name, shown = name } of town.houses) for (const line of (SUPPLY_RECIPES[id]?.needs || []).map(wares).filter((any) => any.length > 1 && any.some((w) => gone.has(w)))) {
        const at = [label, shown, line.join('|')];
        const mark = markOf(without, shown);
        if (!line.some(has)) {
          expect([...at, mark?.state ?? 'works on']).toEqual([...at, expect.stringMatching(/^(?:short|stopped)$/)]);
          const made = waresMadeBy(id).filter((w) => goods[w].cut && goods[w].there < 0.5 && !goods[w].unknown);
          for (const w of made) expect([...at, w, step(without, w) > step(s, w) || step(without, w) === PRICE_STEPS.length - 1]).toEqual([...at, w, true]);
          seen.none.add(line.join('|'));
        } else if (!gone.has('grain') && line.some((w) => !gone.has(w) && has(w) && goods[w].there > 0.95) && !markOf(s, shown)) { // what is grown here stays, so grain is asked by the food account and not here
          expect([...at, (mark?.wares ?? []).filter((w) => line.includes(w))]).toEqual([...at, []]);
          seen.here.add(line.join('|'));
        }
      }
    }
    for (const pair of ['wool|flax', 'bar_iron|iron_ore', 'sawn_timber|timber']) expect([pair, seen.none.has(pair)]).toEqual([pair, true]);
    expect(seen.here.size).toBeGreaterThan(3);
  }, 600_000);
  it('a town of weavers with no flocks makes no cloth at the usual price without wool, but does where flax still comes', () => {
    const s = born('town', 'wool-town-1');
    const without = off(s, 'Wool');
    expect(markOf(without, 'Weavers/Textile workers')?.wares).toEqual(['wool']);
    expect(without.economicState.priceSteps.filter((r) => ['cloth', 'clothing'].includes(r.ware)).map((r) => [r.ware, r.step, r.why])).toEqual([['cloth', 'triple', 'short:wool'], ['clothing', 'triple', 'short:wool']]);
    expect(without.economicState.incomeSources.some((r) => /wool/i.test(r.desc) && /bought/.test(r.desc))).toBe(false);
    const flax = { ...s, economicState: { ...s.economicState, primaryImports: [...s.economicState.primaryImports, 'Flax'] } };
    expect(markOf(off(flax, 'Wool'), 'Weavers/Textile workers')).toBeNull();
  }, 120_000);
});
