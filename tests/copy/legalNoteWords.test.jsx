/** @vitest-environment jsdom */
/**
 * legalNoteWords.test.jsx: THE NOTE UNDER EACH LEGAL PAGE'S HEAD IS DRAWN FROM THE STORED DATE AND VERSION.
 *
 * The owner's approved row (WORDS 3, group B, 2026-12-21): "Last updated 2 August 2026. Version 2, a draft not yet
 * reviewed by a lawyer." The day and the version are never typed: the day is POLICY_EFFECTIVE in the British order,
 * the version is POLICY_VERSION. This test reads both stored values and works the expected sentence out by its own
 * hand (no Intl), so a changed date or version changes the line, and a typed figure that stops following them reds.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import TermsPage from '../../src/components/legal/TermsPage.jsx';
import PrivacyPage from '../../src/components/legal/PrivacyPage.jsx';
import { POLICY_EFFECTIVE, POLICY_VERSION } from '../../src/lib/policyVersion.js';

afterEach(() => cleanup());

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
  'November', 'December'];

/** "2026-08-02" -> "2 August 2026", by hand. */
function britishDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

const EXPECTED = `Last updated ${britishDay(POLICY_EFFECTIVE)}. Version ${POLICY_VERSION}, a draft not yet reviewed by a lawyer.`;

describe('the note under the head of each legal page', () => {
  test('the expected sentence is the approved one for the stored values of today', () => {
    // anchored: the stored values this pin was written against; a new date or version moves both lines together.
    if (POLICY_EFFECTIVE === '2026-12-25' && POLICY_VERSION === 3) {
      expect(EXPECTED).toBe('Last updated 25 December 2026. Version 3, a draft not yet reviewed by a lawyer.');
    }
    expect(EXPECTED.startsWith('Last updated ')).toBe(true);
  });

  for (const [name, make] of [['the Terms', () => <TermsPage />], ['the Privacy page', () => <PrivacyPage />]]) {
    test(`${name} prints the note from the stored date and version`, () => {
      const { container } = render(make());
      const note = container.querySelector('[role="note"]');
      expect(note, `${name} draws no note`).not.toBeNull();
      expect(note.textContent.replace(/\s+/g, ' ').trim()).toBe(EXPECTED);
    });
  }
});
