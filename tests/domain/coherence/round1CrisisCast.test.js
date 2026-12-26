/**
 * round1CrisisCast.test.js: THE SWEEP OF WHOM A CRISIS NAMES, AND WHAT EACH POWER HAS TO DO WITH IT (R1 CRISIS, 2026-12-25).
 *
 * Births of every size as the forge button sends them, under every crisis and under none. No line that the lane cured stands in one settlement beside the
 * line that denies it, as the pages print them. The faults, one a class: tests/helpers/round1CrisisFaults.js.
 */
import { beforeAll, expect, test } from 'vitest';
import { birthOf, CRISES, FAULTS, lawPayloads, pageOf, SIZES } from '../../helpers/round1CrisisFaults.js';

/** One of each size in each crisis, six in none, and those of a crisis that carry the rarer faults. @type {Array<[string, string, string | null]>} */
const TOWNS = [...CRISES.flatMap((c) => SIZES.map((z) => /** @type {[string, string, string]} */ ([z, `r1c-${c}-${z}-0`, c]))), ...SIZES.map((z) => /** @type {[string, string, null]} */ ([z, `r1-${z}-5`, null])),
  ['hamlet', 'r1c-famine-hamlet-1', 'famine'], ['town', 'r1c-famine-town-4', 'famine'], ['hamlet', 'r1c-insurgency-hamlet-1', 'insurgency'], ['hamlet', 'r1c-insurgency-hamlet-4', 'insurgency'], ['city', 'r1c-insurgency-city-2', 'insurgency']];
const MINE = FAULTS.filter(([name]) => /^(?:6|7|8|13|17|18):/.test(name));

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
