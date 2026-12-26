/**
 * round1CrisisLines.test.js: THE SWEEP OF WHAT A CRISIS SAYS ON THE OTHER PAGES (R1 CRISIS, 2026-12-25).
 *
 * Births of every size as the forge button sends them, under every crisis and under none. No line that the lane cured stands in one settlement beside the
 * line that denies it, as the pages print them. The faults, one a class: tests/helpers/round1CrisisFaults.js.
 */
import { beforeAll, expect, test } from 'vitest';
import { birthOf, CRISES, FAULTS, lawPayloads, pageOf, SIZES } from '../../helpers/round1CrisisFaults.js';

/** One of each size in each crisis, twelve in none, and those that carry the rarer faults. @type {Array<[string, string, string | null]>} */
const TOWNS = [...CRISES.flatMap((c) => SIZES.map((z) => /** @type {[string, string, string]} */ ([z, `r1c-${c}-${z}-1`, c]))), ...SIZES.flatMap((z) => [1, 10].map((i) => /** @type {[string, string, null]} */ ([z, `r1-${z}-${i}`, null]))),
  ['city', 'r1c-religious_conversion-city-0', 'religious_conversion'], ['town', 'r1c-religious_conversion-town-4', 'religious_conversion'], ['city', 'r1c-politically_fractured-city-0', 'politically_fractured'], ['town', 'r1f-town-12', 'famine'], ['village', 'r1f-village-14', 'famine']];
const MINE = FAULTS.filter(([name]) => /^(?:3|4|5|10|11|12|14|15|19):/.test(name));

/** @type {any[]} */ let pages = [];
beforeAll(async () => { await lawPayloads(); pages = TOWNS.map(([size, seed, crisis]) => ({ seed, ...pageOf(birthOf(size, seed, crisis)) })); }, 180000);

test('every size was born, in every crisis of the sweep', () => {
  expect(new Set(TOWNS.map(([size]) => size)).size).toBe(6);
  expect(pages.length).toBeGreaterThanOrEqual(60);
  for (const crisis of new Set(TOWNS.map(([, , c]) => c).filter(Boolean))) expect(pages.some((p) => p.crises.has(crisis)), String(crisis)).toBe(true);
});
test.each(MINE)('%s', (_name, crises, fault) => {
  const told = pages.filter((p) => !crises || crises.some((c) => p.crises.has(c)));
  expect(told.length).toBeGreaterThan(0);
  expect(told.flatMap((p) => { const line = fault(p); return line ? [`${p.seed}: ${String(line).slice(0, 200)}`] : []; })).toEqual([]);
});
