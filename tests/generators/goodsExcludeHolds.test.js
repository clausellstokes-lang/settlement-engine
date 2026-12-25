/**
 * goodsExcludeHolds.test.js — TOGGLES (b) (the fifteenth chair's ruling of 2026-12-05, after the P3 trace; vetoable by the
 * owner): A GOOD THE GOODS PANEL EXCLUDES IS NOT SOLD ABROAD, the panel's own key and value.
 *
 * The panel (`TradeDynamicsPanel.jsx :: cycleGood`) writes `${tier}_good_${good}` → `{ allow: false, force: false,
 * forceExclude: true }`. `computeActiveChains.js :: deriveExportsFromChains` honoured it, but `generateEconomicState` then
 * joined the service exports and the finished-goods bonus to the export lists, and neither read the toggle: a city that
 * excluded "Legal services" still exported them. The economy now strikes with deriveExportsFromChains's own predicate
 * (`strikeExcludedGood`) after those writers.
 *
 * Local production and the active chains still naming an excluded good is RULED not a defect of this cure (made here, not
 * sold abroad), and so are the institutional services: this file reads the EXPORT lists only.
 *
 * THIS FILE REDS WHEN
 *   · (1) the three named births (a city's "Legal services", a metropolis's "Educational services" (gd-nat-11 since 2026-12-23), town gd-nat-9's "Quality
 *     tools and weapons": each exported with no toggle, and exported excluded before TOGGLES (b)) print the excluded good in
 *     the record's export lists, the exports the Economics tab prints (`tradeListsAsPrinted`, the tab's and the twins' one
 *     reader), or the PDF view model's export fields;
 *   · (2) any of the fourteen births that export a catalogue good (seeds gd-nat-0..29) keeps it among its exports when it is
 *     excluded (4 of 14 held before).
 * Removing generateEconomicState's strike reds (1) and (2).
 */
import { beforeAll, describe, expect, test } from 'vitest';

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { tradeListsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';

beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

/** The panel's exclude, as `cycleGood` writes it. */
const EXCLUDE = Object.freeze({ allow: false, force: false, forceExclude: true });
/** @param {string} seed @param {string} tier @param {Record<string, any>} [goods] */
const born = (seed, tier, goods) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, ...(goods ? { _goodsToggles: goods } : {}) }), null, { seed, customContent: {} });
/** @param {unknown[]} list @param {string} good */
const names = (list, good) => (list || []).some((e) => String(e).toLowerCase().includes(good.toLowerCase()));
/** Every export field of the PDF view model, wherever it sits (`primaryExports`, `exportsShown`, `topExport`). @param {any} vm */
function vmExports(vm) {
  const out = [];
  const walk = (v) => {
    if (!v || typeof v !== 'object') return;
    for (const [k, x] of Object.entries(v)) {
      if (k === 'primaryExports' || k === 'exportsShown') out.push(...(Array.isArray(x) ? x : []));
      else if (k === 'topExport' && x) out.push(x);
      else walk(x);
    }
  };
  walk(vm);
  return out;
}

/** (2) The fourteen births that export a catalogue good of their tier: (seed, tier, the good), as the P3 trace drew them.
 * RE-KEYED 2026-12-23 (RUN 15; the forge's figures were set for the opening, 3d53e4737e to d4c98b156a, so every seed deals another settlement): six of the
 * fourteen (gd-nat-5, -10, -16, -17, -22, -23) no longer export the good they were listed for, so they proved nothing. In their place, the births of the
 * same thirty that export a good of their tier's catalogue today: -10 and -23 by the good they export now, -17 (Legal services), -21, -27, -29. The
 * test asserts the premise (exported with no toggle) for every row. */
const EXPORTING = [
  ["gd-nat-3", "town", "Guild-manufactured goods"],
  ["gd-nat-4", "city", "Legal services"],
  ["gd-nat-9", "town", "Quality tools and weapons"],
  // RE-KEYED 2026-12-25: -10 by a good it sells now, its tools are used at home (1a13ff4fbe)
  ["gd-nat-10", "city", "Glassware"],
  ["gd-nat-11", "metropolis", "Educational services"],
  ["gd-nat-14", "village", "Livestock"],
  ["gd-nat-15", "town", "Guild-manufactured goods"],
  ["gd-nat-17", "metropolis", "Legal services"],
  ["gd-nat-19", "hamlet", "Raw wool"],
  ["gd-nat-21", "town", "Guild-manufactured goods"],
  ["gd-nat-23", "metropolis", "Legal services"],
  ["gd-nat-27", "town", "Guild-manufactured goods"],
  ["gd-nat-28", "city", "Legal services"],
  ["gd-nat-29", "metropolis", "Legal services"],
];
/** (1) Three named among them. */
const NAMED = ['gd-nat-4', 'gd-nat-11', 'gd-nat-9']; // gd-nat-5 -> gd-nat-11, 2026-12-23: the lowest metropolis that exports Educational services

describe('1. the named births: exported with no toggle, absent from every printed export list when excluded', () => {
  for (const seed of NAMED) {
    const [, tier, good] = /** @type {string[]} */ (EXPORTING.find((n) => n[0] === seed));
    test(`${seed} ${tier}: ${good}`, () => {
      const base = born(seed, tier);
      expect(names(base.economicState.primaryExports, good)).toBe(true);
      expect(names(tradeListsAsPrinted(base).exports, good)).toBe(true);
      const town = born(seed, tier, { [`${tier}_good_${good}`]: EXCLUDE });
      expect(town.economicState.primaryExports.filter((e) => names([e], good))).toEqual([]);
      expect(tradeListsAsPrinted(town).exports.filter((e) => names([e], good))).toEqual([]);
      const vm = vmExports(buildViewModel({ settlement: town, dmView: true }));
      expect(vm.length).toBeGreaterThan(0); // the view model's export fields are read at all
      expect(vm.filter((e) => names([e], good))).toEqual([]);
    }, 120_000);
  }
});

describe('2. fourteen exporting births: the excluded good leaves the exports, 14 of 14', () => {
  test('every birth', () => {
    const failures = [];
    for (const [seed, tier, good] of EXPORTING) {
      expect(names(born(seed, tier).economicState.primaryExports, good), `premise: ${seed} ${tier} exports "${good}" with no toggle`).toBe(true);
      const town = born(seed, tier, { [`${tier}_good_${good}`]: EXCLUDE });
      if (names(town.economicState.primaryExports, good)) failures.push(`${seed} ${tier}: "${good}" excluded yet exported`);
      if (names(tradeListsAsPrinted(town).exports, good)) failures.push(`${seed} ${tier}: "${good}" excluded yet printed among the exports`);
    }
    expect(failures).toEqual([]);
  }, 600_000);
});
