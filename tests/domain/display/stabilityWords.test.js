/**
 * stabilityWords.test.js: rows 1100 and 1079 of sheet 10. The words after "Stability" are read out of their one writer, so a new
 * word with a long dash in it reds here.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { stabilityPrinted } from '../../../src/domain/display/stabilityWords.js';
import { tieLineShown } from '../../../src/domain/display/tieLineShown.js';
import { everyRow } from '../../helpers/everyRow.js';

describe('row 1100: one way of saying it', () => {
  test('every row: %s', () => everyRow([
    ['Fractured \u2014 no stable governing authority', 'Fractured (no stable governing authority)'],
    ['Shaken \u2014 nobody trusts those in charge', 'Shaken (nobody trusts those in charge)'],
    ['Desperate \u2014 hunger is eroding order', 'Desperate (hunger is eroding order)'],
    ['Anxious \u2014 people fear the sickness more than they heed orders', 'Anxious (people fear the sickness more than they heed orders)'],
    ['Volatile \u2014 power is available to whoever moves first', 'Volatile (power is available to whoever moves first)'],
    ['Strained \u2014 the creditors have a say in every decision', 'Strained (the creditors have a say in every decision)'],
    ['Unstable \u2014 criminal governance', 'Unstable (criminal governance)'],
    ['Tense \u2014 regional monster threat', 'Tense (regional monster threat)'],
    ['Enforced Order (authoritarian)', 'Enforced order (authoritarian)'],
    ['Unstable \u2014 criminal governance; monsters on the roads', 'Unstable (criminal governance); monsters on the roads'],
    ['Tense (external threat)', 'Tense (external threat)'],
    ['Stable', 'Stable'],
  ], (stored, printed) => expect(stabilityPrinted(stored)).toBe(printed)));
  test('no word its writer holds is printed with a long dash', () => {
    const source = readFileSync(new URL('../../../src/generators/power/governanceNarrative.js', import.meta.url), 'utf8');
    const words = [...source.matchAll(/'((?:Fractured|Shaken|Desperate|Anxious|Volatile|Strained|Unstable|Tense|Enforced|Stable|Vulnerable|Rigid|Ordered|Fragile)[^']*)'/g)].map((m) => m[1]);
    expect(words.length).toBeGreaterThan(12);
    expect(words.filter((w) => stabilityPrinted(w).includes('\u2014'))).toEqual([]);
  });
  test('what is no text is handed back', () => expect(stabilityPrinted(null)).toBe(null));
});

describe('row 1079: the Merchants want, the merchant power wants', () => {
  const tail = 'for a hearing in the hall when';
  test('many', () => expect(tieLineShown(`The Merchants work under the rules the Arcane Council sets, and pay ${tail} it wants something.`))
    .toBe(`The Merchants work under the rules the Arcane Council sets, and pay ${tail} they want something.`));
  test('one', () => expect(tieLineShown(`The Trade Compact works under the rules it is given, and pays ${tail} it wants something.`)).toContain('when it wants something'));
});
