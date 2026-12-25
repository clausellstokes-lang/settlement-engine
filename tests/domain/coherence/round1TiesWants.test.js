/**
 * round1TiesWants.test.js: WHAT A PERSON WANTS, beside the house, the tie and the powers it speaks of. Fresh births of every size, on the
 * button's road, read as their pages print them.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthsOf } from '../../helpers/round1Ties.js';
import { npcGoalShownOf } from '../../../src/domain/display/npcInteriorityRead.js';
import { pointPeopleOf } from '../../../src/domain/people/pointPeople.js';
import { criminalHousesOf } from '../../../src/domain/people/allegiance.js';
import { KEY_OF_WANT } from '../../../src/domain/people/wantsThatFit.js';
import { intentKeyOf } from '../../../src/generators/people/goals.js';

/** @type {Awaited<ReturnType<typeof birthsOf>>} */ let births = [];
beforeAll(async () => { births = await birthsOf({ thorp: 5, hamlet: 10, village: 10, town: 20, city: 20, metropolis: 10 }, 'r1-wants'); }, 180000);

/** Every want of every person, as printed. @returns {Array<{ seed: string, s: any, c: any, card: (id: unknown) => any, want: string, intent: any }>} */
const wants = () => births.flatMap(({ seed, s, card }) => s.npcs.flatMap((/** @type {any} */ c) => { const goal = /** @type {any} */ (npcGoalShownOf(s, c)).goal; return ['short', 'long'].map((v) => ({ seed, s, c, card, want: String(goal?.[v] || ''), intent: goal?.intent?.[v] })); }));
/** @param {(x: ReturnType<typeof wants>[number]) => unknown} wrong */
const found = (wrong) => wants().filter(wrong).map(({ seed, c, want }) => `${seed}: ${c.title}: ${want}`);
const pairTies = (/** @type {any} */ s, /** @type {any} */ c, /** @type {unknown} */ other) => s.relationships.filter((/** @type {any} */ t) => [t.from, t.to].map(String).includes(String(c.id)) && [t.from, t.to].map(String).includes(String(other)));
const SHORT_OF_MONEY = /through the season without borrowing|one more source of money|^Pay every hand at|^See .+ out of debt for good|^Cut the spending at/;
const OF_A_TILL = /through the season without borrowing|^Collect what is owed to|^Cut the spending at|one more source of money|^Pay every hand at|^Keep the accounts of|out of debt for good|^Build up enough savings at|^Never let .+ owe anybody|^Leave more money at|too sound for any creditor|with full stores, honest accounts|^Put a little by at/;

describe('a want and the rest of the settlement', () => {
  test('there is something to read', () => {
    expect(births.length).toBeGreaterThanOrEqual(60);
    expect(wants().filter(({ want }) => OF_A_TILL.test(want)).length).toBeGreaterThan(50);
  });
  test('no house is short of money where the place does well and its page says nothing of it', () => {
    const troubled = (/** @type {any} */ s, /** @type {any} */ c) => (s.economicState.supplyMarks || []).some((/** @type {any} */ m) => m.house === c.institution?.key && m.state !== 'bought') || JSON.stringify([s.stress, s.stressors]).includes('"indebted"');
    expect(found(({ s, c, want }) => SHORT_OF_MONEY.test(want) && /^(?:Comfortable|Prosperous|Wealthy)$/.test(s.economicState.prosperity) && s.defenseProfile.economicGates.economic === 1 && !troubled(s, c))).toEqual([]);
  });
  test('no custom, no burial ground and no common land wants its books in order', () => {
    expect(found(({ c, want }) => OF_A_TILL.test(want) && /consensus|household|levy|burial ground|graveyard|common grazing|citizen militia|druid circle/i.test(c.institution?.key || ''))).toEqual([]);
  });
  test('no house of crime shows its accounts', () => {
    const crooked = new Map(births.map(({ seed, s }) => [seed, new Set(criminalHousesOf(s).map((i) => i.name))]));
    expect(found(({ seed, c, want }) => /show them to anyone who asks|honest accounts/.test(want) && crooked.get(seed)?.has(c.institution?.key))).toEqual([]);
  });
  test('no house that is short, stopped or has too many hands looks for more hands or more business', () => {
    const slow = (/** @type {any} */ s, /** @type {string} */ house) => (s.economicState.supplyMarks || []).some((/** @type {any} */ m) => m.house === house && m.state !== 'bought')
      || Object.values(s.availableServices || {}).flat().some((/** @type {any} */ r) => r?.institution === house && /^many:/.test(r.why || ''));
    expect(found(({ s, c, want }) => /^Take on more hands at|for one more pair of hands|good times at|^Double the work at|^Win new business for/.test(want) && slow(s, c.institution?.key))).toEqual([]);
  });
  test('a want of a debt is wanted at the right end of it', () => {
    let read = 0;
    expect(found(({ s, c, card, want, intent }) => {
      if (intent?.family !== 'TIES' || !/^(?:debtor|creditor)$/.test(intent.kind)) return false;
      const debts = pairTies(s, c, intent.target?.id).filter((/** @type {any} */ t) => t.type === 'debtor_creditor');
      const owes = debts.map((/** @type {any} */ t) => /^(.+?) (?:pays for|pays old bills|still owes|owes|borrowed|holds office on|lives on)\b/.exec(t.description)?.[1]).filter(Boolean);
      if (debts.length !== 1 || !owes.length || ![c.name, card(intent.target.id)?.name].includes(owes[0])) return false;
      read += 1;
      const asDebtor = /^(?:Pay .+ back|Do .+ a favour big|Keep .+ from calling|Find out what .+ wants|Find out what .+ really|Make sure no one|Be out of debt|Repay|Turn the debt|Get .+ to need|Clear the debt)/.test(want);
      return asDebtor !== (owes[0] === c.name);
    })).toEqual([]);
    expect(read).toBeGreaterThan(5);
  });
  test('nobody wants what the pair\'s own tie says has happened already', () => {
    expect(found(({ s, c, want, intent }) => {
      const said = intent?.target?.kind === 'npc' ? pairTies(s, c, intent.target.id).map((/** @type {any} */ t) => `${t.description} ${t.tension}`).join(' ') : '';
      return (/a useful favour before they ask for one/.test(want) && /has asked/.test(said)) || (/^Keep the friendship with .+ quiet/.test(want) && /praised each other after every one/.test(said)) || (/a reason to doubt them/.test(want) && /found out about a precaution/.test(said))
        || (/from reaching anyone outside the family/.test(want) && /rivals have learned that/.test(said)) || (/whether they can be trusted/.test(want) && /trust each other completely/.test(said)) || (/from calling in the debt/.test(want) && /is calling in/.test(said));
    })).toEqual([]);
  });
  test('the one who speaks for a power in a conflict does not want to speak for it once', () => {
    const speakers = new Map(births.map(({ seed, s }) => [seed, new Set((s.conflicts || []).flatMap((/** @type {any} */ k) => pointPeopleOf(s, k).people))]));
    expect(found(({ seed, c, want }) => /^Speak for .+ in one dispute this season/.test(want) && speakers.get(seed)?.has(String(c.id)))).toEqual([]);
  });
  test('nobody looks for the next blow where the seat and the ring leave each other alone', () => {
    const truce = (/** @type {any} */ s) => (s.powerStructure.factionRelationships || []).filter((/** @type {any} */ r) => /stamping it out would cost more than it saves/.test(r.narrative || '') && !/at odds over/.test(r.narrative)).map((/** @type {any} */ r) => r.pair);
    expect(births.filter(({ s }) => truce(s).length).length).toBeGreaterThan(3);
    expect(found(({ s, c, want, intent }) => /^Stop |^Learn the plans of|^Answer the next move|^See .+ too weak|long after the end of|beyond the reach of|^Win one ally of|^Bring .+ member by member/.test(want) && intent?.family === 'POWER' && intent.kind === 'tense'
      && truce(s).some((/** @type {string[]} */ pair) => pair.includes(intent.target?.id) && (c.memberships || []).some((/** @type {any} */ m) => m.power !== intent.target?.id && pair.includes(m.power))))).toEqual([]);
  });
  test('the want said in another\'s place is counted as the forge counts it, and nobody holds two wants alike', () => {
    for (const [family, kinds] of Object.entries(KEY_OF_WANT)) for (const [kind, key] of Object.entries(kinds)) expect(key, `${family}.${kind}`).toBe(intentKeyOf(family, kind));
    expect(births.flatMap(({ seed, s }) => s.npcs.filter((/** @type {any} */ c) => c.goal.short === c.goal.long).map((/** @type {any} */ c) => `${seed}: ${c.goal.short}`))).toEqual([]);
  });
});
