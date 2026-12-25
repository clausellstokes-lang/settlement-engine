/**
 * bar3DefeconLines.test.js — BAR3-DEFECON batch 1 (REVIEW-BAR-3's and the wide read's DEFECON rows; the chair's prompt of
 * 2026-11-15, items 1, 2 and 4; vetoable by the owner). Each line is read against the town's own record:
 *   · C20212 C26238 "Everyone comes in by the gates, where the guard sees them." where a house moves goods beneath the walls
 *     (`safetyLineTruth.js :: beneathTheWalls`): its twin;
 *   · C55188 "the guard is very well drilled and alert" where no garrison or watch stands; C55187 the gate line's no-gate twin
 *     names no watcher;
 *   · C25320 "most are settled before they come to blows" where the safety label reads violence (`quarrelUnderViolence`);
 *   · C14930 the religious-fraud line's church and clergy where the place has only access to a neighbour's church;
 *   · C12387 "No single dominant organization" beside the crime structure's one ring (`criminalStructureKeyOf`);
 *   · the theocratic-economy flag only where the tithes lead the income record and a religious power is Strong or Dominant;
 *   · C10009 C19458 the siege's "What is already in store is all there will be" where food is still grown or made by magic;
 *   · C20434 the siege's "cannot cover ~N lbs" counts no import a closed siege lets in.
 * Births of the census's own seeds (CENSUS-3 seedcfg.mjs: the r2r- and r2s- arms, and the readers' bar0- arm). Each NOT pair
 * is red at the batch's base (8b45191a5); each KEEP pair is green before and after.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { RULES, stateWords } from '../helpers/pageLaws/law9.mjs';
import { DOSSIER_STATE_PROSE_ECONOMY as ECONOMY } from '../../src/data/dossierStateProse/economy.generated.js';

const SIZE = '(thorp|hamlet|village|town|city|metropolis)';
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** @param {string} seed */
const cfgFor = (seed) => {
  let m = seed.match(new RegExp(`^r2r-${SIZE}-(\\d+)$`));
  if (m) return birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] });
  m = seed.match(new RegExp(`^r2s-(\\w+)-${SIZE}-(\\d+)$`));
  if (m) return birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] });
  m = /** @type {RegExpMatchArray} */ (seed.match(new RegExp(`^bar0-${SIZE}-([a-z_+]+)-([a-z_]+)-(\\d+)$`)));
  const st = m[2] === 'calm' ? [] : m[2].split('+');
  return birthConfig({ ...DEFAULT_CONFIG, ...(m[3] === 'rand' ? {} : { tradeRouteAccess: m[3] }), settType: m[1], selectedStressesRandom: false, selectedStresses: st, _randomizePriorities: true });
};
/** @type {Map<string, any>} */ const towns = new Map();
const town = (/** @type {string} */ seed) => {
  if (!towns.has(seed)) towns.set(seed, generateSettlementPipeline(cfgFor(seed), null, { seed, customContent: {} }));
  return towns.get(seed);
};
/** @param {unknown} text @returns {string[]} its sentences */
const sentences = (text) => String(text ?? '').split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
/** @param {any} t @param {'safetyDesc' | 'guardEffectivenessDesc'} field */
const safety = (t, field) => sentences(t.economicState?.safetyProfile?.[field]);
/** @param {any} t @returns {string[]} the viability's issue texts */
const issueTexts = (t) => (t.economicViability?.issues || []).map((/** @type {any} */ i) => String(i?.description ?? ''));
/** @param {any} t @returns {string[]} the crime types' lines */
const crimeLines = (t) => (t.economicState?.safetyProfile?.crimeTypes || []).map((/** @type {any} */ c) => String(c?.desc ?? ''));

const STORES = 'The siege has cut every road in, and the outlying farms are abandoned or burned. What is already in store is all there will be until it lifts.';
const GROWN = 'The siege has cut every road in, and the outlying farms are abandoned or burned. What is still grown here and what is already in store are all there will be until it lifts.';
const GROWN_MAGIC = 'The siege has cut every road in, and the outlying farms are abandoned or burned. What is still grown here, what magic makes, and what is already in store are all there will be until it lifts.';
const NO_DOMINANT = 'Petty theft, small frauds and chance violence go on all the time. No single dominant organization';

/** @type {Array<{ seed: string, read: (t: any) => string[], not: string, instead: string, row: string }>} */
const NOT = [
  { row: 'C20212', seed: 'r2r-city-18', read: (t) => safety(t, 'safetyDesc'), not: 'Everyone comes in by the gates, where the guard sees them.', instead: 'The guard keeps the gates, but smugglers have ways in beneath the walls.' },
  { row: 'C26238', seed: 'r2r-metropolis-29', read: (t) => safety(t, 'safetyDesc'), not: 'Everyone comes in by the gates, where the guard sees them.', instead: 'The guard keeps the gates, but smugglers have ways in beneath the walls.' },
  { row: 'C55188', seed: 'r2r-hamlet-11', read: (t) => safety(t, 'safetyDesc'), not: 'With monsters always about, the guard is very well drilled and alert.', instead: 'There are always monsters about, and everyone here is on their guard.' },
  { row: 'C55187', seed: 'r2r-village-6', read: (t) => safety(t, 'safetyDesc'), not: 'The walls leave few ways in, and the guard watches them.', instead: 'The walls leave few ways in.' },
  // RE-AIMED 2026-12-23 (d2c40b09df: safe or dangerous): was r2r-hamlet-19, Unsafe now and no longer Dangerous, where the original is true; the lowest hamlet whose label reads violence and draws the line
  { row: 'C25320', seed: 'r2r-hamlet-139', read: (t) => safety(t, 'guardEffectivenessDesc'), not: 'A quarrel goes to the heads of the oldest families, and most are settled before they come to blows.', instead: 'A quarrel goes to the heads of the oldest families, though many come to blows first.' },
  // RE-AIMED 2026-12-23 (d2c40b09df: safe or dangerous): was bar0-thorp-calm-rand-8, Unsafe now, where the original is true; the lowest thorp of its family whose label reads violence and draws the line
  { row: 'C25320', seed: 'bar0-thorp-calm-rand-27', read: (t) => safety(t, 'guardEffectivenessDesc'), not: 'A quarrel goes to the heads of the oldest families, and most are settled before they come to blows.', instead: 'A quarrel goes to the heads of the oldest families, though many come to blows first.' },
  { row: 'C14930', seed: 'bar0-hamlet-under_siege-rand-7', read: crimeLines, not: "People's trust in the church is cover for fraud: fake relics, forged dispensations, and corrupt clergy who are in it for the money.", instead: "Fake relics and forged grants are sold here in the faith's name, by people who are in it for the money." },
  { row: 'C10009', seed: 'r2r-thorp-45', read: issueTexts, not: STORES, instead: GROWN },
  { row: 'C19458', seed: 'r2r-village-21', read: issueTexts, not: STORES, instead: GROWN_MAGIC },
  // RE-AIMED 2026-12-23 (3d53e4737e: what stands where), RE-KEYED BY IDENTITY: the same town and claim, its fields grow 7 lbs more a day (1027 to 1034), so 1978 and 2560 read 1975 and 2556, the shares unmoved
  { row: 'C20434', seed: 'r2s-under_siege-town-2', read: issueTexts, not: 'Settlement cannot cover ~1978 lbs of food per day (40% of needs) and has no dependable trade route.', instead: 'Settlement cannot cover ~2560 lbs of food per day (52% of needs) and has no dependable trade route.' }, // RE-KEYED BY IDENTITY 2026-12-25: 1975 and 2556 -> 1978 and 2560, why: the same town's harvest is worked by its grain land now, the shares unmoved
];
/** KEEP: each cured line's true sibling, where the state that made it false is absent. */
const KEEP = [
  { seed: 'r2r-town-6', read: (/** @type {any} */ t) => safety(t, 'safetyDesc'), line: 'Everyone comes in by the gates, where the guard sees them.' },
  { seed: 'r2r-city-28', read: (/** @type {any} */ t) => safety(t, 'safetyDesc'), line: 'With monsters always about, the guard is very well drilled and alert.' },
  { seed: 'r2r-thorp-20', read: (/** @type {any} */ t) => safety(t, 'guardEffectivenessDesc'), line: 'A quarrel goes to the heads of the oldest families, and most are settled before they come to blows.' },
  { seed: 'r2r-town-15', read: crimeLines, line: "People's trust in the church is cover for fraud: fake relics, forged dispensations, and corrupt clergy who are in it for the money." },
];

beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

describe('BAR3-DEFECON batch 1: the safety and food lines read the town they print in', () => {
  test('NOT: each false line is gone, and its twin prints in its place', () => {
    const failures = collectSeedFailures(NOT, (p) => {
      expectAbsentWithAnchor(p.read(town(p.seed)), p.not, p.instead, `${p.row} ${p.seed}`);
    });
    expectNoSeedFailures(failures);
  }, 600_000);

  test('NOT C12387: "No single dominant organization" is not printed beside the one ring; the background line keeps its theft', () => {
    // RE-AIMED 2026-12-22 (the grid's law): was r2s-occupied-town-1, which prints no background-crime line now
    // RE-AIMED 2026-12-23 (3d53e4737e: what stands where): was r2s-occupied-town-199; no occupied town of 400 prints a background-crime line now, and r2r-town-58 is the lowest r2r-town that prints it beside the one ring
    const lines = crimeLines(town('r2r-town-58'));
    const background = lines.find((l) => l.startsWith('Petty theft and small frauds go on all the time')); // SLIPS (2026-12-25): the ring puts down chance violence, so the line names none
    expect(background, 'the background-crime line prints').toBeTypeOf('string');
    expect(String(background).startsWith(NO_DOMINANT), 'its no-dominant lead').toBe(false);
    expect(String(background)).toContain('mostly the work of people who have too little');
    // anchored: the lead looked for is the one the pool writes (ea521f2beb spells it organization): a town with no one ring still prints it
    // (RE-AIMED 2026-12-23 (3d53e4737e: what stands where): was r2r-town-24, whose crime is organized now; r2r-town-286 is the only r2r-town of 400 that prints it)
    expect(crimeLines(town('r2r-town-286')).filter((l) => l.startsWith(NO_DOMINANT)).length, 'the no-dominant lead prints where no ring stands').toBeGreaterThan(0);
  }, 300_000);

  test("LAW 9's rule on the organized hands finds both of its lines as the pools write them", () => {
    const loose = String(crimeLines(town('r2r-town-286')).find((l) => l.startsWith(NO_DOMINANT)));
    const [hands] = [...JSON.stringify(ECONOMY).matchAll(/"text":"([^"]*same organized hands each time[^"]*)"/g)].map((m) => m[1]);
    expect(hands, 'the pool holds the organized-hands line').toBeTypeOf('string');
    const page = (/** @type {string[]} */ lines) => ({ tabs: { 'Systems/Economics': lines }, all: lines.map((text, i) => ({ tab: 'Systems/Economics', i, text })), crises: new Set() });
    const rule = /** @type {any} */ (RULES.find((r) => r.rule === '9a.hands'));
    const found = (/** @type {string[]} */ lines) => { const T = page(lines); return rule.run(T, stateWords(T)); };
    expect(found([loose, hands]).length, 'both on one page').toBeGreaterThan(0);
    expect(found([hands]), 'the hands alone').toEqual([]);
    expect(found([loose]), 'the loose crime alone').toEqual([]);
  }, 300_000);

  test('the theocratic flag stands only where the tithes lead the income and a religious power is Strong or Dominant', () => {
    expect(town('r2r-metropolis-3').economicState.safetyProfile.flags.theocraticEconomy, 'r2r-metropolis-3: Minor, 9%').toBe(false);
    // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2r-town-54's faith lit stands at Significant (its tithes 27%, still the largest), so the flag falls; the
    // lowest r2r-town whose tithes lead the income beside a Strong or Dominant religious power is town-19 (19 85 of 200)
    // RE-PICKED 2026-12-21 (INCOME SHARES 3, the owner's ordered rule: the reckoner lays the income shares, and the third settler
    // asks the flag again on the final rows): r2r-town-19's tithes 25% -> 24%, under its Market Taxes' 25%, so its flag falls; the
    // next r2r-town of the same count whose tithes lead beside a Strong or Dominant religious power is town-85
    expect(town('r2r-town-85').economicState.safetyProfile.flags.theocraticEconomy, 'r2r-town-85: Dominant, 44%, the largest').toBe(true);
  }, 300_000);

  test('KEEP: each true sibling still prints where the state is absent', () => {
    const failures = collectSeedFailures(KEEP, (k) => { expect(k.read(town(k.seed))).toContain(k.line); });
    expectNoSeedFailures(failures);
  }, 600_000);
});
