// LISTS 1, W5: a crisis's printed name has one capital and writes "and"; the stored label stays.
import { expect, test } from 'vitest';
import { crisisNamePrinted } from '../../../src/domain/display/crisisNamePrinted.js';
import { STRESS_TYPE_META } from '../../../src/data/stressTypesMeta.js';
import { STRESS_TYPE_MAP } from '../../../src/data/stressTypes.js';

test('every crisis of the site prints with one capital and no short sign; another name as it is written', () => {
  expect(crisisNamePrinted('Beast & Raider Threat')).toBe('Beast and raider threat');
  expect(STRESS_TYPE_META.monster_pressure.label, 'the stored label stays').toBe('Beast & Raider Threat');
  const labels = Object.values(STRESS_TYPE_MAP).map((t) => t.label);
  expect(labels.length).toBeGreaterThan(10);
  for (const label of labels) expect(crisisNamePrinted(label)).toMatch(/^[A-Z][a-z]*( [a-z]+)*$/);
  expect(crisisNamePrinted('The Long Night & After')).toBe('The Long Night & After');
  expect(crisisNamePrinted(undefined)).toBeUndefined();
});
