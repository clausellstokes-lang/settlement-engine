/**
 * NO FEATURE TWICE INSIDE A TOWN (the owner's order of 2026-12-21; HOOKS 1 unit b). A person's feature was a plain
 * seeded pick with replacement: 16 of the 24 towns of seeds `owner-typical-<tier>-<i>` held one twice. A held feature
 * is now dealt again by a key, draw-free (hookVariety.js :: keyedUnheld), so none stands twice until the store is used up.
 */
import { describe, expect, test } from 'vitest';
import { keyedUnheld } from '../../src/generators/hookVariety.js';
import { NPC_FEATURES } from '../../src/data/npcData.js';
import { birthOnTheButtonsRoad, forgeConfigFor } from '../../scripts/generate-landing-fixture.mjs';
import { everyRow } from '../helpers/everyRow.js';

describe('keyedUnheld', () => {
  const pool = ['a', 'b', 'c', 'd', 'e'];
  test('an unheld line is kept as drawn', () => {
    expect(keyedUnheld(pool, 'c', new Set(['a']), 'k')).toBe('c');
    expect(keyedUnheld(pool, 'c', undefined, 'k')).toBe('c');
  });
  test('a held line is dealt again from the same store, the same way for the same key', () => {
    const held = new Set(['c']);
    const again = keyedUnheld(pool, 'c', held, 'seed::person');
    expect(pool).toContain(again);
    expect(again).not.toBe('c');
    expect(keyedUnheld(pool, 'c', held, 'seed::person')).toBe(again);
  });
  test('no line stands twice until the store is used up, whatever the key', () => {
    for (let k = 0; k < 50; k += 1) {
      const held = new Set();
      for (let i = 0; i < pool.length; i += 1) {
        const line = keyedUnheld(pool, 'a', held, `key-${k}::${i}`);
        expect(held.has(line)).toBe(false);
        held.add(line);
      }
      expect(keyedUnheld(pool, 'a', held, `key-${k}`)).toBe('a'); // used up: the drawn line stands
    }
  });
});

describe('a town holds no feature twice until the store is used up', () => {
  test('every row: %s', () => everyRow(['owner-typical-hamlet-4', 'owner-typical-town-1', 'owner-typical-city-1'], (seed) => {
    const town = birthOnTheButtonsRoad(forgeConfigFor(seed.split('-')[2]), seed);
    const features = town.npcs.map((n) => n.physical?.feature).filter(Boolean);
    expect(features.length).toBeGreaterThan(2);
    const most = Math.min(features.length, NPC_FEATURES.length);
    expect(new Set(features).size).toBe(most);
  }), 120000);
});
