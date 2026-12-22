/**
 * houseNamesPrintBatchA.test.jsx - NAMES BUILD 1, unit 2 (CN-4), batch `src/pdf/sections` (a): THE PRINT'S CRISIS PAGE
 * AND ITS DM BLOCK READ THE DOOR, handed the print's record (the chair's N-8 point 4 (a) and (b); the print is handed its
 * record at its root and its sections are handed it, CULTURE NAMES MEASURE 1's report (4) (e)).
 *
 * REDS WHEN: in a town of the five (or a blend) a house the crisis page prints (a cast row's house, a lever's house, held or not) prints "Druid circle" where the door's one row
 * prints "Grove circle"; or a town of the six, or a record that names no culture, prints anything but "Druid circle" (house names print in sentence case).
 * THE DM BLOCK (`WhoRunsThisTown.jsx`; NAMES BUILD 2, on the chair's signed pin, N-20 point 10 (a), 2026-12-13): a house
 * it prints (a handler's, an agent's, a front's) does the same, handed the record its chapter is handed.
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
const { WhoRunsThisTown } = await import('../../src/pdf/sections/WhoRunsThisTown.jsx');

/** Every string an element tree prints, function components called as the print's walk calls them. @param {any} node @returns {string} */
function textOf(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(' ');
  if (typeof node.type === 'function') return textOf(node.type(node.props));
  return textOf(node.props?.children);
}

const DM = {
  tierNoun: 'town', ruler: null, rulingThree: [], hall: { label: 'The hall', line: 'A line.' }, boosts: [],
  answers: [{ guild: 'The Guild', boss: null, handlers: [{ id: 'npc.h', name: 'Hal', house: 'Druid Circle', agents: [{ id: 'npc.a', name: 'Ada', house: 'Druid Circle', brings: 'news' }] }] }],
  fronts: [{ id: 'npc.f', name: 'Fen', house: 'Druid Circle', guild: 'The Guild' }],
};
/** @param {string | null} culture */
const townOf = (culture) => ({ ...(culture ? { config: { culture } } : {}), institutions: [{ name: 'Druid Circle', category: 'Religious' }] });
const CASES = /** @type {const} */ ([['south_asian', 'Grove circle', 'Druid circle'], ['arabic', 'Grove circle', 'Druid circle'], ['mixed', 'Grove circle', 'Druid circle'], ['greek', 'Grove circle', 'Druid circle'], [null, 'Druid circle', 'Grove circle']]);
/** @param {string} text @param {string} word */
const count = (text, word) => text.split(word).length - 1;

describe('unit 2, src/pdf/sections (a): a house\'s name through the door, in the print', () => {
  test.each(CASES)('the DM block\'s three houses, in a town of culture %s, print "%s" three times and never "%s"', (culture, word, not) => {
    const text = textOf(WhoRunsThisTown({ dm: /** @type {never} */ (DM), settlement: townOf(culture) }));
    expect(count(text, word)).toBe(3);
    // anchored: the line above proves the same text holds the door's word three times, so the collection is the live print
    expect(text).not.toContain(not);
  });

  test.each(CASES)('the crisis page\'s cast and levers, in a town of culture %s, print "%s" three times and never "%s"', (culture, word, not) => {
    const text = textOf(CrisisSections({ settlement: townOf(culture) }));
    expect(count(text, word)).toBe(3);
    // anchored: the line above proves the same text holds the door's word three times, so the collection is the live print
    expect(text).not.toContain(not);
  });
});
