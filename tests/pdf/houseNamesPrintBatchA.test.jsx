/**
 * houseNamesPrintBatchA.test.jsx - NAMES BUILD 1, unit 2 (CN-4), batch `src/pdf/sections` (a): THE PRINT'S CRISIS PAGE
 * READS THE DOOR, handed the print's record (the chair's N-8 point 4 (a) and (b); the print is handed its
 * record at its root and its sections are handed it, CULTURE NAMES MEASURE 1's report (4) (e)).
 *
 * REDS WHEN: in a town of the five (or a blend) a house the crisis page prints (a cast row's house, a lever's house, held or not) prints "Druid Circle" where the door's one row
 * prints "Grove Circle"; or a town of the six, or a record that names no culture, prints anything but "Druid Circle".
 * THE DM BLOCK (`WhoRunsThisTown.jsx`) IS NOT MOVED: its mount is pinned by source shape (`whoRunsThisTownDm.test.jsx`),
 * and handing it the record moves that pin, the chair's to sign (STATE, FOR THE OWNER'S SIGNING).
 * The crisis page's sections are planted by a module mock (never a real town's): the site under test is the print.
 */
import { describe, expect, test, vi } from 'vitest';

vi.mock('../../src/domain/crisis/crisisPage.js', async (importOriginal) => ({
  ...(await importOriginal()),
  composeCrisisPage: () => [{
    id: 'c1', line: 'A crisis.', summary: '', stakes: [], seeFirst: [], ifNothingIsDone: '',
    cast: [{ role: 'r', id: 'i1', roleLabel: 'Holds', kind: 'institution', name: 'Druid Circle', reason: 'why' }],
    levers: [{ institution: 'Druid Circle', holderName: 'Hal' }, { institution: 'Druid Circle' }],
  }],
}));

const { CrisisSections } = await import('../../src/pdf/sections/CrisisSections.jsx');

/** Every string an element tree prints, function components called as the print's walk calls them. @param {any} node @returns {string} */
function textOf(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(' ');
  if (typeof node.type === 'function') return textOf(node.type(node.props));
  return textOf(node.props?.children);
}

/** @param {string | null} culture */
const townOf = (culture) => ({ ...(culture ? { config: { culture } } : {}), institutions: [{ name: 'Druid Circle', category: 'Religious' }] });
const CASES = /** @type {const} */ ([['south_asian', 'Grove Circle', 'Druid Circle'], ['arabic', 'Grove Circle', 'Druid Circle'], ['mixed', 'Grove Circle', 'Druid Circle'], ['greek', 'Druid Circle', 'Grove Circle'], [null, 'Druid Circle', 'Grove Circle']]);
/** @param {string} text @param {string} word */
const count = (text, word) => text.split(word).length - 1;

describe('unit 2, src/pdf/sections (a): a house\'s name through the door, in the print', () => {
  test.each(CASES)('the crisis page\'s cast and levers, in a town of culture %s, print "%s" three times and never "%s"', (culture, word, not) => {
    const text = textOf(CrisisSections({ settlement: townOf(culture) }));
    expect(count(text, word)).toBe(3);
    expect(text).not.toContain(not);
  });
});
