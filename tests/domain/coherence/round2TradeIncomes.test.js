/**
 * tests/domain/coherence/round2TradeIncomes.test.js: WHAT AN INCOME BRINGS IN TODAY, AND WHAT ITS LINE MAY NAME (docs/chair/2026-12-25/round-2/trade.md, 1, 7 and 8).
 * What has stopped sells nothing; the record of ordinary times doesn't move; a place with no mark is told to the letter as it was.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { incomeLineOfPlace } from '../../../src/domain/display/incomeLineOfPlace.js';
import { economyToday, incomeRowsToday, incomeStateToday, shadowAmongTheFirst } from '../../../src/domain/display/incomesToday.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { button } from '../../helpers/round2Trade.js';

const born = (/** @type {string} */ seed, /** @type {string} */ size, /** @type {string | null} */ crisis = null) => /** @type {any} */ (JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig(button(size, crisis)), null, { seed, customContent: {} }))));
const changed = (/** @type {any} */ settlement, /** @type {any} */ change) => { const done = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement }, change)); expect(done.ok, done.code).toBe(true); return done.town.settlement; };
const lawful = (/** @type {any[]} */ rows) => rows.filter((row) => !row.isCriminal);
/** @type {any[]} */ let BESIEGED = [];
/** @type {any} */ let CALM, FAMINE;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  BESIEGED = [['town', 1], ['city', 0], ['metropolis', 2], ['village', 0]].map(([size, n]) => born(`r2t-${size}-under_siege-${n}`, String(size), 'under_siege'));
  CALM = born('r2t-town-calm-3', 'town');
  FAMINE = born('r2t-village-famine-0', 'village', 'famine');
}, 120000);

describe('what has stopped sells nothing', () => {
  test('a stopped row stays, at nothing; the rest are the whole; crime keeps what it had', () => {
    for (const s of BESIEGED) {
      const stored = JSON.stringify(s), rows = incomeRowsToday(s);
      expect(JSON.stringify(s)).toBe(stored);
      expect(new Set(rows.map((r) => r.source))).toEqual(new Set(s.economicState.incomeSources.map((/** @type {any} */ r) => r.source)));
      const states = new Map(s.economicState.incomeSources.map((/** @type {any} */ r) => [r.source, incomeStateToday(s, r)]));
      expect([...states.values()]).toContain('stopped');
      for (const row of rows) if (!row.isCriminal) expect(row.percentage > 0, row.source).toBe(states.get(row.source) !== 'stopped');
      expect(rows.reduce((n, r) => n + r.percentage, 0)).toBe(100);
      if (lawful(rows).some((r) => r.percentage > 0)) expect(rows.find((r) => r.isCriminal)?.percentage).toBe(s.economicState.incomeSources.find((/** @type {any} */ r) => r.isCriminal)?.percentage);
      expect(rows.map((r) => r.percentage)).toEqual(rows.map((r) => r.percentage).sort((a, b) => b - a));
    }
  });
  test('a place with no mark gets its own list back, and its own economy', () => {
    expect(CALM.economicState.incomeSources.map((/** @type {any} */ r) => incomeStateToday(CALM, r))).toEqual(CALM.economicState.incomeSources.map(() => null));
    expect(incomeRowsToday(CALM)).toBe(CALM.economicState.incomeSources);
    expect(economyToday(CALM, CALM.economicState)).toBe(CALM.economicState);
  });
  test('told twice is told once', () => {
    const s = BESIEGED[0], today = economyToday(s, s.economicState);
    expect(today).not.toBe(s.economicState);
    expect(incomeRowsToday({ ...s, economicState: today })).toBe(today.incomeSources);
  });
  test('a siege laid and lifted leaves the incomes as they were', () => {
    const laid = changed(CALM, { kind: 'add-crisis', type: 'under_siege' });
    expect(lawful(incomeRowsToday(laid)).some((r) => r.percentage === 0)).toBe(true);
    const lifted = changed(laid, { kind: 'remove-crisis', type: 'under_siege' });
    expect(incomeRowsToday(lifted)).toBe(lifted.economicState.incomeSources);
    expect(lifted.economicState.incomeSources.every((/** @type {any} */ r) => r.percentage > 0)).toBe(true);
  });
  test('where a famine leaves a part of the harvest, a part of its money comes in', () => {
    const parts = FAMINE.economicState.incomeSources.filter((/** @type {any} */ r) => incomeStateToday(FAMINE, r) === 'part');
    const today = new Map(incomeRowsToday(FAMINE).map((r) => [r.source, r.percentage]));
    expect(parts.length).toBeGreaterThan(0);
    expect(parts.every((/** @type {any} */ r) => Number(today.get(r.source)) > 0)).toBe(true);
  });
});

describe('an income names only what stands', () => {
  const place = (/** @type {string[]} */ ...ids) => ({ institutions: ids.map((catalogId) => ({ catalogId, name: catalogId.replace(/_/g, ' ') })) });
  const line = (/** @type {string[]} */ ids, /** @type {string} */ desc) => incomeLineOfPlace(place(...ids), desc);
  const RENTS = 'Ground rents on public buildings, stalls, and house plots in the town.', RIVER = 'Tolls on river traffic, dock fees, and ferry rights.';
  test('rents: a hall and a market are named where they stand', () => {
    expect(line([], RENTS)).toBe('Ground rents on house plots in the town.');
    expect(line(['town_hall'], RENTS)).toBe('Ground rents on public buildings and house plots in the town.');
  });
  test('the river: docks and a ferry', () => {
    expect(line([], RIVER)).toBe('Tolls on river traffic.');
    expect(line(['river_ferry'], RIVER)).toBe('Tolls on river traffic and ferry rights.');
    expect(line(['docks_port_facilities'], RIVER)).toBe('Tolls on river traffic and dock fees.');
    expect(line(['docks_port_facilities', 'river_ferry'], RIVER)).toBe(RIVER);
  });
  test('any other line comes back as it is', () => {
    expect(line([], 'Metal is smelted or worked here.')).toBe('Metal is smelted or worked here.');
    expect(incomeLineOfPlace(null, RENTS)).toBe(RENTS);
  });
});

test('a shadow trade among the first three incomes, and above another, is not small', () => {
  const rows = (/** @type {number} */ crime, /** @type {number[]} */ ...others) => [{ source: 'Shadow Economy (untaxed)', percentage: crime, isCriminal: true }, ...others.map((percentage, i) => ({ source: `Trade ${i}`, percentage }))];
  expect(shadowAmongTheFirst(rows(14, 40, 30, 10, 6))).toBe(true);
  expect(shadowAmongTheFirst(rows(8, 40, 30, 12, 10))).toBe(false);
  expect(shadowAmongTheFirst(rows(8, 52, 40))).toBe(false);
  expect(shadowAmongTheFirst(rows(0, 60, 40))).toBe(false);
});
