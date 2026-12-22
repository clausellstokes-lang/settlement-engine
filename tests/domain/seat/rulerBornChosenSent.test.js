/**
 * rulerBornChosenSent.test.js: WHO THE RULER IS (R90, the owner's word of 2026-12-22). One who wears a crown is born to it and comes from no
 * house of the town; every other ruler is chosen from a house, or sent. The official title stands in place of the trade wherever the ruling
 * person is named with their work, and leaves with the seat. And a crisis's council governs only over its own power (R89), by a birth and by
 * a maker's hand.
 */
import { describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { BORN_TO_IT, bornToTheTitle, personShownOf, rulerTitleOn } from '../../../src/domain/seat/rulerTitleShown.js';
import { governanceAccountOf } from '../../../src/domain/display/governanceAccount.js';
import { seatHeadOf } from '../../../src/domain/dossier/seatHead.js';
import { dmPowerViewOf } from '../../../src/domain/people/patronage.js';
import { personOf } from '../../../src/components/new/tabs/peopleView.js';
import { gridPowerOf } from '../../../src/data/governmentGrid.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';

const copy = (/** @type {any} */ x) => JSON.parse(JSON.stringify(x));
const forge = (/** @type {string} */ settType, /** @type {string} */ seed, /** @type {any} */ more = {}) => copy(generateSettlementPipeline({ settType, _seatLawVersion: 3, ...more }, null, { seed, customContent: {} }));
const rulerOf = (/** @type {any} */ s) => s.npcs.find((/** @type {any} */ c) => (c.memberships || []).some((/** @type {any} */ m) => m.power === s.powerStructure.governingName && m.rank === 1));
const entry = (/** @type {any} */ s, /** @type {any} */ card) => personOf(card, { page: s, town: s, reader: false, placeNames: null, canAuthorNpc: false, editMode: false });
const struck = (/** @type {string} */ type) => ({ selectedStresses: [type], selectedStressesRandom: false, stressTypes: [type] });

const SIZES = ['hamlet', 'village', 'town', 'city', 'metropolis'];
const PLACES = Array.from({ length: 30 }, (_, i) => forge(SIZES[i % 5], `born-${i}`, [{}, { priorityMagic: 85 }, { priorityMilitary: 85 }][i % 3]));

describe('who the ruler is', () => {
  test('a crown is worn by one born to it, from no house of the town, and nobody else is', () => {
    const crowned = PLACES.filter((s) => s.powerStructure.seat.way === 'crown' && !s.powerStructure.seat.vacant);
    expect(crowned.length).toBeGreaterThan(1);
    for (const s of PLACES) {
      const ruler = rulerOf(s);
      expect(ruler, s.name).toBeTruthy();
      expect(bornToTheTitle(s, ruler), s.name).toBe(crowned.includes(s));
      expect(s.npcs.filter((/** @type {any} */ c) => bornToTheTitle(s, c)).length).toBe(crowned.includes(s) ? 1 : 0);
      if (crowned.includes(s)) {
        expect(ruler.institution.kind === 'power' || ruler.institution.family === 'Royal seat', `${s.name}: ${ruler.institution.key}`).toBe(true);
        expect(entry(s, ruler)).toMatchObject({ born: BORN_TO_IT, cardDoor: null, titled: rulerTitleOn(s, ruler) });
      }
    }
  }, 120_000);

  test('the title stands in place of the trade: the head, the account, the lists, their own entry; the house is said once, there', () => {
    let chosen = 0;
    for (const s of PLACES) {
      const ruler = rulerOf(s);
      const title = rulerTitleOn(s, ruler);
      expect(title, s.name).toBeTruthy();
      expect(seatHeadOf(s)?.ruler).toEqual(s.powerStructure.seat.vacant ? null : { name: ruler.name, title });
      const trade = ruler.title;
      if (trade === title || trade.toLowerCase() === `the ${title}`.toLowerCase()) continue;
      const said = [governanceAccountOf(s)?.text, JSON.stringify(dmPowerViewOf(s)), JSON.stringify(entry(s, ruler)), JSON.stringify(s.relationships.map((/** @type {any} */ r) => [r.description, r.tension])), s.pressureSentence].join('\n');
      expect(said.includes(`${ruler.name}, ${trade}`) || said.includes(`${trade} and ${title}`), `${s.name}: ${trade}`).toBe(false);
      expect(personShownOf(s, ruler)).toMatchObject({ role: title, title, institution: ruler.institution });
      if (ruler.institution.kind === 'house' && !bornToTheTitle(s, ruler)) { chosen += 1; expect(entry(s, ruler).cardDoor?.name).toBe(ruler.institution.key); }
      for (const other of s.npcs) if (other !== ruler) expect(personShownOf(s, other)).toBe(other);
    }
    expect(chosen).toBeGreaterThan(5);
  }, 60_000);

  test('a maker who gives the seat to another: the title leaves the old ruler, who goes by their own power; the new one takes it, made and not born', () => {
    const s = PLACES.find((x) => x.powerStructure.seat.way === 'crown' && !x.powerStructure.seat.vacant && x.powerStructure.factions.length > 2);
    const was = rulerOf(s);
    const winner = s.powerStructure.factions.find((/** @type {any} */ f) => !f.isGoverning && !f.of && s.npcs.some((/** @type {any} */ c) => (c.memberships || []).some((/** @type {any} */ m) => m.power === f.faction && m.rank === 1))).faction;
    const done = applyTownChange({ id: 'r', name: s.name, settlement: s }, { kind: 'choose-ruler', power: winner });
    expect(done.ok).toBe(true);
    const next = done.town.settlement;
    const old = next.npcs.find((/** @type {any} */ c) => c.id === was.id);
    expect(rulerTitleOn(next, old)).toBe(null);
    expect(personShownOf(next, old)).toBe(old);
    expect(old.title).not.toBe('the monarch');
    const now = rulerOf(next);
    expect(now.id).not.toBe(was.id);
    expect([rulerTitleOn(next, now) !== null, bornToTheTitle(next, now)]).toEqual([true, false]);
  }, 60_000);
});

describe('a crisis\'s council is one power\'s', () => {
  test('at a birth: a War Council over the Military alone, a Quarantine Council over Religion alone, never over a crown', () => {
    /** @type {Record<string, number>} */ const seen = {};
    for (let i = 0; i < 24; i += 1) {
      const type = i % 2 ? 'plague_onset' : 'under_siege';
      const s = forge(SIZES[1 + (i % 4)], `council-${i}`, struck(type));
      const { seat, government } = s.powerStructure;
      const own = gridPowerOf(seat.kind) === (i % 2 ? 'religion' : 'military') && seat.way !== 'crown';
      expect([government === (i % 2 ? 'Quarantine Council' : 'War Council'), seat.crisis?.kind ?? null], s.name).toEqual([own, own ? type : null]);
      seen[`${type} ${own}`] = (seen[`${type} ${own}`] || 0) + 1;
    }
    expect(Object.keys(seen).length).toBeGreaterThan(2);
  }, 120_000);

  test('a maker adds a siege and takes it out: the seat stays, the council comes over the Military alone, and the change says so', () => {
    const calm = { selectedStressesRandom: false, selectedStresses: [] };
    const council = (/** @type {any} */ step) => step.delta.filter((/** @type {any} */ l) => l.thing.kind === 'government').map((/** @type {any} */ l) => [l.op, l.thing.name]);
    /** @type {string[]} */ const kinds = [];
    for (const [tier, seed, more] of /** @type {Array<[string, string, any]>} */ ([['town', 'add-0', {}], ...Array.from({ length: 10 }, (_, i) => ['city', `add-m-${i}`, { priorityMilitary: 95, priorityEconomy: 20 }])])) {
      const s = forge(tier, seed, { ...calm, ...more });
      const { kind, way } = s.powerStructure.seat;
      const military = kind === 'military' && way !== 'crown';
      if (kinds.includes(String(military))) continue;
      kinds.push(String(military));
      const added = applyTownChange({ id: 'r', name: s.name, settlement: s }, { kind: 'add-crisis', type: 'under_siege' });
      expect(added.ok).toBe(true);
      const now = added.town.settlement;
      expect([now.powerStructure.governingName, now.powerStructure.seat.way, now.powerStructure.seat.name]).toEqual([s.powerStructure.governingName, way, s.powerStructure.seat.name]);
      expect([now.powerStructure.government, council(added)]).toEqual(military ? ['War Council', [['add', 'War Council']]] : [s.powerStructure.government, []]);
      const back = applyTownChange({ id: 'r', name: s.name, settlement: now }, { kind: 'remove-crisis', type: 'under_siege' });
      expect([back.ok, back.town?.settlement.powerStructure.government, council(back)]).toEqual([true, s.powerStructure.government, military ? [['remove', 'War Council']] : []]);
    }
    expect(kinds.sort()).toEqual(['false', 'true']);
  }, 120_000);
});
