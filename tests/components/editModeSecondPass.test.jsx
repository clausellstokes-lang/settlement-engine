/** @vitest-environment jsdom */
/**
 * tests/components/editModeSecondPass.test.jsx: EDIT MODE'S CURES OF THE SECOND PASS (NEW WORDS 16, sheet 10): the field
 * opens with the words the page prints (row 1210, three kinds), the limit is said once reached (row 1209) and a paragraph
 * stands on its own (row 1212).
 */
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { partFields, cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { partWordsShown } from '../../src/domain/editKit/partWordsShown.js';
import { SCARCITY_STORED_LIVE } from '../../src/domain/display/tensionDescriptionShown.js';
import EditingField, { MAX_VISIBLE } from '../../src/components/editKit/EditingField.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(cleanup);

const tension = { type: 'resource_scarcity', description: SCARCITY_STORED_LIVE };
const tie = { id: 'r1', npc1Id: 'a', npc2Id: 'b', npc1Name: 'Asha', npc2Name: 'Kavya', type: 'mentor', description: "The senior abbess made Kavya Varma's career, and rarely says so.", tension: 'The abbot owes the abbess a favour.' };
const town = {
  config: { culture: 'south_asian' },
  arrivalScene: 'The road climbs. A stone cathedral stands on the high ground.',
  resourceAnalysis: { imports: { critical: ['stone'], reasons: { stone: 'The terrain cannot produce this locally' } } },
  history: { currentTensions: [tension] },
  relationships: [tie],
};

/** Each field of a part, as the editing page opens it. */
const opened = (address) => partFields(town, address).map((f) => [f.words, partWordsShown(town, address, f.field, f.words)]);

describe('row 1210: the field opens with the very words the page prints', () => {
  test('a tension', () => {
    const [[stored, shown]] = opened(cardPartAddress('tension', tension));
    expect(stored).toBe(SCARCITY_STORED_LIVE);
    expect(shown).toContain('A critical resource, stone,');
  });
  test('a tie, in a town of the five', () => {
    for (const [stored, shown] of opened(cardPartAddress('relationship', tie))) {
      expect(stored).toMatch(/abbess/);
      expect(shown).toMatch(/Kavya|favour/);
      expect(shown).not.toMatch(/abbess|abbot/); // anchored: the same words are found to keep the tie's own "Kavya" or "favour" on the line above
    }
  });
  test('the arrival scene, in a town of the five', () => {
    const [[stored, shown]] = opened('part:overview.arrival');
    expect(stored).toContain('cathedral');
    expect(shown).toContain('The road climbs.');
    expectAbsentWithAnchor(shown, 'cathedral', 'The road climbs.');
  });
});

describe('row 1209: the limit is said once it is reached', () => {
  const line = 'The limit is 4,000 characters. Anything past it is cut.';
  const field = (html) => render(<EditingField id="f" name="Description" seed={0} maker={false} onChange={() => {}} onFocus={() => {}} onPutBack={() => {}}
    state={{ html, font: 'lora', size: 'body', ink: 'ink' }} />);
  test('under the limit nothing is said; at it, the line', () => {
    field('x'.repeat(MAX_VISIBLE - 1));
    expect(screen.queryByText(line)).toBeNull();
    const box = screen.getByRole('textbox');
    box.textContent = 'x'.repeat(MAX_VISIBLE + 5);
    fireEvent.input(box);
    expect(screen.getByText(line)).toBeTruthy();
  });
});

describe('row 1212: every paragraph keeps a line of its own', () => {
  test('the second paragraph is a block; a single one stays in its line', () => {
    const style = document.createElement('style');
    style.textContent = readFileSync('src/styles/editKit.css', 'utf8').replace(/@container[\s\S]*?\n}\n/g, '');
    document.head.append(style);
    const { container } = render(<span className="ek-words" dangerouslySetInnerHTML={{ __html: '<p>on the river road.</p><p>Its bridge is contested.</p>' }} />);
    const [first, second] = container.querySelectorAll('p');
    expect(getComputedStyle(first).display).toBe('inline');
    expect(getComputedStyle(second).display).toBe('block');
    style.remove();
  });
});
