/**
 * rulerOfOnePower.test.js: who holds the seat for one power is first of no other while anybody else stands in it: at a birth, at a
 * maker's choice of who rules, and when a removal seats the next in line. They stay a member there; and on the card of a power that does
 * not hold the seat the ruler is no mouth. RE-AIMED 2026-12-24 (RANKS B, the owner's word): nobody leads two powers, whoever they are, and
 * a power whose every member leads another has no first; the one sum lays it (generators/people/standing.js), so the ruler's own step went.
 */
import { describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { settleStanding } from '../../../src/generators/people/settleStanding.js';
import { rulerInOneSeat } from '../../../src/domain/seat/rulerOfOnePower.js';
import { withConflictRelations } from '../../../src/generators/factionDynamics.js';
import { cardsOf } from '../../../src/domain/voices/cardsOf.js';

const CULTURES = ['germanic', 'arabic', 'celtic', 'latin', 'norse', 'greek'];
const forge = (/** @type {number} */ i, /** @type {any} */ more = {}) => JSON.parse(JSON.stringify(generateSettlementPipeline({ ...DEFAULT_CONFIG, settType: 'town', culture: CULTURES[i % 6], _seatLawVersion: 3, ...more }, null, { seed: `pick-${i}`, customContent: {} })));
const inPower = (/** @type {any} */ s, /** @type {string} */ power) => s.npcs.filter((/** @type {any} */ c) => (c.memberships || []).some((/** @type {any} */ m) => m.power === power));
/** The powers the ruler heads beside the one that rules, though another stands in them. */
const doubled = (/** @type {any} */ s) => (rulerInOneSeat(s)?.memberships ?? []).filter((/** @type {any} */ m) => m.rank === 1 && m.power !== s.powerStructure.governingName && inPower(s, m.power).length > 1).map((/** @type {any} */ m) => m.power);
/** Whoever is first of more than one power. */
const leadsTwo = (/** @type {any} */ s) => s.npcs.filter((/** @type {any} */ c) => (c.memberships || []).filter((/** @type {any} */ m) => m.rank === 1).length > 1).map((/** @type {any} */ c) => c.id);
const ranksOf = (/** @type {any} */ s, /** @type {string} */ power) => inPower(s, power).map((/** @type {any} */ c) => c.memberships.find((/** @type {any} */ m) => m.power === power).rank).filter(Boolean).sort();

const TOWNS = Array.from({ length: 90 }, (_, i) => forge(i));

describe('who holds the seat is first of no other power', () => {
  test('ninety towns: none is, while another stands there; nobody leads two; each still belongs where their house does, and a power with anybody free has its first', () => {
    let unranked = 0;
    for (const s of TOWNS) {
      expect([doubled(s), leadsTwo(s)], s.name).toEqual([[], []]);
      const ruler = rulerInOneSeat(s);
      if (ruler?.memberships.some((/** @type {any} */ m) => m.rank === null)) unranked += 1;
      for (const row of s.powerStructure.factions) {
        const ranks = ranksOf(s, row.faction);
        const leadElsewhere = inPower(s, row.faction).every((/** @type {any} */ c) => c.memberships.some((/** @type {any} */ m) => m.rank === 1 && m.power !== row.faction));
        expect(ranks, `${s.name}: ${row.faction}`).toEqual((leadElsewhere ? [2, 3] : [1, 2, 3]).slice(0, ranks.length));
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
        expect([doubled(done.town.settlement), leadsTwo(done.town.settlement)], `${s.name}: ${choice.id}`).toEqual([[], []]);
        chosen += 1;
      }
      const ruler = rulerInOneSeat(s);
      if (!ruler) continue;
      const done = applyTownChange(save, { kind: 'remove-person', id: ruler.id });
      expect([done.ok, doubled(done.town.settlement), leadsTwo(done.town.settlement)], s.name).toEqual([true, [], []]);
      removed += 1;
    }
    expect([chosen > 20, removed > 10]).toEqual([true, true]);
  }, 60_000);

  test('the ruler leads the power that rules alone, one who stands alone in a power after another leads nobody there, and an older record is put in the same places at its next change', () => {
    const card = (/** @type {string} */ id, /** @type {Array<[string, number | null]>} */ places) => ({ id, memberships: places.map(([power, rank]) => ({ power, rank, share: 1 })) });
    const planted = (/** @type {string} */ from) => ({ powerStructure: { governingName: 'Officials', factions: [{ faction: 'Officials', isGoverning: true }, { faction: 'Merchants' }, { faction: 'Religion' }], seat: { from } }, relationships: [],
      npcs: [card('r', [['Officials', 1], ['Merchants', 1], ['Religion', 1]]), card('a', [['Merchants', 3]]), card('b', [['Merchants', 2]]), card('c', [['Merchants', null]])] });
    for (const from of ['born', 'folded']) {
      const s = /** @type {any} */ (planted(from));
      settleStanding(s, s.npcs, []);
      const ranks = Object.fromEntries(s.npcs.map((/** @type {any} */ c) => [c.id, c.memberships.map((/** @type {any} */ m) => m.rank)]));
      expect(ranks.r[0]).toBe(1);
      expect([ranks.r[1] === 1, ranks.r[2]]).toEqual([false, 2]);
      expect([ranks.r[1], ranks.a[0], ranks.b[0], ranks.c[0]].filter(Boolean).sort()).toEqual([1, 2, 3]);
      const again = structuredClone(s);
      settleStanding(again, again.npcs, []);
      expect(again).toEqual(s);
    }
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
