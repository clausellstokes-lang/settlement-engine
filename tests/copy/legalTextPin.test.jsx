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
 * The Privacy page has a twin for a build with the check of a person on (lib/humanCheck.js) and one for a build whose
 * server forges (lib/engineRemote.js): they differ from the first pin by one line and by two, held below.
 * A layout change (type, measure, the sheet) moves no character, so it leaves the pin green.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, render } from '@testing-library/react';
import TermsPage from '../../src/components/legal/TermsPage.jsx';
import PrivacyPage from '../../src/components/legal/PrivacyPage.jsx';
import { firstDifference, PIN_DIR, printedLines, readOrWritePin } from './printedTextPin.js';

afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

/** The page without its row of ways to the sections (nav/JumpTo.jsx, 2026-12-25): buttons, not a word of the legal text. Their words are held
 *  by tests/components/jumpTo.test.jsx. */
const legalText = (container) => {
  const rows = container.querySelectorAll('nav.sg-jump');
  expect(rows.length, 'one row of ways').toBe(1);
  rows[0].remove();
  return container;
};

const PAGES = [
  ['the Terms', 'legal-terms.txt', () => <TermsPage />],
  ['the Privacy page', 'legal-privacy.txt', () => <PrivacyPage />],
  ['the Privacy page with the check of a person on', 'legal-privacy-human-check.txt', () => { vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'a-key'); return <PrivacyPage />; }],
  ['the Privacy page with the forge on the server', 'legal-privacy-server-forge.txt', () => { vi.stubEnv('VITE_ENGINE_REMOTE', 'true'); return <PrivacyPage />; }],
];

describe('the legal text is pinned to the character', () => {
  for (const [name, pin, make] of PAGES) {
    test(`${name} prints exactly its pin (${pin})`, () => {
      const { container } = render(make());
      const lines = printedLines(legalText(container));
      expect(lines.length, `${name} printed nothing`).toBeGreaterThan(20);
      const actual = `${lines.join('\n')}\n`;
      const { pinned, wrote } = readOrWritePin(pin, actual);
      expect(wrote, `PIN_WRITE=1 rewrote tests/copy/pins/${pin}: unset it and run again to check`).toBe(false);
      expect(pinned, `tests/copy/pins/${pin} is missing`).not.toBeNull();
      expect(actual === pinned, `${name} differs from its pin at ${firstDifference(pinned, actual)}`).toBe(true);
    });
  }

  test('the check adds one line to the Privacy page and changes no other', () => {
    const [off, on] = ['legal-privacy.txt', 'legal-privacy-human-check.txt'].map((pin) => readFileSync(join(PIN_DIR, pin), 'utf8').split('\n'));
    const added = on.filter((line) => !off.includes(line));
    expect(added).toEqual(['Cloudflare checks that a person, not a program, is signing up, signing in, asking for a sign-in or reset link, or confirming a password. When such a form opens, your browser contacts Cloudflare, which receives your IP address and technical details about your browser.']);
    expect(on.filter((line) => line !== added[0])).toEqual(off);
  });

  test('the forge on the server adds two lines to the Privacy page and changes no other', () => {
    const [off, on] = ['legal-privacy.txt', 'legal-privacy-server-forge.txt'].map((pin) => readFileSync(join(PIN_DIR, pin), 'utf8').split('\n'));
    const added = on.filter((line) => !off.includes(line));
    expect(added.map((line) => line.split('. ')[0])).toEqual([
      'Settlements are forged on our server',
      'Our server’s own record of each forging, regeneration and change worked out there is separate as well, and nothing here stops it',
    ]);
    expect(on.filter((line) => !added.includes(line))).toEqual(off);
  });
});
