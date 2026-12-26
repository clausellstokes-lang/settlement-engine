/**
 * journalMarksCrisisRows.test.js — TAIL-EXPORTS-JOURNAL-2 batch 3, the chair's rulings E3 and E12 of 2026-11-14/15.
 *
 * UNDER A CRISIS, A ROW THAT LIVES ON WHAT THE CRISIS STOPS IS MARKED, BY THE TABS' ONE LEAF
 * (`domain/display/crisisStoppedRow.js`, its table `data/crisisDependence.js`): the journal printed "Gate Tolls: 8%"
 * under a siege, "Grain Sales: 4%" under a grain famine, "Market Taxes: 36%" under an outbreak, and its houses and
 * supply chains as in ordinary times. Its Economics page now marks an income share by the leaf's word after the name
 * (the Institutions tab's form for a row with no description: "(stopped)", "(scarce)", "(curtailed)") and a chain by
 * the leaf's mark before its description; its Institutions page marks a house as the Institutions tab does (the mark
 * before the description); each page prints the leaf's one head line where a row is marked. The journal keeps no
 * wording of its own for them.
 *
 * Collected on births (the census's own dials): RED pairs (a row that must not print, with what prints instead), red at
 * the base; KEEP pairs (a true sibling that must still print, unmarked), green before and after.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { curlyMarks } from '../../src/domain/display/curlyMarks.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { olderSettlement } from '../helpers/olderSettlement.js'; // what these pages say of a lack is read from the facts

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** The census's own cfgFor (r2r-<size>-<i>, r2s-<crisis>-<size>-<i>). @param {string} seed */
function cfgFor(seed) {
  let m = seed.match(/^r2r-(\w+)-(\d+)$/);
  if (m) return birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] });
  m = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-(\d+)$/);
  if (m) return birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] });
  throw new Error(seed);
}
const ENTITY = { '&#39;': "'", '&quot;': '"', '&lt;': '<', '&gt;': '>', '&amp;': '&' };
/** The journal's markdown as a reader sees it: its backslash escapes and its HTML entities undone. */
const unescape = (t) => String(t).replace(/\\([\\`*_{}[\]()#+\-.!|>~<])/g, '$1').replace(/&#39;|&quot;|&lt;|&gt;|&amp;/g, (e) => ENTITY[e]);

const HEAD = (noun) => `*The descriptions here are of ordinary times. What ${noun} touches is marked.*`;

/** RED: [seed, page, a line that must not print (whole), the line that prints instead (whole)]. */
const RED = [
  // the shares below re-keyed by identity (TAIL-CRISIS-8): TAIL-DEFECON-5's R2, "one shadow figure" (9cc8c6821, landed at
  // 26c3dc45 (JOIN-9 · 14), a declared move of economicState.incomeSources in 229 towns: the criminal row held at the
  // capture, the lawful rows share the rest) moved r2s-under_siege-town-3's Gate Tolls 8% -> 7% and Property Rents 8% -> 7%
  // (its Shadow Economy row 39%) and r2s-famine-town-1's Grain Sales 5% -> 4%; the rows and the marks are the same
  // (then 7% -> 4% at join 27 (9dfdb81e1), the powers and the economy, the owner's ordered rule; re-keyed by FIX 1; the row and the mark are the same)
  // ROUND 2, trade 1 (2026-12-25): what has stopped sells nothing, what is scarce sells less, and the others share the rest: 4% -> 0%, 4% -> 2%, 13% -> 15%
  ['r2s-under_siege-town-3', 'Economics', '- Gate tolls: 0%', '- Gate tolls (stopped): 0%'],
  // r2s-famine-town-1's shares re-keyed by identity (TAIL-CRISIS-7): TAIL-DEFECON-2's D14 (5f67f382d, landed at ec1a14f27,
  // a declared move of the income row: Pilgrim Trade only where a house of pilgrimage stands) took the town's pilgrim share
  // and the rest renormalised: Grain Sales 4% -> 5%, Toll Revenue 14% -> 15%; the rows and the mark are the same
  // (then 5% -> 4% at 9cc8c6821, above; Toll Revenue stays 15%)
  // (then 4% -> 6% at INCOME SHARES 3, the owner's ordered rule: the reckoner lays the income shares; Toll Revenue 15% -> 13%)
  // (then 6% -> 5%, and r2s-plague_onset-town-0's Market Taxes 36% -> 27%, at join 27 (9dfdb81e1), the powers and the economy, the owner's ordered rule; re-keyed by FIX 1)
  // (then 6% -> 7%, and the Market taxes 27% -> 26%, at 81215189b0, R126 and R128: every major power stands and a crisis moves the houses; RUN 8)
  // (then 7% -> 4%, the Market taxes 26% -> 21% and the Gate tolls above 5% -> 4%, 2026-12-23 (RUN 25, 3d53e4737e, what stands where: other houses stand and the shares are laid over them); the rows and the marks are the same
  ['r2s-famine-town-1', 'Economics', '- Grain sales: 2%', '- Grain sales (scarce): 2%'],
  // (the Market taxes 21% -> 15%, 2026-12-26 (round 2, road, class 6): the gates by the river take a toll, so the River Tolls have their row and the shares are laid over it)
  // (then 15% -> 17%, 2026-12-26, the two joined: the outbreak curtails the tolls and the taxes, and what is lost is shared out over today's rows, round 2, trade 1)
  ['r2s-plague_onset-town-0', 'Economics', '- Market taxes: 17%', '- Market taxes (curtailed): 17%'],
  // re-aimed (the owner's number 124, 2026-12-24): a crisis's mark stands alone, with no state word beside it
  ['r2s-famine-town-1', 'Economics', '- **Grain and bread** *(running)*', '- **Grain and bread**: Scarce in the famine.'],
  ['r2s-plague_onset-town-0', 'Economics', '- **Caravan and overland trade** *(trade dependent)*', '- **Caravan and overland trade**: Curtailed by the outbreak.'],
  // BAR3-SERVICES-2 SV7 (2026-11-15): re-keyed, a row of its own goes on (its "Meals and drink"): the inn reads "Curtailed by the siege."
  // (then at join 27 (9dfdb81e1), the powers and the economy, the owner's ordered rule: the town's lodging house prints as "Hostels", the same description and the same mark; re-keyed by FIX 1)
  ['r2s-under_siege-town-3', 'Institutions', '- **Hostels**: Lodging for travelling merchants.', '- **Hostels**: Curtailed by the siege. Lodging for travelling merchants.'],
  ['r2s-famine-town-1', 'Institutions', "- **Mills**: The town's grain is ground at a handful of sites.", "- **Mills**: Scarce in the famine. The town's grain is ground at a handful of sites."],
];
/** HEAD: [seed, page, the crisis's noun]: the page's one head line prints where a row is marked. */
const HEADS = [
  ['r2s-under_siege-town-3', 'Economics', 'the siege'],
  ['r2s-under_siege-town-3', 'Institutions', 'the siege'],
  ['r2s-famine-town-1', 'Economics', 'the famine'],
  ['r2s-plague_onset-town-0', 'Institutions', 'the outbreak'],
];
/** KEEP: [seed, page, a line that prints, unmarked, before and after]; and a calm town's pages with no head line. */
const KEEP = [
  ['r2s-famine-town-1', 'Economics', '- Toll revenue: 10%'], // re-keyed with the shares above (5f67f382d); 15% -> 13% (INCOME SHARES 3); 15% -> 11% -> 10% (RUN 25, 3d53e4737e and 967fc90e9b)
  ['r2s-under_siege-town-3', 'Economics', '- Property rents: 15%'], // 14% -> 13% (RUN 25, 3d53e4737e); re-keyed 8% -> 7% (9cc8c6821, above); 7% -> 10% (join 27 (9dfdb81e1), the powers and the economy, the owner's ordered rule; FIX 1)
  ['r2s-under_siege-town-3', 'Institutions', '- **Taverns**: Short of grain. Drinking establishments. Social hubs.'],
  ['r2s-famine-town-1', 'Institutions', '- **Inns**: Lodging for travelling merchants.'],
];
const CALM = ['r2r-town-0'];

/** @type {Map<string, Map<string, string[]>>} */
const pages = new Map();
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of new Set([...RED, ...HEADS, ...KEEP].map((r) => r[0]).concat(CALM))) {
    const s = generateSettlementPipeline(olderSettlement(cfgFor(seed)), null, { seed, customContent: {} });
    const byName = new Map(buildJournalPages(buildViewModel({ settlement: s }), { settlement: s }).map((p) => [p.name, unescape(p.markdown ?? '').split('\n')]));
    pages.set(seed, byName);
  }
}, 300000);
const linesOf = (seed, page) => pages.get(seed)?.get(page) || [];

describe('E12: a row the crisis stops is marked by the leaf, on the journal as on the tabs', () => {
  for (const [seed, page, own, marked] of RED) {
    test(`${seed} ${page}: not "${own}"; prints "${marked}"`, () => {
      const lines = linesOf(seed, page);
      expectAbsentWithAnchor(lines, curlyMarks(own), curlyMarks(marked), `${seed} ${page}`); // row 1462: the module's marks
    });
  }
  for (const [seed, page, noun] of HEADS) {
    test(`${seed} ${page}: the leaf's head line for ${noun}`, () => { expect(linesOf(seed, page).some((l) => l.startsWith(HEAD(noun).slice(0, -1)))).toBe(true); });
  }
});

describe('KEEP: a row the crisis does not touch, and a calm town, print as in ordinary times', () => {
  for (const [seed, page, line] of KEEP) {
    test(`KEEP ${seed} ${page}: "${line}"`, () => { expect(linesOf(seed, page)).toContain(line); });
  }
  for (const seed of CALM) {
    test(`KEEP ${seed}: no mark and no head line on its Economics and Institutions pages`, () => {
      const lines = [...linesOf(seed, 'Economics'), ...linesOf(seed, 'Institutions')];
      expect(lines.length).toBeGreaterThan(0);
      expect(lines.filter((l) => /ordinary times|\((stopped|curtailed|scarce)\)|(Stopped by the siege|Curtailed by the outbreak|Scarce in the famine)\./.test(l))).toEqual([]);
    });
  }
});
