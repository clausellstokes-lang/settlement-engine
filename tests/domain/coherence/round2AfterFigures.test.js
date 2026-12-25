/**
 * round2AfterFigures.test.js: THE FIGURES A CHANGE HANDS ON (docs/chair/2026-12-25/round-2/after.md, classes 6 and 7).
 *   6  a famine that ran before a change and runs after it leaves in store what the record held;
 *   7  "X before the raids": X is the word the page printed before the crisis began.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { prosperityInCrisisLine } from '../../../src/domain/display/prosperityInCrisis.js';
import { CHANGES, SIZES, changedBy, forged, loadForge } from '../../helpers/changedSettlements.js';

const born = (/** @type {number} */ i, /** @type {string | null} */ crisis = null) => forged(`round2-figures-${i}`, SIZES[i % SIZES.length], crisis);
const calm = (/** @type {any} */ s) => ![s.stress].flat().some(Boolean);
beforeAll(async () => { await loadForge(); });

describe('the stores of a famine that goes on (class 6)', () => {
  test('they are what the record held, whatever else is changed', () => {
    let seen = 0;
    for (let i = 0; i < 9; i += 1) {
      const hungry = born(i, 'famine');
      if (!JSON.stringify(hungry.stress ?? '').includes('famine')) continue;
      const months = hungry.economicState.foodSecurity.storageMonths;
      for (const change of [{ kind: 'add-crisis', type: 'under_siege' }, CHANGES['road cut'](hungry, i), CHANGES['ground spent'](hungry, i), CHANGES['import out'](hungry, i), CHANGES.larger(hungry, i)]) {
        const after = changedBy(hungry, change);
        if (!after) continue;
        expect(after.economicState.foodSecurity.storageMonths, `settlement ${i}, ${change.kind}`).toBe(months);
        expect(after.economicState.foodSecurity.foodRecord.storageMonths).toBe(months);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(24);
  }, 120000);
  test('a famine a maker lays stands in its middle, as one at a birth does', () => {
    const [before, after] = [born(3), changedBy(born(3), { kind: 'add-crisis', type: 'famine' })];
    expect(after.economicState.foodSecurity.storageMonths).toBeLessThan(before.economicState.foodSecurity.storageMonths);
  }, 120000);
});

describe('what the place was before the crisis (class 7)', () => {
  test('is the word its page printed then', () => {
    let seen = 0;
    for (let i = 0; i < 20; i += 1) {
      const s = born(i);
      if (!calm(s)) continue;
      const moved = changedBy(s, CHANGES[['smaller', 'larger', 'road cut'][i % 3]](s, i)) ?? s;
      const after = changedBy(moved, { kind: 'add-crisis', type: i % 2 ? 'monster_pressure' : 'famine' });
      const line = after && prosperityInCrisisLine(after);
      if (!line) continue;
      expect(line.split(' before ')[0], `settlement ${i}`).toBe(moved.economicState.prosperity);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(5);
  }, 120000);
});
