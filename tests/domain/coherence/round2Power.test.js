/**
 * round2Power.test.js: WHO RULES, BY WHAT RIGHT AND WITH WHAT BACKING, asked of settlements their maker has changed (rounds 1 and 2 of the readings, 2026-12-25).
 * Each is forged as the Forge button sends it and then changed through the one door (`domain/townEdit/door.js`), every kind of change that moves who rules or
 * who keeps order among them; the rules are those the births keep (`round1Power.test.js`).
 */
import { beforeAll, expect, test, vi } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { orderForceOf } from '../../../src/domain/facts/orderForce.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { governmentChoicesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { WHO_RULES, asTheButton, foundIn, whoRulesPageOf } from '../../helpers/whoRulesPages.js';

vi.unmock('../../../src/domain/display/townPrinted.js');

const another = (rows) => rows.filter((r) => !r.on).at(-1)?.id;
const one = (row, change) => { const r = applyTownChange(row, change); return r.ok ? r.town : null; };
const ruler = (s) => s.npcs.find((n) => (n.memberships || []).some((m) => m.rank === 1 && m.power === s.powerStructure.governingName)) ?? s.npcs[0];
/** What a maker does, by its name; null where the settlement does not offer it. */
const CHANGES = Object.freeze({
  'no-force': (row) => { let at = row; for (let house = orderForceOf(at.settlement).houses[0]; house; house = orderForceOf(at.settlement).houses[0]) { const next = one(at, { kind: 'remove-institution', name: house.name }); if (!next) break; at = next; } return at; },
  crisis: (row) => one(row, { kind: 'add-crisis', type: 'indebted' }) ?? one(row, { kind: 'add-crisis', type: 'insurgency' }),
  occupied: (row) => one(row, { kind: 'add-crisis', type: 'occupied' }),
  'crisis-off': (row) => one(row, { kind: 'remove-crisis', type: [row.settlement.stress].flat()[0]?.type }),
  ruler: (row) => one(row, { kind: 'choose-ruler', power: another(rulerChoicesOf(row.settlement)) }),
  government: (row) => one(row, { kind: 'choose-government', name: another(governmentChoicesOf(row.settlement)) }),
  'ruler-gone': (row) => one(row, { kind: 'remove-person', id: ruler(row.settlement).id }),
  smaller: (row) => one(row, { kind: 'change-place', size: 'village', population: 380 }),
  larger: (row) => one(row, { kind: 'change-place', size: 'town', population: 2200 }),
  road: (row) => one(row, { kind: 'change-place', route: 'isolated' }),
  spent: (row) => one(row, { kind: 'change-resource', key: row.settlement.config?.nearbyResources?.[0], state: 'depleted' }),
  'church-gone': (row) => one(row, { kind: 'remove-institution', name: row.settlement.institutions.map((i) => i.name).find((n) => /church|temple|shrine|chapel|cathedral/i.test(n)) }),
  import: (row) => { const good = row.settlement.economicState?.primaryImports?.[0]; return good ? one(row, { kind: 'remove-import', label: typeof good === 'string' ? good : good.label || good.name }) : null; },
});
/** The settlements: [size, seed, the crisis chosen or none, what is changed]. */
const TOWNS = Object.freeze([
  ['thorp', 'p2-thorp-16', null, 'crisis'], ['thorp', 'p2-thorp-24', null, 'crisis'], ['thorp', 'p2-thorp-3', null, 'no-force'], ['thorp', 'p2-thorp-31', null, 'ruler'],
  ['thorp', 'p2-thorp-34', null, 'larger'], ['thorp', 'p2-thorp-5', null, 'spent'], ['thorp', 'p2-thorp-9', null, 'crisis'], ['thorp', 'p2c-thorp-1', 'famine', 'government'],
  ['thorp', 'p2c-thorp-10', 'insurgency', 'larger'], ['thorp', 'p2c-thorp-13', 'wartime', 'road'], ['thorp', 'p2c-thorp-2', 'occupied', 'road'], ['thorp', 'p2c-thorp-3', 'politically_fractured', 'ruler-gone'],
  ['thorp', 'p2c-thorp-8', 'succession_void', 'smaller'], ['hamlet', 'p2-hamlet-13', null, 'import'], ['hamlet', 'p2-hamlet-17', null, 'government'], ['hamlet', 'p2-hamlet-2', null, 'spent'],
  ['hamlet', 'p2-hamlet-21', null, 'no-force'], ['hamlet', 'p2-hamlet-30', null, 'crisis'], ['hamlet', 'p2-hamlet-7', null, 'spent'], ['hamlet', 'p2-hamlet-9', null, 'church-gone'],
  ['hamlet', 'p2c-hamlet-10', 'insurgency', 'ruler-gone'], ['hamlet', 'p2c-hamlet-2', 'occupied', 'crisis-off'], ['hamlet', 'p2c-hamlet-3', 'politically_fractured', 'ruler'], ['hamlet', 'p2c-hamlet-7', 'plague_onset', 'government'],
  ['hamlet', 'p2c-hamlet-8', 'succession_void', 'road'], ['village', 'p2-village-1', null, 'smaller'], ['village', 'p2-village-13', null, 'road'], ['village', 'p2-village-14', null, 'spent'],
  ['village', 'p2-village-25', null, 'church-gone'], ['village', 'p2-village-33', null, 'church-gone'], ['village', 'p2-village-6', null, 'larger'], ['village', 'p2c-village-10', 'insurgency', 'no-force'],
  ['village', 'p2c-village-11', 'religious_conversion', 'ruler'], ['village', 'p2c-village-13', 'wartime', 'crisis-off'], ['village', 'p2c-village-2', 'occupied', 'import'], ['village', 'p2c-village-7', 'plague_onset', 'smaller'],
  ['town', 'p2-town-1', null, 'ruler'], ['town', 'p2-town-10', null, 'no-force'], ['town', 'p2-town-16', null, 'government'], ['town', 'p2-town-24', null, 'road'],
  ['town', 'p2-town-27', null, 'no-force'], ['town', 'p2-town-28', null, 'ruler-gone'], ['town', 'p2-town-31', null, 'no-force'], ['town', 'p2-town-34', null, 'smaller'],
  ['town', 'p2c-town-10', 'insurgency', 'spent'], ['town', 'p2c-town-12', 'slave_revolt', 'church-gone'], ['town', 'p2c-town-13', 'wartime', 'larger'], ['town', 'p2c-town-2', 'occupied', 'larger'],
  ['town', 'p2c-town-3', 'politically_fractured', 'road'], ['town', 'p2c-town-8', 'succession_void', 'church-gone'], ['city', 'p2-city-11', null, 'no-force'], ['city', 'p2-city-18', null, 'crisis'],
  ['city', 'p2-city-20', null, 'crisis'], ['city', 'p2-city-22', null, 'ruler'], ['city', 'p2-city-25', null, 'no-force'], ['city', 'p2-city-34', null, 'spent'],
  ['city', 'p2-city-37', null, 'no-force'], ['city', 'p2-city-9', null, 'import'], ['city', 'p2c-city-3', 'politically_fractured', 'government'], ['city', 'p2c-city-9', 'monster_pressure', 'ruler-gone'],
  ['metropolis', 'p2-metropolis-31', null, 'no-force'], ['metropolis', 'p2c-metropolis-14', 'mass_migration', 'ruler-gone'],
  ['village', 'p2-village-12', null, 'ruler'], ['town', 'p2-town-3', null, 'government'], ['town', 'p2-town-9', null, 'smaller'], ['city', 'p2-city-3', null, 'ruler-gone'],
  // the reads of 2026-12-26
  ['hamlet', 'q-hamlet-x-8', null, 'occupied'], ['hamlet', 'q-hamlet-mass_migration-1', 'mass_migration', 'larger'], ['village', 'q-village-succession_void-11', 'succession_void', 'smaller'], ['town', 'q-town-infiltrated-4', 'infiltrated', 'crisis-off'],
  ['town', 'q-town-succession_void-1', 'succession_void', 'no-force'], ['town', 'q-town-x-9', null, 'crisis'], ['city', 'q-city-succession_void-11', 'succession_void', 'government'], ['metropolis', 'q-metropolis-x-6', null, 'occupied'],
  ['metropolis', 'q-metropolis-mass_migration-2', 'mass_migration', 'crisis'],
]);
/** @type {ReturnType<typeof whoRulesPageOf>[]} */ let pages = [];
/** @type {Set<string>} */ const made = new Set();
beforeAll(async () => {
  await loadGenerationLawPayloads();
  pages = TOWNS.flatMap(([tier, seed, crisis, change]) => {
    const row = CHANGES[change]({ id: 'save-1', settlement: generateSettlementPipeline(birthConfig(asTheButton(tier, crisis)), null, { seed, customContent: {} }) });
    if (!row) return [];
    made.add(change);
    return [whoRulesPageOf(JSON.parse(JSON.stringify(row.settlement)), `${seed}, ${change}`)];
  });
}, 240000);

test('settlements were changed in every one of these ways', () => {
  expect([...made].sort()).toEqual(Object.keys(CHANGES).sort());
  expect(pages.length).toBeGreaterThanOrEqual(60);
});
test.each(WHO_RULES)('%s', (_name, fault) => { expect(foundIn(pages, fault)).toEqual([]); });
