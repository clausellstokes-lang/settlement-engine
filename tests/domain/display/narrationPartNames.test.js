/** Row 452: the parts that were not narrated are named by their pages' own names, never by the service's inside keys. */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { narrationPartNames } from '../../../src/domain/display/narrationPartNames.js';

const PROMPTS = readFileSync(new URL('../../../supabase/functions/generate-narrative/prompts.ts', import.meta.url), 'utf8');
const passes = PROMPTS.slice(PROMPTS.indexOf('const REFINEMENT_PASSES'), PROMPTS.indexOf('const PROGRESSION_AFFECTED_FIELDS'));
const KEYS = [...passes.matchAll(/^ {2}(\w+): \{$/gm)].map((m) => m[1]);

describe('narrationPartNames', () => {
  test('every part the service can name has its page\'s name, one capital and no inside key', () => {
    expect(KEYS.length, 'NOT VACUOUS: the service\'s own list is read').toBeGreaterThan(12);
    const guessed = KEYS.filter((k) => !readFileSync(new URL('../../../src/domain/display/narrationPartNames.js', import.meta.url), 'utf8').includes(`  ${k}: '`));
    expect(guessed).toEqual([]);
  });
  test('each name once, A to Z', () => {
    expect(narrationPartNames(['npcs', 'opening', 'factions', 'dailyLife.dawn', 'dailyLife.night', 'dmCompass']))
      .toBe('Arrival scene, Daily life, Guidance, NPCs, Power');
    expect(narrationPartNames(['powerStructure.factions', 'factions'])).toBe('Power');
    expect(narrationPartNames(undefined)).toBe('');
  });
});
