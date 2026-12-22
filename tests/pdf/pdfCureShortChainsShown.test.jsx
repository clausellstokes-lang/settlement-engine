/** @vitest-environment jsdom */
/**
 * pdfCureShortChainsShown.test.jsx — PDF-CURE AR-27 (the fifteenth chair's ruling (b), 2026-12-05; an acceptance reader's
 * STOP on W3-3 Uaxachuitz): ONE WORD FOR TWO MEASURES. The State snapshot's Resource Pressure risk "N vulnerable supply
 * chains" counts the chains with a depleted resource or a substitute in use (`deriveSystemState.js`, held at fixed
 * bytes), while the chain cards beside it mark "Vulnerable" by the chain's own state: "3 vulnerable supply chains" over six
 * cards marked Vulnerable (290 of the 426 towns of 600 that print the line). The count is right for what it counts; the
 * word is not. The one reader both print sites use (`systemStateLinesShown.js :: dimensionLinesShown`, the owner's bar and
 * the PDF) shows the line by its exact form as "N supply chains short of a resource" (the chair's words; VETOABLE).
 * AGAINST DRIFT: the drift arm takes the line the model ACTUALLY writes and holds it to the reader's own pattern, so a
 * change of the model's words reds here instead of passing silently.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { SystemStateSnapshot } from '../../src/pdf/sections/SystemStateSnapshot.jsx';
import { SystemStateGrid } from '../../src/components/settlement/SystemStateBar.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { dimensionLinesShown, SHORT_CHAINS_RISK } from '../../src/domain/display/systemStateLinesShown.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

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
/** The Resource Pressure dimension as the model holds it. @param {any} ss */
const pressureOf = (ss) => ss.dimensions?.resourcePressure || ss.resourcePressure;
/** The chains the model counts: a depleted resource or a substitute in use. @param {any} town */
const shortCount = (town) => (town.economicState?.activeChains || []).filter((c) => c && (c.resourceDepleted || c.substituteActive)).length;
/** @param {number} n */
const shownLine = (n) => `${n} supply chain${n === 1 ? '' : 's'} short of a resource`;

// W3-3 Uaxachuitz (ACCEPT B's plan) and Palaiopetra (ACCEPT A w1-town-5), both printing the line over a different count
// of cards marked Vulnerable at the join (240f365c6)
const TOWNS = /** @type {Array<[string, string, string, object]>} */ ([
  ['Uaxachuitz (ACCEPT B W3-3)', 'accb-1204-w3-3', 'city', { culture: 'mesoamerican', magicExists: false, priorityMagic: 0 }],
  ['Palaiopetra (ACCEPT A w1-town-5)', 'mx99sgwy004dptbsaf4uyc7o', 'town', {}],
]);

afterEach(() => cleanup());

describe('AR-27: the Resource Pressure risk says what it counts', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('THE DRIFT ARM: the line the model actually writes is the form the reader shows', () => {
    const failures = collectSeedFailures(TOWNS, ([name, seed, size, choices]) => {
      const town = birth(seed, size, choices);
      const n = shortCount(town);
      expect(n, name).toBeGreaterThan(0);
      const written = pressureOf(deriveSystemState(town)).risks.find((r) => SHORT_CHAINS_RISK.test(r));
      expect(written, `${name}: the model's line no longer matches the reader's pattern`).toBe(`${n} vulnerable supply chain${n === 1 ? '' : 's'}`);
    });
    expectNoSeedFailures(failures, 'the model writes the line in the form the reader shows');
  }, 60000);

  test('the reader: the line shown by what it counts, every other risk as written, in its place', () => {
    const failures = collectSeedFailures(TOWNS, ([name, seed, size, choices]) => {
      const town = birth(seed, size, choices);
      const dim = pressureOf(deriveSystemState(town));
      const { risks } = dimensionLinesShown('resourcePressure', dim, town);
      const at = dim.risks.findIndex((r) => SHORT_CHAINS_RISK.test(r));
      expect(risks.length, name).toBe(dim.risks.length);
      expect(risks[at], name).toBe(shownLine(shortCount(town)));
      expect(risks.filter((_, i) => i !== at), name).toEqual(dim.risks.filter((_, i) => i !== at));
      // with no record the reader still shows it (the line needs no record to be read)
      expect(dimensionLinesShown('resourcePressure', dim, null).risks[at], name).toBe(shownLine(shortCount(town)));
    });
    expectNoSeedFailures(failures, 'the reader shows the line by what it counts');
  }, 60000);

  test('the owner\'s bar prints the words; the PDF\'s Foundations chapter prints no such line (row 1501)', () => {
    const failures = collectSeedFailures(TOWNS, ([name, seed, size, choices]) => {
      const town = birth(seed, size, choices);
      const systemState = deriveSystemState(town);
      const line = shownLine(shortCount(town));
      const pdf = leaves(SystemStateSnapshot({ settlement: town, narrativeMode: false, vm: buildViewModel({ settlement: town, systemState, dmView: true }), causalDetail: false })).join('');
      for (const gone of ['vulnerable supply chain', 'short of a resource']) expectAbsentWithAnchor(pdf, gone, 'What is holding, what is strained', `${name}: the PDF chapter`);
      const { getByTitle, container } = render(<SystemStateGrid systemState={systemState} settlement={town} />);
      fireEvent.click(getByTitle(/^Resource Pressure: /));
      expectAbsentWithAnchor(container.textContent || '', 'vulnerable supply chain', line, `${name}: the owner's bar`);
      cleanup();
    });
    expectNoSeedFailures(failures, 'the bar shows the line by what it counts, the PDF not at all');
  }, 60000);
});
