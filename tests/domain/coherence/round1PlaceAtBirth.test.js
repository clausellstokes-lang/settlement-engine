/**
 * THE PLACE'S CLASSES OVER FRESH BIRTHS (2026-12-25, docs/chair/2026-12-25/round-1/STATE-place.md): what the pages print of settlements of
 * every size, as the Forge button sends them and with a crisis laid on some, asked class by class.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { births, faultsOf, printed } from './round1PlaceBirths.js';
import { QUESTIONS } from './round1PlaceSweep.js';

/** @type {Array<{ key: string, s: any }>} */
let born = [];
beforeAll(async () => { born = await births('place', 14); for (const { s } of born) printed(s); }, 600000);

describe('the place at its birth', () => {
  test('at least sixty are read, of every size', () => {
    expect(born.length).toBeGreaterThanOrEqual(60);
    expect(new Set(born.map(({ s }) => s.tier)).size).toBe(6);
  });
  for (const [name, asks] of Object.entries(QUESTIONS)) test(`class ${name}`, () => expect(faultsOf(born, asks)).toEqual([]));
});
