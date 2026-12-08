/** @vitest-environment jsdom */
/**
 * tests/design/legalLinkInk.test.jsx — P1 of the sixteenth chair's site defects
 * (section C): the links on Terms and Privacy are the body's ink, underlined, as
 * the house sets a link in running text. Before the cure they carried no colour of
 * their own and drew in the browser's own blue (rgb(0, 0, 238)) on the painted
 * ground, measured at /terms and /privacy, 1440 wide, signed out.
 *
 * THE LEGAL TEXT DOES NOT MOVE: the second arm hashes the whole rendered text of
 * each page. The two hashes were taken on the cure's parent (fcc2894a's text,
 * unchanged at 7479022403), so a cure that changed one character reds here. A later
 * change to the legal text itself is the owner's and its reviewer's, and moves
 * these hashes in its own commit.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { createHash } from 'node:crypto';

import TermsPage from '../../src/components/legal/TermsPage.jsx';
import PrivacyPage from '../../src/components/legal/PrivacyPage.jsx';
import { BODY } from '../../src/components/theme.js';

const PAGES = [
  // Re-pinned with RULED-5's sentences (Terms T2, T4, L1, L5; Privacy P6, P12, L7h), in the
  // same commit as the words (COMMON-WORDS-BUILD point 7). Before: Terms 5167421c…ce48,
  // Privacy 22b8bb90…d834. Terms re-pinned at the fourth join (JOINER 11, 2026-12-08) for ONE character, the chair's
  // apostrophe rule (one kind on the legal pages, the curly one): "within your plan's limits" -> "plan’s". Before: c2851136…ba53.
  ['Terms', TermsPage, '18e0c1b46f904e5c47798b60c825a04ddcee18ebaac230385ed91192ccf9ba00'],
  ['Privacy', PrivacyPage, '2206269a845ed3ff2b444eadc653ec5061855fc1cd02f9d0ecc55cda767c8bee'],
];

// jsdom normalises a hex colour to rgb(); compare in that form.
function rgbOf(hex) {
  const probe = document.createElement('span');
  probe.style.color = hex;
  return probe.style.color;
}

describe('P1: links on the legal pages are the body ink, underlined', () => {
  afterEach(() => cleanup());

  for (const [name, Page] of PAGES) {
    it(`${name}: every link draws in the body ink with an underline`, () => {
      const { container } = render(<Page />);
      const links = [...container.querySelectorAll('a[href]')];
      expect(links.length).toBeGreaterThan(0);
      for (const a of links) {
        expect(a.style.color, a.textContent).toBe(rgbOf(BODY));
        expect(a.style.textDecorationLine || a.style.textDecoration, a.textContent).toMatch(/underline/);
      }
    });
  }

  for (const [name, Page, hash] of PAGES) {
    it(`${name}: not one character of the legal text changes`, () => {
      const { container } = render(<Page />);
      const digest = createHash('sha256').update(container.textContent, 'utf8').digest('hex');
      expect(digest).toBe(hash);
    });
  }
});
