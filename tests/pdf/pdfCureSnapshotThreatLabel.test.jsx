/** @vitest-environment jsdom */
/**
 * pdfCureSnapshotThreatLabel.test.jsx — PDF-CURE AR-25b (the fifteenth chair's ruling, 2026-12-04): THE STATE SNAPSHOT
 * PRINTS NO RAW CRISIS KEY. Its External threat card's RISKS row printed "Active threat: under_siege" (8 of 600 births)
 * and "Active threat: plague_onset" (9): the line is composed by `deriveSystemState.js` from `t.name || t.type`, and a
 * stored stressor carries its reader's word as `label`, never `name`. The page's own stress line prints `v.label || v.type`
 * (OverviewTab.jsx); the snapshot now prints each threat it names by that same reading. `deriveSystemState.js` is not
 * touched (CLOSE 2's file): the cure is at the print.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { SystemStateSnapshot } from '../../src/pdf/sections/SystemStateSnapshot.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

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
/** The chapter's text, each Text's children joined. @param {any} town */
function chapter(town) {
  const systemState = deriveSystemState(town);
  const vm = buildViewModel({ settlement: town, systemState, dmView: true });
  return { text: leaves(SystemStateSnapshot({ settlement: town, narrativeMode: false, vm, causalDetail: false })).join(''), systemState };
}
const stressorsOf = (town) => [town.stressors].flat().filter(Boolean);

describe('AR-25b: the snapshot\'s threat line names each crisis by its label', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('a siege (pdfcure-thorp-12) and an outbreak (pdfcure-thorp-2)', () => {
    for (const [seed, size] of [['pdfcure-thorp-12', 'thorp'], ['pdfcure-thorp-2', 'thorp']]) {
    const town = birth(seed, size);
    const { text, systemState } = chapter(town);
    // The composed line holds the raw key (the cure is the print's, not the derivation's).
    const raw = (systemState.dimensions?.externalThreat?.risks || systemState.externalThreat?.risks || []).find((r) => /^Active threat: /.test(r));
    expect(raw).toMatch(/Active threat: [a-z]+_[a-z_]+/);
    const labels = stressorsOf(town).map((s) => s.label);
    expect(labels.length).toBeGreaterThan(0);
    expect(text).toContain(`Active threat: ${labels.join(', ')}`);
    expect(text).not.toMatch(/Active threat:[^\n•]*\b[a-z]+_[a-z_]+/);
    }
  }, 60000);

  // THE CORPUS ARM: the 17 of PDF-CURE's 600 births (`pdfcure-<tier>-<i>`, the Create defaults) whose snapshot printed a
  // raw crisis key at the base; none prints one now, and each names its crises by their labels.
  test('the 17 measured towns: no raw key on the threat line', () => {
    const SEEDS = ['thorp-2', 'thorp-12', 'thorp-59', 'thorp-72', 'hamlet-54', 'hamlet-68', 'hamlet-70', 'hamlet-89', 'village-4',
      'village-41', 'village-45', 'village-53', 'village-79', 'town-55', 'city-17', 'city-61', 'city-84'];
    let lines = 0;
    for (const s of SEEDS) {
      const town = birth(`pdfcure-${s}`, s.split('-')[0]);
      const { text } = chapter(town);
      if (/Active threat: /.test(text)) lines++;
      expect(text, s).not.toMatch(/Active threat:[^\n•]*\b[a-z]+_[a-z_]+/);
    }
    expect(lines).toBe(SEEDS.length);
  }, 120000);
});
