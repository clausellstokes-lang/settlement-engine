import { describe, expect, it } from 'vitest';
import {
  PRIORITY_BANDS,
  priorityBand,
  priorityBandLabel,
} from '../../src/domain/priorityBands.js';
import { priorityToCategory } from '../../src/generators/economy/prosperity.js';
import { everyRow } from '../helpers/everyRow.js';

describe('priority bands — one semantic vocabulary', () => {
  it('labels setting %s as %s', () => everyRow([
    [5, 'very_low', 'Very low'],
    [15, 'very_low', 'Very low'],
    [16, 'low', 'Low'],
    [35, 'low', 'Low'],
    [36, 'medium', 'Medium'],
    [65, 'medium', 'Medium'],
    [66, 'high', 'High'],
    [85, 'high', 'High'],
    [86, 'very_high', 'Very high'],
    [95, 'very_high', 'Very high'],
  ], (setting, key, label) => {
    expect(priorityBand(setting)).toBe(key);
    expect(priorityBandLabel(setting)).toBe(label);
  }));

  it('preserves the generator public API and its null/default behavior', () => {
    for (let setting = 0; setting <= 100; setting += 1) {
      expect(priorityToCategory(setting)).toBe(priorityBand(setting));
    }
    expect(priorityToCategory()).toBe('medium');
    expect(priorityToCategory(null)).toBe('medium');
  });

  it('keeps every band key paired with a human label', () => {
    expect(PRIORITY_BANDS.map(({ key, label }) => [key, label])).toEqual([
      ['very_low', 'Very low'],
      ['low', 'Low'],
      ['medium', 'Medium'],
      ['high', 'High'],
      ['very_high', 'Very high'],
    ]);
  });
});
