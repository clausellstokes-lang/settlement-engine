/** Row 1463: a printed line spells the smallest size as the site's size labels do; the stored word and every key stay. */
import { describe, expect, test } from 'vitest';
import { thorpePrinted } from '../../../src/domain/display/thorpePrinted.js';
import { tierNounFor, weaveBlock } from '../../../src/domain/display/stateProse/weaveBlock.js';
import { composeCrisisPage } from '../../../src/domain/crisis/crisisPage.js';

describe('thorp is stored, thorpe is printed', () => {
  test('the word alone turns, whole and in small letters', () => {
    expect(thorpePrinted("The thorp's thorps, a thorp.")).toBe("The thorpe's thorpes, a thorpe.");
    for (const kept of ['Fjordthorpe', 'Thorpe', 'Thorp', 'a town']) expect(thorpePrinted(kept)).toBe(kept);
    expect(thorpePrinted(null)).toBeNull();
  });
  test('a woven paragraph prints it, one sentence or two; the stored noun is untouched', () => {
    expect(tierNounFor('thorp')).toBe('thorp');
    const at = { settlementName: 'Hartede', tierNoun: 'thorp' };
    expect(weaveBlock(['The town keeps few institutions.'], at).paragraph).toBe('The thorpe keeps few institutions.');
    expect(weaveBlock(['Hartede keeps no market.', 'The town keeps few institutions.'], at).sentences).toEqual(['Hartede keeps no market.', 'The thorpe keeps few institutions.']);
  });
  test('the crisis page prints it', () => {
    const [page] = composeCrisisPage({ name: 'Hartede', tier: 'thorp', stress: [{ type: 'famine', label: 'Famine', summary: 'The thorp is hungry.' }] });
    expect(page.summary).toBe('The thorpe is hungry.');
  });
});
