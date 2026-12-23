/** @vitest-environment jsdom */
/**
 * pdfCureFailingMark.test.jsx — PDF-CURE D-6 (the fifteenth chair's ruling, 2026-12-05; the words VETOABLE by the owner).
 *
 * A FAILING HOUSE IS NOT CALLED FAILED. The failed venture's mark (`supplyStory.js :: ventureMarkText`, a display fill:
 * the birth stores only the kind) printed "Failing: a failed venture." beside a house that still trades, and its rows stay
 * buyable (AR-14): "failed" beside "Failing" read as closed (7 of 600 towns: 9 service rows and 7 houses on the owner's
 * tabs, 25 prints in the PDF). The ruling's words are "Failing: a venture going under."; the owner holds two others, so
 * this test pins the defect, not the words: the failing mark never says the venture failed, every surface prints the one
 * mark, and the abandoned mark is unchanged.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { Services } from '../../src/pdf/sections/Services.jsx';
import { Institutions } from '../../src/pdf/sections/Institutions.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { rowShortOf, isVentureMark } from '../../src/domain/display/crisisStoppedRow.js';
import { ventureMarkText } from '../../src/domain/facts/supplyStory.js';
import { serviceRowsOf } from '../../src/domain/dossier/entityLinks.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size */
const birth = (seed, size) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size, ...RIDERS }), null, { seed, customContent: {} });
/** @param {any} node @param {string[]} acc @returns {string[]} */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};

const FAILING = String(ventureMarkText(/** @type {any} */ ({ venture: 'failing' })));
const ABANDONED = String(ventureMarkText(/** @type {any} */ ({ venture: 'abandoned' })));
/** The words that called a trading house closed. */
const CALLED_FAILED = 'Failing: a failed venture';

/** The marks on the owner's rows (services and houses) and the PDF's two chapters. @param {string} seed @param {string} size */
function read(seed, size) {
  const town = birth(seed, size);
  const vm = buildViewModel({ settlement: town });
  const marks = [
    ...serviceRowsOf(town.availableServices).map(({ svc }) => rowShortOf(town, 'service', svc)),
    ...(town.institutions || []).map((/** @type {any} */ inst) => rowShortOf(town, 'house', inst)),
  ].filter(isVentureMark);
  const pdf = [Services, Institutions].map((S) => leaves(S({ settlement: town, narrativeMode: false, vm, stateProse: null })).join('\n')).join('\n');
  return { name: town.name, marks, pdf };
}

// a failing venture of each size, the lowest pdfcure-town and the lowest pdfcure-hamlet that hold one
// RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): was pdfcure-town-29 (a tannery) and pdfcure-hamlet-3 (a charcoal burner)
const FAILING_TOWNS = /** @type {Array<[string, string]>} */ ([['pdfcure-town-45', 'town'], ['pdfcure-hamlet-120', 'hamlet']]);

describe('D-6: a failing house is not called failed', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('the failing mark leads with its kind and never says the venture failed; the abandoned mark is unchanged', () => {
    expect(FAILING.startsWith('Failing: ')).toBe(true);
    expect(FAILING.split(/\s+/).length).toBeLessThanOrEqual(5);
    expectAbsentWithAnchor(FAILING.split(/\W+/), 'failed', 'Failing', 'the failing mark');
    expect(ABANDONED).toBe('Abandoned: a failed venture.');
  });

  test('the failing towns: every venture row on the owner\'s readers and the PDF\'s two chapters print the one failing mark', () => {
    const failures = collectSeedFailures(FAILING_TOWNS, ([seed, size]) => {
      const { name, marks, pdf } = read(seed, size);
      expect(marks.length, `${name}: venture rows (non-vacuity)`).toBeGreaterThan(0);
      expect(new Set(marks), name).toEqual(new Set([FAILING]));
      expectAbsentWithAnchor(pdf, CALLED_FAILED, FAILING, `${name}: the PDF's Services and Institutions chapters`);
    });
    expectNoSeedFailures(failures, 'the failing mark on every surface');
  }, 60000);

  test('an abandoned venture keeps its mark (Novoichi, ACCEPT A w1-town-1)', () => {
    const { name, marks, pdf } = read('mx99sgwy000dw6uq0d5pm5gk', 'town');
    expect(new Set(marks), name).toEqual(new Set([ABANDONED]));
    expect(pdf).toContain(ABANDONED);
  }, 60000);
});
