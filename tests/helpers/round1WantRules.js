/**
 * round1WantRules.js: WHAT A PERSON WANTS, beside the house, the tie and the powers it speaks of.
 * The cases are asked of settlements as they are born, and of settlements after a change (`round1Ties.js`), each read as its pages print it.
 */
import { describe, expect, test } from 'vitest';
import { npcGoalShownOf } from '../../src/domain/display/npcInteriorityRead.js';
import { pointPeopleOf } from '../../src/domain/people/pointPeople.js';
import { criminalHousesOf } from '../../src/domain/people/allegiance.js';

/** @typedef {Awaited<ReturnType<typeof import('./round1Ties.js').round1Births>>} Births */
/**
 * The rules, each a case, over the settlements handed. @param {() => Births} all
 * @param {{ lostRoads?: number }} [floors] `lostRoads`: how many people at least are to hold a house whose own road or water is gone
 */
export function wantRules(all, { lostRoads = 0 } = {}) {

/** Every want of every person, as printed. @returns {Array<{ seed: string, s: any, c: any, card: (id: unknown) => any, want: string, intent: any }>} */
const wants = () => all().flatMap(({ seed, s, card }) => s.npcs.flatMap((/** @type {any} */ c) => { const goal = /** @type {any} */ (npcGoalShownOf(s, c)).goal; return ['short', 'long'].map((v) => ({ seed, s, c, card, want: String(goal?.[v] || ''), intent: goal?.intent?.[v] })); }));
/** @param {(x: ReturnType<typeof wants>[number]) => unknown} wrong */
const found = (wrong) => wants().filter(wrong).map(({ seed, c, want }) => `${seed}: ${c.title}: ${want}`);
const pairTies = (/** @type {any} */ s, /** @type {any} */ c, /** @type {unknown} */ other) => s.relationships.filter((/** @type {any} */ t) => [t.from, t.to].map(String).includes(String(c.id)) && [t.from, t.to].map(String).includes(String(other)));
const SHORT_OF_MONEY = /through the season without borrowing|one more source of money|^Pay every hand at|^See .+ out of debt for good|^Cut the spending at/;
const OF_A_TILL = /through the season without borrowing|^Collect what is owed to|^Cut the spending at|one more source of money|^Pay every hand at|^Keep the accounts of|out of debt for good|^Build up enough savings at|^Never let .+ owe anybody|^Leave more money at|too sound for any creditor|with full stores, honest accounts|^Put a little by at/;

describe('a want and the rest of the settlement', () => {
  test('there is something to read', () => {
    expect(all().length).toBeGreaterThanOrEqual(60);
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
    const crooked = new Map(all().map(({ seed, s }) => [seed, new Set(criminalHousesOf(s).map((i) => i.name))]));
    expect(found(({ seed, c, want }) => /show them to anyone who asks|honest accounts/.test(want) && crooked.get(seed)?.has(c.institution?.key))).toEqual([]);
  });
  test('no house that is short, stopped or has too many hands looks for more hands or more business', () => {
    const slow = (/** @type {any} */ s, /** @type {string} */ house) => (s.economicState.supplyMarks || []).some((/** @type {any} */ m) => m.house === house && m.state !== 'bought')
      || Object.values(s.availableServices || {}).flat().some((/** @type {any} */ r) => r?.institution === house && /^many:/.test(r.why || ''));
    expect(found(({ s, c, want }) => /^Take on more hands at|for one more pair of hands|good times at|^Double the work at|^Win new business for/.test(want) && slow(s, c.institution?.key))).toEqual([]);
  });
  test('no house whose own road or water is gone looks for good times, for more hands or for growth', () => {
    const ROADS = /^(?:Coaching inn|Caravaneer's post|Carriers' hiring hall|Carriers' guild|Toll bridge|Customs house|Listening post|Chroniclers' exchange)$/;
    const WATERS = /^(?:River ferry|River boatyard|Shipyard|Barge and river transport company|Docks\/port facilities|Harbour master's office)$/;
    const lost = (/** @type {any} */ s, /** @type {string} */ house) => { const route = s.config.tradeRouteAccess; const land = s.config.terrainType || s.config.terrainOverride;
      return (route === 'isolated' && ROADS.test(house)) || (/^(?:road|crossroads|isolated|mountain_pass)$/.test(route) && !/^(?:riverside|coastal)$/.test(land) && WATERS.test(house) && !s.institutions.some((/** @type {any} */ i) => /airship/i.test(i.name))); };
    expect(all().flatMap(({ s }) => s.npcs.filter((/** @type {any} */ c) => lost(s, c.institution?.key))).length, 'people at a house whose own road or water is gone').toBeGreaterThanOrEqual(lostRoads);
    expect(found(({ s, c, want }) => /good times at|more hands at|one more pair of hands|^Win new business|^Look for a way to do more|^Grow the work|what this place is known for|^Carry the name of|^Build a trade at|^Bring every step|^Double the work|under the same roof as|^Win over the best hands|^Win the next big piece/.test(want)
      && lost(s, c.institution?.key))).toEqual([]);
  });
  test('a want of a debt is wanted at the right end of it', () => {
    let read = 0;
    expect(found(({ s, c, card, want, intent }) => {
      if (intent?.family !== 'TIES' || !/^(?:debtor|creditor)$/.test(intent.kind)) return false;
      const debts = pairTies(s, c, intent.target?.id).filter((/** @type {any} */ t) => t.type === 'debtor_creditor');
      const owes = debts.map((/** @type {any} */ t) => /^(.+?) (?:pays for|pays old bills|still owes|owes|borrowed|holds office on|lives on)\b/.exec(t.description)?.[1]).filter(Boolean);
      if (debts.length !== 1 || !owes.length || ![c.name, card(intent.target.id)?.name].includes(owes[0])) return false;
      read += 1;
      const asDebtor = /^(?:Pay .+ back|Do .+ a favour big|Keep .+ from calling|Find out what .+ wants|Find out what .+ really|Ask .+ outright what would settle|Make sure no one|Be out of debt|Repay|Turn the debt|Get .+ to need|Clear the debt)/.test(want);
      return asDebtor !== (owes[0] === c.name);
    })).toEqual([]);
    expect(read).toBeGreaterThan(5);
  });
  test('nobody wants what the pair\'s own tie says has happened already', () => {
    expect(found(({ s, c, want, intent }) => {
      const said = intent?.target?.kind === 'npc' ? pairTies(s, c, intent.target.id).map((/** @type {any} */ t) => `${t.description} ${t.tension}`).join(' ') : '';
      return (/a useful favour before they ask for one/.test(want) && /has asked/.test(said)) || (/^Keep the friendship with .+ quiet/.test(want) && /praised each other after every one/.test(said)) || (/a reason to doubt them/.test(want) && /found out about a precaution/.test(said))
        || (/from reaching anyone outside the family/.test(want) && /rivals have started asking/.test(said)) || (/whether they can be trusted/.test(want) && /trust each other completely/.test(said)) || (/from calling in the debt/.test(want) && /is calling in/.test(said));
    })).toEqual([]);
  });
  test('the one who speaks for a power in a conflict does not want to speak for it once', () => {
    const speakers = new Map(all().map(({ seed, s }) => [seed, new Set((s.conflicts || []).flatMap((/** @type {any} */ k) => pointPeopleOf(s, k).people))]));
    expect(found(({ seed, c, want }) => /^Speak for .+ in one dispute this season/.test(want) && speakers.get(seed)?.has(String(c.id)))).toEqual([]);
  });
  test('nobody looks for the next blow where the seat and the ring leave each other alone', () => {
    const truce = (/** @type {any} */ s) => (s.powerStructure.factionRelationships || []).filter((/** @type {any} */ r) => /stamping it out would cost more than it saves/.test(r.narrative || '') && !/at odds over/.test(r.narrative)).map((/** @type {any} */ r) => r.pair);
    expect(all().filter(({ s }) => truce(s).length).length).toBeGreaterThan(3);
    expect(found(({ s, c, want, intent }) => /^Stop |^Learn the plans of|^Answer the next move|^See .+ too weak|long after the end of|beyond the reach of|^Win one ally of|^Bring .+ member by member/.test(want) && intent?.family === 'POWER' && intent.kind === 'tense'
      && truce(s).some((/** @type {string[]} */ pair) => pair.includes(intent.target?.id) && (c.memberships || []).some((/** @type {any} */ m) => m.power !== intent.target?.id && pair.includes(m.power))))).toEqual([]);
  });
  test('nobody holds two wants alike', () => {
    expect(all().flatMap(({ seed, s }) => s.npcs.filter((/** @type {any} */ c) => c.goal.short === c.goal.long).map((/** @type {any} */ c) => `${seed}: ${c.goal.short}`))).toEqual([]);
  });
});
}
