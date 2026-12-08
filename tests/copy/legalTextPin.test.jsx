/** @vitest-environment jsdom */
/**
 * legalTextPin.test.jsx — THE LEGAL TEXT, PINNED CHARACTER FOR CHARACTER (REBUILD-GUARD 1, part 3a;
 * the site roadmap's 9.1: "The legal text is pinned to the character"; its 8.3 wave 4: "No word
 * of the legal text changes").
 *
 * The Terms and the Privacy page are rendered and their printed text, one block a line
 * (tests/copy/printedTextPin.js), must equal the pin under tests/copy/pins/ to the character.
 * The pins were taken on the fourth join's wave-0 tip (318729abca). The words builders change
 * the sentences that site-look-research/words/RULED-5.md rules and re-pin in the same commit
 * (PIN_WRITE=1, the helper's header); after them no seat changes a character of either page.
 * A layout change (type, measure, the sheet) moves no character, so it leaves the pin green.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import TermsPage from '../../src/components/legal/TermsPage.jsx';
import PrivacyPage from '../../src/components/legal/PrivacyPage.jsx';
import { firstDifference, printedLines, readOrWritePin } from './printedTextPin.js';

afterEach(() => cleanup());

const PAGES = [
  ['the Terms', 'legal-terms.txt', () => <TermsPage />],
  ['the Privacy page', 'legal-privacy.txt', () => <PrivacyPage />],
];

describe('the legal text is pinned to the character', () => {
  for (const [name, pin, make] of PAGES) {
    test(`${name} prints exactly its pin (${pin})`, () => {
      const { container } = render(make());
      const lines = printedLines(container);
      expect(lines.length, `${name} printed nothing`).toBeGreaterThan(20);
      const actual = `${lines.join('\n')}\n`;
      const { pinned, wrote } = readOrWritePin(pin, actual);
      expect(wrote, `PIN_WRITE=1 rewrote tests/copy/pins/${pin}: unset it and run again to check`).toBe(false);
      expect(pinned, `tests/copy/pins/${pin} is missing`).not.toBeNull();
      expect(actual === pinned, `${name} differs from its pin at ${firstDifference(pinned, actual)}`).toBe(true);
    });
  }
});
