/**
 * powerTiesAnew.test.js: AFTER A CHANGE THE POWERS ARE TO EACH OTHER WHAT THEIR FIGURES MAKE THEM. Another ruler has ties of its own and the former
 * one's go; the word for stability and the recent conflict are today's; what the maker wrote stays; the door lists what moved.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { faithStoryTold } from '../../../src/generators/stressNarrative.js';
import { saidOfPowers } from '../../../src/generators/power/tiesToday.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { powerTiesAnew, wordedPowerTiesOf } from '../../../src/domain/townEdit/powerTiesAnew.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { liveInstitutions } from '../../../src/domain/institutions/institutionRoster.js';
import { itemMark } from '../../../src/domain/editKit/partFields.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed) => copy(generateSettlementPipeline({ settType, _seatLawVersion: 3 }, null, { seed, customContent: {} }));
const rulerOf = (s) => s.powerStructure.factions.find((f) => f.isGoverning).faction;
const rowsOf = (s) => s.powerStructure.factionRelationships;
const tie = (s, a, b) => rowsOf(s).find((r) => r.pair.includes(a) && r.pair.includes(b));
const change = (s, step, row = {}) => { const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s), ...row }, step); expect(done.ok, `${JSON.stringify(step)}: ${done.code}`).toBe(true); return done; };
const partOf = (r) => `item:powerStructure.factionRelationships:${itemMark(`${r.pair[0]}|${r.pair[1]}`)}`;
let PLACES;
beforeAll(() => { PLACES = [forge('town', 'ch-town-2'), forge('city', 'ch-city-0'), forge('village', 'ch-village-1')]; }, 60000);

/** The three are what their writers give of this record. */
function saysWhatIsSo(s, at) {
  const said = saidOfPowers(s);
  expect(rowsOf(s), at).toEqual(copy(said.ties));
  expect(s.powerStructure.stability, at).toBe(said.stability);
  expect(s.powerStructure.recentConflict, at).toBe(said.recentConflict);
}

describe('a change of ruler', () => {
  test('the ties are the new ruler\'s, and none is left of the former one that only a ruler has', () => {
    let moved = 0;
    for (const s of PLACES) for (const { id } of rulerChoicesOf(s).filter((c) => !c.on)) {
      const next = change(s, { kind: 'choose-ruler', power: id }).town.settlement;
      saysWhatIsSo(next, `${s.name}: ${id}`);
      for (const r of rowsOf(next)) if (Number.isFinite(r.ratio) && !(r.pair.includes('Merchants') && r.pair.includes('Artisans'))) expect(r.pair, `${s.name}: ${r.narrative}`).toContain(rulerOf(next));
      moved += Number(JSON.stringify(rowsOf(next)) !== JSON.stringify(rowsOf(s)));
    }
    expect(moved).toBeGreaterThan(6);
  });
  test('the door lists the ties that moved', () => {
    const [town] = PLACES; const { id } = rulerChoicesOf(town).find((c) => !c.on);
    const fields = change(town, { kind: 'choose-ruler', power: id }).delta.filter((l) => l.thing.kind === 'part' && l.thing.name === 'powerStructure').map((l) => l.field);
    expect(fields).toContain('factionRelationships');
  });
});

describe('any other change', () => {
  test('an institution taken out, a crisis, and a crisis after a change of ruler', () => {
    for (const s of PLACES) {
      const crisis = { kind: 'add-crisis', type: ['under_siege', 'famine', 'occupied'].find((c) => ![s.stress].flat().some((e) => e?.type === c)) };
      saysWhatIsSo(change(s, { kind: 'remove-institution', name: liveInstitutions(s)[2].name }).town.settlement, `${s.name}: taken out`);
      saysWhatIsSo(change(s, crisis).town.settlement, `${s.name}: ${crisis.type}`);
      const { id } = rulerChoicesOf(s).find((c) => !c.on);
      saysWhatIsSo(change(change(s, { kind: 'choose-ruler', power: id }).town.settlement, crisis).town.settlement, `${s.name}: ${id}, ${crisis.type}`);
    }
  });
  test('a settlement that grew keeps a conflict that follows: its line calls it by the size it has', () => {
    const s = PLACES[2]; expect(s.tier).toBe('village');
    s.powerStructure.recentConflict = saidOfPowers(s).recentConflict;
    const grown = change(s, { kind: 'change-place', size: 'town', population: 2500 }).town.settlement;
    expect(grown.tier).toBe('town');
    expect(grown.powerStructure.recentConflict).not.toMatch(/\bvillage\b/);
    saysWhatIsSo(grown, 'grown');
    const crisis = [grown.stress].flat().some((e) => e?.type === 'under_siege') ? 'famine' : 'under_siege';
    saysWhatIsSo(change(grown, { kind: 'add-crisis', type: crisis }).town.settlement, `grown, ${crisis}`);
  });
  test('a split of faith brought by hand is told once: the crisis and the recent conflict tell the same story', () => {
    const [town] = PLACES;
    const added = change(town, { kind: 'add-crisis', type: 'religious_conversion' }).town.settlement;
    const mine = [added.stress].flat().find((e) => e.type === 'religious_conversion');
    const told = [/does not yet have a building/, /split is now open/, /order to convert came/].findIndex((line) => line.test(added.powerStructure.recentConflict));
    expect(told).toBeGreaterThan(-1);
    expect(faithStoryTold(mine)).toBe(told);
  });
  test('a step that moves nothing gives back the same record, and an older law has none of this', () => {
    const [town] = PLACES;
    expect(powerTiesAnew(town, town)).toBe(town);
    const old = copy(town); delete old.config._seatLawVersion;
    const moved = copy(old); moved.powerStructure.factions[0].power += 9;
    expect(powerTiesAnew(old, moved)).toBe(moved);
  });
});

describe('what stays', () => {
  test('a tie the maker wrote words on, while both powers stand', () => {
    const [town] = PLACES;
    const s = copy(town); const was = rulerOf(s); const theirs = rowsOf(s).find((r) => r.pair.includes(was)); const other = theirs.pair.find((name) => name !== was);
    theirs.narrative = 'They share one table and one purse.';
    const row = { dossier_edits: [{ part: partOf(theirs), field: 'narrative' }] };
    expect([...wordedPowerTiesOf(row)]).toHaveLength(1);
    const { id } = rulerChoicesOf(s).find((c) => !c.on && c.id !== other);
    const next = change(s, { kind: 'choose-ruler', power: id }, row).town.settlement;
    expect(tie(next, was, other)?.narrative).toBe('They share one table and one purse.');
    expect(tie(next, id, other), 'and the new ruler has a tie of its own').toBeTruthy();
    const unmarked = change(s, { kind: 'choose-ruler', power: id }).town.settlement;
    expect(rowsOf(unmarked).some((r) => r.narrative === 'They share one table and one purse.')).toBe(false);
    const gone = copy(next); gone.powerStructure.factions = gone.powerStructure.factions.filter((f) => f.faction !== other);
    expect(rowsOf(powerTiesAnew(next, gone, wordedPowerTiesOf(row))).some((r) => r.pair.includes(other))).toBe(false);
  });
  test('a grudge from the Realm, and a quarrel with a neighbour in the place of the recent conflict', () => {
    const [town] = PLACES; const s = copy(town);
    const grudge = { pair: ['Artisans', 'Religion'], type: 'competitive', direction: 'escalating', narrative: 'Religion moved for the seat and lost. The new order has not forgotten, and neither have they.' };
    s.powerStructure.factionRelationships = [...rowsOf(s).filter((r) => !(r.pair.includes('Artisans') && r.pair.includes('Religion'))), grudge];
    s.powerStructure.recentConflict = 'The next town over has stopped the ferry.';
    const { id } = rulerChoicesOf(s).find((c) => !c.on);
    const next = change(s, { kind: 'choose-ruler', power: id }).town.settlement;
    expect(rowsOf(next)).toContainEqual(grudge);
    expect(next.powerStructure.recentConflict).toBe('The next town over has stopped the ferry.');
  });
});
