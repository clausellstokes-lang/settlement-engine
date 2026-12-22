/** @vitest-environment jsdom */
/**
 * pdfCureSnapshotThreatLabel.test.jsx — PDF-CURE AR-25b (the fifteenth chair's ruling, 2026-12-04): THE STATE CHAPTER
 * PRINTS NO RAW CRISIS KEY. RE-AIMED (row 1501): the chapter is the page's Foundations and prints no threat line at all;
 * the labelled line is held at its reader (`systemStateLinesShown.js`), which the owner's bar prints through. Its External threat card's RISKS row printed "Active threat: under_siege" (8 of 600 births)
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
import { dimensionLinesShown } from '../../src/domain/display/systemStateLinesShown.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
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
/** The chapter's text, each Text's children joined. @param {any} town */
function chapter(town) {
  const systemState = deriveSystemState(town);
  const vm = buildViewModel({ settlement: town, systemState, dmView: true });
  return { text: leaves(SystemStateSnapshot({ settlement: town, narrativeMode: false, vm, causalDetail: false })).join(''), systemState };
}
const stressorsOf = (town) => [town.stressors].flat().filter(Boolean);
/** The lines the owner's bar prints for the threat. @param {any} town @param {any} systemState */
const barLines = (town, systemState) => dimensionLinesShown('externalThreat', systemState.dimensions?.externalThreat || systemState.externalThreat, town).risks.join('\n');
/**
 * The composed line and each raw key on it are absent from the bar's lines, anchored by the labelled line in its place,
 * and from the chapter, anchored by its own line. @param {{ text: string, bar: string }} on @param {string} raw @param {string[]} labels @param {string} seed
 */
function expectNoRawThreat({ text, bar }, raw, labels, seed) {
  const shown = `Active threat: ${labels.join(', ')}`;
  for (const [where, anchor] of [[bar, shown], [text, 'What is holding, what is strained']]) {
    expectAbsentWithAnchor(where, raw, anchor, `${seed}: the composed line`);
    for (const key of raw.match(/\b[a-z]+_[a-z_]+/g) || []) expectAbsentWithAnchor(where, key, anchor, `${seed}: ${key}`);
  }
}

describe('AR-25b: the threat line names each crisis by its label', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('a siege (pdfcure-thorp-12) and an outbreak (pdfcure-thorp-2)', () => {
    const failures = collectSeedFailures([['pdfcure-thorp-12', 'thorp'], ['pdfcure-thorp-2', 'thorp']], ([seed, size]) => {
    const town = birth(seed, size);
    const { text, systemState } = chapter(town);
    // The composed line holds the raw key (the cure is the print's, not the derivation's).
    const raw = (systemState.dimensions?.externalThreat?.risks || systemState.externalThreat?.risks || []).find((r) => /^Active threat: /.test(r));
    expect(raw).toMatch(/Active threat: [a-z]+_[a-z_]+/);
    const labels = stressorsOf(town).map((s) => s.label);
    expect(labels.length).toBeGreaterThan(0);
    const bar = barLines(town, systemState);
    expect(bar).toContain(`Active threat: ${labels.join(', ')}`);
    expectAbsentWithAnchor(text, 'Active threat', 'What is holding, what is strained', seed);
    expectNoRawThreat({ text, bar }, /** @type {string} */ (raw), labels, seed);
    });
    expectNoSeedFailures(failures, 'the threat line names each crisis by its label');
  }, 60000);

  // THE CORPUS ARM: the 17 of PDF-CURE's 600 births (`pdfcure-<tier>-<i>`, the Create defaults) whose snapshot printed a
  // raw crisis key at the base; none prints one now, and each names its crises by their labels.
  test('the 17 measured towns: no raw key on the threat line', () => {
    const SEEDS = ['thorp-2', 'thorp-12', 'thorp-59', 'thorp-72', 'hamlet-54', 'hamlet-68', 'hamlet-70', 'hamlet-89', 'village-4',
      'village-41', 'village-45', 'village-53', 'village-79', 'town-55', 'city-17', 'city-61', 'city-84'];
    let lines = 0;
    const failures = collectSeedFailures(SEEDS, (s) => {
      const town = birth(`pdfcure-${s}`, s.split('-')[0]);
      const { text, systemState } = chapter(town);
      const bar = barLines(town, systemState);
      if (/Active threat: /.test(bar)) lines++;
      const raw = (systemState.dimensions?.externalThreat?.risks || systemState.externalThreat?.risks || []).find((r) => /^Active threat: /.test(r));
      expect(raw, s).toMatch(/Active threat: [a-z]+_[a-z_]+/);
      expectNoRawThreat({ text, bar }, /** @type {string} */ (raw), stressorsOf(town).map((st) => st.label), s);
    });
    expectNoSeedFailures(failures, 'no raw crisis key on the threat line');
    expect(lines).toBe(SEEDS.length);
  }, 120000);
});
