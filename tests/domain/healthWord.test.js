/**
 * healthWord.test.js: THE ONE WORD FOR A SETTLEMENT'S HEALTH FOLLOWS ITS STATE (`src/domain/state/healthWord.js`; the
 * owner's order of 2026-12-24). It was the worst of four measures of the living world, and one middling measure out of four
 * kept almost every settlement from ever reading Stable.
 *
 * WHAT IS HELD:
 *   1. every table of the formula is total over the vocabulary it reads, so a new word cannot fall through unweighed;
 *   2. each of the five parts moves the right way, and the weakest counts most;
 *   3. a crisis always lowers the score, bites deeper where what it strikes is weak, and is never Stable;
 *   4. a part the record does not hold is left out, and a record that holds none has no word;
 *   5. the word never argues with the pages of a settlement the forge really makes.
 */
import { describe, expect, test } from 'vitest';

import {
  CRISIS_TOLL, HEALTH_CUTS, HEALTH_PARTS, PROSPERITY_WORTH, USUAL_DEFENCE, healthOf, healthPartsOf,
} from '../../src/domain/state/healthWord.js';
import { CRISIS_KINDS } from '../../src/domain/facts/crisisKind.js';
import { CAPTURE_LADDER } from '../../src/domain/people/hallCapture.js';
import { PROSPERITY_LABELS } from '../../src/domain/prosperityRank.js';
import { SAFETY_RUNG } from '../../src/domain/display/safetyShown.js';
import { MONSTER_THREAT_TIERS } from '../../src/data/monsterThreat.js';
import { TIER_ORDER } from '../../src/data/constants.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

/** A sound town: every part well, nothing pressing. */
const SOUND = Object.freeze({
  tier: 'town',
  config: { monsterThreat: 'frontier' },
  economicState: {
    prosperity: 'Comfortable',
    safetyProfile: { safetyLabel: 'Safe', blackMarketCapture: 2 },
    foodSecurity: { foodRecord: { gapPct: 0, storageMonths: 6 } },
  },
  powerStructure: { criminalCaptureState: 'none', publicLegitimacy: { score: 65 } },
  defenseProfile: { readiness: { score: 48 } },
});
/** A copy of the sound town with one place in it set. @param {string} path @param {unknown} value @param {any} [from] */
function withAt(path, value, from = SOUND) {
  const out = structuredClone(from);
  const steps = path.split('.');
  let at = out;
  for (const step of steps.slice(0, -1)) at = at[step] ??= {};
  at[steps[steps.length - 1]] = value;
  return out;
}
const under = (/** @type {string[]} */ kinds, from = SOUND) => withAt('stressors', kinds.map((type) => ({ type })), from);
const scoreOf = (/** @type {any} */ s) => /** @type {{ score: number }} */ (healthOf(s)).score;
const wordOf = (/** @type {any} */ s) => healthOf(s)?.word;

describe('the tables are total over what they read', () => {
  test('every crisis has its toll, and strikes parts that exist', () => {
    expect(Object.keys(CRISIS_TOLL).sort()).toEqual([...CRISIS_KINDS].sort());
    for (const [kind, { points, strikes }] of Object.entries(CRISIS_TOLL)) {
      expect(points, kind).toBeGreaterThan(0);
      expect(strikes.length, kind).toBeGreaterThan(0);
      for (const part of strikes) expect(HEALTH_PARTS, kind).toContain(part);
    }
  });

  test('every prosperity word has its worth, the better word the more', () => {
    expect(Object.keys(PROSPERITY_WORTH)).toEqual([...PROSPERITY_LABELS]);
    const worth = PROSPERITY_LABELS.map((label) => PROSPERITY_WORTH[label]);
    expect(worth).toEqual([...worth].sort((a, b) => a - b));
    expect(new Set(worth).size).toBe(worth.length);
  });

  test('every size has its usual defence, and every region and every rung of the seat is weighed', () => {
    expect(Object.keys(USUAL_DEFENCE)).toEqual([...TIER_ORDER]);
    const byRegion = MONSTER_THREAT_TIERS.map((t) => healthPartsOf(withAt('config.monsterThreat', t)).defence);
    expect(new Set(byRegion).size).toBe(MONSTER_THREAT_TIERS.length);
    const byRung = CAPTURE_LADDER.map((r) => healthPartsOf(withAt('powerStructure.criminalCaptureState', r)).crime);
    expect(byRung).toEqual([...byRung].sort((a, b) => Number(b) - Number(a)));
    expect(new Set(byRung).size).toBe(CAPTURE_LADDER.length);
  });

  test('every Safety word gives the crime part a figure', () => {
    for (const label of Object.keys(SAFETY_RUNG)) {
      expect(healthPartsOf(withAt('economicState.safetyProfile.safetyLabel', label)).crime, label).toEqual(expect.any(Number));
    }
  });
});

describe('the five parts', () => {
  test('a sound town is Stable, and holds all five', () => {
    expect(wordOf(SOUND)).toBe('Stable');
    expect(Object.keys(healthPartsOf(SOUND)).sort()).toEqual([...HEALTH_PARTS].sort());
  });

  // Each worse reading takes from the score; no part is ever read the wrong way round.
  test('each part moves the word the right way', () => {
    const worse = /** @type {Array<[string, unknown, unknown]>} */ ([
      ['economicState.safetyProfile.safetyLabel', 'Safe', 'Dangerous'],
      ['economicState.safetyProfile.blackMarketCapture', 2, 30],
      ['powerStructure.criminalCaptureState', 'none', 'capture'],
      ['economicState.prosperity', 'Comfortable', 'Struggling'],
      ['powerStructure.publicLegitimacy.score', 65, 25],
      ['defenseProfile.readiness.score', 48, 12],
      ['config.monsterThreat', 'heartland', 'plagued'],
      ['economicState.foodSecurity.foodRecord.gapPct', 0, 30],
    ]);
    for (const [path, better, bad] of worse) expect(scoreOf(withAt(path, bad)), path).toBeLessThan(scoreOf(withAt(path, better)));
  });

  test('stores soften a shortage: the longer they last against it, the less it takes', () => {
    const short = withAt('economicState.foodSecurity.foodRecord.gapPct', 20);
    const months = (/** @type {number} */ m) => healthPartsOf(withAt('economicState.foodSecurity.foodRecord.storageMonths', m, short)).food;
    expect(months(0)).toBe(50);
    expect(Number(months(3))).toBeGreaterThan(50);
    expect(months(40)).toBe(75);
  });

  test('the weakest part counts most: the same loss weighs more in the part that is lowest', () => {
    const poor = withAt('economicState.prosperity', 'Poor');
    const lossOfTheWeakest = scoreOf(poor) - scoreOf(withAt('economicState.prosperity', 'Struggling'));
    const from = PROSPERITY_WORTH.Poor - PROSPERITY_WORTH.Struggling;
    expect(lossOfTheWeakest).toBeCloseTo(from * (0.75 / 5 + 0.25), 6);
    const lossOfAnother = scoreOf(withAt('economicState.foodSecurity.foodRecord', { gapPct: 0, storageMonths: 0 }, poor))
      - scoreOf(withAt('economicState.foodSecurity.foodRecord', { gapPct: from / 2.5, storageMonths: 0 }, poor));
    expect(lossOfAnother).toBeCloseTo(from * (0.75 / 5), 6);
  });

  test('one part that has failed keeps a town whose other parts are sound from reading Stable', () => {
    for (const [path, value] of /** @type {Array<[string, unknown]>} */ ([
      ['economicState.prosperity', 'Struggling'],
      ['powerStructure.publicLegitimacy.score', 10],
      ['defenseProfile.readiness.score', 0],
      ['economicState.foodSecurity.foodRecord', { gapPct: 45, storageMonths: 0 }],
    ])) expect(wordOf(withAt(path, value)), path).not.toBe('Stable');
  });
});

describe('a crisis', () => {
  test('every crisis lowers the score, a second lowers it again, and none leaves a settlement Stable', () => {
    for (const kind of CRISIS_KINDS) {
      expect(scoreOf(under([kind])), kind).toBeLessThan(scoreOf(SOUND));
      expect(wordOf(under([kind])), kind).not.toBe('Stable');
    }
    expect(scoreOf(under(['famine', 'plague_onset']))).toBeLessThan(scoreOf(under(['famine'])));
  });

  test('a crisis bites deeper where what it strikes is weak', () => {
    const weak = withAt('defenseProfile.readiness.score', 12);
    const siegeTakes = (/** @type {any} */ s) => scoreOf(s) - scoreOf(under(['under_siege'], s));
    expect(siegeTakes(weak)).toBeGreaterThan(siegeTakes(SOUND));
    // and not where it strikes something else
    const succession = (/** @type {any} */ s) => scoreOf(s) - scoreOf(under(['succession_void'], s));
    expect(succession(weak)).toBeCloseTo(succession(SOUND), 6);
  });

  test("the living world's own names for a crisis weigh the same, and a crisis of the maker's own weighs something", () => {
    expect(scoreOf(under(['siege']))).toBe(scoreOf(under(['under_siege'])));
    expect(scoreOf(under(['zq the bells will not stop']))).toBeLessThan(scoreOf(SOUND));
  });
});

describe('what the record does not hold', () => {
  test('a missing part is left out and the others carry the word', () => {
    const { defenseProfile: _gone, ...rest } = SOUND;
    expect(Object.keys(healthPartsOf(rest)).sort()).toEqual(HEALTH_PARTS.filter((part) => part !== 'defence').sort());
    expect(wordOf(rest)).toBe('Stable');
  });

  test("a reader's copy carries no word on the seat, and reads as one that nobody holds", () => {
    const { criminalCaptureState: _taken, ...powers } = SOUND.powerStructure;
    expect(healthOf({ ...SOUND, powerStructure: powers })).toEqual(healthOf(SOUND));
  });

  test('an older food record without its shown share is read by its deficit', () => {
    const older = withAt('economicState.foodSecurity', { deficitPct: 20, storageMonths: 0 });
    expect(healthPartsOf(older).food).toBe(50);
  });

  test('no part, no word', () => {
    for (const nothing of [null, undefined, {}, { name: 'Zq' }, { economicState: null, powerStructure: null }]) expect(healthOf(nothing)).toBeNull();
  });
});

describe('against the pages of settlements the forge makes', () => {
  // Each-family: one sweep, every settlement named in its own message.
  test('never Stable beside a famine, a shortage, danger in the streets or a crisis; and Stable is reached', () => {
    const words = new Set();
    for (const tier of TIER_ORDER) {
      for (let i = 0; i < 6; i += 1) {
        const s = /** @type {any} */ (generateSettlementPipeline({ settType: tier }, null, { seed: `zq-health-${tier}-${i}` }));
        const health = healthOf(s);
        const said = `${s.name} (${tier}, ${i}): ${health?.word}`;
        expect(health, said).not.toBeNull();
        expect(Object.keys(health?.parts ?? {}).length, said).toBe(HEALTH_PARTS.length);
        words.add(health?.word);
        if (health?.word !== 'Stable') continue;
        expect(health.score, said).toBeGreaterThanOrEqual(HEALTH_CUTS.Stable);
        expect(s.stressors ?? [], said).toEqual([]);
        expect(['famine', 'deficit'].includes(s.economicState.foodSecurity?.foodRecord?.band), said).toBe(false);
        expect(SAFETY_RUNG[s.economicState.safetyProfile.safetyLabel] ?? 1, said).toBeGreaterThan(0);
        expect(s.economicViability?.viable, said).not.toBe(false);
      }
    }
    expect([...words]).toContain('Stable');
    expect(words.size).toBeGreaterThan(1);
  });
});
