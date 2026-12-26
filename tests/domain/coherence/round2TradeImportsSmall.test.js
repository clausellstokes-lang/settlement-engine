/**
 * tests/domain/coherence/round2TradeImportsSmall.test.js: AN IMPORT THE MAKER TAKES OFF IS FELT, in thorps, hamlets and villages. Every line of the imports is taken off
 * alone (tests/helpers/round2TradeImports.js): somebody goes short or something is dearer, or the reason that nobody can feel it is known. Nothing gets cheaper for
 * it, no line joins, no house without its stuff goes unmarked, no household makes a thing of nothing, and put back it is the place it was.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { importsTakenOff } from '../../helpers/round2TradeImports.js';

/** The births of each size. @type {ReadonlyArray<readonly [string, ReadonlyArray<number>]>} */
const BIRTHS = [['thorp', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]], ['hamlet', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]], ['village', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]]];

describe.each(BIRTHS)('%s: each import taken off alone', (size, births) => {
  /** @type {Awaited<ReturnType<typeof importsTakenOff>>} */ let found;
  beforeAll(async () => { found = await importsTakenOff(size, births); }, 180000);
  test('the door takes every one of them off, and somebody feels it', () => { expect(found.asked).toBeGreaterThan(births.length); expect(found.refused).toEqual([]); expect(found.silent).toEqual([]); });
  test('what is gone costs three times as much, and what is short is dearer', () => { expect(found.cheap).toEqual([]); });
  test('a service that can\'t be done without it costs three times as much', () => { expect(found.unpriced).toEqual([]); });
  test('nothing of it is cheaper, and no line joins', () => { expect(found.cheaper).toEqual([]); expect(found.joined).toEqual([]); });
  test('whoever works with it and has too little is marked', () => { expect(found.unmarked).toEqual([]); });
  test('no household makes it of nothing', () => { expect(found.homespun).toEqual([]); });
  test('what only passes through is stopped with it', () => { expect(found.passing).toEqual([]); });
  test('put back, the place is as it was', () => { expect(found.back).toEqual([]); });
});
