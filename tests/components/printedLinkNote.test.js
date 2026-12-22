/** The second pass, sheet 8, row 830: a neighbour link written at forging prints no sentence under its name. */
import { describe, test, expect } from 'vitest';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';

const town = (description) => ({ name: 'Ashford', tier: 'village', neighbourNetwork: [{ name: 'Penshaw', relationshipType: 'neutral', description }] });
const noteOf = (description) => buildViewModel({ settlement: town(description) }).relationships?.neighbours?.[0]?.description;

describe('the printed note under a neighbour', () => {
  test('the forging sentence is not printed', () => {
    expect(noteOf('Generated as neutral of this settlement.')).toBeNull();
  });
  test('a note a person wrote prints as written', () => {
    expect(noteOf('An old ford joins them.')).toBe('An old ford joins them.');
  });
});
