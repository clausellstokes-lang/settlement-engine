/**
 * QUILLS 1: A READY TEXT IS LAID IN THE HOUSE'S SPELLING. The town's stored voice may hold the other one; a pick is the maker's own words.
 */
import { describe, it, expect } from 'vitest';
import { HOUSE_SPELLING, speltSo } from '../../../src/domain/editKit/ready/handful.js';
import table from '../../lint/oneSpelling.table.json';

describe('the house\'s spelling', () => {
  it('each pair is the spelling table\'s own', () => {
    for (const [held, house] of Object.entries(HOUSE_SPELLING)) expect(table.forms[held], held).toBe(house);
  });
  it('whole words alone, a capital kept', () => {
    expect(speltSo('Labor control: common laborers maneuvered')).toBe('Labour control: common labourers manoeuvred');
    expect(speltSo('The elaborate collaborators judged the epicenter.')).toBe('The elaborate collaborators judged the epicenter.');
  });
});
