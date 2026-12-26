/**
 * @vitest-environment node
 *
 * A NAME AND THE MARK BEHIND IT ARE ONE WORD IN PRINT. Between two pieces of a line the renderer may end the line, and it sets a hyphen
 * there: "Birth assistance-" and, on the next line, ": Experienced midwifery". So the print's one door for text gives the mark to the
 * name before it and joins pieces that touch, and the rule for hyphens hands on two spaces as two, not as the middle of a word.
 */
import { describe, expect, test } from 'vitest';
import { Font } from '@react-pdf/renderer';
import { printedChildren, Text } from '../../src/pdf/primitives/PrintText.jsx';
import '../../src/pdf/theme.js';

/** The words of a line's pieces, an element's own in brackets. @param {any} children @returns {string[]} */
const pieces = (children) => printedChildren(children).map((c) => (typeof c === 'object' ? `[${[].concat(c.props.children).join('')}]` : String(c)));

describe('a name and the mark behind it', () => {
  test('the mark goes to the name in its own face', () => {
    expect(pieces([<Text key="n">Birth assistance</Text>, ': Experienced midwifery.'])).toEqual(['[Birth assistance:]', ' Experienced midwifery.']);
    expect(pieces([<Text key="n">Quality certification</Text>, '.'])).toEqual(['[Quality certification.]']);
  });
  test('pieces that touch are one, pieces with a space between them stay as they were', () => {
    expect(pieces(['Harbour', ', the ', 'warden'])).toEqual(['Harbour, the ', 'warden']);
    expect(pieces(['Held under ', 'nobody', '.'])).toEqual(['Held under ', 'nobody.']);
  });
  test('no line may end between two spaces with a hyphen', () => {
    const rule = Font.getHyphenationCallback();
    expect(rule('  ')).toEqual([' ', ' ']);
    expect(rule('granary')).toEqual(['granary']);
  });
});
