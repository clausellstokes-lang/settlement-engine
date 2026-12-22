/** @vitest-environment jsdom */
/**
 * legalHashScroll.test.jsx: A LINK TO A PART OF A LEGAL PAGE LANDS ON THAT PART (LONG PAGES 3, 2026-12-22).
 *
 * The Guide and the Terms open the Privacy policy at one of its parts (/privacy#privacy-lapse). The browser looks for
 * the part before React has drawn it, so LegalPage.jsx brings the reader there itself, for both pages.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import TermsPage from '../../src/components/legal/TermsPage.jsx';
import PrivacyPage from '../../src/components/legal/PrivacyPage.jsx';

let landedOn;
let original;
beforeEach(() => {
  landedOn = [];
  original = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = vi.fn(function scrolled() { landedOn.push(this.id); });
});
afterEach(() => {
  cleanup();
  Element.prototype.scrollIntoView = original;
  window.history.replaceState(null, '', '/');
});

describe('a link to a part of a legal page lands on that part', () => {
  test.each([
    ['/terms', 'terms-founder', TermsPage],
    ['/privacy', 'privacy-messages', PrivacyPage],
  ])('%s#%s', async (path, id, Page) => {
    window.history.replaceState(null, '', `${path}#${id}`);
    render(<Page />);
    await waitFor(() => expect(landedOn).toEqual([id]));
  });

  describe('the page grows when its letters arrive', () => {
    let arrive;
    beforeEach(() => {
      Object.defineProperty(document, 'fonts', { configurable: true, value: { ready: new Promise((r) => { arrive = r; }) } });
      window.history.replaceState(null, '', '/privacy#privacy-deletion');
      window.scrollY = 500;
    });
    afterEach(() => { delete document.fonts; window.scrollY = 0; });

    test('it lands once more on the part', async () => {
      render(<PrivacyPage />);
      await waitFor(() => expect(landedOn).toEqual(['privacy-deletion']));
      arrive();
      await waitFor(() => expect(landedOn).toEqual(['privacy-deletion', 'privacy-deletion']));
    });

    test('a reader who has moved on since is left where they are', async () => {
      render(<PrivacyPage />);
      await waitFor(() => expect(landedOn).toEqual(['privacy-deletion']));
      window.scrollY = 900;
      arrive();
      await new Promise((r) => { setTimeout(r, 20); });
      expect(landedOn).toEqual(['privacy-deletion']);
    });
  });
});
