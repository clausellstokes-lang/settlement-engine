/**
 * houseLinesAnew.test.js: AFTER A CHANGE AN INSTITUTION'S DESCRIPTION SAYS WHAT IS SO TODAY. A Household elder speaks for a thorp only while no
 * council does; the way back brings the first line back; what a maker wrote stays; the door lists each; the defence's copy is told the same.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DESC_LATE_SIBLINGS } from '../../../src/data/institutionDescVariants.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { houseLinesAnew } from '../../../src/domain/townEdit/houseLinesAnew.js';
import { governmentChoicesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed) => copy(generateSettlementPipeline({ settType, _seatLawVersion: 3 }, null, { seed, customContent: {} }));
const change = (s, step) => { const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, step); expect(done.ok, `${JSON.stringify(step)}: ${done.code}`).toBe(true); return done; };
const elderOf = (s) => s.institutions.find((i) => i.name === 'Household elder');
const ALONE = Object.keys(DESC_LATE_SIBLINGS).filter((line) => /household head|head of household/i.test(line));
const TWINS = ALONE.map((line) => DESC_LATE_SIBLINGS[line][1].text);

let THORP; let COUNCIL; let OWN;
beforeAll(() => {
  THORP = Array.from({ length: 40 }, (_, i) => `late-thorp-${i}`).map((seed) => forge('thorp', seed)).find((s) => ALONE.includes(elderOf(s)?.desc));
  const choices = governmentChoicesOf(THORP);
  OWN = choices.find((c) => c.on).id;
  COUNCIL = choices.find((c) => !c.on && /council/i.test(c.id)).id;
}, 60000);

describe('a Household elder and who rules', () => {
  test('speaks for the settlement only while no council does, and the way back brings the line back', () => {
    const there = change(THORP, { kind: 'choose-government', name: COUNCIL });
    expect(TWINS).toContain(elderOf(there.town.settlement).desc);
    expect(there.delta.filter((l) => l.thing.kind === 'institution' && l.thing.name === 'Household elder').map((l) => l.field)).toEqual(['desc']);
    const back = change(there.town.settlement, { kind: 'choose-government', name: OWN }).town.settlement;
    expect(elderOf(back).desc).toBe(elderOf(THORP).desc);
  });
  test('keeps what its maker wrote, and a step that moves nothing of it lists nothing of it', () => {
    const s = copy(THORP);
    applyUserEdit(elderOf(s), 'desc', 'Old Bree settles it, over soup.');
    expect(elderOf(change(s, { kind: 'choose-government', name: COUNCIL }).town.settlement).desc).toBe('Old Bree settles it, over soup.');
    expect(houseLinesAnew(THORP, THORP)).toBe(THORP);
    const out = change(THORP, { kind: 'remove-person', id: THORP.npcs.at(-1).id });
    expect(out.delta.some((l) => l.thing.kind === 'institution' && l.field === 'desc')).toBe(false);
  });
  test('tells the copy the defence holds of an institution the same line, and leaves an older law alone', () => {
    const s = copy(THORP);
    s.defenseProfile = { ...s.defenseProfile, institutions: { ...s.defenseProfile?.institutions, watch: [copy(elderOf(s))] } };
    const next = change(s, { kind: 'choose-government', name: COUNCIL }).town.settlement;
    const told = houseLinesAnew(s, { ...s, powerStructure: next.powerStructure });
    expect(told.defenseProfile.institutions.watch[0].desc).toBe(elderOf(told).desc);
    expect(TWINS).toContain(elderOf(told).desc);
    const old = copy(s); delete old.config._seatLawVersion;
    const moved = { ...old, powerStructure: next.powerStructure };
    expect(houseLinesAnew(old, moved)).toBe(moved);
  });
});
