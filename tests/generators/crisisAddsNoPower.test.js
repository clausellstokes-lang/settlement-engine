/**
 * A CRISIS BOOSTS THE POWER THAT STANDS (R81), AND RAISES ONE OF ITS OWN ONLY WHERE IT IS SIGNIFICANTLY DIFFERENT FROM THE POWERS THAT
 * STAND (R123; both the owner's words of 2026-12-22), under the grid's law: the Occupiers and those who resist them, the rebels, the
 * Grain Holders, the Creditors, the rival faith and the Newcomers. The people a crisis brings are made and named either way.
 * @guards src/data/governmentGrid.js :: CRISIS_ROWS, src/generators/power/seatedRoster.js, src/generators/people/crisisPeople.js,
 *   src/generators/density/densityRoll.js (a crisis's own power stands at every size), src/generators/power/factionStanding.js,
 *   src/domain/voices/cardsOf.js
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { bornNameOf } from '../../src/data/basePowerNames.js';
import { raisedByCrisis } from '../../src/data/blocNames.js';
import { CRISIS_ROWS, isPowerOfACrisis } from '../../src/data/governmentGrid.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { composeCrisisPage } from '../../src/domain/crisis/crisisPage.js';
import { crisisBodyOf } from '../../src/domain/facts/crisisBody.js';
import { houseOwnBacksOf } from '../../src/domain/dossier/powerSupport.js';
import { factionArchetype } from '../../src/domain/factionArchetypes.js';
import { membersByRank } from '../../src/domain/people/membership.js';
import { leaderlessLineOf } from '../../src/domain/people/stressPowerFaces.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { OWNER_AUDIENCE, voicePlanOf } from '../../src/domain/voices/voicePlan.js';
import renamePower from '../../src/domain/townEdit/powerRename.js';
import { peopleOfTheCrises } from '../../src/generators/people/crisisPeople.js';
import { LADDER, annotateFactionStanding } from '../../src/generators/power/factionStanding.js';
import { settleCrisisRows } from '../../src/generators/power/seatedRoster.js';
import { applyStressEventFactions } from '../../src/generators/power/stressFactions.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const forge = (/** @type {string} */ crisis, /** @type {string} */ settType, law = 3, n = 0) => generateSettlementPipeline(
  { ...birthConfig({ settType, selectedStresses: [crisis], selectedStressesRandom: false }), _seatLawVersion: law }, null, { seed: `no-power-${crisis}-${settType}-${n}`, customContent: {} });
/** Every size's places, small enough to read each once. @param {string} crisis */
const places = (crisis) => ['village', 'town', 'city'].map((t) => forge(crisis, t));
const listed = (/** @type {any} */ s) => s.powerStructure.factions.map((/** @type {any} */ f) => String(bornNameOf(f.faction)));
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** The rows of the crisis's own powers. @param {any} s */
const own = (s) => s.powerStructure.factions.filter((/** @type {any} */ f) => isPowerOfACrisis(String(bornNameOf(f.faction))));
const voices = (/** @type {any} */ s, /** @type {string} */ type) => composeCrisisPage(s).find((x) => x.type === type)?.cast.filter((r) => r.role === 'voice') ?? [];
const brought = (/** @type {any} */ s, /** @type {string} */ type) => s.npcs.filter((/** @type {any} */ n) => n.crisisIds?.includes(type) && (n.temporaryKind ?? 'voice') === 'voice');

beforeAll(loadGenerationLawPayloads);

describe('the rows a crisis brings', () => {
  it('(a) leave, and the factor on the power that stands is the boost', () => {
    const factions = [{ faction: 'Military', power: 40 }, { faction: 'Religion', power: 30 }];
    const rows = [{ faction: 'War Council', power: 25 }, { faction: 'Quarantine Council', power: 15 }, { faction: 'The Monster Hunters', power: 10 }, { faction: 'The Peerage', power: 18 }, { faction: 'Crown Creditors (Noble Coalition)', power: 18 }];
    const all = [...factions, ...rows];
    settleCrisisRows(all, rows);
    expect(all).toEqual([{ faction: 'Military', power: 40 }, { faction: 'Religion', power: 30 }]);
    for (const [crisis, gone] of [['under_siege', 'War Council'], ['wartime', 'War Council'], ['monster_pressure', 'Monster Hunters / Adventurers'], ['indebted', 'Crown Creditors (Noble Coalition)'], ['plague_onset', 'Quarantine Council']]) {
      for (const s of places(crisis)) expect([crisis, listed(s).includes(gone)]).toEqual([crisis, false]);
    }
  });

  it('(b) leave, and their figure joins the power; where it is not listed nothing is added', () => {
    const religion = { faction: 'Religion', power: 30 }; const office = { faction: 'Conversion Enforcement Office', power: 18 };
    const all = [religion, office];
    settleCrisisRows(all, [office]);
    expect(all).toEqual([{ faction: 'Religion', power: 48 }]);
    const alone = [{ faction: 'Military', power: 30 }, { faction: 'Conversion Enforcement Office', power: 18 }];
    settleCrisisRows(alone, [alone[1]]);
    expect(alone).toEqual([{ faction: 'Military', power: 30 }]);
    for (const crisis of ['slave_revolt', 'religious_conversion']) for (const s of places(crisis)) {
      expect(listed(s).filter((n) => Object.hasOwn(CRISIS_ROWS.joins, n))).toEqual([]);
    }
  });

  it('(c) leave and join nobody; no row of a crisis is left on any list', () => {
    for (const crisis of ['recently_betrayed', 'infiltrated', 'politically_fractured', 'succession_void', 'wartime']) for (const s of places(crisis)) {
      const left = s.powerStructure.factions.filter((f) => f.hidden === true || (f.of && !f.contestsNiche));
      expect([crisis, left.map((f) => f.faction)]).toEqual([crisis, []]);
    }
  });

  it('(d) the Occupiers and the rebels stay, and the abolitionists are one row with the rebels', () => {
    for (const s of places('occupied')) expect(s.powerStructure.governingName).toBe('The Occupiers');
    const revolt = { faction: 'The Rebels', power: 18 }; const friends = { faction: 'Abolitionist Network', power: 7 };
    const all = [{ faction: 'Merchants', power: 30 }, revolt, friends];
    settleCrisisRows(all, [revolt, friends]);
    expect(all).toEqual([{ faction: 'Merchants', power: 30 }, { faction: 'The Rebels', power: 25 }]);
  });

  it('(e) a power the crisis raises of its own stays whole, and its figure joins nobody', () => {
    expect([...CRISIS_ROWS.raised].every((name) => CRISIS_ROWS.stays.includes(name) && !Object.hasOwn(CRISIS_ROWS.joins, name))).toBe(true);
    const rows = [{ faction: 'The Grain Holders', power: 20 }, { faction: 'The Creditors', power: 18 }, { faction: 'The Old Faith', power: 7 }, { faction: 'The Newcomers', power: 12 }];
    const all = [{ faction: 'Merchants', power: 30 }, { faction: 'Religion', power: 25 }, ...rows];
    settleCrisisRows(all, rows);
    expect(all).toEqual([{ faction: 'Merchants', power: 30 }, { faction: 'Religion', power: 25 }, ...rows]);
  });

  it('under an older law a crisis still brings its row', () => {
    expect(listed(forge('under_siege', 'city', 2))).toContain('War Council');
  });
});

describe('a power a crisis raises of its own (R123)', () => {
  const RAISED = [['famine', ['The Grain Holders']], ['indebted', ['The Creditors']], ['religious_conversion', ['The New Faith', 'The Breakaway Faith', 'The Old Faith']], ['mass_migration', ['The Newcomers']]];
  for (const [crisis, names] of RAISED) {
    it(`stands at every size with its one speaker first, beside the ruler and never in the seat: ${crisis}`, () => {
      for (const size of SIZES) for (const n of crisis === 'religious_conversion' ? [0, 1, 2] : [0]) {
        const s = forge(crisis, size, 3, n);
        const at = `${crisis} ${size} ${n}`;
        const [row, ...more] = own(s);
        expect([at, more.length, names.includes(row?.faction)]).toEqual([at, 0, true]);
        expect([at, row.isGoverning === true, row.power > 0, raisedByCrisis(row.faction), factionArchetype(row)]).toEqual([at, false, true, true, 'other']);
        const members = membersByRank(s.npcs, row.faction);
        const told = voices(s, crisis);
        if (row.faction === 'The Old Faith') { // it works in secret: its line says so, and the one the cast names is another's
          expect([at, members.length, /^The old faith's people keep its rites in secret, house by house, without a priest\./.test(leaderlessLineOf(s, row.faction))]).toEqual([at, 0, true]);
          expect([at, told.map((r) => r.name)]).toEqual([at, brought(s, crisis).map((p) => p.name)]);
          continue;
        }
        expect([at, members.length, members[0]?.institution.key, members[0]?.memberships.find((m) => m.power === row.faction)?.rank]).toEqual([at, 1, row.faction, 1]);
        expect([at, told.map((r) => r.name)]).toEqual([at, [members[0].name]]);
        expect([at, brought(s, crisis).length]).toEqual([at, 0]); // nobody is made twice
        expect(crisisBodyOf(s, crisis)).toBe(true);
      }
    }, 120000);
  }

  it('carries the weight of a famine itself: no standing power is lifted beside the Grain Holders', () => {
    const after = (/** @type {number} */ law) => {
      const factions = [{ faction: 'Religion', power: 30 }, { faction: 'Merchants', power: 30 }];
      applyStressEventFactions(factions, (/** @type {string} */ type) => type === 'famine', null, null, { _seatLawVersion: law }, []);
      return factions.map((f) => [f.faction, f.power]);
    };
    expect(after(3)).toEqual([['Religion', 30], ['Merchants', 30], ['The Grain Holders', 20]]);
    expect(after(2)).toEqual([['Religion', 42], ['Merchants', 30], ['Grain Holders', 20]]);
  });

  it('the rebels of a revolt and of an insurgency stand at every size too', () => {
    for (const crisis of ['slave_revolt', 'insurgency']) for (const size of SIZES) {
      const s = forge(crisis, size);
      expect([crisis, size, own(s).length, own(s).some((f) => f.isGoverning)]).toEqual([crisis, size, 1, false]);
    }
  }, 120000);

  it('says itself how it gets its way: the rank lines that say so are not said of it, those of distance are', () => {
    const second = (/** @type {number} */ first, /** @type {any} */ row) => { const rows = [{ faction: 'Merchants', power: first, isGoverning: true }, { ...row, power: 20 }]; annotateFactionStanding(rows); return rows[1].desc ?? ''; };
    for (const row of [{ faction: 'Religion' }, { faction: 'Grain Holders' }]) expect(second(45, row)).toContain(LADDER.behind[0]); // of a standing power, and of the same row under an older law
    for (const faction of ['The Grain Holders', 'The Creditors', 'The Old Faith', 'The Newcomers', 'The Rebels']) {
      expect([faction, second(45, { faction, of: 'other' })]).toEqual([faction, '']);
      expect(second(24, { faction, of: 'other' })).toContain(LADDER.gapNarrow[0]);
    }
    for (const crisis of ['famine', 'slave_revolt']) for (const s of places(crisis)) for (const f of own(s))
      expect([crisis, [LADDER.behind, LADDER.atTable, LADDER.worthBuying, LADDER.fewMatters].filter(([line]) => f.desc.includes(line))]).toEqual([crisis, []]);
  });

  it('is quoted in none of the general lines, which are of a body that wants more say; the rebels are, as before', () => {
    for (const [crisis, silent] of [['famine', true], ['indebted', true], ['religious_conversion', true], ['mass_migration', true], ['slave_revolt', false]]) {
      const s = forge(String(crisis), 'town');
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const card = plan.cards.find((c) => c.kind === 'power' && c.power === own(s)[0].faction);
      expect([crisis, card?.pools.length === 0, !!card?.silent]).toEqual([crisis, silent, silent]);
      if (silent) expect([crisis, plan.quotes.has(`power:${card?.id}`)]).toEqual([crisis, false]);
    }
    // renamed by its maker, it stays silent
    const s = forge('famine', 'town');
    const out = renamePower.apply(structuredClone(s), { kind: renamePower.kind, renames: [[own(s)[0].faction, 'The Barn Keepers']] });
    expect(out.ok).toBe(true);
    const named = voicePlanOf(/** @type {{ settlement: any }} */ (out).settlement, { audience: OWNER_AUDIENCE }).cards.find((c) => c.kind === 'power' && c.power === 'The Barn Keepers');
    expect([named?.silent, named?.pools]).toEqual(['crisis-power', []]);
  });

  it('two crises at once raise two powers', () => {
    const s = generateSettlementPipeline({ ...birthConfig({ settType: 'town', selectedStresses: ['famine', 'indebted'], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: 'two-crises', customContent: {} });
    expect(own(s).map((f) => f.faction).sort()).toEqual(['The Creditors', 'The Grain Holders']);
  });

  it('no house of the place stands behind it for its kind, as behind the rebels', () => {
    for (const crisis of ['famine', 'religious_conversion', 'slave_revolt']) for (const s of places(crisis)) {
      const backed = new Set([...houseOwnBacksOf(s).values()].flat().map((b) => b.faction));
      expect([crisis, backed.size > 0, own(s).filter((f) => backed.has(f.faction)).map((f) => f.faction)]).toEqual([crisis, true, []]);
    }
  });

  it("the reader's face holds of it what it holds of the rebels", () => {
    const keys = (/** @type {string} */ crisis) => { const s = forge(crisis, 'town'); return Object.keys(toPublicSafe(s).powerStructure.factions.find((f) => f.faction === own(s)[0].faction) ?? {}).sort(); };
    const rebels = keys('slave_revolt');
    expect(rebels.length).toBeGreaterThan(0);
    for (const crisis of ['famine', 'indebted', 'mass_migration']) expect([crisis, keys(crisis)]).toEqual([crisis, rebels]);
  });
});

describe('the people a crisis brings', () => {
  it('stand as members of the power they lean on, or in the crisis alone, and the Crisis tab names them', () => {
    // the new preacher where the crisis raised the old faith: the faith the officials hold is the new one, so that person is Religion's
    const oldFaith = [0, 1, 2, 3, 4, 5].map((n) => forge('religious_conversion', 'town', 3, n)).filter((s) => own(s)[0].faction === 'The Old Faith');
    expect(oldFaith.length).toBeGreaterThan(0);
    for (const [crisis, kind] of [['succession_void', 'noble'], ['religious_conversion', 'religious'], ['recently_betrayed', null], ['politically_fractured', null]]) {
      for (const s of crisis === 'religious_conversion' ? oldFaith : places(String(crisis))) {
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
    expect(crisisBodyOf(forge('succession_void', 'town'), 'succession_void')).toBe(true);
  }, 120000);

  it('where the row of a raised power should be missing, its person is made as before and is the crisis\'s body', () => {
    const s = forge('indebted', 'town');
    const bare = structuredClone({ ...s, npcs: s.npcs.filter((n) => n.institution?.key !== 'The Creditors'), powerStructure: { ...s.powerStructure, factions: s.powerStructure.factions.filter((f) => f.faction !== 'The Creditors') } });
    const [made, ...more] = peopleOfTheCrises(bare, ['indebted'], bare.npcs, 'no-row');
    expect([more.length, made.row.reason, made.card.crisisIds]).toEqual([0, 'speaks for the creditor', ['indebted']]);
    expect(crisisBodyOf(bare, 'indebted')).toBe(false);
    expect(crisisBodyOf({ ...bare, npcs: [...bare.npcs, made.card] }, 'indebted')).toBe(true);
  });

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
