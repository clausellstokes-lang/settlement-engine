/** @vitest-environment jsdom */
/**
 * pdfCureDefenseWatchRatio.test.jsx — PDF-CURE AR-22 (the fifteenth chair's ruling, 2026-12-04; ACCEPT B STOP 6):
 * NO "WATCH TO POPULATION" FIGURE. The 10 Defense & Security readiness strip printed "Watch to population 0.4" in
 * Uaxachuitz (ACCEPT B W3-3) beside its own "Professional city watch — ... about one for every hundred people". The figure
 * is safetyProfile's order-keeping strength over criminal strength, not a head count: the Overview was cured of the same
 * label by the owner's style law of 2026-11-07 (`Overview.jsx :: enforcementWords`: "not a watch-per-head count, so
 * '0.2 watch:pop' was machinery AND wrong"). The Defense row takes the Overview's cure: the stat is absent (the chapter
 * says the fact in words in its Safety tile and its guard assessment; the Overview prints the worded reading).
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { DefenseSecurity } from '../../src/pdf/sections/DefenseSecurity.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size @param {object} [choices] */
const birth = (seed, size, choices = {}) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...choices, settType: size, ...RIDERS }), null, { seed, customContent: {} });

/** Every StatStrip's stats in a rendered tree. @param {any} node @param {any[][]} out @returns {any[][]} */
const strips = (node, out = []) => {
  if (node == null || typeof node !== 'object') return out;
  if (Array.isArray(node)) { for (const n of node) strips(n, out); return out; }
  if (typeof node.type === 'function' && node.type.name === 'StatStrip') { out.push(node.props.stats || []); return out; }
  if (typeof node.type === 'function') return strips(node.type(node.props), out);
  return strips(node.props?.children, out);
};

describe('AR-22: the Defense readiness strip prints no "watch to population" figure', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('Uaxachuitz (ACCEPT B W3-3) and Novoichi (ACCEPT A w1-town-1)', () => {
    for (const [seed, size, choices] of /** @type {const} */ ([
      ['accb-1204-w3-3', 'city', { culture: 'mesoamerican', magicExists: false, priorityMagic: 0 }],
      ['mx99sgwy000dw6uq0d5pm5gk', 'town', {}],
    ])) {
    const town = birth(seed, size, choices);
    const vm = buildViewModel({ settlement: town, dmView: true });
    expect(Number.isFinite(vm.defense.safetyRatio)).toBe(true); // the figure is in hand; the strip does not print it
    const all = strips(DefenseSecurity({ settlement: town, narrativeMode: false, vm, stateProse: null }));
    const readiness = all.find((stats) => stats.some((s) => s.label === 'Readiness'));
    expect(readiness?.map((s) => s.label)).toEqual(['Readiness', 'Safety', 'Food resilience']);
    // anchored: every strip's labels, lower-cased, with the Readiness strip's own first label as the live sibling
    expectAbsentWithAnchor(all.flat().map((s) => String(s.label)).join('\n').toLowerCase(), 'watch to population', 'readiness', `${seed}: the Defense strips' labels`);
    }
  }, 60000);
});
