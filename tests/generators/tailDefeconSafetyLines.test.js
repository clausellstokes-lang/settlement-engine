/**
 * tests/generators/tailDefeconSafetyLines.test.js — TAIL-DEFECON batch 1 (2026-11-14; the READ-ALL worklist of the
 * DEFECON group, `docs/chair/2026-11-14/tail/TAIL-DEFECON-HANDBACK.md`): the safety profile's lines say only what the
 * record holds. Each GONE pair is a census town (the 720's configuration) that printed the sentence where its own
 * record makes it false, red at the base bcad1a358; each names what prints in its place, or that the slot is silent by
 * design. Each KEEP pair is a town where the original is true, and still prints it.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { settleCrimeLinesToSignal, NO_WATCH_SMALL } from '../../src/generators/safetyProfile.js';
// RE-PICKED 2026-12-22 (the grid of governments, the names by people, the crime road): the lowest seed of the same family that holds the row's own rule: r2s-plague_onset-village-3 -> r2s-plague_onset-village-160, r2s-infiltrated-town-2 -> r2s-infiltrated-town-3

// RE-KEYED 2026-12-23 (RUN 17; the forge's figures were set for the opening: d2c40b09df safe or dangerous, 3d53e4737e what stands where): the lowest seed of the same family that shows the row by itself, searched over 400: GONE 23466 r2r-village-49 -> 79 (a watch stands in 49), 02876 r2s-wartime-town-154 -> 117, 15308 r2r-village-53 -> 23; KEEP 16568 r2r-village-10 -> r2r-city-9 (no village or town of 400 prints it), 20616 r2s-recently_betrayed-town-3 -> 1. GONE 16568 r2r-hamlet-54 stands red: no hamlet can be Dangerous since d2c40b09df (FOR THE CHAIR)
// The census's 720 configuration (SECOND-WAVE-CENSUS births.mjs): every random dial on.
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
function censusBirth(seed) {
  let m = seed.match(/^r2r-(\w+)-(\d+)$/);
  if (m) return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] }), null, { seed, customContent: {} });
  m = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-(\d+)$/);
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] }), null, { seed, customContent: {} });
}
/** Every line the safety profile stores (what the Defense and Economics tabs print from it). */
function safetyText(s) {
  const sp = s.economicState?.safetyProfile ?? {};
  return [sp.safetyDesc, sp.guardEffectivenessDesc, sp.economicDragDesc, ...(sp.crimeTypes ?? []).map((c) => c.desc), ...(sp.plotHooks ?? [])].filter(Boolean).join('\n');
}

const SILENT = null;
/**
 * The no-watch line's opening sentence, COMPUTED from the generator's own pool (safetyProfile.js :: NO_WATCH_SMALL, its
 * third member) rather than spelled here (TAIL-CLOSE-TESTS-C). It is generator text, never drawn from a state leaf (the
 * anchor walker aligns it against DS-DEF-3 Moderate vid 5 by coincidence), so drawnProse.js would assert the wrong
 * sentence; taking it from the shipped pool keeps the same town and the same claim, and a rewording moves both.
 */
const NOBODY_PAID = NO_WATCH_SMALL[2].split('. ')[0];
/** [row, seed, the sentence that must NOT print, what prints instead (SILENT: the slot is silent by design)] */
const GONE = [
  ['23466', 'r2r-village-79', 'the local guard sees to that', 'Visitors can walk anywhere at any hour, and there is little crime.'],
  ['16568', 'r2r-hamlet-60', 'whoever controls their street', 'Residents protect themselves through their neighbours, or by paying whoever is strongest.'],
  ['07373', 'r2s-under_siege-town-3', 'Everyone comes and goes by the gates', 'The gates are shut against the siege, and the town watch holds them.'],
  ['07371', 'r2s-under_siege-city-1', 'Everyone comes and goes by the gates', 'The gates are shut against the siege, and the garrison and city watch hold them.'],
  ['20612', 'r2s-wartime-city-1', 'The garrison and city watch is well paid', 'The garrison and city watch are well paid, well equipped and patrol properly.'],
  ['20616', 'r2r-city-38', 'The garrison and city watch walks the usual rounds', 'The garrison and city watch walk the usual rounds.'],
  ['18786', 'r2s-mass_migration-village-1', 'enforcers who can be bought', "The adventurers' charter hall takes bounty work against threats"],
  ['B14103', 'r2s-occupied-thorp-1', NOBODY_PAID, 'Nobody from here is paid to keep order; the occupiers see to that themselves.'],
  ['02876', 'r2s-wartime-town-117', "A part from the wizard's tower", SILENT],
  ['B03371', 'r2s-under_siege-metropolis-2', 'Smugglers move contraband', 'The siege has shut the roads, so goods come in over the walls by night, and the smugglers ask a high price for them.'],
  // TAIL-CORPUS-DEF-5: the twin re-keyed to its cure's words (no stored food on the Defense tab: defenseWordsFindings)
  ['05801', 'r2s-under_siege-thorp-2', 'Grain, salt and preserved meat are sold in secret', 'Food is sold to whoever can pay the most.'], // ROUND 1, defence (2026-12-25): the food in store is the Food endurance line's to say
  ['18708', 'r2s-insurgency-thorp-2', 'rebel supporters and those who keep order', "The rebels' supporters brawl with people loyal to those in power."],
  ['16495', 'r2s-religious_conversion-thorp-0', 'nobody is sure who owns the religious buildings, land and endowments', SILENT],
  // BAR6-CRIME, 2026-11-16 (the chair's SV1): re-keyed by identity to its cure's words (the army's contracts, no crown named)
  ['18752', 'r2s-wartime-thorp-3', "Suppliers adulterating grain and leather sold to the army's contracts", 'Deserters passing through need food and silence, and some people here give both'], // TAIL-DISPLAY-CIVIC-3 V3, re-keyed by identity: an isolated thorp sells nothing to an army's buyers
  ['03039', 'r2s-wartime-thorp-3', 'Some people here make a living by', 'Deserters passing through need food and silence, and some people here give both'],
  ['B27552', 'r2s-wartime-thorp-3', 'Wealthy families pay poorer ones', SILENT],
  ['09343', 'r2s-mass_migration-thorp-3', 'There is good money in forged papers', 'A way onward is sold to newcomers who were told to move on.'], // TAIL-DISPLAY-CIVIC-3 V3, re-keyed by identity: no bed presumed
  ['09714', 'r2r-village-55', 'the stalls that pay their fees', 'With the siege closed round the place, goods come in by night and change hands in back rooms, at whatever the holder asks.'],
  ['09714', 'r2r-thorp-10', 'the stalls that pay their fees', 'Goods change hands here in back rooms and after dark, and nobody accounts for them.'],
  ['18208', 'r2s-infiltrated-thorp-3', 'Some goods change hands here without a licence', 'A little changes hands here between neighbours, and no one reckons it up.'],
  // PDF-CURE D-7b (2026-12-05): r2r-village-53's one criminal house is a smuggling waypoint, which no longer makes crime the
  // government, so neither the vacuum line nor its reworded twin prints; the anchor is a crime line the town still prints
  ['15308', 'r2r-village-23', 'has filled the power vacuum', 'Some goods change hands here without a licence or a duty paid.'],
  // RE-AIMED 2026-12-23 (every text pool in British spelling, -ize kept, ea521f2beb): organisation -> organization, here and in KEEP
  ['14654', 'r2s-plague_onset-village-160', 'No single dominant organization', 'Petty theft and small frauds go on all the time, mostly the work of people who have too little'],
];
/** The liveness anchor of each SILENT pair: a sibling crime line the same profile really prints. */
const LIVE = {
  'r2s-wartime-town-117': 'Alchemists and other magical practitioners working outside the law sell',
  'r2s-religious_conversion-thorp-0': 'False declarations of conversion are sold',
  'r2s-wartime-thorp-3': 'Deserters passing through need food and silence',
};
/** [row, seed, a true sibling that must still print] */
const KEEP = [
  ['23466', 'r2r-hamlet-11', 'and there is little crime; the '],
  ['16568', 'r2r-town-14', 'whoever controls their street'],
  ['07371', 'r2s-occupied-town-2', 'Everyone comes and goes by the gates'],
  ['20612', 'r2s-famine-town-1', 'The town watch is well paid and well equipped, but hunger is eroding the order it keeps.'], // TAIL-DISPLAY-CIVIC-3 V3, re-keyed by identity: the famine's twin
  ['20616', 'r2s-recently_betrayed-town-1', 'The town watch walks the usual rounds'],
  ['18786', 'r2s-religious_conversion-town-0', 'exists on paper'],
  ['B14103', 'r2s-under_siege-thorp-2', NOBODY_PAID],
  ['02876', 'r2r-town-51', "A part from the wizard's tower"],
  ['B03371', 'r2s-infiltrated-town-3', 'Smugglers move contraband'],
  ['05801', 'r2r-village-58', 'Grain, salt and preserved meat are sold in secret'],
  ['18708', 'r2r-thorp-25', 'rebel supporters and'],
  ['16495', 'r2s-religious_conversion-hamlet-1', 'nobody is sure who owns the religious buildings, land and endowments'],
  // RE-KEYED BY IDENTITY (DEBT-1, 2026-11-17): SEAM-DESKS (2026-11-17) took the leather out of the same line
  // (safetyProfile.js, the war profiteering crime: "the grain and provisions"); the same row, the same town, the line's own words
  ['18752', 'r2s-wartime-village-3', "Suppliers pad out the grain and provisions sold to the army"], // BAR6-CRIME, 2026-11-16 (SV1): re-keyed by identity
  ['09343', 'r2s-mass_migration-village-3', 'There is good money in forged papers'],
  ['09714', 'r2s-plague_onset-village-3', 'the stalls that pay their fees'],
  ['18208', 'r2r-village-12', 'Some goods change hands here without a licence'],
  ['14654', 'r2r-village-58', 'No single dominant organization'],
];

const names = (/** @type {any} */ s) => s.institutions.map((/** @type {any} */ i) => String(i.name));
/** what each re-keyed seed must hold for its row to ask anything, asserted first @type {Record<string, [string, (s: any) => boolean]>} */
const PREMISE = {
  'r2r-village-79': ['Very Safe, and no watch, garrison or militia stands', (s) => s.economicState.safetyProfile.safetyLabel === 'Very Safe' && !names(s).some((n) => /watch|garrison|militia/i.test(n))],
  'r2s-wartime-town-117': ["the alchemists' black market, and no wizard's tower", (s) => names(s).some((n) => /alchemist/i.test(n)) && !names(s).some((n) => /wizard/i.test(n))],
  'r2r-village-23': ['its one house of crime is a smuggling waypoint', (s) => s.institutions.filter((/** @type {any} */ i) => /crim/i.test(i.category)).map((/** @type {any} */ i) => i.name).join() === 'Smuggling waypoint'],
  // RE-KEYED 2026-12-25 (safety counts the houses of order, 1943778443): hamlet-54 -> 60, the lowest Dangerous hamlet; city-9 -> town-14, the lowest Dangerous place with
  // streets (no city of 330 is Dangerous now)
  'r2r-town-14': ['Dangerous, and a town', (s) => s.economicState.safetyProfile.safetyLabel === 'Dangerous' && s.tier === 'town'],
  'r2s-recently_betrayed-town-1': ['a town watch stands and no garrison', (s) => names(s).includes('Town watch') && !names(s).some((n) => /garrison/i.test(n))],
};
/** @type {Record<string, any>} */
const births = {};
const held = (/** @type {string} */ seed) => { const p = PREMISE[seed]; if (p) expect(p[1](births[seed]), `premise: ${seed}: ${p[0]}`).toBe(true); };

const towns = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of new Set([...GONE, ...KEEP].map((r) => r[1]))) { births[seed] = censusBirth(seed); towns[seed] = safetyText(births[seed]); }
}, 600000);

describe('TAIL-DEFECON batch 1: the safety lines say only what the record holds', () => {
  for (const [row, seed, gone, instead] of GONE) {
    test(`#${row} ${seed}: not "${gone}"; ${instead === SILENT ? 'silent by design' : `"${instead}"`}`, () => {
      held(seed);
      expectAbsentWithAnchor(towns[seed], gone, instead === SILENT ? LIVE[seed] : instead, `#${row} ${seed}`);
      if (instead !== SILENT) expect(towns[seed]).toContain(instead);
    });
  }
  for (const [row, seed, kept] of KEEP) {
    test(`#${row} ${seed} keeps "${kept}"`, () => { held(seed); expect(towns[seed]).toContain(kept); });
  }
  test('#15308 keeps the vacuum line where a criminal seat governs', () => {
    const desc = "The thieves' guild has filled the power vacuum left by absent or failed civil authority. It provides a form of order and extracts a price for it.";
    const e = { safetyProfile: { crimeTypes: [{ type: 'Criminal governance', desc }] }, activeChains: [] };
    const seats = [{ faction: "Thieves' Guild", category: 'criminal', isGoverning: true }];
    expect(settleCrimeLinesToSignal(e, { seats, estate: [] }).safetyProfile.crimeTypes[0].desc).toBe(desc);
  });
});
