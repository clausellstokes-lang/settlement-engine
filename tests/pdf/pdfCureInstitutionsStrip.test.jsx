/** @vitest-environment jsdom */
/**
 * pdfCureInstitutionsStrip.test.jsx — PDF-CURE AR-16 (the fifteenth chair's ruling, 2026-12-04; ACCEPT A STOP-12):
 * THE 06 INSTITUTIONS STRIP PRINTS NO COUNT IT CANNOT READ. The strip printed "Impaired 0 · Degraded 0 · Vulnerable 0"
 * in every PDF: `servicesSlice` counts `inst.status`, a field no birth writes, while the owner's Institutions tab tags
 * each house from its services' chains (`InstitutionsTab.jsx :: houseStatus` over `tabHelpers.js :: computeChainSets`,
 * lifted by `crisisStoppedRow.js :: setsWithMarkedHousesWorse`). Palaiopetra (ACCEPT A w1-town-5) printed 0 / 0 / 0
 * beside a tab that marks houses Impaired and Vulnerable.
 *
 * THE FALLBACK (ruling item 2): the tab's reader is the tab's `houseStatus` AND the chain sets of `src/components`, which
 * the print may not import (tests/architecture/layerBoundaries.test.js), with the tab's per-house join beside them: more
 * than one function and its helper to move. So the strip printed "Total N · Categories N" and withheld the three counts;
 * row 1539 of the second pass then took the strip out whole: the chapter's first line and its groups' heads say both figures.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { Institutions } from '../../src/pdf/sections/Institutions.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { houseStatus, institutionsWithServices } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { computeChainSets } from '../../src/components/new/tabHelpers.js';
import { setsWithMarkedHousesWorse } from '../../src/domain/display/crisisStoppedRow.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { printedLines } from '../helpers/printedLines.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { servicesHeadline } from '../../src/pdf/lib/headlines.js';

/** The Create page's untouched hero at a size, with the generate lane's riders (ACCEPT A's plan rows). */
const CREATE = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size */
const birth = (seed, size) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...CREATE, settType: size }), null, { seed, customContent: {} });

/** The StatStrip's stats in a rendered tree. @param {any} node @returns {any[] | null} */
const findStrip = (node) => {
  if (node == null || typeof node !== 'object') return null;
  if (Array.isArray(node)) { for (const n of node) { const f = findStrip(n); if (f) return f; } return null; }
  if (node.type && node.type.name === 'StatStrip') return node.props.stats;
  if (typeof node.type === 'function') return findStrip(node.type(node.props));
  return findStrip(node.props?.children);
};

/** The houses the owner's tab tags, by tag. @param {any} town */
function tabTags(town) {
  const sets = setsWithMarkedHousesWorse(town, computeChainSets(town));
  /** @type {Record<string, number>} */ const out = {};
  for (const e of institutionsWithServices(town)) { const st = houseStatus(e.services, sets); if (st) out[st.label] = (out[st.label] || 0) + 1; }
  return out;
}

describe('AR-16: the Institutions strip prints no count the tab does not hold', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('Palaiopetra (ACCEPT A w1-town-5) and Novoichi (ACCEPT A w1-town-1): no strip, the figures on the first line and the heads', () => {
    const failures = collectSeedFailures(['mx99sgwy004dptbsaf4uyc7o', 'mx99sgwy000dw6uq0d5pm5gk'], (seed) => {
    const town = birth(seed, 'town');
    const vm = buildViewModel({ settlement: town });
    const stats = findStrip(Institutions({ settlement: town, narrativeMode: false, vm, stateProse: null }));
    // The tab marks houses here: a strip of zeros contradicts it.
    expect(Object.values(tabTags(town)).reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
    expect(stats).toBeNull();
    const printed = printedLines(Institutions({ settlement: town, narrativeMode: false, vm, stateProse: null }));
    // Row 1533: the count stands in the line under the chapter's name (the slanted words beside the name left, row 1467).
    expect(printed).toContain(servicesHeadline(vm.services, town));
    expect(servicesHeadline(vm.services, town)).toMatch(new RegExp(`^${vm.services.detailed.length} institutions;`));
    expect(printed.map((l) => /^[A-Z][A-Za-z &]+ \((\d+)\)$/.exec(l)?.[1]).filter(Boolean).reduce((a, b) => a + Number(b), 0)).toBe(vm.services.detailed.length);
    });
    expectNoSeedFailures(failures, 'the chapter prints its count on the first line and each group\'s on its head, and no strip');
  }, 60000);
});
