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
  ['Terms', TermsPage, '5167421c5485af9f1efd8ba58178a793d270da1fdf8b6fff5ff527ccf776ce48'],
  ['Privacy', PrivacyPage, '22b8bb9037f9cdcf72837373d344a1ca0bfdca0388be999193eaf0ffbc38d834'],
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
