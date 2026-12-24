/**
 * serviceRolls.test.js: EACH SERVICE IS ROLLED ON ITS OWN KEY (the owner's orders 103, 109 to 118 of 2026-12-24).
 *
 * One running stream served every service, so a crisis added to a saved settlement moved one figure and rolled the services after it
 * anew. Now each roll stands on the settlement's seed, the house and the entry (`services/serviceRolls.js`).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { generateAvailableServices } from '../../src/generators/servicesGenerator.js';
import { getServicesForInstitution } from '../../src/generators/services/institutionServices.js';
import { keyedRoll } from '../../src/generators/services/serviceRolls.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { addCrisis, removeCrisis } from '../../src/domain/townEdit/houseCrisis.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';
import { clearActiveRng, setActiveRng } from '../../src/kernel/rngContext.js';
import { entriesOf, servicesMoved } from '../helpers/serviceBounds.js';

const copy = (v) => JSON.parse(JSON.stringify(v));
const forge = (settType, seed, more = {}) => copy(generateSettlementPipeline(
  birthConfig({ settType, selectedStressesRandom: false, selectedStresses: [], ...more }), null, { seed, customContent: {} }));
const told = (rows) => rows.map((m) => `${m.came ? '+' : '-'} ${m.name} (${m.institution})`);

beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('one roll', () => {
  test('lies from 0 up to 1, is the same each time, and stands on its seed, its kind, its house and its entry', () => {
    const one = keyedRoll('a', 'service', 'Bakery', 'Fresh bread');
    expect(keyedRoll('a', 'service', 'Bakery', 'Fresh bread')).toBe(one);
    const others = [['b', 'service', 'Bakery', 'Fresh bread'], ['a', 'demand', 'Bakery', 'Fresh bread'], ['a', 'service', 'Inn', 'Fresh bread'], ['a', 'service', 'Bakery', 'Pastries']];
    for (const key of others) expect(keyedRoll(...key), key.join('|')).not.toBe(one);
    const many = Array.from({ length: 4000 }, (_, i) => keyedRoll(`seed-${i}`, 'service', 'Bakery', 'Fresh bread'));
    expect(many.every((r) => r >= 0 && r < 1)).toBe(true);
    expect(Math.abs(many.reduce((a, b) => a + b, 0) / many.length - 0.5)).toBeLessThan(0.03);
  });

  test('refuses to roll without a seed', () => {
    expect(() => keyedRoll('', 'service', 'Bakery', 'Fresh bread')).toThrow(/no seed/);
  });
});

describe('nothing of the services is drawn from the running stream', () => {
  test('the services of a settlement stand whatever the stream would give, and take nothing from it', () => {
    const town = forge('city', 'stream-1');
    let drawn = 0;
    const work = (value) => {
      const before = setActiveRng({ seed: 'another', random: () => { drawn += 1; return value; } });
      try { return generateAvailableServices(town.tier, town.institutions, {}, town.config, null, { prosperity: town.economicState.prosperity, seed: 'stream-1' }); } finally { clearActiveRng(before); }
    };
    const [low, high] = [work(0), work(0.999)];
    expect(entriesOf({ availableServices: low }).size).toBeGreaterThan(40);
    expect(high).toEqual(low);
    expect(drawn).toBe(0);
  });

  test('no file of the services calls the stream, and the three that roll ask for the keyed roll', () => {
    const dir = new URL('../../src/generators/services/', import.meta.url);
    const draws = (/** @type {string} */ text) => text.match(/\brng\.|\b(?:_?rng|random|chance|pick)\(|import \{[^}]*\b(?:random|chance|pick)\b[^}]*\} from '[^']*rngContext/g) || [];
    // the reading finds each of the ways a file drew before
    expect(["rng.chance(0.3)", '_rng() < p', 'if (chance(0.3))', "import { random } from '../rngContext.js'"].map((line) => draws(line).length > 0)).toEqual([true, true, true, true]);
    const files = [...readdirSync(dir), '../steps/economyReconcilePass.js'].map((file) => ({ file, text: readFileSync(new URL(file, dir), 'utf8') }));
    expect(files.filter(({ text }) => draws(text).length > 0).map(({ file }) => file)).toEqual([]);
    expect(files.filter(({ file, text }) => file !== 'serviceRolls.js' && /\bkeyedRoll\(/.test(text)).map(({ file }) => file))
      .toEqual(['institutionServices.js', 'serviceRollMaterialization.js', '../steps/economyReconcilePass.js']);
  });
});

describe('an entry is rolled by the menu it stands on and its own name', () => {
  test('two houses that read one menu roll its entries alike, and an inland name keeps the roll of the entry it stands for', () => {
    for (let i = 0; i < 40; i += 1) {
      const menu = (house, more = {}) => getServicesForInstitution(house, 'town', { _servicesSeed: `menu-${i}`, ...more });
      const coast = menu('Fish market').map((s) => s.name);
      expect(menu('FISH MARKET').map((s) => s.name)).toEqual(coast);
      expect(menu('Fish market', { _waterAccess: 'none' })).toHaveLength(new Set(coast).size);
    }
  });
});

// A seed for each size whose working swaps no house of the government under a crisis (docs/chair/2026-12-23/twenty-sixth/goods-2/STATE.md, FOR THE CHAIR).
describe.each([['thorp', 0], ['hamlet', 0], ['village', 1], ['town', 0], ['city', 0], ['metropolis', 0]])('%s: a crisis moves the services whose own bound it moves', (settType, n) => {
  test('each of the fifteen, added and taken out again', () => {
    const town = forge(settType, `goods-2-rolls-${n}`);
    const crises = Object.keys(STRESS_TYPE_MAP);
    expect(crises).toHaveLength(15);
    for (const type of crises) {
      const added = addCrisis.apply(copy(town), { kind: 'add-crisis', type });
      expect(added.ok, type).toBe(true);
      expect(told(servicesMoved(town, added.settlement).filter((m) => !m.own)), `${type}: moved on no bound of their own`).toEqual([]);
      const back = removeCrisis.apply(copy(added.settlement), { kind: 'remove-crisis', type });
      expect(back.ok, type).toBe(true);
      expect(told(servicesMoved(town, back.settlement)), `${type}: not as they were`).toEqual([]);
    }
  }, 120_000);
});

test('the instrument sees the crises move something, so its silence above is no empty one', () => {
  const town = forge('metropolis', 'goods-2-rolls-0');
  expect(servicesMoved(town, addCrisis.apply(copy(town), { kind: 'add-crisis', type: 'under_siege' }).settlement).length).toBeGreaterThan(0);
});

test('the same choices and the same name forge the same settlement twice', () => {
  for (const settType of ['village', 'city']) {
    const crises = { selectedStresses: ['famine'] };
    expect(forge(settType, 'twice', crises)).toEqual(forge(settType, 'twice', crises));
  }
});
