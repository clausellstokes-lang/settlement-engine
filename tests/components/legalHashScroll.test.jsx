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
});
