/**
 * round1TieRules.js: WHAT A TIE SAYS OF ITS TWO, beside their powers, their other ties, their years and their cards; what a pair of
 * powers does together; and which way a debt runs.
 * The cases are asked of settlements as they are born, and of settlements after a change (`round1Ties.js`), each read as its pages print it.
 */
import { describe, expect, test } from 'vitest';
import { inLineOrder, sitsInCouncil } from './round1Ties.js';
import { townRumorsOf } from '../../src/domain/rumors/townRumors.js';
import { rumourTruthOf } from '../../src/domain/rumors/rumourEdits.js';
import { personGroundsOf } from '../../src/domain/voices/personGrounds.js';
import { CAST_REASONS } from '../../src/domain/crisis/crisisCast.js';
import { lineSaidAnew } from '../../src/domain/display/linesSaidAnew.js';
import { rulerTitleOn } from '../../src/domain/seat/rulerTitleShown.js';
import { leastYearsOf } from '../../src/data/people/workOf.js';

/** @typedef {Awaited<ReturnType<typeof import('./round1Ties.js').round1Births>>} Births */
/** The rules, each a case, over the settlements handed. @param {() => Births} all */
export function tieRules(all) {

/** Every open tie of every birth, in the order its line names the two. @returns {Array<{ seed: string, s: any, t: any, a: any, b: any, said: string }>} */
const ties = () => all().flatMap(({ seed, s, card }) => s.relationships.filter((/** @type {any} */ t) => card(t.from) && card(t.to)).map((/** @type {any} */ t) => {
  const [a, b] = inLineOrder(t, card);
  return { seed, s, t, a, b, said: `${t.description} ${t.tension}` };
}));
/** @param {(x: ReturnType<typeof ties>[number]) => boolean} wrong */
const found = (wrong) => ties().filter(wrong).map(({ seed, said }) => `${seed}: ${said}`);
const powersOf = (/** @type {any} */ c) => (c.memberships || []).map((/** @type {any} */ m) => m.power);
const together = (/** @type {any} */ a, /** @type {any} */ b) => powersOf(a).some((/** @type {string} */ p) => powersOf(b).includes(p));

describe('a tie and the rest of the settlement', () => {
  test('there is something to read: every size, many ties, councils and others', () => {
    expect(all().length).toBeGreaterThanOrEqual(60);
    expect(ties().length).toBeGreaterThan(1000);
    expect(all().filter(({ s }) => s.npcs.some((/** @type {any} */ c) => sitsInCouncil(s, c))).length).toBeGreaterThan(5);
    expect(all().filter(({ s }) => !s.npcs.some((/** @type {any} */ c) => sitsInCouncil(s, c))).length).toBeGreaterThan(5);
  });
  test('nobody votes, or speaks as one who does, who does not sit where votes are cast', () => {
    const both = /vote together only|voted against|voted with|share a council bloc|both put a plan before the next council session|cost the alliance its majority|handed the same dispute to settle/;
    const first = /'s vote goes to|brings the votes|for a vote against|needs .+'s vote next week/;
    const second = /friends on the council will vote|once told the council that/;
    expect(found(({ s, a, b, said }) => (both.test(said) && !(sitsInCouncil(s, a) && sitsInCouncil(s, b))) || (first.test(said) && !sitsInCouncil(s, a)) || (second.test(said) && !sitsInCouncil(s, b)))).toEqual([]);
  });
  test('no two powers are told to vote together', () => {
    expect(all().flatMap(({ seed, s }) => (s.powerStructure.factionRelationships || []).filter((/** @type {any} */ r) => /\bvote\b/.test(r.narrative || '')).map((/** @type {any} */ r) => `${seed}: ${r.narrative}`))).toEqual([]);
    expect(all().flatMap(({ seed, s }) => s.powerStructure.factions.filter((/** @type {any} */ f) => /outvote/.test(lineSaidAnew(f.desc || ''))).map((/** @type {any} */ f) => `${seed}: ${f.desc}`))).toEqual([]);
  });
  test('the only one named of a power that loses is not said to be the only one of all that lose, in a stored cast either', () => {
    expect(CAST_REASONS.bruntOnly).toBe('the only one named here of their own power, which loses by the crisis');
    expect(lineSaidAnew('the only one named here of a power that loses by the crisis')).toBe(CAST_REASONS.bruntOnly);
    expect(all().filter(({ s }) => /the only one named here of a power/.test(JSON.stringify(s.stress ?? null))).map(({ seed }) => seed)).toEqual([]);
  });
  test('the place\'s own debt is told of one who rules it', () => {
    const governing = (/** @type {any} */ s) => s.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning)?.faction;
    expect(found(({ s, a, t, said }) => t.archetypeKey === 'gov_econ_dependence' && /common works|treasury|tax rolls|two years of taxes|civic project|holds office on/.test(said)
      && rulerTitleOn(s, a) === null && !(a.memberships || []).some((/** @type {any} */ m) => m.power === governing(s) && m.rank === 1))).toEqual([]);
  });
  test('two who stand in one power are not on opposite sides', () => {
    expect(found(({ a, b, said }) => /cousins on opposite sides|before their careers set them against each other/.test(said) && together(a, b))).toEqual([]);
  });
  test('"only" and "nothing else" are said of two with no other tie', () => {
    const pair = (/** @type {any} */ t) => [t.from, t.to].map(String).sort().join('|');
    expect(found(({ s, t, said }) => /are allies only because|on one matter and nothing else/.test(said) && s.relationships.filter((/** @type {any} */ x) => pair(x) === pair(t)).length > 1)).toEqual([]);
  });
  test('one thing does not happen to a person with two people, while the list has another line', () => {
    const EVENTS = /got the house .+ had been promised|took the post .+ had been promised|through a winter fever|once paid a fine|is godparent to|are cousins on|never broken their word to each other|the same patron's favour/;
    /** @type {Map<string, number>} */ const told = new Map();
    for (const { seed, t, said } of ties()) { const event = EVENTS.exec(said); if (event) for (const id of [t.from, t.to]) { const key = `${seed} ${id} ${t.archetypeKey}:${t.proseVariant % 65536}`; told.set(key, (told.get(key) || 0) + 1); } }
    expect(told.size).toBeGreaterThan(20);
    expect([...told].filter(([, n]) => n > 1)).toEqual([]);
  });
  test('the older of two gives the counsel', () => {
    const asked = ties().filter(({ t }) => t.archetypeKey === 'elder_counsel');
    expect(asked.length).toBeGreaterThan(5);
    expect(found(({ t, a, b }) => t.archetypeKey === 'elder_counsel' && Number(leastYearsOf(a)) < Number(leastYearsOf(b)))).toEqual([]);
  });
  test('no tie swears by a word that the card says is not kept', () => {
    const loose = (/** @type {any} */ c) => /usually misses the date|usually late|as little as the deal allows|least that the bargain requires/.test(c.presentation?.behaviour || '') || /deceitful|mendacious|dishonest|unreliable/.test(String(c.personality?.flaw || ''));
    expect(found(({ a, b, said }) => (/never broken their word to each other|but they keep their word/.test(said) && (loose(a) || loose(b))) || (/has never broken it/.test(said) && loose(b)) || (/ answers plainly and charges nothing|tells .+ the truth and has nothing to gain|has kept every term since|trusts .+ to say what is right/.test(said) && loose(a)))).toEqual([]);
  });
});

describe('who owes is one answer everywhere', () => {
  test('a rumour, the maker\'s truth and a voice read a debt as its sentence tells it', () => {
    /** @type {string[]} */ const wrong = [];
    let read = 0;
    for (const { seed, s, card } of all()) {
      for (const t of s.relationships.filter((/** @type {any} */ x) => x.type === 'debtor_creditor' && x.covert !== true && card(x.from) && card(x.to))) {
        // the sentence itself says who owes: the name before the verb of owing
        const said = String(t.description);
        const at = /^(.+?) (?:pays for|pays old bills|still owes|owes|borrowed|holds office on|lives on)\b/.exec(said)?.[1];
        const debtor = at ? [card(t.from), card(t.to)].find((c) => c.name === at) : null;
        if (!debtor) continue;
        read += 1;
        const other = debtor === card(t.from) ? card(t.to) : card(t.from);
        const truth = rumourTruthOf(s, 'debt', { person: String(debtor.id), other: String(other.id) }, 'RUM.tell.debt.1');
        if (truth?.kind === 'false' || /back|half\.debt|is-owed/.test(truth?.so || '')) wrong.push(`${seed}: ${said}`);
        for (const r of townRumorsOf(s)) if (r.matter === 'debt' && r.kind === 'true' && String(r.tie) === String(t.id) && String(r.person) !== String(debtor.id)) wrong.push(`${seed}: rumour: ${said}`);
        const page = { order: [], seatNames: new Set(), seatState: null, npcs: s.npcs };
        const ground = personGroundsOf(s, debtor, /** @type {any} */ (page), { pools: [], fill: {} }).find((g) => g.ground === 'debt' && g.tie === String(t.id));
        if (ground && ground.pool !== 'person.debt-debtor') wrong.push(`${seed}: voice: ${said}`);
      }
    }
    expect(read).toBeGreaterThan(30);
    expect(wrong).toEqual([]);
  });
});
}
