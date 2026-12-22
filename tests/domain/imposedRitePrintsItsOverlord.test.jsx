/**
 * Row 1629: the history of a rite an overlord brought in holds the overlord's id; the page and the print say its name,
 * and where no name is known they say "its overlord" and never the id.
 */
import { describe, expect, test } from 'vitest';
import { traditionRowOf } from '../../src/components/new/tabs/traditionsView.js';
import { Traditions } from '../../src/pdf/sections/Traditions.jsx';

const REC = {
  id: 'r::imposed', name: 'The Long Vigil', coreMotif: { element: 'hearth', act: 'vigil' },
  mutationLog: [{ year: 4, kind: 'imposition', cause: 'imposed under vassalage to save_9f2' }],
};
const textOf = (n) => {
  if (n == null || typeof n === 'boolean') return '';
  if (typeof n !== 'object') return String(n);
  if (Array.isArray(n)) return n.map(textOf).join('');
  return textOf(n.props?.children);
};

describe('an imposed rite names its overlord', () => {
  test('the page', () => {
    expect(traditionRowOf(REC, false, null, '', (id) => (id === 'save_9f2' ? 'Oakham' : null)).provenance)
      .toBe('1 change recorded: imposed by Oakham, its overlord');
    expect(traditionRowOf(REC, false, null, '').provenance).toBe('1 change recorded: imposed by its overlord');
  });
  test('the print', () => {
    const text = textOf(Traditions({ settlement: { name: 'Ford', traditions: [REC] }, nameById: { save_9f2: 'Oakham' } }));
    expect(text).toContain('1 change recorded: imposed by Oakham, its overlord');
  });
});
