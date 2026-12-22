/**
 * A CRISIS BOOSTS THE POWER THAT STANDS (R81, the owner's word of 2026-12-22), under the grid's law: it adds a row of its own only
 * for the Occupiers and for rebels, and the people it brings are still made and named.
 * @guards src/data/governmentGrid.js :: CRISIS_ROWS, src/generators/power/seatedRoster.js, src/generators/people/crisisPeople.js
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { bornNameOf } from '../../src/data/basePowerNames.js';
import { CRISIS_ROWS } from '../../src/data/governmentGrid.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { composeCrisisPage } from '../../src/domain/crisis/crisisPage.js';
import { crisisBodyOf } from '../../src/domain/facts/crisisBody.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { settleCrisisRows } from '../../src/generators/power/seatedRoster.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const forge = (/** @type {string} */ crisis, /** @type {string} */ settType, law = 3, n = 0) => generateSettlementPipeline(
  { ...birthConfig({ settType, selectedStresses: [crisis], selectedStressesRandom: false }), _seatLawVersion: law }, null, { seed: `no-power-${crisis}-${settType}-${n}`, customContent: {} });
/** Every size's places, small enough to read each once. @param {string} crisis */
const places = (crisis) => ['village', 'town', 'city'].map((t) => forge(crisis, t));
const listed = (/** @type {any} */ s) => s.powerStructure.factions.map((/** @type {any} */ f) => String(bornNameOf(f.faction)));
const voices = (/** @type {any} */ s, /** @type {string} */ type) => composeCrisisPage(s).find((x) => x.type === type)?.cast.filter((r) => r.role === 'voice') ?? [];
const brought = (/** @type {any} */ s, /** @type {string} */ type) => s.npcs.filter((/** @type {any} */ n) => n.crisisIds?.includes(type) && (n.temporaryKind ?? 'voice') === 'voice');

beforeAll(loadGenerationLawPayloads);

describe('the rows a crisis brings', () => {
  it('(a) leave, and the factor on the power that stands is the boost', () => {
    const factions = [{ faction: 'Military', power: 40 }, { faction: 'Religion', power: 30 }];
    const own = [{ faction: 'War Council', power: 25 }, { faction: 'Quarantine Council', power: 15 }, { faction: 'The Monster Hunters', power: 10 }, { faction: 'The Peerage', power: 18 }, { faction: 'The Creditors', power: 18 }];
    const all = [...factions, ...own];
    settleCrisisRows(all, own);
    expect(all).toEqual([{ faction: 'Military', power: 40 }, { faction: 'Religion', power: 30 }]);
    for (const [crisis, gone] of [['under_siege', 'War Council'], ['wartime', 'War Council'], ['monster_pressure', 'Monster Hunters / Adventurers'], ['indebted', "Creditor's Representative"], ['plague_onset', 'Quarantine Council']]) {
      for (const s of places(crisis)) expect([crisis, listed(s).includes(gone)]).toEqual([crisis, false]);
    }
  });

  it('(b) leave, and their figure joins the power; where it is not listed nothing is added', () => {
    const merchants = { faction: 'Merchants', power: 30 }; const grain = { faction: 'Grain Holders', power: 20 };
    const all = [merchants, grain];
    settleCrisisRows(all, [grain]);
    expect(all).toEqual([{ faction: 'Merchants', power: 50 }]);
    const alone = [{ faction: 'Military', power: 30 }, { faction: 'Underground Old Faith', power: 7 }];
    settleCrisisRows(alone, [alone[1]]);
    expect(alone).toEqual([{ faction: 'Military', power: 30 }]);
    for (const crisis of ['famine', 'religious_conversion']) for (const s of places(crisis)) {
      expect(listed(s).filter((n) => Object.hasOwn(CRISIS_ROWS.joins, n))).toEqual([]);
    }
  });

  it('(c) leave and join nobody; no row of a crisis is left on any list', () => {
    for (const crisis of ['recently_betrayed', 'infiltrated', 'politically_fractured', 'mass_migration', 'succession_void']) for (const s of places(crisis)) {
      const left = s.powerStructure.factions.filter((f) => f.hidden === true || (f.of && !f.contestsNiche));
      expect([crisis, left.map((f) => f.faction)]).toEqual([crisis, []]);
    }
  });

  it('(d) the Occupiers and the rebels stay, and the abolitionists are one row with the rebels', () => {
    for (const s of places('occupied')) expect(s.powerStructure.governingName).toBe('The Occupiers');
    const revolt = { faction: 'The Rebel Leaders', power: 18 }; const friends = { faction: 'Abolitionist Network', power: 7 };
    const all = [{ faction: 'Merchants', power: 30 }, revolt, friends];
    settleCrisisRows(all, [revolt, friends]);
    expect(all).toEqual([{ faction: 'Merchants', power: 30 }, { faction: 'The Rebel Leaders', power: 25 }]);
    expect(places('slave_revolt').some((s) => listed(s).includes('Revolt Leadership'))).toBe(true);
  });

  it('under an older law a crisis still brings its row', () => {
    expect(listed(forge('under_siege', 'city', 2))).toContain('War Council');
  });
});

describe('the people a crisis brings', () => {
  it('stand as members of the power they lean on, or in the crisis alone, and the Crisis tab names them', () => {
    for (const [crisis, kind] of [['succession_void', 'noble'], ['indebted', 'economy'], ['famine', 'economy'], ['religious_conversion', 'religious'], ['recently_betrayed', null], ['politically_fractured', null], ['mass_migration', null]]) {
      for (const s of places(String(crisis))) {
        const people = brought(s, String(crisis));
        expect([crisis, people.length > 0]).toEqual([crisis, true]);
        expect(voices(s, String(crisis)).map((r) => r.name).sort()).toEqual(people.map((p) => p.name).sort());
        for (const p of people) {
          const powers = s.powerStructure.factions.filter((f) => p.memberships.some((m) => m.power === f.faction));
          expect([crisis, p.memberships.length, powers.map((f) => f.category)]).toEqual([crisis, powers.length, powers.map(() => kind)]);
          expect([p.name, p.temporary === true]).toEqual([p.name, powers.length === 0]);
          expect(p.goal?.short).toBeTruthy();
        }
      }
    }
    expect(crisisBodyOf(forge('indebted', 'town'), 'indebted')).toBe(true);
  }, 60000);

  it("the outsiders' agent is made, is named in no cast, and another reader learns nothing of whose they are", () => {
    const s = forge('infiltrated', 'town');
    const agent = s.npcs.find((n) => n.title === "the outsiders' agent");
    expect(agent).toBeTruthy();
    expect(voices(s, 'infiltrated')).toEqual([]);
    const served = toPublicSafe(s);
    expect(JSON.stringify(served)).not.toMatch(/outsiders' agent|unseen interest/i); // anchored: the same served record is found to hold the agent's card on the line below
    const card = served.npcs.find((n) => n.id === agent.id);
    expect([card?.role, card?.title, card?.institution, card?.crisisIds]).toEqual([undefined, undefined, undefined, undefined]);
  });
});
