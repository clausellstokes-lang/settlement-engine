/**
 * tiesFollow.test.js: A TIE FOLLOWS THE PLACES IT LEANS ON (RANKS C, the owner's word of 2026-12-24). No patron stands below the one they
 * favour, after a birth and after each kind of change; a tie that moves keeps its sign and its rung; a tie the maker made or wrote words
 * on stays as it is; and a place won back gives a tie its first kind and words again.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { tiesFollow, isMakersTie } from '../../../src/generators/people/tiesFollow.js';
import { TIE_SIGNS, tieWorth } from '../../../src/generators/people/standing.js';
import { leansFalsely } from '../../helpers/placesHold.js';

const TOWNS = [];
beforeAll(() => { for (let n = 0; n < 56; n += 1) { const settType = ['village', 'town', 'city', 'metropolis'][n % 4]; TOWNS.push(generateSettlementPipeline({ settType, tier: settType }, null, { seed: `follow-${n}` })); } }, 120_000);
const cardOf = (s, id) => s.npcs.find((c) => c.id === id);
/** The record with the two ends of a tie changed about in every place they hold. */
const turned = (s, tie) => {
  const next = structuredClone(s);
  const [a, b] = [cardOf(next, tie.from), cardOf(next, tie.to)];
  [a.memberships, b.memberships] = [b.memberships, a.memberships];
  return next;
};
const LEANING = ['patron_favour', 'elder_counsel', 'econ_mil_contract', 'econ_crim_exploitation', 'precedence_rivals'];

describe('a tie follows the places it leans on', () => {
  it('no tie of a forged settlement leans on a place its two do not hold', () => {
    const leaning = TOWNS.flatMap((s) => s.relationships.filter((t) => LEANING.includes(t.archetypeKey)));
    expect(leaning.length, 'NOT VACUOUS').toBeGreaterThan(40);
    expect(TOWNS.flatMap((s) => s.relationships.filter((t) => leansFalsely(s, t)))).toEqual([]);
  });

  it('where the two change places the tie takes a kind that holds, of the same sign and rung; changed back, it has its first kind and words again', () => {
    let changed = 0;
    for (const s of TOWNS) for (const tie of s.relationships.filter((t) => LEANING.includes(t.archetypeKey) && !t.covert)) {
      const t = turned(s, tie);
      if (!leansFalsely(t, tie)) continue;
      const { ties, moved } = tiesFollow(t, t.npcs, t.relationships);
      const now = ties.find((x) => x.id === tie.id);
      expect(moved.has(tie.id)).toBe(true);
      expect(leansFalsely(t, now), `${tie.description} -> ${now.description}`).toBe(false);
      expect([TIE_SIGNS[now.archetypeKey], tieWorth(now)]).toEqual([TIE_SIGNS[tie.archetypeKey], tieWorth(tie)]);
      expect([now.from, now.to, now.id]).toEqual([tie.from, tie.to, tie.id]);
      const back = turned({ ...t, relationships: ties }, tie);
      expect(tiesFollow(back, back.npcs, back.relationships).ties.find((x) => x.id === tie.id)).toEqual(tie);
      changed += 1;
    }
    expect(changed, 'NOT VACUOUS').toBeGreaterThan(20);
  });

  it('a tie the maker made, chose, or wrote words on is never asked', () => {
    let asked = 0;
    for (const s of TOWNS) for (const tie of s.relationships.filter((t) => LEANING.includes(t.archetypeKey) && !t.covert)) {
      const t = turned(s, tie);
      if (!leansFalsely(t, tie)) continue;
      asked += 1;
      const stays = (town, own) => expect(tiesFollow(town, town.npcs, town.relationships, own ? { own } : {}).ties.find((x) => x.to === tie.to && x.from === tie.from)).toMatchObject({ archetypeKey: tie.archetypeKey, description: tie.description });
      stays(t, new Set([tie.id]));
      stays({ ...t, townPlaces: { made: [{ id: tie.id, to: tie.to, kind: tie.archetypeKey }] } });
      stays({ ...t, relationships: t.relationships.map((x) => (x.id === tie.id ? { ...x, id: 'tie_made_7' } : x)) });
      expect(isMakersTie({ townPlaces: { made: [{ id: tie.id, to: 'somebody else', kind: tie.archetypeKey }] } })(tie), 'a tie drawn anew under the same id is nobody\'s').toBe(false);
    }
    expect(asked, 'NOT VACUOUS').toBeGreaterThan(20);
  });

  it('it draws nothing and names nothing twice: the same places give the same ties', () => {
    for (const s of TOWNS.slice(0, 12)) {
      const tie = s.relationships.find((t) => LEANING.includes(t.archetypeKey));
      if (!tie) continue;
      const [one, two] = [turned(s, tie), turned(s, tie)];
      expect(tiesFollow(one, one.npcs, one.relationships).ties).toEqual(tiesFollow(two, two.npcs, two.relationships).ties);
      expect(one.townPlaces).toEqual(two.townPlaces);
    }
  });
});
