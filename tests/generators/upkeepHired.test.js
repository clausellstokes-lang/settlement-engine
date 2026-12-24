/**
 * upkeepHired.test.js — COHERENCE-UPKEEP (the chair's ruling of 2026-11-12 on item 4): what a place
 * can keep up, read from one home (`src/domain/facts/keep.js`). It opens with ruling 2's hired
 * force and carries one describe per family after it: the five gates (3), services (4), magic (5),
 * stores (6) and the guard assessment's lines (7), each written red first.
 *
 * Ruling 2: a hired force stands in for a standing one "to an appropriate but lesser degree" (the
 * owner).
 *
 * THE INVARIANT, pinned by counterfactual on the pure score: FOR EVERY PLACE WITH HIRED FORCE AND
 * NO STANDING FORCE, ITS MILITARY SCORE IS NOT ABOVE WHAT THE SAME PLACE SCORES WITH A WATCH IN
 * THE HIRED FORCE'S STEAD. The counterfactual is the same born record handed back to the one
 * defence writer (`generateDefenseProfile`, pure in the record) with its hired institutions
 * (the company, the charter hall) replaced by a watch of its tier.
 *
 * The seeds are the lane corpus's five hired-only places (`agree-village-28, -30, -40, -43,
 * -45`). The red seed is agree-village-45: a Poor village whose only force is a charter hall,
 * scoring military 97 at the base.
 */
import { describe, expect, test, beforeAll } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { FORTUNE_LAW_CONFIG_KEY, SIZE_RELATIVE_FORTUNE_LAW_VERSION } from '../../src/domain/fortune/fortuneLaw.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { generateDefenseProfile } from '../../src/generators/defenseGenerator.js';
import { getInstFlags } from '../../src/generators/priorityHelpers.js';
import { keepOf } from '../../src/domain/facts/keep.js';
import { generateAvailableServices } from '../../src/generators/servicesGenerator.js';
import { createPRNG } from '../../src/kernel/prng.js';
import { setActiveRng, clearActiveRng } from '../../src/kernel/rngContext.js';
import { deriveMagicProfile, magicAvailabilityBands } from '../../src/domain/magicProfile.js';
import { generateFoodSecurity } from '../../src/generators/foodGenerator.js';
import { SAFETY_LINE_SIBLINGS, keptGuardLine, generateSafetyProfile } from '../../src/generators/safetyProfile.js';
import { atomsOf, declarationOf } from '../../src/domain/facts/factVocabulary.js';
import { economicSurvivalBandOf } from '../../src/domain/display/defenseScoreBands.js';

/** BORN UNDER THE LAW BEFORE THE ACCOUNT OF GOODS (2026-12-24): each seed here was picked for a prosperity that law gives it, and what is asked holds under either. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), [FORTUNE_LAW_CONFIG_KEY]: SIZE_RELATIVE_FORTUNE_LAW_VERSION });
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
// RE-KEYED 2026-12-23 (RUN 17; the forge's figures were set for the opening: 3d53e4737e what stands where): the lowest seed of the same family that shows the row by itself: agree-village-30, 40, 45 -> 17, 102, 120; cold-village-130, 139, 168, 193, 220, 46, 65, 73, 98 -> 248, 287, 368, 370, 378, 407, 418, 441, 443 (each keeps a force of its own now, or no hired one; the lists keep their length)
const SEEDS = ['agree-village-17', 'agree-village-28', 'agree-village-43', 'agree-village-102', 'agree-village-120'];
const HIRED = /mercenar|free company|adventurers'|hireling hall/i;
/** The flags the one defence writer reads. @param {any} s */
const forcesOf = (s) => getInstFlags(s.config, s.institutions).inst;
const WATCH_OF = { village: 'Village watch', town: 'Town watch', city: 'City watch', metropolis: 'City watch' };

/** @param {string} seed */
const born = (seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: seed.split('-')[1] }), null, { seed });

/** The same record with a watch in the hired force's stead. @param {any} s */
function withWatchInstead(s) {
  const institutions = s.institutions.filter((i) => !HIRED.test(i.name));
  institutions.push({ name: WATCH_OF[s.tier] || 'Town watch', category: 'Defense' });
  return { ...s, institutions };
}

/**
 * EVERY HIRED-ONLY BIRTH OF THE CAPACITY CORPUS (UPKEEP-CAPACITY C0, the chair's ruling on the stop at C1): the five
 * villages above held the rule only because they missed the eight that broke it at 8ef42a051, where the will on the
 * hired branch went unpaid (befa936dc) and carried more military than the cap could take back from the hired parts
 * (probes/UPKEEP-CAPACITY/r2scan.mjs: 0 at c72917251, 0 at 0a07f98c7 and 2133873fe, 8 at 8ef42a051). The 36 hired-only
 * births of the corpus (docs/chair/2026-11-13/UPKEEP-CAPACITY-MEASURE.md), in the app's own shape.
 */
const HIRED_ONLY = ['agree-village-17', 'agree-village-28', 'agree-village-43', 'agree-village-102', 'agree-village-120',
  'cold-hamlet-113', 'cold-hamlet-120', 'cold-hamlet-122', 'cold-hamlet-132', 'cold-hamlet-152', 'cold-hamlet-162',
  'cold-hamlet-181', 'cold-hamlet-182', 'cold-hamlet-201', 'cold-hamlet-206', 'cold-hamlet-238', 'cold-hamlet-239',
  'cold-hamlet-56', 'cold-hamlet-91', 'cold-village-80', 'cold-village-133', 'cold-village-203', 'cold-village-248',
  'cold-village-287', 'cold-village-368', 'cold-village-370', 'cold-village-378', 'cold-village-407', 'cold-village-418',
  'cold-village-441', 'cold-village-443', 'fresh6-hamlet-22', 'fresh6-hamlet-38', 'fresh6-hamlet-41', 'fresh6-hamlet-58',
  'fresh6-hamlet-8'];

describe('a hired force stands in for a standing one, to a lesser degree', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('the counterfactual is a watch and no hired force (anchored)', () => {
    const s = born('agree-village-17');
    const home = forcesOf(s);
    expect(home.hasCharterHall || home.hasMercenary).toBe(true);
    expect(home.hasGarrison || home.hasWatch || home.hasMilitia).toBe(false);
    const cf = forcesOf(withWatchInstead(s));
    expect(cf.hasWatch).toBe(true);
    expect(cf.hasCharterHall || cf.hasMercenary).toBe(false);
  });

  test('RED-FIRST: on every hired-only corpus village, military with hired force only is not above the same place with a watch instead', () => {
    expectNoSeedFailures(collectSeedFailures(SEEDS, (seed) => {
      const s = born(seed);
      const home = forcesOf(s);
      expect(home.hasCharterHall || home.hasMercenary, `${seed} holds a hired force`).toBe(true);
      expect(home.hasGarrison || home.hasWatch || home.hasMilitia, `${seed} holds no standing force`).toBe(false);
      const hired = generateDefenseProfile(s, keepOf(s.economicState.prosperity)).scores.military;
      const watch = generateDefenseProfile(withWatchInstead(s), keepOf(s.economicState.prosperity)).scores.military;
      expect(hired, `${seed}: hired-only ${hired} against a watch's ${watch}`).toBeLessThanOrEqual(watch);
    }), 'every hired-only corpus village is at or under its watch');
  });

  test('RED-FIRST (C0): on every hired-only birth of the capacity corpus, military with hired force only is not above the same place with a watch instead', () => {
    expectNoSeedFailures(collectSeedFailures(HIRED_ONLY, (seed) => {
      const s = born(seed);
      const home = forcesOf(s);
      expect(home.hasCharterHall || home.hasMercenary, `${seed} holds a hired force`).toBe(true);
      expect(home.hasGarrison || home.hasWatch || home.hasMilitia, `${seed} holds no standing force`).toBe(false);
      const hired = generateDefenseProfile(s, keepOf(s.economicState.prosperity)).scores.military;
      const watch = generateDefenseProfile(withWatchInstead(s), keepOf(s.economicState.prosperity)).scores.military;
      expect(hired, `${seed}: hired-only ${hired} against a watch's ${watch}`).toBeLessThanOrEqual(watch);
    }), 'every hired-only birth of the capacity corpus is at or under its watch');
  }, 240000);

  // THE COUNTERFACTUAL WATCH IS THE PLACE'S OWN TIER'S (UPKEEP-CAPACITY C1, the chair's ruling): a watch counts by its
  // rung (Village watch 0.8, Town watch 1, Professional city watch 1.2), so "the same place with a watch in its stead"
  // is the watch the catalogue writes at its tier; a thorp and a hamlet, where none is written, the least. Pinned at
  // every tier on an edited place (its standing forces out, a hired hall in), where it held only by accident before.
  const TIER_WATCH = { thorp: 'Village watch', hamlet: 'Village watch', village: 'Village watch', town: 'Town watch', city: 'Professional city watch', metropolis: 'Professional city watch' };
  for (const tier of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
    test(`at every tier: an edited hired-only ${tier} reads no higher than the same place with its tier's watch instead`, () => {
      const s = born(`cold-${tier}-0`);
      const standing = (/** @type {any} */ i) => { const f = forcesOf({ config: s.config, institutions: [i] }); return f.hasGarrison || f.hasWatch || f.hasMilitia; };
      const kept = s.institutions.filter((/** @type {any} */ i) => !standing(i));
      const hiredPlace = { ...s, institutions: kept.some((/** @type {any} */ i) => HIRED.test(i.name)) ? kept : [...kept, { name: "Adventurers' charter hall", category: 'Adventuring' }] };
      const home = forcesOf(hiredPlace);
      expect(home.hasCharterHall || home.hasMercenary, 'anchored: a hired force').toBe(true);
      expect(home.hasGarrison || home.hasWatch || home.hasMilitia, 'anchored: no standing force').toBe(false);
      const watchPlace = { ...hiredPlace, institutions: [...hiredPlace.institutions.filter((/** @type {any} */ i) => !HIRED.test(i.name)), { name: TIER_WATCH[tier], category: 'Defense' }] };
      const k = keepOf(s.economicState.prosperity);
      expect(generateDefenseProfile(hiredPlace, k).scores.military).toBeLessThanOrEqual(generateDefenseProfile(watchPlace, k).scores.military);
    });
  }
});

/**
 * THE FIVE GATES (ruling 3, alternative B): the wage-and-works gates (military, monster, internal,
 * economic, disaster) read the one home, `keepOf(prosperity).funded`, with today's floors kept and
 * the identity at Comfortable and above. The seeds are two where the label and the output disagree
 * at the base: agree-village-16 is Comfortable with output 16, agree-village-5 Struggling with 57.
 */
describe('the five upkeep gates read the prosperity label, not the output', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  const FLOORS = { military: 0.6, monster: 0.7, internal: 0.65, economic: 0.45, disaster: 0.55 };

  // RE-PICKED BY THE PREMISE (THE FLIP, CLOSE-6 F-FORTUNE, 2026-11-23): lit (the fortune law on), agree-village-16 reads
  // Prosperous. Re-scanned agree-village-0..199 lit for the case's own predicate (the label Comfortable, the output,
  // compound.economyOutput, under 50: UPKEEP-ECONOMICS-PAGE-97's disagreement): 10 19 35 68 ...; 10 is the first (output 38)
  test('RED-FIRST agree-village-10 (Comfortable, output 38): every gate is the identity', () => {
    const s = born('agree-village-10');
    expect(s.economicState.prosperity).toBe('Comfortable');
    const gates = generateDefenseProfile(s, keepOf(s.economicState.prosperity)).economicGates;
    expect(Object.keys(gates).length, 'anchored: the record carries its gates').toBeGreaterThan(2);
    for (const [gate, value] of Object.entries(gates)) expect(value, gate).toBe(1);
  });

  // RE-PICKED BY THE PREMISE (THE FLIP, CLOSE-6 F-FORTUNE, 2026-11-23): lit, agree-village-5 reads Poor. The case's own
  // predicate (the label Struggling, the output 50 or more) holds on no agree-village of 800 lit (21 of 200 Struggling, the
  // highest output 44), so the row takes the same corpus at the next size down that holds it: agree-hamlet-88, the lowest
  // agree-hamlet of 200 lit (hamlet 88 94 199; was agree-village-5)
  test('RED-FIRST agree-hamlet-88 (Struggling, output 60): every gate stands at the Struggling rung of the ladder', () => {
    const s = born('agree-hamlet-88');
    expect(s.economicState.prosperity).toBe('Struggling');
    const gates = generateDefenseProfile(s, keepOf(s.economicState.prosperity)).economicGates;
    expect(Object.keys(gates).length, 'anchored: the record carries its gates').toBeGreaterThan(2);
    const funded = keepOf('Struggling').funded;
    expect(funded, 'the chair\'s bound lifted the bottom rung (2026-11-12)').toBeGreaterThan(0);
    for (const [gate, value] of Object.entries(gates)) expect(value, gate).toBe(Math.round((FLOORS[gate] + (1 - FLOORS[gate]) * funded) * 100) / 100);
  });
});

/**
 * SERVICES (ruling 4): what is bought keeps `0.7 + 0.3 × keep` of its demand (healing, lodging,
 * food, equipment, transport, and the commercial services, whose read moves home), by a draw-free
 * roll, and a standing institution keeps at least one row. The pin rolls one Struggling town's
 * own roster twice under the same seed, read as Struggling and as Wealthy.
 */
describe('services are kept as far as the place can pay', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  /** @param {any} s @param {string} prosperity */
  const rollAs = (s, prosperity) => {
    const prev = setActiveRng(createPRNG(`${s.config?.seed || 'upkeep'}:services`));
    try {
      return generateAvailableServices(s.tier, s.institutions, s.config?.servicesToggles || {}, s.config, null, { prosperity, seed: 'agree-town-0' });
    } finally { clearActiveRng(prev); }
  };
  const rows = (svc) => Object.values(svc).reduce((n, list) => n + (Array.isArray(list) ? list.length : 0), 0);

  test('RED-FIRST agree-town-0 (Struggling): fewer bought rows than the same roster read as Wealthy, and every institution that offers rows keeps one', () => {
    const s = born('agree-town-0');
    const poor = rollAs(s, 'Struggling');
    const rich = rollAs(s, 'Wealthy');
    expect(rows(rich), 'anchored: the roster offers services').toBeGreaterThan(10);
    expect(rows(poor)).toBeLessThan(rows(rich));
    const providers = (svc) => new Set(Object.values(svc).flat().map((r) => r.institution || r.providedBy || r.source).filter(Boolean));
    for (const name of providers(rich)) expect(providers(poor).has(name), `${name} keeps a row`).toBe(true);
    // THE CHAIR'S INVARIANT (ruling (A), condition 2): the rule only takes away — every row the
    // Struggling read holds, the full read holds too (the step's seeded stream does not move).
    const keys = (svc) => new Set(Object.entries(svc).flatMap(([cat, list]) => list.map((r) => `${cat}|${r.institution}|${r.name}`)));
    const full = keys(rich);
    expect([...keys(poor)].filter((k) => !full.has(k)), 'rows added by the upkeep rule').toEqual([]);
  });
});

/**
 * MAGIC (ruling 5): availability steps down one band where the place keeps too little to buy it
 * (`keep.bought` under the scale table's magic line), unless the world's magic is pervasive.
 */
describe('magic is as available as the place can buy', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  /** @param {any} s @param {string} prosperity @param {string} [magicLevel] */
  const readAs = (s, prosperity, magicLevel) => deriveMagicProfile({
    ...s, economicState: { ...s.economicState, prosperity },
    config: magicLevel ? { ...s.config, magicLevel } : s.config,
  }).availability;
  const bands = magicAvailabilityBands();

  test('RED-FIRST agree-village-0: read as Struggling, one band below the same record read as Wealthy', () => {
    const s = born('agree-village-0');
    const rich = readAs(s, 'Wealthy');
    expect(bands.indexOf(rich), 'anchored: the record has magic to buy').toBeGreaterThan(1);
    expect(bands.indexOf(readAs(s, 'Struggling'))).toBe(bands.indexOf(rich) - 1);
    expect(readAs(s, 'Moderate'), 'a Moderate place buys what it buys today').toBe(rich);
  });

  test('a pervasive world does not move', () => {
    const s = born('agree-village-0');
    expect(readAs(s, 'Struggling', 'pervasive')).toBe(readAs(s, 'Wealthy', 'pervasive'));
  });
});

/**
 * STORES (ruling 6): what a place lays by is what it can buy, at the stores' writer, after
 * prosperity: the full granary keeps `boughtShare('stores', keep)` of its months, the storage
 * note and the resilience follow the kept months, and the band does not move.
 */
describe('stores are what the place can lay by', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  /** @param {any} s @param {number} share */
  const storesAt = (s, share) => {
    const prev = setActiveRng(createPRNG('upkeep:stores'));
    try {
      return generateFoodSecurity(s.tier, s.institutions, { ...s.config, tradeRouteAccess: s.config.tradeRouteAccess }, share);
    } finally { clearActiveRng(prev); }
  };

  test('RED-FIRST agree-town-0: at a Struggling share the writer lays by fewer months, its note and resilience follow, its band holds', () => {
    const s = born('agree-town-0');
    const full = storesAt(s, 1);
    const kept = storesAt(s, 0.82);
    expect(full.storageMonths, 'anchored: the town lays something by').toBeGreaterThan(1);
    expect(kept.storageMonths).toBeLessThan(full.storageMonths);
    expect(kept.foodRecord.storageMonths).toBe(kept.storageMonths);
    expect(kept.resilienceScore).toBeLessThanOrEqual(full.resilienceScore);
    expect(kept.label).toBe(full.label);
    if (kept.storageMonths >= 4) expect(kept.storageNote).toContain(String(kept.storageMonths));
  });

  test('the born record lays by at its own label\'s share (agree-town-0, Struggling, below its full granary)', () => {
    const s = born('agree-town-0');
    expect(s.economicState.prosperity).toBe('Struggling');
    const fs = s.economicState.foodSecurity;
    expect(fs.foodRecord.storageMonths).toBe(fs.storageMonths);
  });
});

/**
 * THE PAGE (ruling 7): the hired force's lines in the guard assessment say what the place can pay,
 * declared in SAFETY_LINE_SIBLINGS by the `mercenary` and `prosperity` atoms, each with its twin
 * (today's line). Found here by their declared atoms, never by a literal sentence.
 */
describe('the guard assessment says what the place can pay for its hired force', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  /** The declared originals that declare the purse's atoms. RE-PINNED by S-D (the chair's ruling of 13:45 UTC): the purse lines
   * declare the Economic Survival band's atoms (`nothing laid by`, `deep reserves`), the reader they always had, not the rung. */
  const upkeepLines = () => Object.values(SAFETY_LINE_SIBLINGS)
    .map((set) => set[0])
    .filter((line) => atomsOf(declarationOf(line)).some((atom) => /nothing laid by|deep reserves/.test(atom)));

  test('RED-FIRST: the hired lines are declared, each with its twin, by the prosperity atom', () => {
    const lines = upkeepLines();
    expect(lines.length).toBeGreaterThanOrEqual(3);
    for (const line of lines) {
      const set = Object.values(SAFETY_LINE_SIBLINGS).find((x) => x[0] === line);
      expect(set.length, `${line.text} carries its twin`).toBe(2);
    }
  });

  test('a hired company and no standing guard: the paid line at Moderate, the short line at Poor, today\'s line unanswered', () => {
    const roster = [{ name: 'Mercenary company', category: 'Defense' }, { name: 'Town hall', category: 'Government' }];
    const today = generateSafetyProfile({ priorityMilitary: 60, priorityEconomy: 60 }, 'town', roster).guardEffectivenessDesc;
    // RE-PINNED by S-D: found by the band's atoms (the purse words read back to their bands: Moderate, Wealthy not short; Poor short)
    const lineOf = (atom) => upkeepLines().find((line) => atomsOf(declarationOf(line)).includes(atom));
    expect(keptGuardLine(today, roster, 'Moderate').startsWith(lineOf('no nothing laid by').text)).toBe(true);
    expect(keptGuardLine(today, roster, 'Poor').startsWith(lineOf('nothing laid by').text)).toBe(true);
    expect(keptGuardLine(today, roster, 'Wealthy').startsWith(lineOf('no nothing laid by').text)).toBe(true);
    const twin = Object.values(SAFETY_LINE_SIBLINGS).find((set) => set[0] === lineOf('nothing laid by'))[1].text;
    expect(today.startsWith(twin), 'anchored: the safety writer printed today\'s lead').toBe(true);
  });

  // RE-PICKED BY THE PREMISE (THE FLIP, CLOSE-6 F-FORTUNE, 2026-11-23): lit, agree-village-40 reads Comfortable. Re-scanned
  // agree-village-0..199 lit for the case's own predicate (the label Poor, a charter hall, no garrison, watch or militia):
  // 28 alone (was agree-village-40)
  test('RED-FIRST agree-village-28 (Poor, a charter hall and no standing guard): the guard line is the purse-bound charter line', () => {
    const s = born('agree-village-28');
    expect(s.economicState.prosperity).toBe('Poor');
    // Re-keyed by identity at COHERENCE-UPKEEP-6 (F7): the charter hall's purse line is now a pair (as far as
    // the purse runs; the coin for bounties short), so the claim is that a declared charter purse line prints.
    const charter = upkeepLines().filter((line) => /charter hall/.test(line.text));
    expect(charter.length, 'anchored: the charter pair is declared').toBe(2);
    const desc = s.economicState.safetyProfile.guardEffectivenessDesc;
    expect(charter.filter((line) => desc.includes(line.text)).length).toBe(1);
  });
});

/**
 * THE PAGE UNDER A CRISIS. Re-keyed by identity at COHERENCE-UPKEEP-6, the chair's ruling 1(b) on
 * REVIEW-UPKEEP-2 (H1, H2): ONE LABEL SPEAKS FOR PAY. The crisis lines that stood here (the chair's
 * ruling of 2026-11-12, point 1: "paid from what the hunger leaves", and F4's siege twins) were written
 * because a famine or a siege capped the label the purse lines read; the purse lines now read the
 * STANDING label (the caller hands `keep.js :: standingLabelOf`), so the claim becomes: a crisis in force
 * changes no purse line, no line says hunger or siege, and the line is the standing label's. The red seed
 * is agree-force-famine-city-0, a forced famine with a hired company beside a garrison.
 */
describe('under a famine or a siege, the hired lines read the label that speaks for pay', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  /** The purse lines: declared originals that say the purse is short or bounded. RE-PINNED by S-D: `nothing laid by` (short)
   * or `no deep reserves` (as far as the purse runs), the band's atoms, where they read `prosperity: ≤ …`. */
  const purseLines = () => Object.values(SAFETY_LINE_SIBLINGS).map((set) => set[0])
    .filter((line) => atomsOf(declarationOf(line)).some((atom) => atom === 'nothing laid by' || atom === 'no deep reserves'));

  test('RED-FIRST: no hired line is declared on a crisis, and every purse line on what the place can buy', () => {
    const crisisDeclared = Object.values(SAFETY_LINE_SIBLINGS).map((set) => set[0])
      .filter((line) => atomsOf(declarationOf(line)).some((atom) => atom.startsWith('crisis:')) && /hired|charter hall/i.test(line.text));
    expect(purseLines().length, 'anchored: the four purse lines (the charter pair)').toBe(4);
    // anchored: the line above proves the table is read (its four purse lines), so an empty read reds there
    expect(crisisDeclared.map((line) => line.text)).toEqual([]);
  });

  test('RED-FIRST agree-force-famine-city-0 (famine, hired swords beside a garrison): the guard line is its standing label\'s', () => {
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: 'city', selectedStressesRandom: false, selectedStresses: ['famine'] }), null, { seed: 'agree-force-famine-city-0' });
    expect(s.economicState.prosperity).toBe('Struggling');
    const desc = s.economicState.safetyProfile.guardEffectivenessDesc;
    // Re-keyed by identity at the chair's ruling A on the third read (one home for pay): the purse clause follows the
    // Economic Survival band (economicSurvivalBandOf), short below Strong, which is itself paid at the standing label.
    const swords = purseLines().find((line) => /garrison/.test(line.text));
    const short = economicSurvivalBandOf(s) !== 'STRONG';
    expect(desc.includes(swords.text), `the purse line follows the Economic Survival band (${economicSurvivalBandOf(s)})`).toBe(short);
    expect(desc.includes('Hired swords back the garrison'), 'anchored: the hired line prints').toBe(true);
    // anchored: the line above pins the hired line in the same text, so a drifted text reds there
    expect(/hunger|siege/.test(desc)).toBe(false);
  });

  test('planted rosters: a crisis in force changes no purse line', () => {
    const merc = [{ name: 'Mercenary company', category: 'Defense' }, { name: 'Town hall', category: 'Government' }];
    const beside = [{ name: 'Mercenary company', category: 'Defense' }, { name: 'Garrison', category: 'Defense' }];
    const charter = [{ name: "Adventurers' charter hall", category: 'Defense' }, { name: 'Town hall', category: 'Government' }];
    for (const roster of [merc, beside, charter]) {
      const today = generateSafetyProfile({ priorityMilitary: 60, priorityEconomy: 60 }, 'town', roster).guardEffectivenessDesc;
      for (const label of ['Poor', 'Comfortable', 'Prosperous']) {
        const calm = keptGuardLine(today, roster, label, []);
        for (const stress of ['famine', 'under_siege', 'wartime']) {
          expect(keptGuardLine(today, roster, label, [stress]), `${roster[0].name}, ${label}, ${stress}`).toBe(calm);
        }
      }
      const short = keptGuardLine(today, roster, 'Poor');
      expect(purseLines().some((line) => short.includes(line.text)), `anchored: a purse line prints (${roster[0].name})`).toBe(true);
    }
  });
});

/**
 * COHERENCE-UPKEEP-6, the review's F7: the charter hall's purse line was one line for every label up to
 * Comfortable, so a Comfortable place and a Poor place printed the same words. Two true readings, as the
 * hired company's pair has: the bounty paid as far as the purse runs (Moderate and Comfortable), and the
 * coin for bounties short (Poor and below). Found by their declared atoms.
 */
describe('the charter hall says whether the town can pay its bounties (F7)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  // RE-PINNED by S-D: found by the band's atoms (short: `nothing laid by`; as far as the purse runs: `no deep reserves`)
  const charterLine = (/** @type {string} */ atom) => Object.values(SAFETY_LINE_SIBLINGS).map((set) => set[0])
    .find((line) => /charter hall/.test(line.text) && atomsOf(declarationOf(line)).includes(atom));

  test('RED-FIRST: a Poor charter town and a Comfortable one print different purse lines, each its own declared line', () => {
    const charter = [{ name: "Adventurers' charter hall", category: 'Defense' }, { name: 'Town hall', category: 'Government' }];
    const today = generateSafetyProfile({ priorityMilitary: 60, priorityEconomy: 60 }, 'village', charter).guardEffectivenessDesc;
    const short = charterLine('nothing laid by');
    const purse = charterLine('no deep reserves');
    expect(short, 'the short line is declared').toBeDefined();
    expect(purse, 'anchored: the purse line is declared').toBeDefined();
    for (const label of ['Poor', 'Struggling', 'Subsistence']) expect(keptGuardLine(today, charter, label), label).toContain(short.text);
    for (const label of ['Moderate', 'Comfortable']) expect(keptGuardLine(today, charter, label), label).toContain(purse.text);
    expect(keptGuardLine(today, charter, 'Prosperous'), 'Prosperous: today\'s lead').toBe(today);
  });

  // Re-keyed by identity at the chair's ruling 1(b) (the purse lines read the STANDING label): agree-village-40
  // prints Poor but stands Moderate, so the Poor birth that stands Poor is agree-village-43.
  // RE-PICKED BY THE PREMISE (THE FLIP, CLOSE-6 F-FORTUNE, 2026-11-23): lit, agree-village-43 stands Comfortable. Re-scanned
  // agree-village-0..199 lit for the case's own predicate (the standing label Poor, a charter hall, no garrison, watch or
  // militia): 28 102; 28 is the first, printed and standing Poor (was agree-village-43)
  test('agree-village-28 (Poor in ordinary years, a charter hall and no standing guard) prints the short line', () => {
    const s = born('agree-village-28');
    expect(s.economicState.prosperityStanding).toBe('Poor');
    expect(s.economicState.safetyProfile.guardEffectivenessDesc).toContain(charterLine('nothing laid by')?.text);
  });
});

/**
 * SURVEY S-D, THE PROSPERITY FAMILY (the eleventh chair's ruling of 13:45 UTC on `survey/table/S-D-PROSPERITY.md`: "A LINE
 * DECLARES THE ATOM ITS READER ACTUALLY READS"). The purse lines are answered by the Economic Survival band (COHERENCE-UPKEEP-6,
 * ruling A: the caller hands the band), never the prosperity rung, so they DECLARE the band's atoms: the two short lines
 * `nothing laid by` (the row Weak or Critical), the paid line `no nothing laid by`, and the two "as far as the purse runs" lines
 * `no deep reserves` (the row not Strong; `deep reserves`, the new word for the band at Strong, on the owner's veto list).
 * RED FIRST: the lines declared the rung's words, and the band beat the label only through the purse word.
 */
describe('S-D PROSPERITY: the purse lines declare the Economic Survival atoms their reader reads', () => {
  const firsts = () => Object.values(SAFETY_LINE_SIBLINGS).map((set) => set[0]);
  const byText = (/** @type {RegExp} */ re) => firsts().find((line) => re.test(line.text));
  test('each purse line declares the survival atom, and none the prosperity rung', () => {
    // the survival atoms only (a pair also names the house its branch guarantees: `mercenary`, `garrison`)
    const decl = (/** @type {any} */ l) => (l ? atomsOf(declarationOf(l)).filter((x) => /nothing laid by|deep reserves/.test(x)) : null);
    const got = [/coin to keep it runs short/, /coin for bounties runs short/, /paid to keep the peace/, /as far as the purse runs/, /when the purse allows/]
      .map((re) => { const l = byText(re); return [re.source, decl(l), decl(Object.values(SAFETY_LINE_SIBLINGS).find((s) => s[0] === l)?.[1])]; });
    expect(got).toEqual([
      ['coin to keep it runs short', ['nothing laid by'], ['no nothing laid by']],
      ['coin for bounties runs short', ['nothing laid by'], ['no nothing laid by']],
      ['paid to keep the peace', ['no nothing laid by'], ['nothing laid by']],
      ['as far as the purse runs', ['no deep reserves'], ['deep reserves']],
      ['when the purse allows', ['no deep reserves'], ['deep reserves']],
    ]);
    expect(firsts().filter((l) => atomsOf(declarationOf(l)).some((a) => a.startsWith('prosperity:')) && /purse|coin|hired company/.test(l.text)).map((l) => l.text)).toEqual([]);
  });
  test('the band answers them, whatever the purse word: Weak with a Wealthy word is short, Strong with a Poor word is not', () => {
    const charter = [{ name: "Adventurers' charter hall", category: 'Defense' }, { name: 'Town hall', category: 'Government' }];
    const today = generateSafetyProfile({ priorityMilitary: 60, priorityEconomy: 60 }, 'village', charter).guardEffectivenessDesc;
    expect(keptGuardLine(today, charter, 'Wealthy', { survivalBand: 'WEAK' })).toContain('the coin for bounties runs short');
    expect(keptGuardLine(today, charter, 'Poor', { survivalBand: 'STRONG' })).toBe(today);
    expect(keptGuardLine(today, charter, 'Poor', { survivalBand: 'ADEQUATE' })).toContain('as far as the purse runs');
  });
});
