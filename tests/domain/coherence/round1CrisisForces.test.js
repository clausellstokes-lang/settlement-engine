/**
 * round1CrisisForces.test.js: THE SWEEP OF WHO DEFENDS A PLACE AND WHO KEEPS ORDER THERE (R1 CRISIS, 2026-12-25).
 *
 * Births of every size as the forge button sends them, under every crisis and under none. No line that the lane cured stands in one settlement beside the
 * line that denies it, as the pages print them. The faults, one a class: tests/helpers/round1CrisisFaults.js.
 */
import { beforeAll, expect, test } from 'vitest';
import { birthOf, CRISES, FAULTS, lawPayloads, pageOf, SIZES } from '../../helpers/round1CrisisFaults.js';

/** Five of each size under an occupation, and under a siege; two thorps whose households alone turn out, and a city whose merchants keep companies. @type {Array<[string, string, string | null]>} */
const TOWNS = ['occupied', 'under_siege'].flatMap((c) => SIZES.flatMap((z) => [0, 1, 2, 3, 4].map((i) => /** @type {[string, string, string]} */ ([z, `r1c-${c}-${z}-${i}`, c]))))
  .concat([['thorp', 'r2b-occupied-thorp-63', 'occupied'], ['thorp', 'r2b-occupied-thorp-159', 'occupied'], ['city', 'r2b-occupied-city-49', 'occupied']]);
const MINE = FAULTS.filter(([name]) => /^(?:1|2|9|16):/.test(name));

/** @type {any[]} */ let pages = [];
beforeAll(async () => { await lawPayloads(); pages = TOWNS.map(([size, seed, crisis]) => ({ seed, ...pageOf(birthOf(size, seed, crisis)) })); }, 180000);

test('every size was born, in every crisis of the sweep', () => {
  expect(new Set(TOWNS.map(([size]) => size)).size).toBe(6);
  expect(pages.length).toBeGreaterThanOrEqual(60);
  for (const crisis of new Set(TOWNS.map(([, , c]) => c).filter(Boolean))) expect(pages.some((p) => p.crises.has(crisis)), String(crisis)).toBe(true);
});
test('the households\' levy, the merchants\' companies and a force of the place\'s own are all among them', () => {
  const occupied = pages.filter((p) => p.crises.has('occupied'));
  expect(occupied.some((p) => p.is('militia') && !/militia/i.test(p.guard)), 'a levy the paragraph passes over').toBe(true);
  expect(occupied.some((p) => /mercenary companies.*but the occupiers allow them no work\./.test(p.guard)), 'the merchants\' companies').toBe(true);
  expect(occupied.some((p) => /only the rounds the occupiers allow/.test(p.guard)), 'a force that serves on').toBe(true);
});
test.each(MINE)('%s', (_name, crises, fault) => {
  const told = pages.filter((p) => !crises || crises.some((c) => p.crises.has(c)));
  expect(told.length).toBeGreaterThan(0);
  expect(told.flatMap((p) => { const line = fault(p); return line ? [`${p.seed}: ${String(line).slice(0, 200)}`] : []; })).toEqual([]);
});
