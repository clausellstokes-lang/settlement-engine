/**
 * rulerOfOnePower.test.js: who holds the seat for one power is first of no other while anybody else stands in it: at a birth, at a
 * maker's choice of who rules, and when a removal seats the next in line. They stay a member there; the others keep their order; and on
 * the card of a power that does not hold the seat the ruler is no mouth. An older record stands as it is.
 */
import { describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { rulerInOneSeat, rulerLeavesOtherFirsts } from '../../../src/domain/seat/rulerOfOnePower.js';
import { withConflictRelations } from '../../../src/generators/factionDynamics.js';
import { cardsOf } from '../../../src/domain/voices/cardsOf.js';

const CULTURES = ['germanic', 'arabic', 'celtic', 'latin', 'norse', 'greek'];
const forge = (/** @type {number} */ i, /** @type {any} */ more = {}) => JSON.parse(JSON.stringify(generateSettlementPipeline({ ...DEFAULT_CONFIG, settType: 'town', culture: CULTURES[i % 6], _seatLawVersion: 3, ...more }, null, { seed: `pick-${i}`, customContent: {} })));
const inPower = (/** @type {any} */ s, /** @type {string} */ power) => s.npcs.filter((/** @type {any} */ c) => (c.memberships || []).some((/** @type {any} */ m) => m.power === power));
/** The powers the ruler heads beside the one that rules, though another stands in them. */
const doubled = (/** @type {any} */ s) => (rulerInOneSeat(s)?.memberships ?? []).filter((/** @type {any} */ m) => m.rank === 1 && m.power !== s.powerStructure.governingName && inPower(s, m.power).length > 1).map((/** @type {any} */ m) => m.power);
const ranksOf = (/** @type {any} */ s, /** @type {string} */ power) => inPower(s, power).map((/** @type {any} */ c) => c.memberships.find((/** @type {any} */ m) => m.power === power).rank).filter(Boolean).sort();

const TOWNS = Array.from({ length: 60 }, (_, i) => forge(i));

describe('who holds the seat is first of no other power', () => {
  test('sixty towns: none is, while another stands there; each still belongs where their house does, and every power has its first', () => {
    let unranked = 0;
    for (const s of TOWNS) {
      expect(doubled(s), s.name).toEqual([]);
      const ruler = rulerInOneSeat(s);
      if (ruler?.memberships.some((/** @type {any} */ m) => m.rank === null)) unranked += 1;
      for (const row of s.powerStructure.factions) {
        const ranks = ranksOf(s, row.faction);
        expect(ranks, `${s.name}: ${row.faction}`).toEqual([1, 2, 3].slice(0, ranks.length));
      }
    }
    expect(unranked, 'NOT VACUOUS').toBeGreaterThan(5);
  });

  test('a maker who gives the seat to another power, and a removal that seats the next in line: the same', () => {
    let chosen = 0;
    let removed = 0;
    for (const s of TOWNS.slice(0, 24)) {
      const save = { id: 'r', name: s.name, settlement: s };
      for (const choice of rulerChoicesOf(s).filter((c) => !c.on)) {
        const done = applyTownChange(save, { kind: 'choose-ruler', power: choice.id });
        expect(done.ok, `${s.name}: ${choice.id}`).toBe(true);
        expect(doubled(done.town.settlement), `${s.name}: ${choice.id}`).toEqual([]);
        chosen += 1;
      }
      const ruler = rulerInOneSeat(s);
      if (!ruler) continue;
      const done = applyTownChange(save, { kind: 'remove-person', id: ruler.id });
      expect([done.ok, doubled(done.town.settlement)], s.name).toEqual([true, []]);
      removed += 1;
    }
    expect([chosen > 20, removed > 10]).toEqual([true, true]);
  }, 60_000);

  test('the order of the others is kept, the one alone in a power keeps it, and an older record is not touched', () => {
    const card = (/** @type {string} */ id, /** @type {Array<[string, number | null]>} */ places) => ({ id, memberships: places.map(([power, rank]) => ({ power, rank, share: 1 })) });
    const planted = (/** @type {string} */ from) => ({ powerStructure: { governingName: 'Officials', factions: [{ faction: 'Officials', isGoverning: true }, { faction: 'Merchants' }, { faction: 'Religion' }], seat: { from } }, npcs: [card('r', [['Officials', 1], ['Merchants', 1], ['Religion', 1]]), card('a', [['Merchants', null]]), card('b', [['Merchants', 3]]), card('c', [['Merchants', 2]])] });
    const s = planted('born');
    expect(rulerLeavesOtherFirsts(s).sort()).toEqual(['a', 'b', 'c', 'r']);
    expect(s.npcs.map((c) => c.memberships.map((m) => m.rank))).toEqual([[1, null, 1], [3], [2], [1]]);
    const old = planted('folded');
    expect(rulerLeavesOtherFirsts(old)).toEqual([]);
    expect(old).toEqual(planted('folded'));
  });

  test('on the card of a power that does not hold the seat the ruler is no mouth', () => {
    let kept = 0;
    for (const s of TOWNS.slice(0, 12)) {
      const ruler = rulerInOneSeat(s);
      if (!ruler) continue;
      for (const c of cardsOf(s).filter((/** @type {any} */ x) => x.kind === 'power' && !x.state.startsWith('seat-'))) {
        expect(c.exclude.has(String(ruler.id)), `${s.name}: ${c.label}`).toBe(true);
        kept += 1;
      }
    }
    expect(kept).toBeGreaterThan(20);
  }, 60_000);
});

test('the seat and the faith at odds: the ruler\'s line is one form for one power and for many; an older town\'s stands as it was', () => {
  const quarrel = (/** @type {string} */ power) => [{ parties: [power, 'Religion'], intensity: 'low', issue: 'The right to raise a new levy' }];
  const said = (/** @type {string} */ power, /** @type {string} */ line, /** @type {string} */ from) => withConflictRelations({ seat: { from }, factionRelationships: [{ pair: [power, 'Religion'], type: 'dependent', direction: 'stable', narrative: `${line}; Religion tells people that ${power === 'Officials' ? "the Officials'" : "the Military's"} rule is right and ordained. Each props up the other.` }] }, quarrel(power)).factionRelationships[0].narrative;
  expect(said('Military', 'The Military holds the seat and collects the taxes', 'born')).toBe("The Military holds the seat and collects the taxes; Religion has long told people that the Military's rule is right and ordained, but the two are now at odds over the right to raise a new levy.");
  expect(said('Officials', 'The Officials hold the seat and collect the taxes', 'born')).toBe("The Officials hold the seat and collect the taxes; Religion has long told people that the Officials' rule is right and ordained, but the two are now at odds over the right to raise a new levy.");
  expect(said('Officials', 'The Officials hold the seat and collect the taxes', 'folded')).toContain('Each props up the other. Even so, the two are now at odds');
});
