/** @vitest-environment jsdom */
/**
 * tailExportsPdf2Batch2.test.jsx — TAIL-EXPORTS-PDF-2 batch 2 (the chair's rulings E17, E15 (1) and E18 of 2026-11-15):
 * UNDER A CRISIS THE PDF'S SERVICE, HOUSE, CHAIN AND INCOME ROWS ARE MARKED BY THE TABS' ONE LEAF
 * (domain/display/crisisStoppedRow.js), its head line printed once a chapter; the cover names the export the tab's
 * Exports print; a criminal house by its label.
 *
 * One collected guard on births of the census's 720. Each NOT pair printed at the merged base 538c6ea10 and must not
 * print; each names what prints instead. Each KEEP pair is a true sibling that must still print.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { EconomicsTrade } from '../../src/pdf/sections/EconomicsTrade.jsx';
import { DefenseSecurity } from '../../src/pdf/sections/DefenseSecurity.jsx';
import { Institutions } from '../../src/pdf/sections/Institutions.jsx';
import { Services } from '../../src/pdf/sections/Services.jsx';
import { Cover } from '../../src/pdf/sections/Cover.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { olderSettlement } from '../helpers/olderSettlement.js'; // what these pages say of a lack is read from the facts

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true,
  selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** @param {string} seed */
const birth = (seed) => {
  const r = seed.match(/^r2r-(\w+)-\d+$/);
  const s = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/);
  const cfg = r ? { ...DEFAULT_CONFIG, ...DIALS, settType: r[1] }
    : { ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [/** @type {RegExpMatchArray} */ (s)[1]], selectedStressesRandom: false, settType: /** @type {RegExpMatchArray} */ (s)[2] };
  return generateSettlementPipeline(olderSettlement(birthConfig(cfg)), null, { seed, customContent: {} });
};
/** @param {any} node @param {string[]} acc @returns {string[]} */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};
/** Every Text of a react-pdf tree as one printed line, function components executed, the book's apostrophe read as the typewriter's. @param {any} node @param {string[]} acc @returns {string[]} */
const printedLines = (node, acc = []) => {
  if (node == null || typeof node !== 'object') return acc;
  if (Array.isArray(node)) { for (const n of node) printedLines(n, acc); return acc; }
  if (typeof node.type === 'function') return printedLines(node.type(node.props), acc);
  if (node.type === 'TEXT') { acc.push(leaves(node).join('').replace(/\u2019/g, "'")); return acc; }
  return printedLines(node.props?.children, acc);
};
const cache = new Map();
/** @param {string} seed */
const town = (seed) => { if (!cache.has(seed)) { const t = birth(seed); cache.set(seed, { t, vm: buildViewModel({ settlement: t }) }); } return cache.get(seed); };
/** The text of one surface of a town. @param {string} seed @param {string} where */
const text = (seed, where) => {
  const { t, vm } = town(seed);
  const props = { settlement: t, narrativeMode: false, vm, stateProse: null };
  // 2026-12-26: a chain's facts stand on one line, three spaces between; read back here a fact a line
  if (where === 'economics') return printedLines(EconomicsTrade(props)).join('\n').replace(/ {3}(Via|Outputs|Normally yields): /g, '\n$1: ');
  if (where === 'defense') return leaves(DefenseSecurity(props)).join('\n');
  if (where === 'institutions') return leaves(Institutions(props)).join('\n');
  if (where === 'services') return leaves(Services(props)).join('\n');
  if (where === 'cover') return leaves(Cover(props)).join('\n');
  throw new Error(where);
};

const HEAD_SIEGE = /^The descriptions here are of ordinary times\. What the siege touches is marked\.(?: An entry marked short, or stopped for lack of a good, says .*)?$/m; // row 536
// BAR7-CARDS (2026-11-17, BRIEF-BAR7 item 4): E17/house and E17/pill RE-KEYED BY IDENTITY. The PDF is not wrong: at the joined
// line's 7e4a64a19 its Institutions and Services chapters of r2s-under_siege-town-2 print the siege's head line, and the leaf
// (`crisisStoppedRow.js :: ordinaryTimesLine`, the one the tabs print) now ends it with its second cause's sentence on the
// same line, because the town's Tanners and Cobbler's guild are marked short of hides (TAIL-EXPORTS-PDF-3's declared reading,
// ruling E22). The `$` of HEAD_SIEGE made the anchor untrue. Measured at 7e4a64a19: no other siege town of the census's 720
// (the 24 forced and the 7 drawn) prints the bare line beside a curtailed inn row or a stopped Accommodation pill, so the
// claim stays on its own town, the line anchored whole as the leaf prints it there (the same literal form, ^…$).
const HEAD_SIEGE_SUPPLIED = /^The descriptions here are of ordinary times\. What the siege touches is marked\. An entry marked short, or stopped for lack of a good, says what is done when nothing is lacking\.$/m;
// [id, seed, surface, must NOT print, what prints instead (one or more; null: the slot is silent by design); the
// chapter's head line is the leaf's (ordinaryTimesLine)]
// RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a); each new town is the lowest of its family that prints the row's own
// line: 11346 r2s-famine-town-1 -> 23; 25077 r2r-metropolis-14 -> r2s-under_siege-metropolis-2 (no r2r-metropolis of 0..399 prints it); E17/house r2s-under_siege-town-2 -> 6;
// 05888 r2r-village-52 -> 80; 10202 r2s-slave_revolt-village-3 -> r2r-village-103 (no r2s-slave_revolt-village of 0..399 prints it); 28960 r2r-metropolis-23 -> 4.
const NOT = [
  // E17: the chain rows of the worklist, marked by the leaf (crisisStoppedRow.js :: rowStoppedBy 'chain')
  // RE-KEYED BY IDENTITY (PDF-2 items 5 and 6, BRIEF-BAR8, 2026-11-17; rule R8): the Services card now reads the chain the
  // tab's card renders (`supplyShown.js :: chainLineShown`), which the famine leaves impaired with its yield refused,
  // so its outputs print as the tab's card prints them, under "Outputs" (what is scarce is still made). The claim is kept: the false bare line is
  // not printed, and what prints instead is the famine's mark before the card's line.
  // RE-AIMED (rows 1522 and 1530): the chains print once, in Economics, each under its name with the mark on a line of its own
  ['11357', 'r2s-famine-town-1', 'economics', / · [^\n]*\nFrom: Grain fields\nVia: Mills\n/, /^Scarce in the famine\.\nFrom: Grain fields\nVia: Mills\nOutputs: Baked goods$/m],
  ['11346', 'r2s-famine-town-23', 'economics', / · [^\n]*\nFrom: Grain fields\nVia: Brewery\n/, /^Scarce in the famine\.\nFrom: Grain fields\nVia: Brewery\nOutputs: Ale/m],
  ['25077', 'r2s-under_siege-metropolis-2', 'economics', / · [^\n]*\nFrom: Crossroads\nVia: Toll bridge/, /^Stopped by the siege\.\nFrom: Crossroads\nVia: Toll bridge/m],
  ['25075', 'r2s-plague_onset-city-0', 'economics', / · [^\n]*\nFrom: Crossroads\nVia: Relay inn/, /^Curtailed by the outbreak\.\nFrom: Crossroads\nVia: Relay inn/m], // the house prints as "Relay inn" since the houses were renamed
  // E17: a house, a service row with its description, a pill with none, an income share; and each chapter's head line
  // BAR3-SERVICES-2 SV7 (2026-11-15): re-keyed, a row of its own goes on (its "Meals and drink"): the inn reads "Curtailed by the siege."
  // RE-KEYED BY IDENTITY (BIRTH-3, 2026-11-17; the chair's AMENDMENT 1 (2), the trade catalog's one good): this town's Tanners and
  // Cobbler's guild now read their hides bought in with its "Wool, dairy, and livestock" (the livestock good's import), so no row
  // is short here and the siege's head line ends where it did before BAR7-CARDS (HEAD_SIEGE, as E17/income reads it)
  // RE-KEYED 2026-12-24 (GOODS 2: every service is rolled on its own key, orders 103, 109 to 118): was r2s-under_siege-town-6; no row of its inn goes on under the siege now; the lowest of the family that shows it
  ['E17/house', 'r2s-under_siege-town-2', 'institutions', /^Beds for merchants on the road\.$/m, [/^Curtailed by the siege\. Beds for merchants on the road\.$/m, HEAD_SIEGE]], // re-keyed BAR7-CARDS 2026-11-17 (above),
  ['E17/service', 'r2s-famine-city-3', 'institutions', /^ Daily bread, which most people live on\./m, /^ Scarce in the famine\. Daily bread, which most people live on\./m],
  ['E17/pill', 'r2s-under_siege-town-2', 'services', /^Accommodation$(?!\n {2}stopped)/m, [/^Accommodation\n {2}stopped$/m, HEAD_SIEGE]], // re-keyed BIRTH-3 2026-11-17 (above, E17/house) // re-keyed BAR7-CARDS 2026-11-17 (above),
  ['E17/income', 'r2s-under_siege-town-2', 'economics', /^Local ore feeds the smithy, so metalwork here does not depend on the trade route/m, [/^Curtailed by the siege\. Local ore feeds the smithy, so metalwork here does not depend on the trade route/m, HEAD_SIEGE]], // the income row this town prints under the seat law 3; the magical trade's is drawn by none of the census's sieges
  // E1, RE-AIMED (row 1522): the page's card marks no output as exported, and neither does the print: no EXPORT anywhere,
  // each output on its chain's line of outputs
  ['17065', 'r2s-mass_migration-hamlet-1', 'economics', /EXPORT/, /^(Outputs|Normally yields): .*Milled timber/m],
  ['10234', 'r2r-hamlet-16', 'economics', /EXPORT/, /^(Outputs|Normally yields): .*Fish oil/m],
  // RE-KEYED 2026-12-25 (the slips lanes): hamlet-2 yields charcoal and peat and no coal now; the lowest of its family that prints coal
  ['21452', 'r2s-religious_conversion-hamlet-82', 'economics', /EXPORT/, /^(Outputs|Normally yields): .*Coal/m],
  // RE-KEYED BY IDENTITY (SEAM-ECON item 6, 2026-11-17; BRIEF-BAR6-SEAM rule S5): BAR6-RECORD's declared cures made both
  // anchors untrue. (a) fine arms are made only beside Blacksmiths (3-10) or Specialized metalworkers, so the infiltrated
  // village (a lone Blacksmith) no longer prints 'Master-crafted weapons': the claim (the fine arms printed, unbadged,
  // beside an Exports list of the same family, "Weapons and armour") moves to r2r-town-5. (b) the leatherworkers' goods
  // need a cobbler, so r2r-village-52 (a Tannery) exports no 'Leather goods' and no town of the 720 prints the boots on a
  // card beside exported leather goods: the row keeps its town and its false line, and what prints instead is the
  // boots unbadged (the form of 17065 and 10234 above).
  ['16334', 'r2r-town-5', 'economics', /EXPORT/, /^(Outputs|Normally yields): .*Master-crafted weapons/m],
  ['05888', 'r2r-village-80', 'economics', /EXPORT/, /^(Outputs|Normally yields): .*Boots and shoes/m],
  ['10202', 'r2r-village-103', 'economics', /EXPORT/, /^(Outputs|Normally yields): .*Pottery and ceramics/m],
  // E15 (1): the cover names the tab's first export; under a siege that stops trade the tab's Exports print none
  ['29296', 'r2r-village-21', 'cover', /Top export: Salted fish/, null],
  // E18: a criminal house by its label (institutionHouseLabel), no catalogue grade beside it
  ['28960', 'r2r-metropolis-4', 'defense', /Thieves' Guild \(Powerful\)/, /^Thieves\u2019 guild$/m],
];
// [seed, surface, must still print]
const KEEP = [
  ['r2s-famine-city-6', 'economics', / · Running\nFrom: Crossroads\nVia: Toll bridge, Customs house$/m], // a famine stops no road; 2026-12-25: the dues are the bridge's and the customs house's, no inn's (chainWorkers.js)
  ['r2s-famine-town-1', 'economics', /^Duties and warehouse fees on goods passing through the crossroads, and the profit on those sold on/m],
  ['r2r-city-0', 'cover', /^Top export: Furs and pelts$/m],
  // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): the lowest r2r-metropolis whose first export is this one is 161 (was 23)
  ['r2r-metropolis-161', 'cover', /^Top export: Recovered artefacts$/m],
];
// A calm town marks nothing and prints no head line (the leaf's own rule: no stopping crisis, no mark).
const CALM = [['r2r-city-0', 'institutions'], ['r2r-city-0', 'services'], ['r2r-city-0', 'economics']];
/** The calm guard's literals (the alternation it held, each a plain literal: exactly equivalent). */
const MARKS = ['ordinary times', 'Stopped by the siege', 'Curtailed by the outbreak', 'Scarce in the famine', '  stopped', '  curtailed', '  scarce']; // 2026-12-26: a mark stands in smaller letters after the name, no brackets
/** surface -> a row the calm town really prints there, of the kind the leaf would mark (the liveness anchor) */
const CALM_ROW = /** @type {Record<string, string>} */ ({
  institutions: ' The daily running of the settlement: its plans, its money, and its disputes.', // a service row with its description; 2026-12-26: the colon is one word with the name before it
  services: 'Rooms at every price', // a pill
  economics: 'Duties on goods sold in each district', // an income share's description
});
/** The silent slot's sibling on its own surface: the crisis the cover names in its place (r2r-village-21). */
const SILENT_SLOT_ANCHOR = /^Under siege$/m;

describe('TAIL-EXPORTS-PDF-2 batch 2: the crisis leaf on the PDF\'s rows, the cover\'s export, a criminal house by its label', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 120000);
  test('every NOT row: not printed (every row runs; each failure names its id, seed and surface)', () => {
    expectNoSeedFailures(collectSeedFailures(NOT, ([_id, seed, where, not, instead]) => {
      const out = text(seed, where);
      expect(out, `${_id} ${seed} (${where}): what prints instead`).toMatch(instead ? [instead].flat()[0] : SILENT_SLOT_ANCHOR);
      // anchored: the positive above (what prints instead, or the cover's crisis row) holds on the same text; ^$/m keep the regex
      expect(out, `${_id} ${seed} (${where}): not printed`).not.toMatch(not);
      for (const re of instead ? [instead].flat() : []) expect(out, `${_id} ${seed} (${where}): ${re} prints`).toMatch(re);
    }), 'every NOT row: the false line is not printed, and what prints instead does');
  }, 120000);
  test('every KEEP row: keep (every row runs; each failure names its seed and surface)', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP, ([seed, where, keep]) => {
      expect(text(seed, where), `keep ${seed} (${where})`).toMatch(keep);
    }), 'every KEEP row still prints');
  }, 120000);
  test('every CALM row: no mark, no head line (every row runs; each failure names its seed and surface)', () => {
    expectNoSeedFailures(collectSeedFailures(CALM, ([seed, where]) => {
      const out = text(seed, where);
      for (const mark of MARKS) expectAbsentWithAnchor(out, mark, CALM_ROW[where], `${seed} ${where}`);
    }), 'every CALM row: a calm town marks nothing and prints no head line');
  }, 120000);
});
