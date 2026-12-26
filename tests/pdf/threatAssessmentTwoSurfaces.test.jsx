/** @vitest-environment jsdom */
/**
 * threatAssessmentTwoSurfaces.test.jsx — EXPORTS-B1 (the chair's ruling on EXPORTS-MEASURE-1 B1, candidate C): THE
 * THREAT ASSESSMENT'S TWO BRANCHES TAKE THE CONDITIONS THEIR WORDS NEED, ON THE TAB'S OPENED ROW AND THE PDF'S ROW.
 *
 * One reader (`domain/display/threatAssessment.js :: buildThreatAssessment`) writes the sentence under each threat bar:
 * the Defense tab prints it when its row is opened, the PDF's Defence chapter prints it under "THREAT ASSESSMENT"
 * (through `defenseDisplay.js :: deriveDefenseReadiness`). Two of its sentences were false:
 * - "Clergy dress wounds here…" where the town's only sacred row is "Access to parish church" (a neighbour's
 *   church) or a wayside shrine: no house with clergy stands on the live roster (r2r-thorp-0, r2r-hamlet-0 under siege,
 *   r2s-famine-thorp-0 in famine). Its guard: r2s-under_siege-village-0, whose own parish church keeps the line.
 * - "The defenders are already paid late…" where no force stands (r2r-thorp-0, r2r-thorp-14): its twin "Money is already
 *   short, and nothing is laid by for a long crisis." r2r-thorp-1, where unpaid volunteers stand, prints the twin too.
 * Births in the app's own shape (the census's 720, SECOND-WAVE-CENSUS/births.mjs: the r2r- and r2s- arms).
 */
import { threatLabelPrinted } from '../../src/domain/display/threatAssessment.js'; // LISTS 2, W3: the page prints the label's own words
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { DefenseSecurity } from '../../src/pdf/sections/DefenseSecurity.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { orderForceOf } from '../../src/domain/facts/orderForce.js';
import { forceStands } from '../../src/domain/display/threatAssessment.js';
import { liveInstitutionNames } from '../../src/domain/facts/institutions.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat',
  nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** The census's 720 (r2r-<size>-<n>, r2s-<stress>-<size>-<n>). @param {string} seed */
const birth720 = (seed) => {
  const r = seed.match(/^r2r-(\w+)-\d+$/);
  const s = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/);
  const cfg = r ? { ...DEFAULT_CONFIG, ...DIALS, settType: r[1] }
    : { ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [/** @type {RegExpMatchArray} */ (s)[1]], selectedStressesRandom: false, settType: /** @type {RegExpMatchArray} */ (s)[2] };
  return generateSettlementPipeline(birthConfig(cfg), null, { seed, customContent: {} });
};

/** @param {any} node @param {string[]} acc @returns {string[]} */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};
/** @param {any} node @param {(n: any) => boolean} pred @param {any[]} acc @returns {any[]} */
const find = (node, pred, acc = []) => {
  if (node == null || typeof node !== 'object') return acc;
  if (Array.isArray(node)) { for (const n of node) find(n, pred, acc); return acc; }
  if (pred(node)) acc.push(node);
  if (typeof node.type === 'function') return find(node.type(node.props), pred, acc);
  return find(node.props?.children, pred, acc);
};

const LABELS = ['Beasts & Monsters', 'Invasion & War', 'Internal Security', 'Economic Survival', 'Disasters & Famine'];

/** The PDF's THREAT ASSESSMENT rows, label → the row's printed text. @param {any} town */
const pdfRows = (town) => {
  const vm = buildViewModel({ settlement: town });
  const rows = find(DefenseSecurity({ settlement: town, narrativeMode: false, vm, stateProse: null }),
    (n) => typeof n.key === 'string' && n.key.startsWith('rd-'));
  // LISTS W3: a row prints its threat's printed word; the rows stay keyed by the label, as the tab's are here
  const labelOf = new Map(LABELS.map((l) => [threatLabelPrinted(l), l]));
  return Object.fromEntries(rows.map((v) => { const t = leaves(v); return [labelOf.get(t[0]) ?? t[0], t.join(' ')]; }));
};
/** The Defense tab's rows, label → the row's text. @param {any} town */
const tabRows = (town) => {
  const { container } = render(<DefenseTab settlement={town} />);
  /** @type {Record<string, string>} */ const out = {};
  for (const label of LABELS) {
    // RE-AIMED (NO FOLDS F9): a row is the kit's open form, its header and its assessment both standing, pressed nowhere
    const head = [...container.querySelectorAll('.lk-defense-at > .lk-fold--open > .lk-fold__summary')].find((b) => (b.textContent || '').startsWith(threatLabelPrinted(label)));
    if (!head) continue;
    // The row: its header, the town's own line, and the reader's sentence.
    out[label] = head.parentElement?.textContent || '';
  }
  cleanup();
  return out;
};
/** Both surfaces of a town, row by row. @param {string} seed */
const surfaces = (seed) => { const town = birth720(seed); return { town, tab: tabRows(town), pdf: pdfRows(town) }; };

const CLERGY = 'Clergy dress wounds here';
const PAID_LATE = 'The defenders are already paid late';
const TWIN = 'Money is already short, and nothing is laid by for a long crisis.';

describe('the threat assessment speaks of clergy and defenders only where they stand (EXPORTS-B1), on the tab and the PDF', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  afterEach(cleanup);

  test('no clergy line where the only sacred row is a neighbour\'s church: a thorp, a siege hamlet, a famine thorp', () => {
    const failures = collectSeedFailures(['r2r-thorp-0', 'r2r-hamlet-0', 'r2s-famine-thorp-0'], (seed) => {
      const { town, tab, pdf } = surfaces(seed);
      expect(liveInstitutionNames(town), `${seed} anchored: access to a neighbour's church`).toContain('Access to parish church');
      // ROUND 1 (2026-12-25): beside a good mark the lack is named as the weak point, so the sentence may open with that
      expect(tab['Disasters & Famine'], `${seed} tab`).toContain('obody here treats the sick');
      expect(pdf['Disasters & Famine'], `${seed} pdf`).toContain('obody here treats the sick');
      expectAbsentWithAnchor(tab['Disasters & Famine'], CLERGY, 'obody here treats the sick', `${seed} tab`);
      expectAbsentWithAnchor(pdf['Disasters & Famine'], CLERGY, 'obody here treats the sick', `${seed} pdf`);
    });
    expectNoSeedFailures(failures, 'no clergy line where the only sacred row is a neighbour\'s church, on the tab and the PDF');
    const famine = surfaces('r2s-famine-thorp-0');
    expect(famine.pdf['Disasters & Famine'], 'the famine is still named first').toContain('The famine has already come.');
  }, 240000);

  test('the guard: a village whose own parish church stands keeps the clergy line (r2s-under_siege-village-0)', () => {
    const { town, tab, pdf } = surfaces('r2s-under_siege-village-0');
    expect(liveInstitutionNames(town), 'anchored: its own parish church').toContain('Parish church');
    expect(tab['Disasters & Famine']).toContain(CLERGY);
    expect(pdf['Disasters & Famine']).toContain(CLERGY);
  }, 120000);

  // RE-KEYED BY IDENTITY 2026-12-04 (CLOSE 2, the chair's AR-7): r2r-thorp-0 reads well off by the defense desk's prosperity
  // reader, so its late-money line now withholds the "Money is already short" clause (tests/domain/threatEconomicProsperity);
  // the claim stands on r2r-thorp-3, the next thorp of the same shape (no force, money late, not well off).
  // RE-KEYED BY IDENTITY 2026-12-05 (PDF-CURE, the chair's AR-7c): the well-off reader widened by one tier (Comfortable or
  // better), and r2r-thorp-3 and -14 read Comfortable, so their clause is now withheld too; the claim stands on r2r-thorp-9
  // (Poor) and r2r-thorp-31 (Moderate, the tier just below the new edge), the same shape. The assertions are unchanged.
  // RE-KEYED 2026-12-25 (ROUND 1, wealth): the reader is one tier wider again (Moderate or better), so r2r-thorp-31 (Moderate) gives way to r2r-thorp-10 (Struggling)
  test('no defenders paid late where no force stands: the twin prints (r2r-thorp-9, r2r-thorp-10)', () => {
    const failures = collectSeedFailures(['r2r-thorp-9', 'r2r-thorp-10'], (seed) => {
      const { town, tab, pdf } = surfaces(seed);
      expect(forceStands(town), `${seed} anchored: no force stands`).toBe(false);
      for (const [side, rows] of [['tab', tab], ['pdf', pdf]]) {
        expect(rows['Economic Survival'], `${seed} ${side}`).toContain(TWIN);
        // the alternation's two literals, one by one (exactly equivalent)
        for (const w of ['defenders', 'defend the place']) expectAbsentWithAnchor(rows['Economic Survival'], w, TWIN, `${seed} ${side}`);
      }
    });
    expectNoSeedFailures(failures, 'no defenders paid late where no force stands, and the twin prints, on the tab and the PDF');
  }, 180000);

  // SLIPS (2026-12-25): r2r-thorp-1's force is a militia of volunteers, whom nobody pays, so they are not paid late either; a paid force keeps
  // the line (tests/domain/defencePayReadsStanding.test.js)
  test('volunteers are not paid late: where the force that stands is unpaid, the twin prints (r2r-thorp-1)', () => {
    const { town, tab, pdf } = surfaces('r2r-thorp-1');
    expect(forceStands(town), 'anchored: a force stands').toBe(true);
    expect(orderForceOf(town).paid, 'anchored: nobody in it is paid').toBe(false);
    for (const rows of [tab, pdf]) expectAbsentWithAnchor(rows['Economic Survival'], PAID_LATE, TWIN, 'r2r-thorp-1');
  }, 120000);
});
