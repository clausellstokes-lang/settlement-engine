/**
 * A CRISIS TAKEN OUT AND PUT BACK STANDS (SAMPLE CURES S5, 2026-12-23), for every type and however the birth came by it: asked for by the
 * list, asked for by name, or drawn. What the settings asked for is asked for again; nothing else of the settings is moved.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { STRESS_TYPE_MAP } from '../../../src/data/stressTypes.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { crisesOf } from '../../../src/domain/townEdit/houseCrisis.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed, asked) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, ...asked }), _seatLawVersion: 3,
}, null, { seed, customContent: {} }));
const typesOf = (s) => crisesOf(s.stress).map((e) => e.type).sort();
const step = (s, kind, type) => {
  const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, { kind, type });
  expect([kind, type, done.code]).toEqual([kind, type, undefined]);
  expect(unlistedDifferences(s, done.town.settlement, done.delta)).toEqual([]);
  return done.town.settlement;
};
const ASKS = ['selectedStresses', 'intendedStressTypes', 'selectedStressesRandom', 'stressorEdits'];
const asksOf = (s) => ['config', '_config'].map((home) => ASKS.map((k) => s[home]?.[k] ?? null));
/** Out and back again. */
const putBack = (s, type) => {
  const out = step(s, 'remove-crisis', type);
  expect(typesOf(out)).toEqual(typesOf(s).filter((t) => t !== type));
  const back = step(out, 'add-crisis', type);
  expect(typesOf(back)).toEqual(typesOf(s));
  return back;
};
beforeAll(loadGenerationLawPayloads);

describe('a crisis taken out and put back', () => {
  test.each(Object.keys(STRESS_TYPE_MAP))('%s, asked for in the list of crises, alone and beside another', (type) => {
    const beside = type === 'indebted' ? 'infiltrated' : 'indebted';
    for (const asked of [[type], [type, beside]]) {
      const s = forge('town', 'put-back', { selectedStressesRandom: false, selectedStresses: asked });
      if (!typesOf(s).includes(type)) continue; // the forge itself declined it here
      expect(asksOf(putBack(s, type))).toEqual(asksOf(s));
    }
  });

  test('one the forge drew by itself', () => {
    let drawn = 0;
    for (let n = 0; n < 60 && drawn < 5; n += 1) {
      const s = forge('town', `put-back-${n}`, { selectedStressesRandom: true, selectedStresses: [] });
      for (const type of typesOf(s)) { drawn += 1; putBack(s, type); }
    }
    expect(drawn).toBeGreaterThan(4);
  });

  test('one the forge drew, and would not draw again in the town as it is now, stands by the maker\'s hand', () => {
    for (let n = 0; n < 60; n += 1) {
      const s = forge('town', `put-back-${n}`, { selectedStressesRandom: true, selectedStresses: [] });
      const [type] = typesOf(s);
      if (!type) continue;
      const out = step(s, 'remove-crisis', type);
      out.config = { ...out.config, selectedStressesRandom: false, selectedStresses: [] };
      expect(typesOf(step(out, 'add-crisis', type))).toContain(type);
      return;
    }
    throw new Error('no crisis drawn');
  });
});
