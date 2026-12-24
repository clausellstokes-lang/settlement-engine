/**
 * standing.test.js: A PERSON'S RANK IN A POWER (RANKS B, the owner's word of 2026-12-24): worked out from what their institution gives, its
 * loyalty, competing interests and ties. Each part alone moves the right person by the right part; what stands above the sum stands; nobody
 * leads two powers; a birth is the one function run over its own record.
 */
import { describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { STRESS_ECONOMIC_EFFECTS } from '../../../src/data/npcData.js';
import { settleStanding } from '../../../src/generators/people/settleStanding.js';
import { STANDING_TUNING, TIE_SIGNS, givenBy, interestsOf, loyaltyOf, standingsOf, tieWorth, tiesPart } from '../../../src/generators/people/standing.js';
import { RELATIONSHIP_STRENGTHS } from '../../../src/generators/people/ties.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { firstOf, placeFaults, placesByPerson } from '../../helpers/placesHold.js';

/** A person of a house nobody lists, which weighs one. */
const person = (id, shares, more = {}) => ({ id, name: id, institution: { kind: 'house', key: `House of ${id}` }, importance: 'minor',
  memberships: Object.entries(shares).map(([power, share]) => ({ power, rank: null, share, veiled: false })), ...more });
const town = (npcs, more = {}) => ({ _seed: 'planted', tier: 'town', institutions: [], conflicts: [], relationships: [], npcs,
  powerStructure: { seat: { kind: 'government', vacant: false }, factions: [{ faction: 'Officials', isGoverning: true, power: 40 }, { faction: 'Merchants', power: 35 }, { faction: 'Religion', power: 25 }] }, ...more });
const standingIn = (s, power, id, ties = s.relationships) => standingsOf(s, s.npcs, ties).get(power).find((x) => x.card.id === id).standing;
const tie = (from, to, archetypeKey, strength, more = {}) => ({ id: `tie_${from}`, from, to, archetypeKey, strength, ...more });

describe('each part of the sum alone', () => {
  it('given: the share an institution gives, times its weight; a half for a house of no weight, one for a face of the power', () => {
    expect([givenBy(0.5, 3), givenBy(0.5, 0), givenBy(1, null)]).toEqual([1.5, 0.25, 1]);
    const s = town([person('a', { Merchants: 1 }), person('b', { Merchants: 0.4, Religion: 0.4 })]);
    expect([standingIn(s, 'Merchants', 'a'), standingIn(s, 'Merchants', 'b')]).toEqual([1, 0.4]);
  });

  it('loyalty: three quarters off at most, none for the power an institution gives most, and never a gain', () => {
    expect([loyaltyOf(0.6, 0.6), loyaltyOf(0.3, 0.6), loyaltyOf(0, 0.6)]).toEqual([1, 1 - 3 / 8, 1 / 4]);
    for (let share = 0; share <= 1; share += 0.05) for (let most = 0.05; most <= 1; most += 0.05) expect(loyaltyOf(share, most)).toBeLessThanOrEqual(1);
    const s = town([person('a', { Merchants: 0.3, Religion: 0.6 })]);
    expect(standingIn(s, 'Merchants', 'a')).toBeCloseTo(0.3 * (5 / 8));
    expect(standingIn(s, 'Religion', 'a')).toBeCloseTo(0.6);
  });

  it('interests: three quarters off at most, for any conflict of the record, by how near the two shares are, and the same in both powers', () => {
    const places = [{ power: 'Merchants', share: 0.3 }, { power: 'Religion', share: 0.6 }, { power: 'Officials', share: 0.1 }];
    const opposed = (a, b) => ['Merchants Religion', 'Merchants Officials'].includes([a, b].sort().join(' '));
    expect(interestsOf(places, 'Merchants', opposed)).toBeCloseTo(1 - 3 / 4 / 2);
    expect(interestsOf(places, 'Religion', opposed)).toBe(interestsOf(places, 'Merchants', opposed));
    expect(interestsOf(places, 'Officials', opposed)).toBeCloseTo(1 - (3 / 4) * (1 / 3));
    for (const intensity of ['high', 'moderate']) {
      const s = town([person('a', { Merchants: 0.5, Religion: 0.5 }), person('b', { Merchants: 0.5, Officials: 0.5 })], { conflicts: [{ parties: ['Religion', 'Merchants'], intensity }] });
      expect([standingIn(s, 'Merchants', 'a'), standingIn(s, 'Religion', 'a')], intensity).toEqual([expect.closeTo(0.5 / 4), expect.closeTo(0.5 / 4)]);
      expect([standingIn(s, 'Merchants', 'b'), standingIn(s, 'Officials', 'b')], 'no conflict of the record parts these two').toEqual([0.5, 0.5]);
    }
  });

  it('ties: a third up or down at most, by the kind\'s sign and the strength\'s rung, either way, with members of that power alone; one nobody sees counts nothing', () => {
    expect([tiesPart([]), tiesPart([1, 1]), tiesPart([1, 1, 1, 1]), tiesPart([-1, -1, -1]), tiesPart([1 / 3, 1 / 3])]).toEqual([1, expect.closeTo(4 / 3), expect.closeTo(4 / 3), expect.closeTo(2 / 3), expect.closeTo(1 + 1 / 9)]);
    const npcs = () => [person('a', { Merchants: 1 }), person('b', { Merchants: 1 }), person('c', { Religion: 1 }), person('d', { Merchants: 1 })];
    const kinds = (from, to, key = 'genuine_respect', more = {}) => tie(from, to, key, RELATIONSHIP_STRENGTHS.respect[1], more);
    const [ab, ad] = [kinds('a', 'b'), kinds('d', 'a')];
    const rung = tieWorth(ab);
    expect(rung).toBeGreaterThan(0);
    const s = town(npcs());
    expect(standingIn(s, 'Merchants', 'a', [ab, ad])).toBeCloseTo(1 + rung / 3);
    expect(standingIn(s, 'Merchants', 'a', [kinds('a', 'b', 'bitter_history'), kinds('d', 'a', 'bitter_history')])).toBeLessThan(1);
    expect(standingIn(s, 'Merchants', 'a', [ab, kinds('a', 'c')]), 'a tie outside the power').toBe(1);
    expect(standingIn(s, 'Merchants', 'a', [ab, { ...ad, covert: true }]), 'a tie nobody sees').toBe(1);
    expect(standingIn(s, 'Merchants', 'a', [ab, kinds('d', 'a', 'old_debt')]), 'neither trust nor its want').toBe(1);
  });

  it('one friend or one foe alone moves nobody, nor do as many friends as foes', () => {
    expect([tiesPart([1]), tiesPart([-1]), tiesPart([1, -1]), tiesPart([1, 1, -1])]).toEqual([1, 1, 1, 1]);
    expect([tiesPart([1, 1, 1, -1]), tiesPart([-1, -1])]).toEqual([expect.closeTo(4 / 3), expect.closeTo(2 / 3)]);
  });

  it('every kind of tie has its sign, and each strength its rung of three', () => {
    expect(Object.keys(TIE_SIGNS).sort()).toEqual(Object.keys(STRESS_ECONOMIC_EFFECTS).sort());
    for (const [key, sign] of Object.entries(TIE_SIGNS)) {
      expect([1, 0, -1]).toContain(sign);
      const strengths = RELATIONSHIP_STRENGTHS[STRESS_ECONOMIC_EFFECTS[key].type] || RELATIONSHIP_STRENGTHS.respect;
      expect(strengths.map((strength) => Math.abs(tieWorth(tie('a', 'b', key, strength)))), key).toEqual([1, 2, 3].map((n) => (sign ? n / 3 : 0)));
    }
  });

  it('between equals a key of the settlement and the person, in which no power\'s name stands', () => {
    const cast = () => ['a', 'b', 'c', 'd'].map((id) => person(id, { Merchants: 1 }));
    const s = town(cast());
    settleStanding(s, s.npcs, []);
    const t = town([...cast()].reverse());
    settleStanding(t, t.npcs, []);
    expect(placesByPerson(t)).toEqual(placesByPerson(s));
    const renamed = structuredClone(town(cast()));
    for (const f of renamed.powerStructure.factions) if (f.faction === 'Merchants') f.faction = 'The Counting House';
    for (const c of renamed.npcs) c.memberships[0].power = 'The Counting House';
    settleStanding(renamed, renamed.npcs, []);
    expect(renamed.npcs.map((c) => c.memberships[0].rank)).toEqual(s.npcs.map((c) => c.memberships[0].rank));
  });
});

describe('above the sum', () => {
  it('whoever holds the seat stays first in the power that rules; a place the maker gave by hand stays; nobody leads two', () => {
    const held = person('ruler', { Officials: 0.1, Merchants: 0.9 });
    held.memberships[0].rank = 1;
    const hand = person('hand', { Merchants: 0.2 }, { handPlaces: ['Merchants'] });
    hand.memberships[0].rank = 1;
    const s = town([held, person('a', { Officials: 1 }), hand, person('b', { Merchants: 1 })]);
    settleStanding(s, s.npcs, []);
    expect([firstOf(s, 'Officials').id, firstOf(s, 'Merchants').id]).toEqual(['ruler', 'hand']);
    expect(placeFaults(s)).toEqual([]);
  });

  it('one asked for by two powers leads the one their institution gives more to, and stands behind the next person in the other; where there is nobody else it has no first', () => {
    const s = town([person('r', { Officials: 1 }), person('both', { Merchants: 0.6, Religion: 0.4 }), person('next', { Religion: 0.1 })]);
    settleStanding(s, s.npcs, []);
    expect([firstOf(s, 'Merchants').id, firstOf(s, 'Religion').id]).toEqual(['both', 'next']);
    expect(placesByPerson(s).both).toEqual([['Merchants', 1], ['Religion', 2]]);
    const alone = town([person('r', { Officials: 1 }), person('both', { Merchants: 0.6, Religion: 0.4 })]);
    settleStanding(alone, alone.npcs, []);
    expect(firstOf(alone, 'Religion')).toBe(null);
    expect(placesByPerson(alone).both).toEqual([['Merchants', 1], ['Religion', 2]]);
  });

  it('a record of an older law stores no seat: whoever holds the office leads the power behind it too, and no third', () => {
    const [ruler, best] = [person('ruler', { Officials: 0, Merchants: 0.6, Religion: 0.4 }), person('best', { Merchants: 1, Religion: 0.1 })];
    [ruler.memberships[0].rank, ruler.memberships[1].rank] = [1, 1];
    const s = town([ruler, best]);
    delete s.powerStructure.seat;
    settleStanding(s, s.npcs, []);
    expect(placesByPerson(s)).toEqual({ ruler: [['Officials', 1], ['Merchants', 1], ['Religion', 2]], best: [['Merchants', 2], ['Religion', 1]] });
    // the same people where the seat is stored: the ruler leads the one power that rules
    const today = town([ruler, best].map((c) => structuredClone(c)));
    settleStanding(today, today.npcs, []);
    expect(placesByPerson(today).ruler.filter(([, rank]) => rank === 1)).toEqual([['Officials', 1]]);
  });

  it('the dials are the order\'s', () => {
    expect(STANDING_TUNING).toMatchObject({ ranks: 3, loyalty: 3 / 4, interests: 3 / 4, ties: 1 / 3, tiesFrom: 2, tiesFull: 2 });
  });
});

describe('at a birth', () => {
  it('every size: the seat has its first, nobody leads two powers, no tie leans on a place not held, and the function run again moves nothing', async () => {
    await loadGenerationLawPayloads();
    let people = 0;
    for (const settType of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) for (let n = 0; n < 6; n += 1) {
      // two in three under today's laws, the third under the first of them, which stores no seat
      const s = generateSettlementPipeline(n % 3 ? birthConfig({ settType }) : { settType, tier: settType }, null, { seed: `standing-${settType}-${n}`, customContent: {} });
      expect(!!s.powerStructure.seat, `standing-${settType}-${n}`).toBe(n % 3 !== 0);
      people += s.npcs.length;
      expect(placeFaults(s), `standing-${settType}-${n}`).toEqual([]);
    }
    expect(people).toBeGreaterThan(300);
  }, 120_000);
});
