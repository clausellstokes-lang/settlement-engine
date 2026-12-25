/** @vitest-environment jsdom */
/**
 * pdfCureFoodBalanceImports.test.jsx — PDF-CURE AR-18 (the fifteenth chair's ruling, 2026-12-04; ACCEPT B STOP 5):
 * A TOWN THAT BUYS ITS FOOD IN DOES NOT "FEED ITSELF". The 15 Identity & Daily Life chapter's FOOD BALANCE callout reads a
 * balance struck AFTER imports (`economicViability.metrics.foodBalance`: `deficit` and `surplus` net of `importCoverage`),
 * and its level branch said "Production and need are in balance. The settlement feeds itself, ..." in Uaxachuitz (ACCEPT B
 * W3-3), which grows 6,710 lbs a day of the 9,582 it eats and buys in 2,872, beside its own 01 Overview's "What the city
 * consumes, it cannot fully produce."
 *
 * The ruling: where the balance includes imports and the town imports anything, the level branch says, in its sibling
 * branches' own words, that what is grown and brought in meets the need with nothing spare; a town that imports nothing
 * keeps the present sentence. VETOABLE wording (the owner's veto list).
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { IdentityDailyLife } from '../../src/pdf/sections/IdentityDailyLife.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size @param {object} [choices] */
const birth = (seed, size, choices = {}) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...choices, settType: size, ...RIDERS }), null, { seed, customContent: {} });

/** @param {any} node @param {string[]} acc @returns {string[]} */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};
/** The food sentences of the callout that left the chapter (row 1560: Economics gives the account), and the balance the view keeps. @param {any} town */
function foodLine(town) {
  const vm = buildViewModel({ settlement: town, dmView: true });
  const lines = leaves(IdentityDailyLife({ settlement: town, narrativeMode: false, vm, stateProse: null }));
  expect(lines.filter((l) => l === 'Daily life'), 'the chapter is on this render, its title said once').toHaveLength(1);
  return { line: lines.find((l) => l === FEEDS || l === MEETS || l === 'FOOD BALANCE' || l === 'Food balance') ?? null, fb: vm.daily.foodBalance };
}

const FEEDS = 'Production and need are in balance. The settlement feeds itself, with nothing spare against a bad year.';
const MEETS = 'What is grown here and brought in meets what people eat each day, with nothing spare against a bad year.';

describe('AR-18: the chapter says nothing of the level food balance, neither that a town feeds itself nor that it buys food in', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('Uaxachuitz (ACCEPT B W3-3): imports a third of its need, and is not said to feed itself', () => {
    const { line, fb } = foodLine(birth('accb-1204-w3-3', 'city', { culture: 'mesoamerican', magicExists: false, priorityMagic: 0 }));
    expect([fb.dailyProduction, fb.importCoverage, fb.dailyNeed, fb.deficit, fb.surplus]).toEqual([6987, 2595, 9582, 0, 0]); // RE-KEYED 2026-12-25: 6710 grown and 2872 brought in -> 6987 and 2595, the same city's account today; it still buys more than a quarter of what it eats
    expect(line).toBe(null);
  });

  test('a level town that imports nothing: no sentence', () => {
    const { line, fb } = foodLine(birth('pdfcure-thorp-0', 'thorp'));
    expect(fb.deficit > 0 || fb.surplus > 0).toBe(false);
    expect(fb.importCoverage ?? 0).toBe(0);
    expect(line).toBe(null);
  });

  test('a balance that writes its imports as 0 (not omitted): no sentence either', () => {
    const born = birth('pdfcure-thorp-0', 'thorp');
    const ev = /** @type {any} */ (born).economicViability;
    const town = { ...born, economicViability: { ...ev, metrics: { ...ev.metrics, foodBalance: { ...ev.metrics.foodBalance, importCoverage: 0 } } } };
    const { line, fb } = foodLine(town);
    expect(fb.importCoverage).toBe(0);
    expect(line).toBe(null);
  });
});
