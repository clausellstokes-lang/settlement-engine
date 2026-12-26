/**
 * defenceParts.test.js — COHERENCE-UPKEEP-5: DEFENCE AS THE SUM OF ITS PARTS (V3 with the chair's
 * R13 and R14). The reference is the probe's `parts.mjs :: itemise(..., 'V4', ...)`; the 3,036-birth
 * agreement is measured in docs/chair/2026-11-13/UPKEEP-V3-BUILD.md. This suite holds the
 * product's own contract on a corpus no seat tuned on (`v3build-*`, six sizes, calm and four
 * forced crises), born as the probe's births.mjs bears them.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { generateDefenseProfile, defencePartsOf, defenceWillHoldOf } from '../../src/generators/defenseGenerator.js';
import { buildWorldExport } from '../../src/lib/worldExport.js';
import { neighbourMilitaryFactorOf } from '../../src/generators/priorityHelpers.js';
import { keepOfRecord } from '../../src/domain/facts/keep.js';
import { readinessBandOf } from '../../src/data/bandLadders.js';
import { deriveCausalState } from '../../src/domain/causalState.js';
import { defenseWallOf, defenceHeldOf } from '../../src/domain/institutions/defenseInstitutionBuckets.js';
import { DEFENCE_TUNING, DEFENCE_WEIGHT_REASONS, DEFENCE_WORDS } from '../../src/data/defenceWeights.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
// RE-KEYED 2026-12-23 (RUN 14; the forge's figures were set for the opening, and every seed deals another settlement): by the branch's own anchors, never by the equality asked, the lowest unlisted seed of the same family: rv2-calm-hamlet-33, -56 -> 44, 52 (14 44 52 188 260 of 400), rv2-calm-village-132, -176 -> 1, 120 (1 5 120 213 of 300), rv2-wartime-village-62 -> 100 (4 100 of 200)

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CRISES = ['famine', 'under_siege', 'wartime', 'occupied'];
const GROUPS = new Set(['BUILT', 'STANDS', 'SUSTAINS', 'GROUND', 'AGAINST', 'LIMIT']);

/** The printed prosperity label at e1b2f9c1f, the tree without this lane's change (measured first); since THE FLIP the lit births' labels. */
// the lit birth's values (THE FLIP, CLOSE-6 F-FORTUNE, 2026-11-23): the fortune law moves the label by design; eight of the
// sixteen moved (was hamlet-0 Poor, village-0 Struggling, town-0 Moderate, town-2 Moderate, city-1 Prosperous,
// metropolis-0 Wealthy, metropolis-2 Comfortable, wartime-town-0 Comfortable)
// RECORDED AGAIN 2026-12-23 (RUN 14; the forge's figures were set for the opening, and every seed deals another settlement):
// five of the sixteen moved (was hamlet-0 Comfortable, village-0 Comfortable, town-0 Poor, metropolis-0 Prosperous, wartime-town-0 Moderate)
// RECORDED AGAIN 2026-12-26: three of the sixteen moved (was hamlet-0 Prosperous, town-2 Poor, metropolis-2 Moderate), by the account of goods of 2026-12-24:
// town-2 and metropolis-2 by 16d4381ac3 (prosperity follows what a place sells and lacks), hamlet-0 by c2b45fb3c5 (what a house lacks is said by one fact)
const PRINTED_AT_BASE = Object.freeze({
  'v3build-thorp-0': 'Struggling', 'v3build-thorp-1': 'Poor', 'v3build-hamlet-0': 'Moderate', 'v3build-hamlet-1': 'Struggling',
  'v3build-village-0': 'Moderate', 'v3build-town-0': 'Moderate', 'v3build-town-2': 'Moderate', 'v3build-city-0': 'Struggling',
  'v3build-city-1': 'Moderate', 'v3build-metropolis-0': 'Wealthy', 'v3build-metropolis-2': 'Poor',
  'v3build-famine-town-0': 'Struggling', 'v3build-under_siege-city-0': 'Struggling', 'v3build-wartime-town-0': 'Poor',
  'v3build-occupied-village-0': 'Poor', 'v3build-occupied-city-0': 'Poor',
});

const rows = [];
for (const tier of TIERS) for (let i = 0; i < 8; i++) rows.push({ key: `v3build-${tier}-${i}`, tier, stress: null });
for (const stress of CRISES) for (const tier of TIERS) for (let i = 0; i < 3; i++) rows.push({ key: `v3build-${stress}-${tier}-${i}`, tier, stress });

/** @type {Record<string, any>} */
const births = {};

beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const row of rows) {
    const cfg = row.stress
      ? birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: row.tier, selectedStresses: [row.stress], selectedStressesRandom: false })
      : birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: row.tier });
    births[row.key] = generateSettlementPipeline(cfg, null, { seed: row.key, customContent: {} });
  }
}, 240000);

/** @param {number} v */
const tenthsOf = (v) => Math.round(v * 10);

describe('defence is the sum of its parts', () => {
  test(`the parts (computed from the record) sum EXACTLY to readiness.score on every birth (${rows.length})`, () => {
    const bad = [];
    for (const [key, s] of Object.entries(births)) {
      const parts = defencePartsOf(s);
      const sum = parts.reduce((a, p) => a + tenthsOf(p.points), 0);
      if (sum !== tenthsOf(s.defenseProfile.readiness.score) || Math.abs(s.defenseProfile.readiness.score * 10 - sum) > 1e-9) bad.push([key, sum / 10, s.defenseProfile.readiness.score]);
    }
    expect(bad).toEqual([]);
  });

  // COHERENCE-UPKEEP-6, the chair's ruling 2 on REVIEW-UPKEEP-2 (the review's §3): the parts are NOT stored.
  // Defence holds no fact of its own, so the parts are computed from the record by one exported function
  // (`defencePartsOf`), for the tests, the probes and the owner's eight towns; the stored profile keeps the
  // shape it had before this lane, and the world export (player and DM) carries no part.
  test('the parts are NOT stored, and the world export carries none', () => {
    const PART_WORDS = ['Martial will', 'held in reserve', 'Walls with no one to man them', 'can carry no more than'];
    for (const [key, s] of Object.entries(births)) {
      expect(s.defenseProfile.parts, `${key}: no stored parts`).toBeUndefined();
      const parts = defencePartsOf(s);
      expect(parts.length, `${key}: the function computes them`).toBeGreaterThan(0);
      for (const full of [true, false]) {
        const text = JSON.stringify(buildWorldExport([s], { full }));
        for (const w of PART_WORDS) expect(text.includes(w), `${key}: export (full=${full}) carries "${w}"`).toBe(false);
        expect(/"parts"\s*:\s*\[\s*\{[^]*?"group"/.test(text), `${key}: export (full=${full}) carries a defence parts array`).toBe(false);
      }
    }
  });

  test('every part names its group, its label and its source, with points in tenths', () => {
    const bad = [];
    for (const [key, s] of Object.entries(births)) {
      for (const p of defencePartsOf(s)) {
        const ok = GROUPS.has(p.group) && typeof p.id === 'string' && p.id.length > 0
          && typeof p.label === 'string' && p.label.length > 0 && typeof p.source === 'string' && p.source.length > 0
          && Number.isFinite(p.points) && Math.abs(p.points * 10 - Math.round(p.points * 10)) < 1e-9;
        if (!ok) bad.push([key, p]);
      }
    }
    expect(bad).toEqual([]);
  });

  test('each line is its own measure to the tenth: a part counts no more than its full measure, and size and threat are the table\'s', () => {
    const bad = [];
    for (const [key, s] of Object.entries(births)) {
      for (const p of defencePartsOf(s)) {
        if (typeof p.full === 'number' && Math.abs(p.points) > Math.abs(p.full) + 0.1 + 1e-9) bad.push([key, p.id, p.points, p.full]);
        if (p.id === 'size' && p.points !== DEFENCE_TUNING.size[s.tier]) bad.push([key, 'size', p.points]);
        if (p.id === 'danger' && p.points !== -DEFENCE_TUNING.threat.penalty[s.config.monsterThreat]) bad.push([key, 'danger', p.points]);
      }
    }
    expect(bad).toEqual([]);
  });

  test('readiness sits on its scale and its band is the ladder\'s for the score; the five scores sit on theirs', () => {
    // UPKEEP-12 (the chair's ruling (a)): the ladder reads the roster. A town holding walls or a force is never
    // "Undefended", and the corpus holds such towns under the Vulnerable cut, so the arm is never empty.
    let floored = 0;
    for (const [key, s] of Object.entries(births)) {
      const { readiness, scores } = s.defenseProfile;
      const held = defenceHeldOf(s.defenseProfile.institutions);
      expect(readiness.score, key).toBeGreaterThanOrEqual(0);
      expect(readiness.score, key).toBeLessThanOrEqual(100);
      expect(readiness.label, key).toBe(readinessBandOf(readiness.score, held).label);
      if (held) expect(readiness.label, `${key}: walls or a force, and labelled Undefended`).not.toBe('Undefended');
      if (held && readinessBandOf(readiness.score).label === 'Undefended') floored += 1;
      for (const k of ['military', 'monster', 'internal', 'economic', 'magical']) {
        expect(scores[k], `${key} ${k}`).toBeGreaterThanOrEqual(0);
        expect(scores[k], `${key} ${k}`).toBeLessThanOrEqual(100);
      }
    }
    expect(floored, 'a held town under the Vulnerable cut is in the corpus').toBeGreaterThan(0);
  });

  // COHERENCE-UPKEEP-6 (the chair's ruling on the fifth seat's call 1): the band is read from the score AS
  // THE PAGE SHOWS IT. The page prints readiness in whole points (the causal contributor's sentence), so the
  // score is whole points and the band is the ladder's for that figure: a number and its band never disagree.
  test('the score is the figure the page prints, in whole points, and its band is the ladder\'s for that figure', () => {
    const bad = [];
    for (const [key, s] of Object.entries(births)) {
      const { readiness } = s.defenseProfile;
      const said = deriveCausalState(s).variables.defense_readiness.contributors
        .find((c) => c.source === 'defenseProfile.readiness.score')?.reason;
      const printed = Number(/Defence readiness score: (\d+)\./.exec(String(said))?.[1]);
      if (!Number.isInteger(readiness.score) || printed !== readiness.score
        || readinessBandOf(printed, defenceHeldOf(s.defenseProfile.institutions)).label !== readiness.label) {
        bad.push([key, readiness.score, printed, readiness.label]);
      }
    }
    expect(bad).toEqual([]);
  });

  test('a crisis acts once, on the parts it touches: every forced siege, famine and occupation takes from a part', () => {
    for (const [key, s] of Object.entries(births)) {
      const forced = rows.find((r) => r.key === key).stress;
      if (!forced || forced === 'wartime') continue;
      const took = defencePartsOf(s).some((p) => p.crisis && Object.hasOwn(p.crisis, forced));
      expect(took, key).toBe(true);
    }
  });

  // COHERENCE-UPKEEP-6, C (the chair's decision on the owner's deferral, record 323's R16): WAR DRAINS. Wartime
  // is one more row of the crisis table: it takes supply from what sustains a town and leaves who stands and
  // what is built alone.
  test('RED-FIRST: wartime drains what sustains a town and leaves who stands and what is built alone', () => {
    let forced = 0;
    for (const [key, s] of Object.entries(births)) {
      if (rows.find((r) => r.key === key).stress !== 'wartime') continue;
      forced += 1;
      const took = defencePartsOf(s).filter((p) => p.crisis && Object.hasOwn(p.crisis, 'wartime'));
      expect(took.length, `${key}: wartime takes from a part`).toBeGreaterThan(0);
      for (const p of took) expect(p.group, `${key}: ${p.id}`).toBe('SUSTAINS');
    }
    expect(forced, 'anchored: the corpus forces wartime').toBe(TIERS.length * 3);
  });

  // COHERENCE-UPKEEP-6, the chair's ruling 3 on REVIEW-UPKEEP-2 (C6): EVERY EFFECT OF A CRISIS ON A DEFENCE
  // SCORE IS A ROW OF THE ONE CRISIS TABLE. The Crime part reads crime before the stress multiplier; what a
  // crisis did to crime through that multiplier is its table row's `crime`, at the size it had (so no
  // famine or siege rating moves); wartime has no such row (its one row is the supply drain).
  test('RED-FIRST: the Crime part reads no stress multiplier, the record shows no crisis\'s share of crime, and wartime adds nothing to crime', () => {
    let attributed = 0;
    for (const [key, s] of Object.entries(births)) {
      const forced = rows.find((r) => r.key === key).stress;
      if (!forced) continue;
      const keep = keepOfRecord(s.economicState);
      const crimeOf = (x) => defencePartsOf(x, keep).find((p) => p.id === 'crime');
      const withoutConfigStress = { ...s, config: { ...s.config, stressTypes: [], stressType: undefined } };
      expect(crimeOf(withoutConfigStress)?.points ?? 0, `${key}: crime reads no stress multiplier`).toBe(crimeOf(s)?.points ?? 0);
      const crime = crimeOf(s);
      if (forced === 'wartime') expect(Boolean(crime?.crisis && Object.hasOwn(crime.crisis, 'wartime')), `${key}: no wartime crime`).toBe(false);
      if ((forced === 'famine' || forced === 'under_siege') && crime?.crisis && Object.hasOwn(crime.crisis, forced)) attributed += 1;
    }
    expect(DEFENCE_TUNING.crises.famine.crime, 'famine\'s crime row').toBeGreaterThan(1);
    expect(DEFENCE_TUNING.crises.under_siege.crime, 'the siege\'s crime row').toBeGreaterThan(1);
    expect(Object.hasOwn(DEFENCE_TUNING.crises.wartime, 'crime'), 'wartime has no crime row').toBe(false);
    // RE-AIMED (CRIME 5, step (v), the chair's ruling (B); the owner's words of 06:59 and 07:02 UTC): the crisis table's
    // `crime` column is kept as data only and is not laid on crime, so the record shows no crisis's share of crime.
    expect(attributed, 'the record shows no crisis\'s share of crime').toBe(0);
  });

  test('THE PROOF OF DERIVED: store, strip the profile, recompute from the record — equal field for field', () => {
    let equal = 0;
    for (const [key, s] of Object.entries(births)) {
      const stored = JSON.parse(JSON.stringify(s));
      const was = stored.defenseProfile; delete stored.defenseProfile;
      const again = JSON.parse(JSON.stringify(generateDefenseProfile(stored, keepOfRecord(stored.economicState))));
      expect(again, key).toEqual(was);
      equal += 1;
    }
    expect(equal).toBe(rows.length);
  });

  test('the printed prosperity label is the label the tree printed before this lane (pinned at e1b2f9c1f)', () => {
    const got = Object.fromEntries(Object.keys(PRINTED_AT_BASE).map((k) => [k, births[k].economicState.prosperity]));
    expect(got).toEqual(PRINTED_AT_BASE);
  });
});

// COHERENCE-UPKEEP-6, B (the chair's decision on the owner's deferral, record 323's R17): the walls part is
// scaled by the wall's kind, read from the roster's defence home (`defenseWallOf`). Stone keeps its full value.
describe('the kind of wall counts', () => {
  test('RED-FIRST: the walls part is the walls\' points scaled by the kind the defence home answers', () => {
    const bad = [];
    let kinds = new Set();
    for (const [key, s] of Object.entries(births)) {
      const walls = defencePartsOf(s).find((p) => p.id === 'walls');
      const wall = defenseWallOf(s.institutions);
      expect(Boolean(walls), `${key}: a walls part where the home answers a wall`).toBe(wall.present);
      if (!walls) continue;
      kinds.add(wall.kind);
      const n = s.config.magicExists === false ? 4 : 5;
      const full = (DEFENCE_TUNING.walls.mil + DEFENCE_TUNING.walls.mon) * DEFENCE_TUNING.wallKind[wall.kind] / n;
      if (Math.abs(walls.full - Math.round(full * 10) / 10) > 1e-9) bad.push([key, wall.kind, walls.full, full]);
    }
    expect([...kinds].sort(), 'anchored: the corpus holds stone and palisade walls').toEqual(['palisade', 'stone']);
    expect(bad).toEqual([]);
  });

  // Re-keyed by identity at the chair's ruling of 2026-11-13 13:1x: the earthwork's 0.4 was reached by no birth (the
  // roster's "Palisade or earthworks" reads as a palisade), so its row leaves the table until the roster names one.
  test('stone keeps today\'s full value; a palisade counts for less; the table holds no row no birth can reach', () => {
    const K = DEFENCE_TUNING.wallKind;
    expect(K.stone).toBe(1);
    expect(K.palisade).toBeLessThan(K.stone);
    expect(Object.keys(K).sort()).toEqual(['palisade', 'stone']);
  });
});

describe('the martial will (R13, R14)', () => {
  test('R14: the neighbour factor is the one reading militaryEffective used, table for table', () => {
    /** e1b2f9c1f's ternary in priorityHelpers.js, verbatim. @param {string} type */
    const before = (type) => {
      const neighborType = (type || '').toLowerCase();
      return (neighborType.includes('hostile') || neighborType.includes('rival')) ? 1.20
        : neighborType.includes('cold_war') ? 1.18 : neighborType.includes('tense') ? 1.10
          : neighborType.includes('allied') ? 0.92 : neighborType.includes('trade_partner') ? 0.96 : 1.0;
    };
    for (const type of ['', 'hostile', 'rival', 'Hostile_rival', 'cold_war', 'tense', 'allied', 'trade_partner', 'neutral', 'vassal', 'allied_tense']) {
      expect(neighbourMilitaryFactorOf({ neighborRelationship: { relationshipType: type } }), type).toBe(before(type));
    }
    expect(neighbourMilitaryFactorOf({})).toBe(1);
  });

  test('R14: a hostile neighbour sharpens the will ×1.2 on a stored record (1 on every lone birth)', () => {
    let moved = 0;
    for (const [key, s] of Object.entries(births)) {
      const stored = JSON.parse(JSON.stringify(s));
      expect(stored.config.neighborRelationship?.relationshipType ?? null, `${key} is a lone birth`).toBe(null);
      const will = defencePartsOf(stored).find((p) => p.id === 'will');
      if (!will) continue;
      stored.config.neighborRelationship = { relationshipType: 'hostile' };
      const again = defencePartsOf(stored, keepOfRecord(stored.economicState)).find((p) => p.id === 'will');
      expect(again.full, key).toBeGreaterThanOrEqual(will.full);
      if (again.full > will.full) moved += 1;
    }
    expect(moved, 'the factor reaches the will').toBeGreaterThan(0);
  });

  // COHERENCE-UPKEEP-6, the chair's ruling 5 on REVIEW-UPKEEP-2 (C7, confirmed by execution first: with no hold
  // and no crisis, pay alone cut the will at Moderate, Poor and Struggling): THE MARTIAL WILL IS NOT A PAID PART.
  // It is base configuration, held to the armed bodies that carry it; pay reaches it only through that limit.
  test('RED-FIRST: the martial will is not paid — where its hold does not bind and no crisis touches it, pay leaves it whole', () => {
    let compared = 0;
    for (const [key, s] of Object.entries(births)) {
      const keep = keepOfRecord(s.economicState);
      if (keep.funded >= 1) continue;
      const atPay = defencePartsOf(s, keep).find((p) => p.id === 'will');
      const atFull = defencePartsOf(s, { bought: 1, funded: 1 }).find((p) => p.id === 'will');
      if (!atPay || atPay.held !== undefined || atFull.held !== undefined || atPay.crisis || atFull.crisis) continue;
      compared += 1;
      expect(atPay.points, `${key}: the will at its standing pay`).toBe(atFull.points);
    }
    expect(compared, 'anchored: the corpus holds paid-short places with a will').toBeGreaterThan(0);
  });

  // BIRTH-1 D5 (the tenth chair's PRERELEASE-LIST D5, intake 14): THE BOUND RE-CUT SCORE BY SCORE. The hold is per score
  // (UPKEEP-MEASURE-2 X1: the will's military to the armed bodies' military, its order to their order) and never below the
  // will the place has with nothing built or standing (X4). The old bound summed points (will <= armed + 0.1 a part) and
  // predates X4: lit, v3build-village-3's order score sits ON its floor (23 > the armed bodies' 14.4), so its will (6.86)
  // read over the points-only bound (6.8) with no rule broken (fortune-7's diagnosis, measures/u8/DIAGNOSIS.md, R13).
  test('R13: where something is built or standing, the will counts, score by score, no more than the armed bodies that carry it, and never below its own unheld rate (X4)', () => {
    const ARMED = new Set(['garrison', 'militia', 'watch', 'company', 'charter', 'households', 'wardens']);
    let held = 0; let onFloor = 0;
    for (const [key, s] of Object.entries(births)) {
      const { n, willHold, parts: byScore } = defenceWillHoldOf(s);
      if (!Object.keys(willHold).length) continue;
      held += 1;
      let after = 0;
      for (const [d, h] of Object.entries(willHold)) {
        // the armed bodies as the hold read them: never fewer than stand on that score after every rule (the test's own sum)
        const armedNow = byScore.filter((p) => ARMED.has(p.id)).reduce((a, p) => a + Math.max(0, p.dims[d] || 0), 0);
        expect(h.armed + 1e-9, `${key} ${d}: the armed bodies the hold read`).toBeGreaterThanOrEqual(armedNow);
        expect(h.after, `${key} ${d}: R13, score by score`).toBeLessThanOrEqual(Math.max(h.armed, h.floor) + 1e-9);
        expect(h.after, `${key} ${d}: the hold never raises the will`).toBeLessThanOrEqual(h.before + 1e-9);
        expect(h.floor, `${key} ${d}: X4's floor never lifts the will above its own`).toBeLessThanOrEqual(h.before + 1e-9);
        if (h.after > h.armed + 1e-9) onFloor += 1;
        after += h.after;
      }
      const will = defencePartsOf(s).find((p) => p.id === 'will');
      // the page's will is the held will (nothing after R13 raises it), to its tenths
      expect(will?.points, key).toBeLessThanOrEqual(after / n + 0.1 + 1e-9);
      expect(will?.label).toBe('Martial will');
    }
    expect(held, 'the hold reaches the corpus').toBeGreaterThan(0);
    expect(onFloor, 'X4 binds somewhere in the corpus (a score held on its floor, above its armed bodies: what the points-only bound refused)').toBeGreaterThan(0);
  });
});

// COHERENCE-UPKEEP-7, the chair's ruling W3 on the fourth read (E-M1): the will's OTHER branch, where nothing is built
// and nothing stands but a hired body (a charter hall or a company), scaled the will by pay. Pay reaches the will only
// through its hold. These are the reader's eleven births (REVIEW-UPKEEP-3 willpay.mjs), in the app's own shape, so
// the corpus MEETS the branch; each is anchored to it (no walls, no standing body, a hired part).
describe('the martial will is not paid on the hired branch either (W3)', () => {
  // RE-PICKED BY THE PREMISE (THE FLIP, CLOSE-6 F-FORTUNE, 2026-11-23): lit (the fortune law lifts the purse), calm-hamlet-9,
  // calm-hamlet-28, calm-village-1, calm-village-38 and wartime-village-30 are paid in full (keep.bought 1), off the branch.
  // Each is re-picked, lit, by the branch's own anchors (nothing built or standing, a hired part, keep.bought under 1, no
  // hold, no crisis on the will), never by the equality asserted: the lowest unlisted seed of its own rv2- family (scanned
  // 0..199, calm-hamlet to 799): calm-hamlet 14 33 56 260; calm-village 5 132 176; wartime-village 4 62
  // (was calm-hamlet-9, calm-hamlet-28, calm-village-1, calm-village-38, wartime-village-30)
  const READER = ['calm-hamlet-14', 'calm-hamlet-44', 'calm-hamlet-52', 'calm-hamlet-260', 'calm-village-5', 'calm-village-1',
    'calm-village-120', 'wartime-hamlet-33', 'wartime-village-4', 'wartime-village-100'];
  /** @type {Array<[string, any]>} */
  const hiredOnly = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    for (const key of READER) {
      const [crisis, tier] = key.split('-');
      const seed = `rv2-${key}`;
      const cfg = birthConfig({ ...DEFAULT_CONFIG, settType: tier, selectedStresses: crisis === 'calm' ? [] : [crisis], selectedStressesRandom: false });
      hiredOnly.push([seed, generateSettlementPipeline(cfg, null, { seed, customContent: {} })]);
    }
  }, 300000);

  test('RED-FIRST: where only a hired body stands, the will at the standing pay equals the will at full pay', () => {
    const failures = collectSeedFailures(hiredOnly, ([seed, s]) => {
      const keep = keepOfRecord(s.economicState);
      const atPay = defencePartsOf(s, keep);
      const ids = new Set(atPay.map((p) => p.id));
      // anchored: the hired branch (nothing built, nothing standing, a hired part), paid short, not held, no crisis on the will
      expect(['walls', 'garrison', 'militia', 'watch'].some((id) => ids.has(id)), `${seed}: nothing built or standing`).toBe(false);
      expect(ids.has('charter') || ids.has('company'), `${seed}: a hired body`).toBe(true);
      expect(keep.bought, `${seed}: paid short`).toBeLessThan(1);
      const will = atPay.find((p) => p.id === 'will');
      const full = defencePartsOf(s, { bought: 1, funded: 1 }).find((p) => p.id === 'will');
      expect(will?.held === undefined && full?.held === undefined && !will?.crisis && !full?.crisis, `${seed}: no hold, no crisis`).toBe(true);
      expect(will?.full, `${seed}: the will at its standing pay`).toBe(full?.full);
    });
    expectNoSeedFailures(failures, 'on every hired-only birth the will at the standing pay equals the will at full pay');
  });
});

describe('the weights', () => {
  test('every row of the table carries a one-line reason, and every reason a row', () => {
    expect(Object.keys(DEFENCE_WEIGHT_REASONS).sort()).toEqual(Object.keys(DEFENCE_TUNING).sort());
    for (const [k, why] of Object.entries(DEFENCE_WEIGHT_REASONS)) {
      expect(typeof why === 'string' && why.length > 8 && !why.includes('\n'), k).toBe(true);
    }
    expect(Object.isFrozen(DEFENCE_TUNING)).toBe(true);
    expect(Object.isFrozen(DEFENCE_WORDS)).toBe(true);
  });
});
