/**
 * ONE 3: AN OLD RECORD COMES IN FOLDED (`domain/seat/foldSeat.js`, `domain/openSettlement.js`). One power in the seat, one government
 * beside it, every key by name followed; opened twice, it is what it was opened once. The figures are the next file's.
 */
import { describe, expect, it } from 'vitest';
import { foldSeat } from '../../../src/domain/seat/foldSeat.js';
import { openEventLog, openSave, openSettlement } from '../../../src/domain/openSettlement.js';
import { normalizeSettlement } from '../../../src/domain/normalizeSettlement.js';
import { holderOf } from '../../../src/domain/seat/holderOfSeat.js';
import { governmentNameOf, seatPowerOf, standingGovernmentOf, weighedRows } from '../../../src/domain/seat/governmentRecord.js';
import { ALL_GOVERNMENT_NAMES, OLD_GOVERNMENT_NAMES } from '../../../src/data/governmentGrid.js';
import { TIERS, forgedTown, storedTowns } from '../../helpers/oldSeatTowns.js';
import { isSeatVacant } from '../../../src/domain/people/seatKeeper.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

const GOVERNMENTS = new Set([...ALL_GOVERNMENT_NAMES, ...OLD_GOVERNMENT_NAMES]);
const nameOf = (row) => row.faction || row.name;
const text = (value) => JSON.stringify(value);

/** The law of the record: what is wrong with it, in words. */
function faultsOf(s) {
  const ps = s.powerStructure;
  const rows = ps.factions;
  const names = rows.map(nameOf);
  const faults = [];
  if (rows.filter((row) => row.isGoverning).length !== 1) faults.push('not one marked row');
  if (ps.governingName !== seatPowerOf(s)) faults.push('governingName is not the marked row');
  if (names.includes(ps.government)) faults.push(`the government "${ps.government}" is a row`);
  faults.push(...names.filter((name) => GOVERNMENTS.has(name)).map((name) => `the row "${name}" is a government`));
  if (rows.every((row) => typeof row.power === 'number') && rows.reduce((sum, row) => sum + row.power, 0) !== 100) faults.push('the sum is not a hundred');
  if (new Set(names).size !== names.length) faults.push('a name stands twice');
  for (const tie of ps.factionRelationships || []) if (new Set(tie.pair).size !== 2 || tie.pair.some((name) => !names.includes(name))) faults.push(`the tie ${tie.pair}`);
  for (const quarrel of [...(ps.conflicts || []), ...(s.conflicts || [])]) if ((quarrel.parties || []).some((name) => !names.includes(name))) faults.push(`the quarrel ${quarrel.parties}`);
  for (const name of names) if ((s.npcs || []).flatMap((card) => card.memberships || []).filter((line) => line.power === name && line.rank === 1).length > 1) faults.push(`two firsts of ${name}`);
  for (const card of s.npcs || []) {
    const lines = (card.memberships || []).map((line) => line.power);
    if (new Set(lines).size !== lines.length) faults.push(`two lines of ${card.name}`);
    faults.push(...lines.filter((name) => !names.includes(name)).map((name) => `${card.name} belongs to "${name}"`));
  }
  return faults;
}

describe('every stored place opens folded', () => {
  const towns = [
    ...storedTowns(),
    ...TIERS.flatMap((tier) => [0, 1, 2, 3, 4, 5].map((i) => ({ name: `forged ${tier} ${i}`, settlement: forgedTown(tier, i) }))),
    ...TIERS.map((tier) => ({ name: `forged under law 1 ${tier}`, settlement: forgedTown(tier, 6, 1) })),
  ].filter(({ settlement }) => settlement.powerStructure);

  it('holds the law of the record, moves nothing it was handed, and opens twice as once', () => {
    expect(towns.length).toBeGreaterThan(100);
    const faults = [];
    for (const { name, settlement } of towns) {
      const before = text(settlement);
      const once = openSettlement(settlement);
      expect(text(settlement)).toBe(before);
      faults.push(...faultsOf(once).map((fault) => `${name}: ${fault}`));
      if (text(openSettlement(once)) !== text(once)) faults.push(`${name}: the second opening moves it`);
      if (text(openSettlement(JSON.parse(text(once)))) !== text(once)) faults.push(`${name}: a save and an opening move it`);
      if (once.config && 'config' in settlement && once.config._seatLawVersion !== settlement.config._seatLawVersion) faults.push(`${name}: the law it was born under moved`);
    }
    expect(faults).toEqual([]);
  });

  it('keeps the government, the power that held it and the person of the seat', () => {
    const moved = [];
    for (const { name, settlement } of towns) {
      const old = normalizeSettlement(settlement);
      const was = holderOf(old, { audience: 'owner' });
      const now = openSettlement(settlement);
      const is = holderOf(now, { audience: 'owner' });
      const label = old.powerStructure.governingName || old.powerStructure.government || nameOf(old.powerStructure.factions.find((row) => row.isGoverning));
      const said = old.powerStructure.government || label;
      if (standingGovernmentOf(now).name !== said) moved.push(`${name}: ${said} became ${standingGovernmentOf(now).name}`);
      const { standing } = now.powerStructure.seat;
      if (!standing && was.holderName && was.holderName !== is.holderName) moved.push(`${name}: ${was.holderName} became ${is.holderName}`);
      if (standing && was.holderName && standing.power !== was.holderName) moved.push(`${name}: beneath, ${was.holderName} became ${standing.power}`);
      if (!standing && was.rule !== 'R3' && was.person && is.person?.name !== was.person.name) moved.push(`${name}: ${was.person.name} became ${is.person?.name}`);
    }
    expect(moved).toEqual([]);
  });
});

describe('who takes the government', () => {
  const place = (tier, rows, more = {}) => ({
    tier, npcs: [], institutions: [], ...more,
    powerStructure: { factions: rows, governingName: rows.find((row) => row.isGoverning)?.faction, government: rows.find((row) => row.isGoverning)?.faction, factionRelationships: [], conflicts: [], ...more.powerStructure },
  });
  const row = (faction, power, category, more = {}) => ({ faction, power, category, desc: `${faction}.`, powerLabel: 'Minor', rawPower: power, ...more });

  it('the Elders below a town, the Officials from a town on, where nobody holds it', () => {
    for (const [tier, folk] of [['thorp', 'Elders'], ['hamlet', 'Elders'], ['village', 'Elders'], ['town', 'Officials'], ['city', 'Officials'], ['metropolis', 'Officials']]) {
      const s = foldSeat(place(tier, [row('Religion', 40, 'religious'), row('Town Council', 60, 'government', { isGoverning: true })]));
      expect([seatPowerOf(s), governmentNameOf(s), s.powerStructure.factions.map((each) => [each.faction, each.power, each.category])])
        .toEqual([folk, 'Town Council', [['Religion', 40, 'religious'], [folk, 60, 'government']]]);
      expect(s.powerStructure.factions[1].formerNames).toEqual(['Town Council']);
    }
  });

  it('a power that is not the strongest keeps its place, and its people stand behind the government\'s', () => {
    const s = foldSeat(place('town', [row('Mages', 45, 'magic'), row('Merchants', 30, 'economy'), row('Merchant Council', 25, 'economy', { isGoverning: true })], {
      npcs: [
        { id: 'a', name: 'Ada', memberships: [{ power: 'Merchants', rank: 1, share: 0.6, veiled: false }] },
        { id: 'b', name: 'Bea', memberships: [{ power: 'Merchant Council', rank: 1, share: 1, veiled: false }, { power: 'Merchants', rank: 2, share: 0.4, veiled: false }] },
      ],
      powerStructure: {
        factionRelationships: [{ pair: ['Merchant Council', 'Merchants'], type: 'dependent' }, { pair: ['Mages', 'Merchant Council'], type: 'tense' }, { pair: ['Merchants', 'Mages'], type: 'competitive' }],
        conflicts: [{ parties: ['Merchant Council', 'Merchants'], issue: 'its own' }, { parties: ['Merchant Council', 'Mages'], issue: 'tolls' }],
      },
    }));
    expect(s.powerStructure.factions.map((each) => [each.faction, each.power, !!each.isGoverning])).toEqual([['Mages', 45, false], ['Merchants', 55, true]]);
    expect(s.npcs.map((card) => card.memberships)).toEqual([[{ power: 'Merchants', rank: 2, share: 0.6, veiled: false }], [{ power: 'Merchants', rank: 1, share: 1, veiled: false }]]);
    expect(s.powerStructure.factionRelationships).toEqual([{ pair: ['Merchants', 'Mages'], type: 'competitive' }]);
    expect(s.powerStructure.conflicts).toEqual([{ parties: ['Merchants', 'Mages'], issue: 'tolls' }]);
  });

  it('a criminal government that nobody holds is Organized Crime\'s, never the folk\'s', () => {
    const alone = foldSeat(place('town', [row('Corrupt Council', 60, 'criminal', { isGoverning: true }), row('Religion', 40, 'religious')]));
    expect([seatPowerOf(alone), alone.powerStructure.factions[0].category, alone.powerStructure.seat.kind]).toEqual(['Organized Crime', 'criminal', 'criminal']);
    const beside = foldSeat(place('town', [row('Corrupt Council', 60, 'criminal', { isGoverning: true }), row("Thieves' Guild", 40, 'criminal')]));
    expect([seatPowerOf(beside), beside.powerStructure.factions.length]).toEqual(["Thieves' Guild", 1]);
  });

  it('a hidden government folds into a hidden power: the fold opens no card', () => {
    const s = foldSeat(place('town', [row('Town Council', 60, 'government', { isGoverning: true, hidden: true }), row('Religion', 40, 'religious')]));
    expect(s.powerStructure.factions[0]).toMatchObject({ faction: 'Officials', hidden: true });
  });

  it('an older shape, whose government was a word beside the powers, keeps its marked power', () => {
    const s = foldSeat(place('village', [{ name: 'The Peat Moot', power: 'dominant', isGoverning: true }, { name: "Tanners' Compact", power: 'rising' }], { powerStructure: { government: 'Moot of Elders', governingName: undefined } }));
    expect([seatPowerOf(s), governmentNameOf(s)]).toEqual(['The Peat Moot', 'Moot of Elders']);
    expect(s.powerStructure.factions.map((each) => each.power)).toEqual(['dominant', 'rising']);
  });

  it('a list whose standings are words keeps the word of the seat: no figure is made where none is known', () => {
    for (const tier of ['village', 'town', 'city']) {
      const s = forgedTown(tier, 0);
      const worded = { ...s, powerStructure: { ...s.powerStructure, factions: s.powerStructure.factions.map((row) => ({ ...row, power: row.isGoverning ? 'dominant' : 'minor' })) } };
      const { factions } = openSettlement(worded).powerStructure;
      expect(factions.filter((row) => typeof row.power !== 'string').map((row) => `${tier}: ${nameOf(row)} ${row.power}`)).toEqual([]);
    }
  });
  it('a siege\'s council and an occupier\'s authority are governments: the seat\'s own power beneath them comes back', () => {
    const siege = foldSeat(place('town', [row('Military', 30, 'military'), row('Town Council', 45, 'government', { isGoverning: true }), row('War Council', 25, 'military')], { stress: [{ type: 'under_siege' }] }));
    // R89: no War Council over another power; its points are the Military's, and the figures are weighed as they were born
    expect([seatPowerOf(siege), governmentNameOf(siege), siege.powerStructure.seat.crisis]).toEqual(['Officials', 'Town Council', null]);
    expect(siege.powerStructure.factions.map((each) => [each.faction, each.power])).toEqual([['Military', 55], ['Officials', 45]]);
    expect(weighedRows(siege).map((each) => [each.faction, each.power])).toEqual([['Military', 30], ['Town Council', 45], ['War Council', 25]]);
    // no Military on the list: the points stay with the seat's; over the Military itself the council governs
    const alone = foldSeat(place('town', [row('Town Council', 60, 'government', { isGoverning: true }), row('War Council', 40, 'military')], { stress: [{ type: 'under_siege' }] }));
    expect([governmentNameOf(alone), alone.powerStructure.seat.crisis, alone.powerStructure.factions.map((each) => [each.faction, each.power])]).toEqual(['Town Council', null, [['Officials', 100]]]);
    expect(weighedRows(alone).map((each) => [each.faction, each.power])).toEqual([['Town Council', 60], ['War Council', 40]]);
    const own = foldSeat(place('town', [row('Military', 30, 'military'), row('Military Council', 45, 'military', { isGoverning: true }), row('War Council', 25, 'military')], { stress: [{ type: 'under_siege' }] }));
    expect([seatPowerOf(own), governmentNameOf(own), own.powerStructure.seat.crisis?.kind, standingGovernmentOf(own).name]).toEqual(['Military', 'War Council', 'under_siege', 'Military Council']);
    const taken = foldSeat(place('town', [row('Merchants', 30, 'economy'), row('Merchant Council', 20, 'economy', { isGoverning: true }), row('Occupation Authority', 50, 'military')]));
    expect([seatPowerOf(taken), governmentNameOf(taken), standingGovernmentOf(taken).name, taken.powerStructure.seat.standing.power]).toEqual(['The Occupiers', 'Occupation Authority', 'Merchant Council', 'Merchants']);
    expect(taken.powerStructure.seat.standing.officePart).toBeCloseTo(0.4, 9);
  });

  it('a record with a seat, one with no marked row and no record at all are handed back as they are', () => {
    const s = foldSeat(place('town', [row('Town Council', 100, 'government', { isGoverning: true })]));
    expect(foldSeat(s)).toBe(s);
    const bare = place('town', [row('Religion', 100, 'religious')]);
    expect(foldSeat(bare)).toBe(bare);
    for (const nothing of [null, undefined, 'x', {}]) expect(foldSeat(nothing)).toBe(nothing);
  });
});

describe('the whole save', () => {
  const settlement = forgedTown('city', 0);
  it('opens its narrated copy with it: the same rows and the same seat', () => {
    const aiSettlement = JSON.parse(text(settlement));
    aiSettlement.powerStructure.factions[0].desc = 'A line the narrator wrote.';
    const open = openSave({ id: 'x', settlement, aiData: { aiSettlement, other: 1 } });
    expect(open.aiData.other).toBe(1);
    expect(open.aiData.aiSettlement.powerStructure.factions.map((each) => [each.faction, each.power])).toEqual(open.settlement.powerStructure.factions.map((each) => [each.faction, each.power]));
    expect(open.aiData.aiSettlement.powerStructure.governingName).toBe(open.settlement.powerStructure.governingName);
  });

  it('folds the list of powers an event would bring back, with the power that holds the seat now', () => {
    const raw = normalizeSettlement(settlement);
    const opened = openSettlement(settlement);
    const log = [{ id: 'e1' }, { id: 'e2', undo: { settlement: { keys: ['powerStructure'], values: { powerStructure: raw.powerStructure } } } }];
    const next = openEventLog(log, raw, opened);
    expect(next[0]).toBe(log[0]);
    expect(next[1].undo.settlement.keys).toEqual(['powerStructure']);
    expect(text(next[1].undo.settlement.values.powerStructure)).toBe(text(opened.powerStructure));
    expect(openEventLog(next, raw, opened)).toBe(next);
  });

  it('an old list put back beside folded people seats the power it seated before', () => {
    const raw = normalizeSettlement(settlement);
    const opened = openSettlement(settlement);
    const undone = foldSeat({ ...opened, powerStructure: raw.powerStructure }, { twin: opened });
    expect(seatPowerOf(undone)).toBe(seatPowerOf(opened));
    expect(weighedRows(undone)).toEqual(weighedRows(opened));
  });
});

describe("an empty ruler's seat stays empty", () => {
  it('an old place whose governing row says "vacant" opens with its seat empty; one whose row does not opens with it held', () => {
    for (const settType of ['village', 'town', 'city']) {
      const old = generateSettlementPipeline({ settType, selectedStresses: ['succession_void'], selectedStressesRandom: false }, null, { seed: `empty-seat-${settType}`, customContent: {} });
      expect(old.powerStructure.seat, 'the place is born under the law before').toBeUndefined();
      expect(isSeatVacant(old)).toBe(true);
      const opened = openSettlement(old);
      expect(opened.powerStructure.seat.vacant, settType).toBe(true);
      expect(isSeatVacant(opened), settType).toBe(true);
      expect(text(openSettlement(opened))).toBe(text(opened));
    }
    expect(openSettlement(forgedTown('town', 0)).powerStructure.seat.vacant).toBe(false);
  });
});
