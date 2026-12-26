/**
 * round2AfterPeople.test.js: THE NUMBER OF PEOPLE A CHANGE HANDS ON (docs/chair/2026-12-25/round-2/after.md, class 5):
 * every working after a change reads the number of people the page prints, and a settlement whose number nobody changed is worked as before.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { workTown } from '../../../src/domain/townEdit/houseWorking.js';
import { formatCount } from '../../../src/domain/formatNumber.js';
import { CHANGES, SIZES, changedBy, forged, loadForge } from '../../helpers/changedSettlements.js';

const born = (/** @type {number} */ i, /** @type {string | null} */ crisis = null) => forged(`round2-figures-${i}`, SIZES[i % SIZES.length], crisis);
/** The number of people a record's settings draw. @param {any} s */
function drawnFor(s) {
  let people = null;
  try {
    generateSettlementPipeline(structuredClone(s.config), undefined, /** @type {any} */ ({ seed: String(s._seed), customContent: {}, onStep: (/** @type {string} */ name, /** @type {any} */ ctx) => { if (name === 'resolveConfig') { people = ctx.population; throw new Error('seen'); } } }));
  } catch { /* the first step is all that is asked */ }
  return people;
}

describe('the number of people (class 5)', () => {
  beforeAll(async () => { await loadForge(); });
  test('a settlement whose number nobody changed holds the number its settings draw, so that every working of it comes out as before', () => {
    for (let i = 0; i < 60; i += 1) { const s = born(i); expect(drawnFor(s), `settlement ${i}`).toBe(s.population); }
  }, 120000);
  test('one made larger or smaller is worked with the number it was given, and so is every change after that', () => {
    let seen = 0;
    for (let i = 0; i < 12; i += 1) {
      const moved = changedBy(born(i), CHANGES[i % 2 ? 'larger' : 'smaller'](born(i), i));
      if (!moved) continue;
      for (const kind of ['institution out', 'crisis in', 'import out']) {
        const s = kind === 'institution out' ? moved : changedBy(moved, CHANGES[kind](moved, i)) ?? moved;
        // the need is told by the head: a working of these people over the same houses asks for as much
        const again = /** @type {any} */ (workTown(s, s.institutions));
        expect(s.economicState.foodSecurity.dailyNeed, `settlement ${i}, ${kind}`).toBe(again.economicState.foodSecurity.dailyNeed);
        expect(s.economicState.foodSecurity.dailyNeed / s.population, `settlement ${i}, ${kind}: the need of these people`).toBeGreaterThan(1.5);
        for (const said of JSON.stringify(s.economicViability).match(/[\d,]+(?= people live here)/g) ?? []) expect(said).toBe(formatCount(s.population));
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(20);
  }, 120000);
});
