/**
 * tests/domain/coherence/round3CopiesChanges.test.js: WHAT A CHANGE LEAVES BEHIND IS TOLD OF TODAY (docs/chair/2026-12-26/round-3/copies.md, 23).
 * Settlements of every size as the button sends them, each changed through the one door as its maker would change it, and read after it.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { governmentChoicesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { button, SIZES } from '../../helpers/round2Trade.js';

const EACH = 6;
const changed = (/** @type {any} */ settlement, /** @type {any} */ change) => { const done = applyTownChange({ id: 'save-1', settlement }, change); return done.ok ? done.town.settlement : null; };
/** @type {Array<{ at: string, i: number, s: any }>} */
let TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = SIZES.flatMap((size, k) => Array.from({ length: EACH }, (_, i) => ({ at: `${size} ${i}`, i: i + k,
    s: JSON.parse(JSON.stringify({ ...generateSettlementPipeline(birthConfig({ ...button(size), selectedStressesRandom: false }), null, { seed: `r3changes-${size}-${i}`, customContent: {} }), id: 'save-1' })) })));
}, 120000);

/** The government changed as a maker changes it: another way of ruling, another power in the seat, another name. */
const RULED_ANEW = [
  (/** @type {any} */ s) => { const rows = governmentChoicesOf(s).filter((g) => !g.on); return rows.length ? { kind: 'choose-government', name: rows[rows.length >> 1].id } : null; },
  (/** @type {any} */ s) => { const rows = rulerChoicesOf(s).filter((g) => !g.on); return rows.length ? { kind: 'choose-ruler', power: rows[0].id } : null; },
  () => ({ kind: 'rename-government', to: 'The Long Table' }),
];

describe('a change leaves no line of the day before', () => {
  test('23 an occupation laid on speaks of who ruled until today, not of the government at birth', () => {
    /** @type {string[]} */
    const wrong = []; let read = 0, named = 0;
    for (const { at, i, s } of TOWNS) {
      const change = RULED_ANEW[i % RULED_ANEW.length](s), then = change && changed(s, change), after = then && changed(then, { kind: 'add-crisis', type: 'occupied' });
      if (!after || then.powerStructure.government === s.powerStructure.government) continue;
      read += 1;
      const lines = [after.pressureSentence, after.powerStructure.recentConflict].map(String);
      if (lines.some((line) => line.includes(then.powerStructure.government.replace(/^The /, '')))) named += 1;
      for (const line of lines) if (line.includes(s.powerStructure.government) && ![then.pressureSentence, then.powerStructure.recentConflict].includes(line)) wrong.push(`${at}: ${line}`);
    }
    expect(read).toBeGreaterThan(24);
    expect(named, 'some occupation names who ruled until today').toBeGreaterThan(3);
    expect(wrong).toEqual([]);
  }, 90000);
});
