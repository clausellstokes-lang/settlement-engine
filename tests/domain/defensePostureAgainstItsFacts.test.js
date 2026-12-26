/**
 * R3-TABS-4, the chair's ruling (a) of 2026-11-14 on the fresh reader's F1 (HIGH): THE POSTURE LINE AGAINST THE
 * FACTS BESIDE IT, IN BOTH DIRECTIONS OF L2. No strong posture line beside a Weak or Critical Invasion & War bar
 * (the line speaks of what the town can field and has built: that bar's own subject), none under an occupation
 * (the strong pool is struck whole, as under a siege), and none of the weak or critical pools beside a Strong bar
 * (L2, kept). Beside a Weak or Critical bar the posture draws no higher than the line's tip 976db5b19 drew.
 *
 * RED-FIRST at 5f8602371 on the reader's 1,536 births: a strong line beside a Weak bar in 2 towns (both occupied),
 * a strong line under an occupation in 14; the towns below printed them. Ingili (rr3-metropolis-occupied-rand-2):
 * "What Ingili can field and what Ingili has built are both in good order" over "Invasion & War — Weak".
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { scoreBand } from '../../src/domain/display/defenseScoreBands.js';
import { defensePostureProse, defenseThreatProse } from '../../src/domain/display/stateProse/defenseStateProse.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { standingDefenseForces } from '../../src/domain/institutions/defenseInstitutionBuckets.js';

/** The reader's app shape (rr3-<size>-<calm|s1+s2>-rand-<i>) and L2's own (rv2-<calm|s>-<size>-<i>). */
const birth = (seed) => {
  let m = seed.match(/^rr3-(thorp|hamlet|village|town|city|metropolis)-([a-z_+]+)-rand-(\d+)$/);
  if (m) {
    return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: m[1], selectedStressesRandom: false, selectedStresses: m[2] === 'calm' ? [] : m[2].split('+'), _randomizePriorities: true }), null, { seed, customContent: {} });
  }
  m = seed.match(/^r2r-(thorp|hamlet|village|town|city|metropolis)-(\d+)$/);
  if (m) {
    // The census's own cfgFor (the reader's births.mjs), verbatim.
    const dials = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
    return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...dials, settType: m[1] }), null, { seed, customContent: {} });
  }
  m = seed.match(/^rv2-([a-z_+]+)-(thorp|hamlet|village|town|city|metropolis)-(\d+)$/);
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: m[2], selectedStresses: m[1] === 'calm' ? [] : m[1].split('+'), selectedStressesRandom: false }), null, { seed, customContent: {} });
};
const types = (s) => (Array.isArray(s.stress) ? s.stress : s.stress ? [s.stress] : []).map((x) => x?.type);
/**
 * Occupied with a Well-Defended or Fortress badge (Ingili, Muulcoba); occupied with a Strong bar; L2's Strong bar over a
 * weak badge. TAIL-CORPUS-DEF-5, RE-KEYED BY IDENTITY: the military score's declared moves (33b12cbef, the defence lane's
 * rebuild merged at JOIN-1 · 9; 7509b3794, UPKEEP-13 P4, people.milPerHead 1; 07ebe8bdc; 94c5d408f) took Ingili to a
 * Strong bar and Fortress, Muulcoba to an Adequate bar, rv2-calm-hamlet-27 to Weak and -30 to Adequate. Ingili and
 * Muulcoba keep their identity (both still occupied, the strong pool still struck: Muulcoba at peace would draw it);
 * the two hamlets are replaced by the nearest calm hamlets whose bar reads Strong over a Vulnerable badge.
 */
// RE-KEYED 2026-12-23 (RUN 19; 3d53e4737e, what stands where): rr3-metropolis-occupied-rand-2 and -0 read Well-Defended now; the lowest two of the family, occupied, with a Strong bar and
// a Fortress badge, are -14 and -36
const SEEDS = ['rr3-metropolis-occupied-rand-14', 'rr3-town-occupied-rand-1', 'rr3-city-occupied-rand-0', 'rr3-metropolis-occupied-rand-36', 'rv2-calm-hamlet-20', 'rv2-calm-hamlet-50'];
const KEEPS = 'rr3-city-indebted-rand-4'; // RE-KEYED 2026-12-23 (RUN 19; 3d53e4737e, what stands where): rand-1 draws another pool now; the lowest of the family on the strong pool
/**
 * The reverse guard alone (a Well-Defended badge beside a Weak bar, at peace). It was Ingili's own record with its
 * occupation lifted; Ingili reads a Strong bar now, and no town of 900 births read for this seat (rr3, eight crises,
 * village to metropolis, 0..24; the occupied 0..29) holds a Weak or Critical bar under a Well-Defended or Fortress badge.
 * So it is a MADE record, as the walls arm below is (ruling (e)): rr3-town-calm-rand-2 (Well-Defended, readiness 57, at
 * peace, draws the strong pool) with ONLY its Invasion & War score set inside the Weak band.
 */
// RE-KEYED 2026-12-23 (RUN 19; 3d53e4737e, what stands where): rr3-town-calm-rand-2 reads Defensible now; the lowest calm town of the family that is Well-Defended and draws the strong
// pool is rr3-town-calm-rand-6
// RE-KEYED 2026-12-25: rr3-town-calm-rand-6 -> -28, why: 6 stands so high on the readiness ladder now that the line tip's pool is the strong one too, and the row is silent; the lowest where it is not
const WEAK_BAR_FROM = 'rr3-town-calm-rand-28';
const LIFTED = 'rr3-town-calm-rand-28 with its Invasion & War bar made Weak';
const WEAK_MILITARY = 30;
const ARM = [...SEEDS, LIFTED];
const TOWNS = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of [...SEEDS, KEEPS, WEAK_BAR_FROM]) TOWNS[seed] = birth(seed);
  const from = TOWNS[WEAK_BAR_FROM];
  TOWNS[LIFTED] = { ...from, defenseProfile: { ...from.defenseProfile, scores: { ...from.defenseProfile.scores, military: WEAK_MILITARY } } };
}, 300000);

const postureOf = (seed) => defensePostureProse(TOWNS[seed], { seed: seed === LIFTED ? WEAK_BAR_FROM : seed }).posture;
const barOf = (seed) => scoreBand(TOWNS[seed].defenseProfile.scores.military);

describe('the posture line against the facts beside it (F1, both directions of L2)', () => {
  test('the premise: each town is what the arm needs it to be', () => {
    const failures = collectSeedFailures(SEEDS, (seed) => {
      const s = TOWNS[seed]; const bar = barOf(seed); const occupied = types(s).includes('occupied');
      const want = {
        'rr3-metropolis-occupied-rand-14': occupied && bar === 'STRONG' && s.defenseProfile.readiness.label === 'Fortress',
        'rr3-town-occupied-rand-1': occupied && bar === 'ADEQUATE' && s.defenseProfile.readiness.label === 'Well-Defended',
        'rr3-city-occupied-rand-0': occupied && bar === 'STRONG' && s.defenseProfile.readiness.label === 'Well-Defended',
        'rr3-metropolis-occupied-rand-36': occupied && bar === 'STRONG' && s.defenseProfile.readiness.label === 'Fortress',
        'rv2-calm-hamlet-20': bar === 'STRONG',
        'rv2-calm-hamlet-50': bar === 'STRONG',
      }[seed];
      if (!want) throw new Error(`bar ${bar}, ${types(s).join('+') || 'calm'}, ${s.defenseProfile.readiness.label}`);
    });
    expectNoSeedFailures(failures, 'the premise');
  });
  test('no strong line beside a Weak or Critical bar or under an occupation; no weak line beside a Strong bar', () => {
    const failures = collectSeedFailures(ARM, (seed) => {
      const pool = postureOf(seed)?.rung?.provenance?.poolKey ?? null; const bar = barOf(seed);
      if (pool === 'readiness STRONG' && (bar === 'WEAK' || bar === 'CRITICAL')) throw new Error(`strong beside a ${bar} bar: ${postureOf(seed).beside}`);
      if (pool === 'readiness STRONG' && types(TOWNS[seed]).includes('occupied')) throw new Error(`strong under an occupation: ${postureOf(seed).beside}`);
      if ((pool === 'readiness WEAK' || pool === 'readiness CRITICAL') && bar === 'STRONG') throw new Error(`${pool} beside a Strong bar: ${postureOf(seed).beside}`);
    });
    expectNoSeedFailures(failures, 'the posture within its facts');
  });
  // R3-TABS-5, the chair's ruling (c) of 2026-11-14 on the second reader's R1: RE-KEYED BY IDENTITY. Ingili's own
  // record (occupied, a Weak bar) pinned the ADEQUATE fallback, a false line two rows above "Keeping order … is the
  // occupiers' business now"; under an occupation the row is now silent. Its record with the occupation lifted
  // still draws the line tip's pool beside the Weak bar, so the reverse guard keeps its own arm. (TAIL-CORPUS-DEF-5: the
  // reverse guard's record is the made one above; its source town at its own Strong bar draws the strong pool.)
  test('beside a Weak bar the posture draws the line tip\'s pool; a Well-Defended town at peace keeps the strong pool', () => {
    expect(postureOf('rr3-metropolis-occupied-rand-14')?.beside ?? null).toBe(null);
    expect([barOf(LIFTED), TOWNS[LIFTED].defenseProfile.readiness.label, types(TOWNS[LIFTED]).length]).toEqual(['WEAK', 'Well-Defended', 0]);
    expect(postureOf(WEAK_BAR_FROM)?.rung?.provenance?.poolKey).toBe('readiness STRONG');
    expect(postureOf(LIFTED)?.rung?.provenance?.poolKey).toBe('readiness ADEQUATE');
    expect(postureOf(KEEPS)?.rung?.provenance?.poolKey).toBe('readiness STRONG');
  });
});

/**
 * R3-TABS-5, the chair's ruling (c) of 2026-11-14 on the second reader's R1 (MEDIUM) and the carried C3: UNDER AN
 * OCCUPATION THE POSTURE ROW IS SILENT, beside any bar. The occupation strike runs before the fallback, and before
 * every pool: "People at Muulcoba expect to hold against the usual trouble" stood two rows above "Keeping order in
 * Muulcoba is the occupiers' business now … the arms in the town are theirs". RED-FIRST at b5a335a46 on the second
 * reader's 1,536 births: a posture line in 64 of the 76 occupied towns (adequate, weak and critical pools). The towns
 * below hold every bar band and every pool that printed; the badge and the Guard assessment are not this arm's.
 */
const OCCUPIED = ['rr3-town-occupied-rand-1', 'rr3-metropolis-occupied-rand-2', 'rr3-city-occupied-rand-2', 'rr3-village-occupied-rand-0',
  'rr3-thorp-occupied-rand-1', 'rr3-city-occupied-rand-0'];
describe('under an occupation the posture row is silent (ruling (c))', () => {
  beforeAll(() => { for (const seed of OCCUPIED) TOWNS[seed] = TOWNS[seed] || birth(seed); }, 300000);
  test('the premise: each town is occupied, and the arm spans the bar bands', () => {
    expect(OCCUPIED.filter((seed) => !types(TOWNS[seed]).includes('occupied'))).toEqual([]);
    expect(new Set(OCCUPIED.map(barOf)).size).toBeGreaterThan(2);
  });
  test('no posture line prints under an occupation, beside any bar', () => {
    const failures = collectSeedFailures(OCCUPIED, (seed) => {
      const posture = postureOf(seed);
      if (posture?.beside) throw new Error(`${posture.rung?.provenance?.poolKey} beside a ${barOf(seed)} bar: ${posture.beside}`);
    });
    expectNoSeedFailures(failures, 'the posture under an occupation');
  });
});

/**
 * The chair's ruling (b) of 2026-11-14 on the reader's F3: A LINE THAT NAMES A THING READS THE ROSTER. The strong
 * pool's first line names works ("the works are kept up") and a watch on the approaches: it is not drawn where
 * the roster holds no walls, or neither a watch nor a garrison. RED-FIRST at 44dc0d5f9: Yunxian and the
 * religious-conversion town below printed it unwalled. Muulcoba (the reader's town, unwalled, occupied) is held
 * too; a walled town keeps the line.
 */
const UNWALLED = ['r2r-town-52', 'rr3-town-religious_conversion-rand-1', 'rr3-town-occupied-rand-1'];
// TAIL-CORPUS-DEF-4 (U2, 2026-11-15): re-keyed by identity: rand-4 now draws DS-DEF-1 readiness STRONG v6, the threat line
// 7a2774754 / 47f8bdd8e (W2-WRITE-3) added; rand-8 is a walled monster-pressure town with its watch that keeps the line
// RE-KEYED 2026-12-23 (RUN 19; 3d53e4737e, what stands where): rand-8 draws another pool now; the lowest walled one with its watch that keeps the line is rand-16
// RE-KEYED 2026-12-25 (R1 CRISIS: the line asks the upkeep too): rand-16 pays less than its walls need; the lowest whose upkeep is paid in full is rand-2
const WALLED_KEEPS = 'rr3-town-monster_pressure-rand-2';
const NAMES_WORKS = /the works are kept up|the approaches are watched/;
/** The watch half alone: the walled town's own record with its watch and garrison taken off the roster. */
const UNWATCHED_FROM = 'rr3-town-slave_revolt-rand-5';
const UNWATCHED = 'rr3-town-slave_revolt-rand-5 with no watch or garrison';
const offTheRoster = (s) => ({ ...s, institutions: (s.institutions || []).filter((inst) => {
  const f = standingDefenseForces({ ...s, institutions: [inst] }); return !f.watch.present && !f.garrison.present;
}) });
/**
 * R3-TABS-5, the chair's ruling (e) on the second reader's R3 (LOW): the 'no walls' arm could not red on its own fault
 * (on the 1,536 every unwalled strong town is taken first by a later strike). Its made record: the walled keeper's own
 * record with ONLY its walls taken off the roster, so that 'no walls' alone keeps the line off: its watch stands, no
 * siege, no occupation, the guard not on paper, its supply not short. The plant ('no walls' off) reds it.
 */
const UNWALLED_MADE = 'rr3-town-monster_pressure-rand-2 with its walls taken off the roster';
const wallsOffTheRoster = (s) => ({ ...s, institutions: (s.institutions || []).filter((inst) => !standingDefenseForces({ ...s, institutions: [inst] }).walls.present) });
const recordSeed = (seed) => (seed === UNWATCHED ? UNWATCHED_FROM : seed === UNWALLED_MADE ? WALLED_KEEPS : seed);
describe('a posture line that names works or a watch reads the roster (F3)', () => {
  beforeAll(() => {
    for (const seed of [...UNWALLED, WALLED_KEEPS, UNWATCHED_FROM]) TOWNS[seed] = TOWNS[seed] || birth(seed);
    TOWNS[UNWATCHED] = offTheRoster(TOWNS[UNWATCHED_FROM]);
    TOWNS[UNWALLED_MADE] = wallsOffTheRoster(TOWNS[WALLED_KEEPS]);
  }, 300000);
  test('the made record differs from its keeper by its walls alone', () => {
    const made = standingDefenseForces(TOWNS[UNWALLED_MADE]); const kept = standingDefenseForces(TOWNS[WALLED_KEEPS]);
    expect([made.walls.present, made.watch.present || made.garrison.present, kept.walls.present]).toEqual([false, true, true]);
  });
  test('no unwalled town, and none without a watch or a garrison, is told its works are kept up', () => {
    const failures = collectSeedFailures([...UNWALLED, UNWALLED_MADE, UNWATCHED], (seed) => {
      const s = TOWNS[seed]; const f = standingDefenseForces(s);
      if (seed === UNWATCHED ? (!f.walls.present || f.watch.present || f.garrison.present) : f.walls.present) throw new Error('premise');
      const line = defensePostureProse(s, { seed: recordSeed(seed) }).posture?.beside || '';
      if (NAMES_WORKS.test(line)) throw new Error(`${seed === UNWATCHED ? 'no watch or garrison' : 'no walls'}: ${line}`);
    });
    expectNoSeedFailures(failures, 'the works read from the roster');
  });
  test('a walled town with its watch keeps the line', () => {
    const f = standingDefenseForces(TOWNS[WALLED_KEEPS]);
    expect(f.walls.present && (f.watch.present || f.garrison.present)).toBe(true);
    expect(postureOf(WALLED_KEEPS)?.beside).toMatch(NAMES_WORKS);
  });
});

/**
 * The chair's ruling of 2026-11-14 07:32 UTC (on this seat's own measure): NO STRONG POSTURE BESIDE THE GUARD ON
 * PAPER. "What … can field … are both in good order" stood beside the Guard assessment "The … exists on paper.
 * Chronically underpaid and poorly equipped" in 31 of the reader's 1,536 at 853188dcf (9 at the line's tip
 * 976db5b19, 32 at bb2bf91c5 by L1). The strong pool is not drawn at that tier, read from the fact the assessment
 * is written from. RED-FIRST at 853188dcf: the three towns below.
 */
// TAIL-CORPUS-DEF-5, RE-KEYED BY IDENTITY: 48ad4da91 (UPKEEP-8, a DECLARED MOVE of the safety lines; #713 #1201) writes
// the lowest tier's words after the defence profile: "Some of the <force> take bribes from whoever has coin." (the force
// held, the pay held), "… chronically underpaid and poorly equipped …" (the force held), "… exist(s) on paper." (the pay
// held); the tier itself (the fact the strike reads) is unchanged. rr3-town-insurgency-rand-2 reads Defensible now; the
// nearest town of the shape (the tier, a Well-Defended badge, no siege or occupation) is rr3-city-calm-rand-17.
// RE-KEYED 2026-12-23 (RUN 19; d2c40b09df, safe or dangerous): rr3-city-calm-rand-17 reads Defensible now; the lowest calm city of the shape is rr3-city-calm-rand-35
const ON_PAPER = ['rr3-city-calm-rand-35', 'rr3-city-plague_onset-rand-5', 'rr3-metropolis-calm-rand-2'];
const LOWEST_TIER = /exists? on paper|chronically underpaid and poorly equipped|take bribes from whoever has coin/;
describe('no strong posture beside a guard that exists on paper', () => {
  beforeAll(() => { for (const seed of ON_PAPER) TOWNS[seed] = TOWNS[seed] || birth(seed); }, 300000);
  test('the strong pool is not drawn where the Guard assessment stands at its lowest tier', () => {
    const failures = collectSeedFailures(ON_PAPER, (seed) => {
      const s = TOWNS[seed];
      if (!LOWEST_TIER.test(s.economicState.safetyProfile.guardEffectivenessDesc)) throw new Error('premise: the guard is not on paper');
      if (!['Fortress', 'Well-Defended'].includes(s.defenseProfile.readiness.label)) throw new Error(`premise: ${s.defenseProfile.readiness.label}`);
      const posture = postureOf(seed);
      if (posture?.rung?.provenance?.poolKey === 'readiness STRONG') throw new Error(`strong beside the guard on paper: ${posture.beside}`);
    });
    expectNoSeedFailures(failures, 'the posture beside its guard');
  });
});

/**
 * The chair's ruling of 2026-11-14 08:53 UTC (on this seat's own measure): NO STRONG POSTURE BESIDE A DEFENCE SHORT OF
 * SUPPLY. "What … can field … are both in good order" stood over the Invasion row's "The defenders at … make do: the
 * town's workshops cannot keep them properly fed and equipped" in 173 of the reader's 1,536 at 6b74eb2aa (141 at the
 * line's tip 976db5b19, 203 at bb2bf91c5 by L1). The strong pool is not drawn where the supply key reads short, read
 * from the same fact. RED-FIRST at 08acc23d4: the three towns below.
 */
// BAR3-CLOSE-SWEEP-B (2026-11-16, letter b), RE-KEYED BY IDENTITY: BAR3-CORPUS batch 1 (cc469b762, C20202, declared)
// rewords the supply line where the defence's chains are vulnerable only ("…runs short: the trades … are failing" ->
// "…are not on a sure footing, so the defence is a little weaker…"), and rr3-city-famine-rand-5 (Fortress) and
// rr3-city-wartime-rand-1 (Well-Defended) read that line now, so they no longer meet the premise. MEASURED at fb59da43e:
// no town of the census's 720 (37 short, 107 strong) and none of 200 rr3 towns (town and city; famine, wartime,
// religious_conversion, calm; 0..24) prints the strong pool beside a short Invasion row. They are replaced by the
// nearest towns of the shape (a city whose badge would draw the strong pool and whose Invasion row goes short; no famine
// town or city of those 200 goes short): rr3-city-calm-rand-11 (Fortress) and rr3-city-wartime-rand-4 (Well-Defended).
// RE-KEYED 2026-12-23 (RUN 19; 3f08e515fe, the past): rr3-city-calm-rand-11 is no longer short; the lowest calm city whose Invasion row goes short under a badge that would
// draw the strong pool is rr3-city-calm-rand-15
// RE-KEYED 2026-12-25: the same shape as MADE records (as the walls arm above): the two first towns and rr3-city-wartime-rand-0 (rand-4 is Defensible now; the lowest wartime city on the strong pool), each
// with ONLY its defence's supply set to the short sum r2s-under_siege-town-4 holds (-5), why: since ea2fd379b6 (what a place sells and buys) the trades of all three are at work, and of 4400 births two
// go short, neither under such a badge. RE-AIMED 2026-12-25: the pool's words of 5fd064a791 (was make do, the defenders go short, worse off, runs short)
const SHORT = ['rr3-town-religious_conversion-rand-1', 'rr3-city-calm-rand-15', 'rr3-city-wartime-rand-0'];
const goingShort = (s) => ({ ...s, defenseProfile: { ...s.defenseProfile, chainModifiers: { ...s.defenseProfile.chainModifiers, military: -5 } } });
const GOES_SHORT = /trades that feed and equip .* are unsteady|are not secure, and its food and gear|cannot always be relied on|a little worse off/i;
describe('no strong posture beside a defence short of supply', () => {
  /** @type {Record<string, any>} */ const MADE = {};
  beforeAll(() => { for (const seed of SHORT) { TOWNS[seed] = TOWNS[seed] || birth(seed); MADE[seed] = goingShort(TOWNS[seed]); } }, 300000);
  test('the strong pool is not drawn where the Invasion row says the defenders go short', () => {
    const failures = collectSeedFailures(SHORT, (seed) => {
      if (postureOf(seed)?.rung?.provenance?.poolKey !== 'readiness STRONG') throw new Error('premise: with its trades at work it draws the strong pool');
      const s = MADE[seed];
      if (!GOES_SHORT.test(defenseThreatProse(s, { seed }).invasion?.sentence || '')) throw new Error('premise: no short supply sentence');
      const posture = defensePostureProse(s, { seed }).posture;
      if (posture?.rung?.provenance?.poolKey === 'readiness STRONG') throw new Error(`strong beside a short supply: ${posture.beside}`);
    });
    expectNoSeedFailures(failures, 'the posture beside its supply');
  });
});
