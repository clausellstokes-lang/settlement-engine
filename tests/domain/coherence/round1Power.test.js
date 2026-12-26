/**
 * round1Power.test.js: WHO RULES, BY WHAT RIGHT AND WITH WHAT BACKING, asked of births (rounds 1 and 2 of the readings, 2026-12-25). Every size, forged as the
 * Forge button sends them, a part of them under a chosen crisis; the rules stand in `tests/helpers/whoRulesPages.js`, one for each fault of the two lists.
 */
import { beforeAll, expect, test, vi } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { raisedByCrisis } from '../../../src/data/blocNames.js';
import { houseBacksOnPageOf } from '../../../src/domain/dossier/powerSupport.js';
import { WHO_RULES, asTheButton, foundIn, whoRulesPageOf } from '../../helpers/whoRulesPages.js';

vi.unmock('../../../src/domain/display/townPrinted.js');

/** The settlements: [size, seed, the crisis chosen or none]. */
const TOWNS = Object.freeze([
  ['thorp', 'p2-thorp-3'], ['thorp', 'p2-thorp-5'], ['thorp', 'p2-thorp-9'], ['thorp', 'p2-thorp-16'], ['thorp', 'p2-thorp-24'],
  ['thorp', 'p2-thorp-31'], ['thorp', 'p2c-thorp-1', 'famine'], ['thorp', 'p2c-thorp-3', 'politically_fractured'], ['thorp', 'p2c-thorp-8', 'succession_void'], ['thorp', 'p2c-thorp-10', 'insurgency'],
  ['thorp', 'p2c-thorp-13', 'wartime'], ['hamlet', 'p2-hamlet-2'], ['hamlet', 'p2-hamlet-7'], ['hamlet', 'p2-hamlet-9'], ['hamlet', 'p2-hamlet-13'],
  ['hamlet', 'p2-hamlet-17'], ['hamlet', 'p2-hamlet-21'], ['hamlet', 'p2-hamlet-30'], ['hamlet', 'p2c-hamlet-2', 'occupied'], ['hamlet', 'p2c-hamlet-3', 'politically_fractured'],
  ['hamlet', 'p2c-hamlet-7', 'plague_onset'], ['hamlet', 'p2c-hamlet-8', 'succession_void'], ['hamlet', 'p2c-hamlet-10', 'insurgency'], ['village', 'p2-village-1'], ['village', 'p2-village-6'],
  ['village', 'p2-village-13'], ['village', 'p2-village-14'], ['village', 'p2-village-25'], ['village', 'p2-village-33'], ['village', 'p2c-village-2', 'occupied'],
  ['village', 'p2c-village-7', 'plague_onset'], ['village', 'p2c-village-10', 'insurgency'], ['village', 'p2c-village-11', 'religious_conversion'], ['village', 'p2c-village-13', 'wartime'], ['town', 'p2-town-1'],
  ['town', 'p2-town-10'], ['town', 'p2-town-16'], ['town', 'p2-town-24'], ['town', 'p2-town-28'], ['town', 'p2-town-34'],
  ['town', 'p2c-town-2', 'occupied'], ['town', 'p2c-town-3', 'politically_fractured'], ['town', 'p2c-town-8', 'succession_void'], ['town', 'p2c-town-10', 'insurgency'], ['town', 'p2c-town-12', 'slave_revolt'],
  ['town', 'p2c-town-13', 'wartime'], ['city', 'p2-city-9'], ['city', 'p2-city-11'], ['city', 'p2-city-18'], ['city', 'p2-city-20'],
  ['city', 'p2-city-22'], ['city', 'p2-city-25'], ['city', 'p2-city-34'], ['city', 'p2c-city-3', 'politically_fractured'], ['city', 'p2c-city-9', 'monster_pressure'],
  ['city', 'p2c-city-12', 'slave_revolt'], ['metropolis', 'p2-metropolis-3'], ['metropolis', 'p2-metropolis-21'], ['metropolis', 'p2c-metropolis-1', 'famine'], ['metropolis', 'p2c-metropolis-2', 'occupied'],
  ['metropolis', 'p2c-metropolis-3', 'politically_fractured'], ['metropolis', 'p2c-metropolis-8', 'succession_void'],
  // the reads of 2026-12-26
  ['thorp', 'q-thorp-occupied-4', 'occupied'], ['hamlet', 'q-hamlet-occupied-5', 'occupied'], ['hamlet', 'q-hamlet-succession_void-12', 'succession_void'], ['village', 'q-village-famine-3', 'famine'],
  ['town', 'q-town-succession_void-1', 'succession_void'], ['town', 'q-town-succession_void-2', 'succession_void'], ['town', 'q-town-succession_void-11', 'succession_void'], ['city', 'q-city-slave_revolt-1', 'slave_revolt'],
  ['metropolis', 'q-metropolis-mass_migration-4', 'mass_migration'],
]);
/** @type {ReturnType<typeof whoRulesPageOf>[]} */ let pages = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  pages = TOWNS.map(([tier, seed, crisis]) => whoRulesPageOf(JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig(asTheButton(tier, crisis)), null, { seed, customContent: {} }))), seed));
}, 180000);

test('settlements of every size were born, a part of them under a crisis', () => {
  expect(pages.length).toBeGreaterThanOrEqual(60);
  expect(new Set(TOWNS.map(([tier]) => tier)).size).toBe(6);
  expect(TOWNS.filter(([, , crisis]) => crisis).length).toBeGreaterThanOrEqual(15);
});
test.each(WHO_RULES)('%s', (_name, fault) => { expect(foundIn(pages, fault)).toEqual([]); });

test('a power that a crisis raised, by another name, has no palace behind it (the reads of 2026-12-26)', () => {
  const s = pages.find((p) => p.seed === 'q-metropolis-mass_migration-4').s;
  const raised = s.powerStructure.factions.find((f) => raisedByCrisis(f.faction));
  const renamed = JSON.parse(JSON.stringify(s).replaceAll(raised.faction, 'The Harbour League'));
  Object.assign(renamed.powerStructure.factions.find((f) => f.faction === 'The Harbour League'), { formerNames: [raised.faction] });
  const behind = (of, power) => [...houseBacksOnPageOf(of)].filter(([, list]) => list.some((b) => b.faction === power)).map(([name]) => name);
  expect(s.institutions.some((i) => /palace/i.test(i.name))).toBe(true);
  expect(behind(renamed, 'The Harbour League')).toEqual(behind(s, raised.faction));
  expect(behind(renamed, 'The Harbour League').filter((name) => /palace/i.test(name))).toEqual([]);
});
