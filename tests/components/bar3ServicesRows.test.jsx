/** @vitest-environment jsdom */
/**
 * bar3ServicesRows.test.jsx — BAR3-SERVICES batch 1 (REVIEW-BAR-3 and the wide read, the chair's directions S1-S3 of
 * 2026-11-15; each vetoable by the owner): the Services tab's rows and the marks a row carries, on births.
 *
 * THIS FILE REDS WHEN (each MARKED and REWORDED pair red at 59185b62a)
 *   · (S3) a fish market or a fishing community the record's chains do not name prints "Fish sold daily from the morning
 *     catch." without "Short of fish." where the page's Depleted list holds every fishery the town has
 *     (`crisisDependence.js :: GROUNDS_WORKED_OFF_CHAIN`);
 *   · (S3) a fishing community or a fisher's landing prints its catch unmarked under a siege (its boats are beyond the walls);
 *   · (S3) the chroniclers' exchange's rows print on offer while the house is stopped by the siege;
 *   · (S3, wide C25841) the vintner's wine prints unmarked where the page says "No grapes reach the vintner." (the S7 table
 *     re-measured: the record no longer holds that gap everywhere);
 *   · (S1) a periodic market's trading day prints unmarked under a siege;
 *   · (S2) a row presumes a body the town lacks: a guild or an organization where the only criminal house is a smuggling
 *     waypoint (the rows reworded to what every printing town bears); the town's own clergy where it has only access to a
 *     neighbour's church (its twin) (REWORDED: what prints instead is named);
 *   · a KEEP pair (a true sibling of each cured row) stops printing unmarked or in its old words.
 *
 * BATCH 2 (BAR3-SERVICES-2, the chair's ruling SV7 of 2026-11-15; vetoable by the owner): A HOUSE IS "STOPPED" ONLY IF
 * EVERY ROW OF IT IS STOPPED. It reds when (each CURTAILED pair red at 52f0a1684)
 *   · a house the siege stops but for a row of its own on offer beside it (a row `SERVICE_FREE_OF_HOUSE` declares free)
 *     reads "Stopped by the siege." on the Institutions tab, in the PDF's Institutions chapter or on the Journal's page,
 *     not "Curtailed by the siege.";
 *   · its free row stops printing on offer (no door word), or a house every row of which is stopped (its rows the siege's
 *     own twins) stops reading "Stopped by the siege." (KEEP_STOPPED).
 *
 * BATCH 3 (BAR3-SERVICES-3, the chair's rulings SV8 and SV7b of 2026-11-15; each vetoable by the owner). It reds when
 * (each FIELD and ON_OFFER pair red at 52f0a1684)
 *   · (SV8) a house that works the town's own land (fields, herds, hives, woods, pits, pans: `crisisDependence.js ::
 *     FIELD_WORK`) prints unmarked under a siege, on the Institutions tab, the PDF or the Journal, or its row prints
 *     unmarked on the Services tab: the record keeps a third of the yield and prints the chain "impaired", so the house
 *     reads "Curtailed by the siege.";
 *   · (SV7b) the coaching inn, whose "Lodging" is the siege's twin that goes on ("the rooms stand mostly empty"), reads
 *     "Stopped by the siege." and not "Curtailed by the siege.";
 *   · (SV8b) a fisher's landing whose fishing chain the record holds (its card "impaired") or a hunter's lodge whose
 *     town's food record counts game reads "Stopped by the siege.", not "Curtailed by the siege.";
 *   · a KEEP pair stops: the same field houses unmarked in a calm town and under an outbreak, the famine's own mark on
 *     farmland, the external mill (its one row the siege's twin that stops: "ground by hand at home") "Stopped", and a
 *     fishing community with no chain on its water and a hunter's lodge with no game on the food record "Stopped".
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { markedOnPage } from '../../src/pdf/lib/crisisMarksOnPage.js';
import { institutionDescription } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { catalogIdForName } from '../../src/data/institutionalCatalog.js';
import { serviceRowsOf } from '../../src/domain/dossier/entityLinks.js';
import { descPrintedBritish } from '../../src/domain/display/institutionDescBritish.js';
import { descOfOrdinaryTimes } from '../../src/domain/display/institutionDescShown.js';
import { churchLineShown } from '../../src/domain/display/churchLinesElsewhere.js'; // round 1 of 2026-12-25: the salt's line is printed without the ways it is won
import { olderSettlement } from '../helpers/olderSettlement.js'; // what these pages say of a lack is read from the facts

window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const SIZE = '(thorp|hamlet|village|town|city|metropolis)';
const dials = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** A census town (r2r-, r2s-) or a read town (bar0-), as the census's births make it. @param {string} seed */
const born = (seed) => {
  let m = new RegExp(`^r2r-${SIZE}-\\d+$`).exec(seed);
  if (m) return generateSettlementPipeline(olderSettlement(birthConfig({ ...DEFAULT_CONFIG, ...dials, settType: m[1] })), null, { seed, customContent: {} });
  m = new RegExp(`^r2s-(\\w+)-${SIZE}-\\d+$`).exec(seed);
  if (m) return generateSettlementPipeline(olderSettlement(birthConfig({ ...DEFAULT_CONFIG, ...dials, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] })), null, { seed, customContent: {} });
  m = new RegExp(`^bar0-${SIZE}-([a-z_+]+)-([a-z_]+)-\\d+$`).exec(seed);
  if (!m) throw new Error(`no configuration for ${seed}`);
  const st = m[2] === 'calm' ? [] : m[2].split('+'); const route = m[3] === 'rand' ? {} : { tradeRouteAccess: m[3] };
  return generateSettlementPipeline(olderSettlement(birthConfig({ ...DEFAULT_CONFIG, ...route, settType: m[1], selectedStressesRandom: false, selectedStresses: st, _randomizePriorities: true })), null, { seed, customContent: {} });
};

const SIEGE = 'Stopped by the siege.';
const MARKS = [SIEGE, 'Curtailed by the outbreak.', 'Scarce in the famine.', 'Short of'];
const CATCH = 'Fish sold daily from the morning catch. What there is depends on the season.';

/** (seed, the row's description of ordinary times, the mark that must lead it). The worklist row named. */
const MARKED = [
  // RE-KEYED 2026-12-23 (RUN 22): was r2s-recently_betrayed-metropolis-0; its fish market is not short now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  ['r2s-recently_betrayed-metropolis-46', CATCH, 'Short of fish.'], // C22221: the fish market no chain names, its one fishery depleted // RE-KEYED 2026-11-17 (BAR8-FISH-ROWS, ruling BR24, R8): r2r-town-29 buys its fish in ("Salted fish (local river fishery exhausted)"), so its market sells "Preserved fish"; the same claim on a town whose one river fishery is spent and which brings in no fish (IDLE: the row and its mark kept)
  // RE-KEYED 2026-12-23 (RUN 22): was r2r-metropolis-45; its fish market is not short now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  ['r2r-metropolis-11', CATCH, 'Short of fish.'], // C22221 in the town it was read in (River Fisheries depleted) // RE-KEYED 2026-11-17 (BAR8-FISH-ROWS, ruling BR24, R8): bar0-metropolis-calm-rand-8 buys its fish in ("Salted fish (local river fishery exhausted)"), so its market sells "Preserved fish"; the same claim on a metropolis whose fishing grounds are spent and which brings in no fish (IDLE: the row and its mark kept)
  ['r2s-under_siege-thorp-0', CATCH, SIEGE], // the fishing community's boats under a siege
  // RE-KEYED 2026-12-23 (RUN 22): was r2r-metropolis-14; no siege stands about it now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  ['r2r-metropolis-69', "Search the archive that cross-checks one road's report against another's.", SIEGE], // C5102
  // RE-KEYED 2026-12-23 (RUN 22): was r2r-metropolis-14; no siege stands about it now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  ['r2r-metropolis-69', 'Have a claim graded against every road the exchange keeps.', SIEGE], // C5102's sibling
  ['r2r-city-48', 'House wine by the jug or bottle.', 'Short of grapes.'], // C25841's class, a calm town ("No grapes reach the vintner.")
  // RE-KEYED BY IDENTITY 2026-11-18 (LEFT-KEYS K5, R8): the supply rule (BIRTH-3, BR4/BR5) has this town buy its grapes in, and
  // under the siege a house on a bought input is curtailed (crisisStoppedRow.js :: houseDependenceIn, S1 (i)): the row is not bare
  // where it was read, and its mark is the siege's now. The vintner short of grapes keeps its row above (r2r-city-48).
  ['bar0-city-under_siege+famine-rand-9', 'House wine by the jug or bottle.', 'Curtailed by the siege.'], // C25841 where it was read
  ['r2s-under_siege-hamlet-3', 'Fair prices, because the sellers compete', SIEGE], // C13905's class: the periodic market's trading day
];
/** (seed, a true sibling that must print unmarked). */
const KEEP = [
  ['r2r-town-15', CATCH], // a fish market on a live river fishery
  // RE-KEYED 2026-12-23 (RUN 22): was r2r-town-29; it brings in no salted fish now; the lowest of the family whose ground is spent and whose salted fish comes in: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  // RE-KEYED 2026-12-24 (GOODS 2: every service is rolled on its own key, orders 103, 109 to 118): was r2r-town-3; its fish market sells none in bulk now; the lowest of the family that shows it
  ['r2r-town-98', 'Bulk purchase by taverns, institutions, and inland traders.'], // its buyers are fed by the salted import (declared free)
  // RE-KEYED 2026-12-23 (RUN 22): was r2r-town-16; no vintner sells there now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  ['r2r-town-22', 'House wine by the jug or bottle.'], // a vintner the grapes reach
];
/** (seed, old words that must not print, the words that print instead). */
const REWORDED = [
  // PDF-CURE D-7b (the fifteenth chair's ruling, 2026-12-05): a lone smuggling waypoint no longer makes crime the government,
  // so the waypoint-only towns that proved these two rows (r2r-village-53, bar0-hamlet-under_siege-rand-7) hold no crime
  // court now (WAYPOINT_ONLY below); the rows are proven where a Thieves' Guild stands and the court stands with it
  // RE-KEYED 2026-12-22 (RUN 2, the law of the seat and the names re-dealt every birth): r2s-wartime-town-3 holds no crime court now; the first
  // of the family where one stands
  ['r2s-wartime-town-28', 'The guild adjudicates conflicts.', 'Those who run the crime here settle quarrels.'], // C14655's class
  ['r2s-wartime-town-28', 'The organization decides what flows through here.', 'Nothing moves through here without the leave of those who run the crime, and anyone who tries it is removed.'], // C14652's class: true where a Thieves' Guild stands
  ['bar0-hamlet-under_siege-rand-7', 'sold by clergy who read their canon loosely', "Absolution on paper, sealed in a distant authority's name and sold to whoever will pay."], // C14664
];
/** PDF-CURE D-7b: the towns whose only criminal house is a smuggling waypoint (no criminal power): no crime court at all. */
const WAYPOINT_ONLY = ['r2r-village-53', 'bar0-hamlet-under_siege-rand-7'];
/** (seed, words that must still print: a town with the body the line names). */
const KEEP_WORDS = [
  // RE-KEYED 2026-12-25 (slips-place: a culture whose house of worship is no church says no "church"): was r2r-town-8; the lowest that prints it
  ['r2r-town-87', 'Formal church forgiveness, sold by clergy who read their canon loosely.'], // a church of the town's own stands
];

/** @param {string} t */
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** @param {string} text @param {string} mark @param {string} desc */
const markedBefore = (text, mark, desc) => new RegExp(`${esc(mark)}${mark.endsWith('.') ? '' : '[^.]*\\.'} ${esc(desc)}`).test(text);

/** @type {Map<string, any>} */
const towns = new Map();
/** @param {string} seed */
const town = (seed) => { if (!towns.has(seed)) towns.set(seed, born(seed)); return towns.get(seed); };
/** @param {string} seed */
async function servicesText(seed) {
  const s = town(seed);
  cleanup();
  const { ServicesTab } = await import('../../src/components/new/tabs/ServicesTab.jsx');
  return render(<ServicesTab services={s.availableServices} settlement={s} narrativeNote={null} />).container.textContent || '';
}

describe('BAR3-SERVICES batch 1: a row carries the mark its state makes true; a row names the body the town has', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

  test('MARKED: each row prints with its mark before it', async () => {
    const failures = [];
    for (const [seed, desc, mark] of MARKED) {
      const text = await servicesText(seed);
      if (!text.includes(desc)) { failures.push(`${seed}: the row does not print (${desc})`); continue; }
      if (!markedBefore(text, mark, desc)) failures.push(`${seed}: "${desc}" prints without "${mark}"`);
    }
    expect(failures).toEqual([]);
  }, 600_000);

  test('KEEP: each true sibling prints unmarked', async () => {
    const failures = [];
    for (const [seed, desc] of KEEP) {
      const text = await servicesText(seed);
      if (!text.includes(desc)) failures.push(`${seed}: the row does not print (${desc})`);
      for (const mark of MARKS) if (markedBefore(text, mark, desc)) failures.push(`${seed}: "${desc}" is marked "${mark}"`);
    }
    expect(failures).toEqual([]);
  }, 600_000);

  test('REWORDED: the old words print nowhere in these towns, the new words print; KEEP_WORDS still print', async () => {
    const failures = [];
    for (const [seed, old, now] of REWORDED) {
      const text = await servicesText(seed);
      if (text.includes(old)) failures.push(`${seed}: prints "${old}"`);
      if (!text.includes(now)) failures.push(`${seed}: does not print "${now}"`);
    }
    for (const [seed, words] of KEEP_WORDS) if (!(await servicesText(seed)).includes(words)) failures.push(`${seed}: does not print "${words}"`);
    // D-7b: a waypoint-only town prints the court in neither words, and still prints its services (the anchor: the town's own rows)
    for (const seed of WAYPOINT_ONLY) {
      const text = await servicesText(seed);
      if (text.length === 0) failures.push(`${seed}: prints no services at all`);
      for (const [s2, old, now] of REWORDED) if (s2 === 'r2s-wartime-town-28') for (const w of [old, now]) if (text.includes(w)) failures.push(`${seed}: prints "${w}"`); // the court's rows
    }
    expect(failures).toEqual([]);
  }, 600_000);
});

const CURTAILED = 'Curtailed by the siege.';
/** (seed, the house's roster name, its own row that prints on offer beside it). Smallest to largest. */
const CURTAILED_HOUSES = [
  ['r2s-under_siege-village-0', "Travelers' inn", 'Meals'],
  ['r2s-under_siege-village-0', "Cartographer's workshop", 'Map making'],
  // RE-KEYED 2026-12-23 (RUN 22): was r2s-under_siege-town-2; its inns read otherwise now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  ['r2s-under_siege-town-0', 'Inn (multiple)', 'Meals and drink'], // B1(i) (CLOSE-7 BATCH; R24e (2)): re-anchored by the census family's own order: r2s-under_siege-town-1 is a desert town whose lost food houses (Fish market, Hunter's lodge) leave its inn stopped, not curtailed; town-2 (mountain) is the family's first non-desert birth with an Inn (multiple) offering 'Meals and drink'
  // RE-KEYED 2026-12-23 (RUN 22): was r2s-under_siege-city-0; it has no such quarter now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  ['r2s-under_siege-city-2', 'Luxury goods quarter', 'Custom commissions'],
  ['r2r-metropolis-14', 'Inns and taverns (district)', 'Entertainment'],
  ['r2r-metropolis-14', 'Cemetery network', 'Central register'],
];
/** (seed, a house every row of which the siege stops: its rows say so in the siege's own words). */
const KEEP_STOPPED = [
  // RE-KEYED 2026-12-23 (RUN 22): was r2s-under_siege-town-0; it holds no annual fair now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  ['r2s-under_siege-town-1', 'Annual fair'],
  // RE-KEYED 2026-12-23 (RUN 22): was r2s-under_siege-town-0; it has no carriers' guild now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  ['r2s-under_siege-town-1', "Carriers' guild"],
];

/** @param {string} seed @param {string} name */
const houseOf = (seed, name) => (town(seed).institutions || []).find((i) => i && i.name === name);
/** @param {string} seed */
async function institutionsText(seed) {
  const s = town(seed);
  cleanup();
  const { default: InstitutionsTab } = await import('../../src/components/new/tabs/InstitutionsTab.jsx');
  return render(<InstitutionsTab settlement={s} />).container.textContent || '';
}
/** The house's line as the tab prints it behind a mark: the one of ordinary times, which says nothing of the siege. @param {string} seed @param {any} inst */
const ordinaryOnTab = (seed, inst) => {
  const line = descOfOrdinaryTimes(String(institutionDescription(inst, town(seed), { audience: 'owner' }) || '').trim(), town(seed), { audience: 'owner' });
  expect(line, `${seed}: ${inst.name} has a line of ordinary times`).toMatch(/\w/);
  expect(line, `${seed}: ${inst.name}'s line of ordinary times tells no siege`).not.toMatch(/\bsiege\b|while the roads are held/); // anchored: the line above holds words
  return line;
};
/** The Journal's Institutions page, as a reader sees it. @param {string} seed */
const journalInstitutions = (seed) => {
  const s = town(seed);
  const page = buildJournalPages(buildViewModel({ settlement: s }), { settlement: s }).find((p) => p.name === 'Institutions');
  return String(page?.markdown ?? '').replace(/\\([\\`*_{}[\]()#+\-.!|>~<])/g, '$1').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"'); // row 1462: the module's marks read as the record's
};

describe('BAR3-SERVICES-2 batch 2 (SV7): a house is "Stopped" only if every row of it is stopped', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

  test('CURTAILED: the house reads "Curtailed by the siege." on the tab, the PDF and the Journal; its free row prints on offer', async () => {
    const failures = [];
    for (const [seed, name, row] of CURTAILED_HOUSES) {
      const inst = houseOf(seed, name);
      if (!inst) { failures.push(`${seed}: no ${name} on the roster`); continue; }
      const desc = String(institutionDescription(inst) || '').trim();
      if (!desc) { failures.push(`${seed}: ${name} has no description to mark`); continue; }
      const tab = await institutionsText(seed);
      // THE CHAIR'S SIGNING at NAMES ROWS BUILD 10's seating (N-138 point 5): the tab prints the house's line as the town prints it, through the
      // door (a rung's signed twin where the culture renames the house); the PDF's and the Journal's expectations stand
      // RE-AIMED 2026-12-25: a marked house was described by its line of the siege; it is by its line of ordinary times now, by 1a01cedf90
      const tabDesc = ordinaryOnTab(seed, inst);
      if (!tab.includes(`${CURTAILED} ${tabDesc}`)) failures.push(`${seed}: the Institutions tab does not print "${CURTAILED} ${tabDesc}" (${name})`);
      if (!tab.includes(row) || tab.includes(`${row} (stopped)`)) failures.push(`${seed}: ${name}'s "${row}" does not print on offer`);
      const pdf = markedOnPage(town(seed), 'house', inst, desc);
      if (pdf !== `${CURTAILED} ${desc}`) failures.push(`${seed}: the PDF prints "${pdf}" (${name})`);
      const journal = journalInstitutions(seed);
      if (!journal.includes(`${CURTAILED} ${desc}`)) failures.push(`${seed}: the Journal does not print "${CURTAILED} ${desc}" (${name})`);
    }
    expect(failures).toEqual([]);
  }, 600_000);

  test('KEEP_STOPPED: a house every row of which is stopped still reads "Stopped by the siege."', async () => {
    const failures = [];
    for (const [seed, name] of KEEP_STOPPED) {
      const inst = houseOf(seed, name);
      if (!inst) { failures.push(`${seed}: no ${name} on the roster`); continue; }
      const desc = String(institutionDescription(inst) || '').trim();
      if (!desc) { failures.push(`${seed}: ${name} has no description to mark`); continue; }
      // RE-AIMED 2026-12-25: the tab's line is the one of ordinary times, by 1a01cedf90 (as above)
      if (!(await institutionsText(seed)).includes(`${SIEGE} ${ordinaryOnTab(seed, inst)}`)) failures.push(`${seed}: ${name} does not read "${SIEGE}" on the tab`);
      if (markedOnPage(town(seed), 'house', inst, desc) !== `${SIEGE} ${desc}`) failures.push(`${seed}: ${name} does not read "${SIEGE}" in the PDF`);
    }
    expect(failures).toEqual([]);
  }, 600_000);
});

/** (seed, the field house's catalogue id, its row on the Services tab or null where it has none). Smallest to largest. */
const FIELD = [
  ['r2s-under_siege-thorp-0', 'subsistence_farming', null],
  ['r2s-under_siege-thorp-3', 'woodcutter_s_camp', null],
  ['r2s-under_siege-hamlet-1', 'dairy_farmer', 'Fresh milk'],
  ['r2s-under_siege-hamlet-2', 'shepherd', 'Livestock management'],
  ['r2s-under_siege-village-2', 'beekeeper', 'Honey'],
  ['r2s-under_siege-village-0', 'farmland', 'Grain at harvest'],
  ['r2s-under_siege-city-0', 'salt_works', 'Salt production'],
  // RE-KEYED 2026-12-23 (RUN 22): was r2s-under_siege-city-3; it works no mine now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  ['r2s-under_siege-city-4', 'mine', 'Raw extraction'],
  ['r2s-under_siege-metropolis-0', 'charcoal_burner', 'Charcoal supply'],
  // SV8b: the work beyond the gates the record holds going on (a fishing chain the landing works; game on the food record)
  ['r2s-under_siege-hamlet-0', 'fisher_s_landing', 'Fresh fish'],
  ['r2s-under_siege-hamlet-3', 'hunter_s_lodge', 'Game meat'],
  // RE-KEYED 2026-12-24 (GOODS 2: every service is rolled on its own key, orders 103, 109 to 118): was r2r-village-21; its landing sells no salted fish now; the lowest of the family that shows it
  ['r2r-village-380', 'fisher_s_landing', 'Salted fish'],
];
/** (seed, a coaching inn whose "Lodging" is the siege twin that goes on). */
const ON_OFFER = [
  ['r2s-under_siege-town-0', 'Coaching inn'],
  ['r2r-metropolis-14', 'Coaching inn'],
];
/** (seed, catalogue id, the mark the house keeps: null for none). */
const KEEP_FIELD = [
  ['r2r-village-3', 'mine', null],
  ['r2s-plague_onset-village-0', 'farmland', null],
  ['r2s-famine-village-0', 'farmland', 'Scarce in the famine.'],
  ['r2s-under_siege-thorp-1', 'access_to_external_mill', SIEGE],
  // SV8b: the record cannot tell (no chain on the water; no game on the food record): "Stopped by the siege." stands
  ['r2s-under_siege-thorp-0', 'fishing_community', SIEGE],
  ['r2s-under_siege-town-4', 'hunter_s_lodge', SIEGE], // B1(i) (CLOSE-7 BATCH; R24e (2)): re-anchored by the census family's own order: town-1 is a DESERT town with no game, whose Hunter's lodge the land now withholds (the very fault B1(i) cures); town-4 (coastal) is the family's first non-desert birth whose lodge prints the plain stop (town-0's adds "Short of game.")
];

/** The siege's partial mark before a description, a short mark (S5) between them where the house is short too. @param {string} text @param {string} desc */
const curtailedBefore = (text, desc) => new RegExp(`${esc(CURTAILED)}( Short of [^.]*\\.)? ${esc(desc)}`).test(text);
/** @param {string} seed @param {string} id */
const houseById = (seed, id) => (town(seed).institutions || []).find((i) => i && (i.catalogId || catalogIdForName(i.name)) === id);
/** @param {string} seed @param {string} house @param {string} name */
const rowOf = (seed, house, name) => serviceRowsOf(town(seed).availableServices).map((x) => x.svc).find((v) => v.institution === house && v.name === name);

describe('BAR3-SERVICES-3 batch 3 (SV8, SV7b): the land worked under a siege is curtailed; a twin that goes on is on offer', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

  test('FIELD: the house reads "Curtailed by the siege." on the tab, the PDF and the Journal, and its row on the Services tab', async () => {
    const failures = [];
    for (const [seed, id, row] of FIELD) {
      const inst = houseById(seed, id);
      if (!inst) { failures.push(`${seed}: no ${id} on the roster`); continue; }
      const desc = String(institutionDescription(inst) || '').trim();
      if (!desc) { failures.push(`${seed}: ${id} has no description to mark`); continue; }
      // the tab prints the line in plain words where the table of them holds it (second pass, row 1308); the record keeps its own
      const shown = descPrintedBritish(desc, seed.split('-').at(-2));
      if (!curtailedBefore(await institutionsText(seed), shown)) failures.push(`${seed}: the Institutions tab does not print "${CURTAILED} ${shown}" (${id})`);
      const pdf = String(markedOnPage(town(seed), 'house', inst, desc));
      if (!curtailedBefore(pdf, desc) || !pdf.startsWith(CURTAILED)) failures.push(`${seed}: the PDF prints "${pdf}" (${id})`);
      if (!curtailedBefore(journalInstitutions(seed), desc)) failures.push(`${seed}: the Journal does not print "${CURTAILED} ${desc}" (${id})`);
      if (row) {
        const svc = rowOf(seed, inst.name, row);
        if (!svc) { failures.push(`${seed}: no "${row}" row of ${inst.name}`); continue; }
        if (!curtailedBefore(await servicesText(seed), String(churchLineShown(svc.desc, town(seed))))) failures.push(`${seed}: the Services tab does not print "${CURTAILED} ${svc.desc}" (${row})`);
      }
    }
    expect(failures).toEqual([]);
  }, 600_000);

  test('ON_OFFER: the coaching inn reads "Curtailed by the siege."; its Lodging twin prints on offer, no door word', async () => {
    const failures = [];
    for (const [seed, name] of ON_OFFER) {
      const inst = houseOf(seed, name);
      if (!inst) { failures.push(`${seed}: no ${name} on the roster`); continue; }
      const desc = String(institutionDescription(inst) || '').trim();
      const tab = await institutionsText(seed);
      if (!tab.includes(`${CURTAILED} ${desc}`)) failures.push(`${seed}: the Institutions tab does not print "${CURTAILED} ${desc}"`);
      if (!tab.includes('Lodging') || tab.includes('Lodging (stopped)')) failures.push(`${seed}: "Lodging" does not print on offer`);
      if (markedOnPage(town(seed), 'house', inst, desc) !== `${CURTAILED} ${desc}`) failures.push(`${seed}: the PDF does not print "${CURTAILED}"`);
      if (!journalInstitutions(seed).includes(`${CURTAILED} ${desc}`)) failures.push(`${seed}: the Journal does not print "${CURTAILED}"`);
    }
    expect(failures).toEqual([]);
  }, 600_000);

  test('KEEP_FIELD: the same houses unmarked in a calm town and under an outbreak; the famine and the mill keep their marks', async () => {
    const failures = [];
    for (const [seed, id, mark] of KEEP_FIELD) {
      const inst = houseById(seed, id);
      if (!inst) { failures.push(`${seed}: no ${id} on the roster`); continue; }
      const desc = String(institutionDescription(inst) || '').trim();
      const want = mark ? `${mark} ${desc}` : desc;
      if (markedOnPage(town(seed), 'house', inst, desc) !== want) failures.push(`${seed}: the PDF does not print "${want}" (${id})`);
      const tab = await institutionsText(seed);
      // SPELLING 3 (B), the chair's ruling on the count (01:49 UTC on 2026-12-20): the tab prints the stored line through the
      // one spelling's print step at the one reader; the stored line (and the PDF's line above) stays as stored
      const tabWant = mark ? `${mark} ${descPrintedBritish(desc)}` : descPrintedBritish(desc);
      if (!tab.includes(tabWant)) failures.push(`${seed}: the Institutions tab does not print "${tabWant}" (${id})`);
      if (!mark && tab.includes(`${CURTAILED} ${desc}`)) failures.push(`${seed}: ${id} reads "${CURTAILED}" with no siege`);
    }
    expect(failures).toEqual([]);
  }, 600_000);
});
