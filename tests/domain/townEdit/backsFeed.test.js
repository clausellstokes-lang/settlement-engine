/**
 * THE FEED: A MAKER'S PUSH MOVES INFLUENCE (TOWN SECOND 5, unit 4; the owner's words of 2026-12-20, 13:24 and 13:28 UTC; the chair's
 * ruling of 16:27 UTC). Only a push feeds; the listed powers' total holds; the shift each power carries rides on its row; the step's
 * end is one order at one call site (the feed, then the pass of the ruler's place where the step moved power).
 */
import { describe, expect, test } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { BACKS_COUPLING, backsParts, feedBacks, stepEnd } from '../../../src/domain/townEdit/backsFeed.js';
import { houseBackPointsOf } from '../../../src/domain/dossier/powerSupport.js';
import { powerLabelOf } from '../../../src/domain/factions/powerBands.js';
import { applyFactionRenameToSettlement } from '../../../src/domain/factionRename.js';
import { backingRowFor } from '../../../src/data/institutionBacking.js';
import { governingFactionOf, nameOf } from '../../../src/domain/rulingPower.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

const make = (settType, i) => generateSettlementPipeline({ settType, culture: 'germanic', monsterThreat: 'moderate' }, null, { seed: `ts5-${settType}-${i}`, customContent: {} });
const TOWNS = [['village', 0], ['town', 0], ['city', 0]].map(([s, i]) => make(s, i));
const ROW = (settlement) => ({ id: 's1', name: settlement.name, settlement });
const shares = (s) => s.powerStructure.factions.map((f) => [f.faction, f.power, f.backsShift ?? 0]);
const listedTotal = (s) => s.powerStructure.factions.filter((f) => f && !f.hidden).reduce((a, f) => a + f.power, 0);

/** The ruler's weightiest house, its whole share of the ruler moved to the strongest rival, through the one door. */
function pushRulerHouse(town) {
  const ruler = nameOf(governingFactionOf(town));
  let best = null;
  for (const inst of town.institutions) {
    const p = houseBackPointsOf(town, inst.name);
    const at = p?.listed.indexOf(ruler) ?? -1;
    if (at < 0 || !p.split[at]) continue;
    const w = (backingRowFor(inst.name)?.weight ?? 1) * p.split[at];
    if (!best || w > best.w) best = { house: inst.name, p, w };
  }
  const rival = town.powerStructure.factions.filter((f) => !f.hidden && f.faction !== ruler).sort((a, b) => b.power - a.power)[0].faction;
  const split = best.p.split.slice();
  const ri = best.p.listed.indexOf(ruler); const vi = best.p.listed.indexOf(rival);
  split[vi] += split[ri]; split[ri] = 0;
  const change = { kind: 'set-backs', house: best.house, split: best.p.listed.map((n, k) => [n, split[k]]) };
  const result = applyTownChange(ROW(town), change);
  expect(result.ok).toBe(true);
  return { result, house: best.house, ruler, rival, base: best.p };
}

describe('the feed', () => {
  test('the coupling is one whole, one named constant', () => {
    expect(BACKS_COUPLING).toBe(1);
  });

  test('a town that holds no push is handed back as it came, and a step that moves nothing of power ends equal to the byte', () => {
    for (const town of TOWNS) {
      expect(feedBacks(town)).toBe(town);
      const after = structuredClone(town);
      expect(JSON.stringify(stepEnd(town, after))).toBe(JSON.stringify(after));
    }
  });

  test('on made towns: a push moves the shares toward the pushed power; the listed total holds; none falls below nought; each word is the ladder\'s own', () => {
    for (const town of TOWNS) {
      const { result, ruler, rival } = pushRulerHouse(town);
      const s = result.town.settlement;
      expect(listedTotal(s)).toBe(listedTotal(town));
      const of = (t, n) => t.powerStructure.factions.find((f) => f.faction === n);
      expect(of(s, ruler).power).toBeLessThan(of(town, ruler).power);
      expect(of(s, rival).power).toBeGreaterThan(of(town, rival).power);
      for (const f of s.powerStructure.factions) {
        expect(f.power).toBeGreaterThanOrEqual(0);
        if ('powerLabel' in f && f.powerLabel !== 'Strong') expect(f.powerLabel).toBe(powerLabelOf(f.power));
      }
      expect(s.powerStructure.factions.filter((f) => f.powerLabel === 'Dominant').length).toBeLessThanOrEqual(1);
      // the seat's row, but for its share, its word and its carried shift, is as it was
      const strip = (f) => { const { power: _p, powerLabel: _l, backsShift: _s, ...rest } = f; return rest; };
      expect(strip(of(s, ruler))).toEqual(strip(of(town, ruler)));
      expect(s.powerStructure.factions.map((f) => f.faction)).toEqual(town.powerStructure.factions.map((f) => f.faction));
    }
  });

  test('the same push saved twice changes nothing; every push taken back returns every share to the point', () => {
    for (const town of TOWNS) {
      const { result, house, base } = pushRulerHouse(town);
      const fed = result.town.settlement;
      expect(shares(feedBacks(fed))).toEqual(shares(fed));
      const back = applyTownChange(result.town, { kind: 'set-backs', house, split: base.listed.map((n, k) => [n, base.base[k]]) });
      expect(back.ok).toBe(true);
      expect(shares(back.town.settlement).map(([n, p, c]) => [n, p, c])).toEqual(shares(town).map(([n, p]) => [n, p, 0]));
    }
  });

  test('a crisis added under a push: the shares follow the base; lifted, every share and the score return to the point', () => {
    const { result } = pushRulerHouse(TOWNS[0]);
    const pushed = result.town;
    const added = applyTownChange(pushed, { kind: 'add-crisis', type: 'famine' });
    expect(added.ok).toBe(true);
    const lifted = applyTownChange(added.town, { kind: 'remove-crisis', type: 'famine' });
    expect(lifted.ok).toBe(true);
    expect(shares(lifted.town.settlement)).toEqual(shares(pushed.settlement));
    expect(lifted.town.settlement.powerStructure.publicLegitimacy).toEqual(pushed.settlement.powerStructure.publicLegitimacy);
  });

  test('an institution added under a push and taken out again: every share returns to the point', () => {
    const { result } = pushRulerHouse(TOWNS[1]);
    const pushed = result.town;
    const added = ['Pawnbroker', 'Shepherd', 'Salt works', 'Mine', "Hunter's lodge"].map((name) => applyTownChange(pushed, { kind: 'add-institution', name })).find((r) => r.ok);
    expect(added?.ok).toBe(true);
    const name = added.town.settlement.institutions.find((i) => !pushed.settlement.institutions.some((j) => j.name === i.name))?.name;
    const removed = applyTownChange(added.town, { kind: 'remove-institution', name });
    expect(removed.ok).toBe(true);
    expect(shares(removed.town.settlement)).toEqual(shares(pushed.settlement));
  });

  test('a renamed power keeps its carried shift with it, and the next reckoning does not count it twice', () => {
    const { result, rival } = pushRulerHouse(TOWNS[0]);
    const s = structuredClone(result.town.settlement);
    const before = s.powerStructure.factions.find((f) => f.faction === rival);
    applyFactionRenameToSettlement(s, rival, 'The Renamed');
    const after = s.powerStructure.factions.find((f) => f.faction === 'The Renamed');
    expect(after.backsShift).toBe(before.backsShift);
    expect(after.power).toBe(before.power);
    expect(shares(feedBacks(s))).toEqual(shares(s));
  });

  test('a house whose base has a lapsed share, pushed by one point, moves one point\'s worth and no more', () => {
    const town = {
      name: 'Orderby', tier: 'village', population: 300,
      institutions: [{ name: 'Salt works', category: 'Economy' }, { name: 'Granary', category: 'Economy', factionSource: 'Merchant Council' }],
      powerStructure: { factions: [{ faction: 'Merchant Council', category: 'merchant', power: 60 }, { faction: 'Temple of Dawn', category: 'religious', power: 40 }] },
    };
    const p = houseBackPointsOf(town, 'Salt works');
    expect(p.base).toEqual([100, 0]); // the seat's half lapsed: no seat to land on
    const r = applyTownChange(ROW(town), { kind: 'set-backs', house: 'Salt works', split: [['Merchant Council', 99], ['Temple of Dawn', 1]] });
    expect(r.ok).toBe(true);
    const { without, withPush } = backsParts(r.town.settlement);
    const salt = (backingRowFor('Salt works')?.weight ?? 1) * 0.5;
    const total = salt + (backingRowFor('Granary')?.weight ?? 1);
    expect(withPush.get('Temple of Dawn') - without.get('Temple of Dawn')).toBeCloseTo((salt / 100 / total) * 100, 9);
  });

  test('a house that does not work weighs nothing and keeps its push; a house that half works weighs a half', () => {
    const townIn = (stressTypes) => ({
      name: 'Orderby', tier: 'town', population: 2000, config: { stressTypes, tradeRouteAccess: 'road' },
      institutions: [{ name: 'Mill', category: 'Economy', status: 'active' }, { name: 'Parish church', category: 'Religious', status: 'active' }],
      powerStructure: { factions: [
        { faction: 'Merchant Council', category: 'merchant', power: 30 }, { faction: 'Town Council', category: 'government', power: 30, isGoverning: true },
        { faction: 'Craft Guilds', category: 'craft', power: 20 }, { faction: 'Temple of Dawn', category: 'religious', power: 20 },
      ] },
    });
    const pushed = (stressTypes) => {
      const town = townIn(stressTypes);
      const p = houseBackPointsOf(town, 'Mill');
      const from = p.split.indexOf(Math.max(...p.split)); const to = (from + 1) % p.split.length;
      const split = p.split.slice(); split[from] -= 10; split[to] += 10;
      const r = applyTownChange(ROW(town), { kind: 'set-backs', house: 'Mill', split: p.listed.map((n, k) => [n, split[k]]) });
      expect(r.ok).toBe(true);
      const { without, withPush } = backsParts(r.town.settlement);
      return { d: withPush.get(p.listed[to]) - without.get(p.listed[to]), town: r.town.settlement };
    };
    const peace = pushed([]);
    const plague = pushed(['plague_onset']);
    const siege = pushed(['under_siege']);
    expect(peace.d).toBeGreaterThan(0);
    expect(siege.d).toBe(0);
    expect(siege.town.institutions[0]._userEdits.backs.value).toMatch(/\+10/); // the push is kept while the house does not work
    const r = peace.d / (10 - peace.d); // the mill's part over the church's, from the peace's move
    expect(plague.d).toBeCloseTo((10 * (r / 2)) / (r / 2 + 1), 9);
  });

  test('a town that keeps a power hidden is fed as the same town without that row', () => {
    const open = () => ({
      name: 'Orderby', tier: 'village', population: 300,
      institutions: [{ name: 'Pawnbroker', category: 'Economy' }, { name: 'Granary', category: 'Economy', factionSource: 'Merchant Council' }],
      powerStructure: { factions: [
        { faction: 'Merchant Council', category: 'merchant', power: 50 },
        { faction: 'Town Council', category: 'government', power: 40, isGoverning: true },
      ] },
    });
    const kept = open();
    kept.powerStructure.factions.push({ faction: 'The Quiet Hand', category: 'criminal', power: 10, hidden: true });
    const change = { kind: 'set-backs', house: 'Pawnbroker', split: [['Merchant Council', 40], ['Town Council', 60]] };
    const a = applyTownChange(ROW(open()), change);
    const b = applyTownChange(ROW(kept), change);
    expect(a.ok && b.ok).toBe(true);
    const listed = (s) => s.powerStructure.factions.filter((f) => !f.hidden).map((f) => [f.faction, f.power, f.backsShift ?? 0]);
    expect(listed(b.town.settlement)).toEqual(listed(a.town.settlement));
  });
});

describe('the step\'s end: the pass of the ruler\'s place where the step moved power', () => {
  const TOWN = (merchants, council) => ({
    name: 'Orderby', tier: 'village', population: 300,
    institutions: [{ name: 'Granary', category: 'Economy', factionSource: 'Town Council' }, { name: 'Old mill', category: 'Economy', factionSource: 'Merchant Council' }],
    powerStructure: {
      factions: [{ faction: 'Merchant Council', category: 'merchant', power: merchants }, { faction: 'Town Council', category: 'government', power: council, isGoverning: true }],
      publicLegitimacy: { score: 60, label: 'Tolerated', breakdown: { fares: 60 } },
    },
  });

  test('a step that moves nothing of power, on a town whose ruler stands second, leaves its legitimacy as it was', () => {
    const town = TOWN(60, 40);
    const r = applyTownChange(ROW(town), { kind: 'set-backs', house: 'Granary', powers: ['Town Council', 'Merchant Council'] });
    expect(r.ok).toBe(true);
    expect(r.town.settlement.powerStructure.publicLegitimacy).toEqual(town.powerStructure.publicLegitimacy);
  });

  test('a split that costs the ruler its place lays the cut; the push taken back gives the place back to the point', () => {
    const town = TOWN(48, 52);
    const pushed = applyTownChange(ROW(town), { kind: 'set-backs', house: 'Granary', split: [['Merchant Council', 100], ['Town Council', 0]] });
    expect(pushed.ok).toBe(true);
    const merchants = pushed.town.settlement.powerStructure.factions[0];
    expect(merchants.power).toBeGreaterThan(52 + 3);
    const L = pushed.town.settlement.powerStructure.publicLegitimacy;
    expect(L.breakdown.place).toBeLessThan(0);
    expect(L.score).toBe(60 + L.breakdown.place);
    const back = applyTownChange(pushed.town, { kind: 'set-backs', house: 'Granary', split: [['Merchant Council', 0], ['Town Council', 100]] });
    expect(back.ok).toBe(true);
    expect(back.town.settlement.powerStructure.factions.map((f) => f.power)).toEqual([48, 52]);
    expect(back.town.settlement.powerStructure.publicLegitimacy.score).toBe(60);
    expect('place' in back.town.settlement.powerStructure.publicLegitimacy.breakdown).toBe(false);
  });
});
