/**
 * W2-FIX-DATA-4 (2026-11-13), round two on the data lane's own files: the medium lines of the cold list REVIEW-W2A-3
 * (twenty fresh towns read cold at 817980b33, `docs/chair/2026-11-13/REVIEW-W2A-3-COLD-LIST.json` on
 * lane/review-w2a-2026-11-12) that no seat had touched, each reproduced false at 34520a697 in the app's configuration
 * shape (the reviewer's: DEFAULT_CONFIG, the stress panel with Random off, `_randomizePriorities`), one arm per cause.
 *
 * THIS FILE REDS WHEN a town prints one of those lines again where its record makes it false, or when the place it is
 * true in loses it.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

/** A REVIEW-W2A-3 town in the app's shape (its seed names its size and the crises chosen in the panel). */
const bornRw3 = (/** @type {string} */ seed) => {
  const m = /** @type {RegExpMatchArray} */ (seed.match(/^rw3-(\w+?)-(.+)-(\d+)$/));
  const stresses = m[2] === 'calm' ? [] : m[2].split('+');
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: m[1], selectedStressesRandom: false, selectedStresses: stresses, _randomizePriorities: true }), null, { seed, customContent: {} });
};
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** A town of the second-wave census's corpus (`r2r-<size>-<i>`: every dial random), as its births script makes it. */
const bornCensus = (/** @type {string} */ seed) => {
  const m = /** @type {RegExpMatchArray} */ (seed.match(/^r2r-(\w+)-(\d+)$/));
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] }), null, { seed, customContent: {} });
};
/** A ROUND-3 town (REVIEW-R2-STAGES, `rr2s-<size>-<calm|crises>-<rand|route>-<i>`), as its renderer births it. */
const bornRr2s = (/** @type {string} */ seed) => {
  const m = /** @type {RegExpMatchArray} */ (seed.match(/^rr2s-(\w+?)-([a-z_+]+)-([a-z_]+)-(\d+)$/));
  const route = m[3] === 'rand' ? {} : { tradeRouteAccess: m[3] };
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...route, settType: m[1], selectedStressesRandom: false, selectedStresses: m[2] === 'calm' ? [] : m[2].split('+'), _randomizePriorities: true }), null, { seed, customContent: {} });
};
const servicesOf = (/** @type {any} */ s) => /** @type {any[]} */ (Object.values(s.availableServices || {}).flat());

describe('W2-FIX-DATA-4: round two\'s medium lines in this lane\'s files', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 60_000);

  test('a coastal port with no river: its boatyard and ferry speak of the water, not the river (#502, #507, #508; rw3-village-famine-13)', () => {
    // RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the tuning): rw3-village-famine-1 -> -13;
    // -1 sells a third service there now (Boat repair, in words that name no river), and -13 is the lowest port of the family with these two alone
    const town = bornRw3('rw3-village-famine-13');
    expect([town.config.terrainType, town.config.tradeRouteAccess]).toEqual(['coastal', 'port']);
    const houses = town.institutions.filter((/** @type {any} */ i) => /^River (boatyard|ferry)$/.test(i.name));
    expect(houses.length, 'the village keeps both houses').toBe(2);
    const rows = servicesOf(town).filter((v) => /^River (boatyard|ferry)$/.test(v.institution));
    expect(rows.map((v) => v.name).sort(), 'no service leaves the list').toEqual(['Barge construction', 'River crossing']);
    const printed = [...houses.map((/** @type {any} */ i) => String(i.desc)), ...rows.map((v) => String(v.desc))];
    expect(printed.filter((t) => /\briver\b/i.test(t))).toEqual([]);
    expect(printed.join('\n')).toContain('across the water');
    // the river town keeps its river lines (r2r-village-13: riverside, a road)
    const riverTown = bornCensus('r2r-village-13');
    const riverRows = servicesOf(riverTown).filter((v) => /^River (boatyard|ferry)$/.test(v.institution)).map((v) => String(v.desc));
    expect(riverRows).toContain('Transport foot travellers and small goods across the river.');
    expect(riverRows).toContain('Flat-bottomed cargo barges for the river, simpler to build than a ship.');
  }, 60_000);

  test('a stone quarry is named for what it is, never as worked now: true where the quarry is worked out (#236, #421, HIGH)', async () => {
    const { INSTITUTION_DESC_VARIANTS } = await import('../../src/data/institutionDescVariants.js');
    const { readFileSync } = await import('node:fs');
    const catalogue = readFileSync(new URL('../../src/data/institutionalCatalog.js', import.meta.url), 'utf8');
    const entry = catalogue.slice(catalogue.indexOf("name: 'Stone quarry'"), catalogue.indexOf('    {', catalogue.indexOf("name: 'Stone quarry'")));
    const STATE = /\bworking face\b|\bA working quarry\b|\bwork it\b|\bcrew of masons\b|\bsupplies walls\b|\bBuilds the walls\b|\bCuts and dresses\b|\bcut and dress the stone\b|\bmethodical winning\b|\bstone cut in an ordered working\b|\bSystematic extraction\b/;
    const texts = [...new Set([
      ...Object.entries(INSTITUTION_DESC_VARIANTS).filter(([k]) => k.endsWith('|Stone quarry')).flatMap(([, v]) => v),
      ...(entry.match(/desc: (['"])(?:\\.|(?!\1).)*\1/g) ?? []),
    ])];
    expect(texts.length, 'three catalogue texts and the six variants').toBe(9);
    expect(texts.filter((t) => STATE.test(String(t)))).toEqual([]);
    // RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the tuning): rw3-metropolis-under_siege-1 -> -0,
    // the lowest of the family whose quarry is worked out
    expectNoSeedFailures(collectSeedFailures(['rw3-metropolis-calm-1', 'rw3-metropolis-under_siege-0'], (seed) => {
      const town = bornRw3(seed);
      expect(town.config.nearbyResourcesDepleted, seed).toContain('stone_quarry');
      const quarry = town.institutions.find((/** @type {any} */ i) => i.name === 'Stone quarry');
      expect(quarry, seed).toBeTruthy();
      expect(String(quarry.desc), seed).toMatch(/quarry/i);
      // anchored: the same description is shown directly above to name its quarry
      expect(String(quarry.desc), seed).not.toMatch(STATE);
    }), 'every worked-out quarry town names its quarry for what it is');
  }, 60_000);

  test('a house the cascade adds meets the declared draw: no customs "via the port" with no docks, no river craft with no river (F2; #502)', () => {
    const roadTown = bornCensus('r2r-town-8');
    const customs = roadTown.institutions.find((/** @type {any} */ i) => i.name === 'Customs house');
    expect(customs?.source, 'the cascade added it').toBe('cascade');
    expect(roadTown.institutions.some((/** @type {any} */ i) => /\bdocks?\b|wharf|harbour/i.test(i.name)), 'no docks').toBe(false);
    expect(String(customs.desc)).toMatch(/main roads/);
    // anchored: the same description is shown directly above to name its main roads
    expect(String(customs.desc)).not.toMatch(/\bport\b|harbour/i);
    const coastTown = bornCensus('r2r-village-11');
    const yard = coastTown.institutions.find((/** @type {any} */ i) => i.name === 'River boatyard');
    expect(yard?.source, 'the cascade added it').toBe('cascade');
    expect([coastTown.config.terrainType, coastTown.config.tradeRouteAccess]).toEqual(['coastal', 'port']);
    expect(String(yard.desc), 'the boatyard speaks of the water').toMatch(/\bwater\b/);
    // anchored: the same description is shown directly above to speak of the water
    expect(String(yard.desc)).not.toMatch(/\briver\b/i);
  }, 60_000);

  test('the arrival holds the culture\'s materialized detail to its own declaration (#183; ROUND-3 HIGH #87 #112 #117)', () => {
    // RE-KEYED BY CAUSE (W2-FIX-DATA-HISTORY item D): the slavic "palisade lines ... successive stages of expansion" now
    // declares its size (tier: ≥ town), so the two small rr2s towns MATERIALIZE its small-place twin instead (the
    // materializer's own door): the false line is held out one step earlier, and the arrival still prints neither it nor
    // nothing. The bathhouse row (rw3-hamlet-calm-14; RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the tuning):
    // was rw3-hamlet-calm-1, of another culture now) still proves the arrival's own hold on a materialized detail.
    // RE-AIMED 2026-12-25: the bathhouse -> the next line of its list that is so there, by 42af2fc9e (a culture's lines are held to the finished settlement), as the two rows above
    const failures = collectSeedFailures([
      ['rr2s-thorp-calm-port-1', 'Palisade lines and river stairs', 'painted gables and fenced garden plots face the lane'],
      ['rr2s-hamlet-calm-rand-1', 'Palisade lines and river stairs', 'painted gables and fenced garden plots face the lane'],
      ['rw3-hamlet-calm-14', 'several household compounds share a green, a bathhouse, and a well', 'the older lanes have painted timber fronts and fenced gardens'],
    ], ([seed, gone, materialized]) => {
      const town = seed.startsWith('rr2s-') ? bornRr2s(seed) : bornRw3(seed);
      expect(String(town.culturalIdentity?.architecturalDetail).toLowerCase(), `${seed}: the materialized detail`).toContain(materialized.toLowerCase());
      expectAbsentWithAnchor(String(town.arrivalScene), gone, town.name, `${seed}: the arrival scene names its town`);
      expect(String(town.arrivalScene), seed).toMatch(/\S/);
    });
    expectNoSeedFailures(failures, 'the arrival prints the materialized detail\'s refused line nowhere, and still prints');
  }, 60_000);

  test('a sense line that fills the place needs the house it names: bells a church in a town, the arms trade a smith (ROUND-3 HIGH #46 #600; REVIEW-W2A-3 #184)', () => {
    const thorp = bornRr2s('rr2s-thorp-famine-rand-1');
    expect(String(thorp.arrivalScene), 'the thorp\'s arrival scene names its town').toContain(thorp.name);
    // anchored: the same arrival scene is shown directly above to name its town (the scene's own hook)
    expect(String(thorp.arrivalScene)).not.toMatch(/When the bells of .+ ring, people in the streets slow down to listen/);
    // RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the tuning): rr2s-town-indebted-port-1 -> -151,
    // the lowest of the family with no smith
    const town = bornRr2s('rr2s-town-indebted-port-151');
    expect(town.institutions.some((/** @type {any} */ i) => /smith|forge/i.test(i.name)), 'no smith').toBe(false);
    expect(String(town.arrivalScene), 'the indebted town\'s arrival prints its crisis hook').toContain('outside creditor');
    // anchored: the same arrival scene is shown directly above to print its indebted hook
    expect(String(town.arrivalScene)).not.toMatch(/Every forge you pass/);
    // RE-KEYED BY IDENTITY (DEBT-1, 2026-11-17): Plaviets (rw3-hamlet-calm-1) keeps its smith, and its sense beat now draws
    // another true smith line ("A few finished spearheads lie unsold on a workshop bench"); the same claim in a hamlet whose draw
    // is the smith's blade: rw3-hamlet-calm-57
    // RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the tuning): rw3-hamlet-calm-57 ->
    // -141, the lowest rw3-hamlet-calm whose arrival prints the blade beside a smith that stands
    // RE-KEYED 2026-12-25: -> rw3-town-calm-37, the lowest calm town whose arrival prints the blade: no hamlet or village of 1,300 is told by its arms trade any more
    const hamlet = bornRw3('rw3-town-calm-37');
    expect(hamlet.institutions.some((/** @type {any} */ i) => /smith|forge/i.test(i.name)), 'premise: a smith stands').toBe(true);
    expect(String(hamlet.arrivalScene)).toContain('A smith tests a new blade against a post');
    // anchored: the same arrival scene is shown directly above to print the smith's line
    expect(String(hamlet.arrivalScene)).not.toMatch(/most of it is blades being made/);
  }, 60_000);

  test('the docks are described, never by the catalogue\'s condition for them (ROUND-3 HIGH #1343)', () => {
    const town = bornRr2s('rr2s-metropolis-plague_onset-port-1');
    const docks = town.institutions.find((/** @type {any} */ i) => i.name === 'Docks/port facilities');
    expect(docks, 'the port keeps its docks').toBeTruthy();
    expect(String(docks.desc), 'the docks are described').toContain('loaded and unloaded');
    // anchored: the same description is shown directly above to describe the docks' work
    expect(String(docks.desc)).not.toMatch(/^If |\bIf coastal\b/);
    expect(town.institutions.map((/** @type {any} */ i) => String(i.desc)).filter((d) => /If coastal or river access/.test(d))).toEqual([]);
  }, 60_000);
});
