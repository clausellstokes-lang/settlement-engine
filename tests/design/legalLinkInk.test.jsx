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
  // Re-pinned (WORDS 3, group B, 2026-12-21) for the app's own words round the text, the h1 "Terms of service" and the
  // note under the head (legal-terms.txt lines 2 and 4); no sentence of the legal text moved. Before: 18e0c1b4…ba00.
  // Re-pinned (LONG PAGES 3, 2026-12-22) for the whole page's new text, sent to the owner with every changed promise
  // named. Before: 643c8b90…9abd.
  // Re-pinned (the twenty-sixth chair, 2026-12-23) with Privacy's private messages, below. Before: 2991b765…6f52.
  // Re-pinned (the twenty-sixth chair, 2026-12-23) for the same words sent or posted in bulk, and the pause that follows
  // (legal-terms.txt, "What is not allowed"). Before: a35a816f…2bdd.
  // Re-pinned (the words, 2026-12-24): an address is confirmed only where the account is made with one (legal-terms.txt line 9).
  // Before: 1058b075…50e9.
  // Re-pinned (the owner's word, 2026-12-25): the account's file is gone, so the Terms no longer offer it (docs/chair/2026-12-25/account/STATE.md).
  // Before: 33154f64…50d8.
  // Re-pinned (a8befea783, 2026-12-25, the owner's order for short, plain pages): one sentence of the Founder's chair is said shorter, "There is nothing to
  // renew or keep paying for, and no plan that can lapse." (was "There is no renewal, no plan that can lapse, and nothing to keep paying for."). Before: 4a5a23dc…1c41.
  ['Terms', TermsPage, '4d1c884d9462b1e8b42d2d6638e601ddd47e14b5a960cf1972efced2e2bb9a27'],
  // Privacy re-pinned at the fourth join (JOINER 11, 2026-12-08) for EIGHT characters, each a straight apostrophe curled
  // (the chair's ruling (a)); folded to one kind, the pin before and after are equal. Before: 2206269a…8bee.
  // Re-pinned (2026-12-14) for the two sentences the nineteenth chair ruled on a plan that lapses: PLAIN REST 1's
  // (the chair's message of 04:05 UTC) and PLAIN REST 3's ("Export them during that window", N-119 point 4 (c)).
  // Before: bafdeb5d…cc45.
  // Re-pinned (WORDS 3, group B, 2026-12-21) for the h1 "Privacy policy" and the note under the head (legal-privacy.txt
  // lines 2 and 4); no sentence of the legal text moved. Before: e341d1c2…ad69.
  // Re-pinned (LONG PAGES 3, 2026-12-22) for the whole page's new text, sent to the owner with every changed promise
  // named. Before: 30744ac7…8675.
  // Re-pinned (the twenty-sixth chair, 2026-12-23): the sentences the code did not bear out are put right on both pages
  // (the pins in tests/copy/pins/ show each, old beside new). Before: 5215a684…2a70 and, for the Terms, 16a9e5b5…9a10.
  // Re-pinned (the twenty-sixth chair, 2026-12-23) for private messages and the finer usage counts, both ordered by the owner
  // that day: what each keeps and does is said on the page; and for the card of a shared link, which shows the maker's public name,
  // picture and words. Before: 425793ae…a5d9.
  // Re-pinned (the twenty-sixth chair, 2026-12-23) for the count of a shared settlement's views, one a day for each visitor: the
  // page says what note is kept for that day. Before: 04bc128f…77b1.
  // Re-pinned (the twenty-sixth chair, 2026-12-23) for who can write to one, and for the two cases in which staff read a private
  // message (legal-privacy.txt, "Private messages"). Before: 04bc128f…77b1.
  // Re-pinned (the twenty-sixth chair, 2026-12-23) for the ticket that takes the place of the list of reports in the second of
  // the two cases (legal-privacy.txt, "Private messages"). Before: 4ca79b3b…a0c3.
  // Re-pinned (the twenty-sixth chair, 2026-12-23) for the forwarded words a ticket's copy also holds, and for when private messages
  // stop once a deletion is asked for (legal-privacy.txt, "Private messages", "Deleting your account"). Before: a8cb834d…f6f9.
  // The two sets of words joined on one page (JOIN 1, 2026-12-23): neither changed a line of the other's. Before: ba72dfad…5998 and c14a2b55…a4e5.
  // Re-pinned (the owner's word, 2026-12-25): the two researches are on until turned off and never run without an account; a copy comes
  // from Support (docs/chair/2026-12-25/account/STATE.md). Before: 61637020…cc37.
  // Re-pinned the same day for one more sentence: on an account older than version 3 both kinds of research are off. Before: 2597b803…1ef2.
  // Re-pinned the same day: nothing makes or reads the code of a sample settlement any more, so the page says it no more. Before: 1d0227ec…18e1.
  // Re-pinned on the joined copy (2026-12-25): with the sentence on pictures sent to Support, and the two lines on a settlement not saved,
  // and the pictures named where an account is deleted.
  // Re-pinned (a8befea783, the same order): "We deliberately collect little." (was "We collect little, on purpose, and we tell you what."); the list of what is kept follows as before. Before: 5a00e691…ff71.
  ['Privacy', PrivacyPage, '226e847ae282cff5f1deeda0b5734917cabce25ff2805611a8574d64d93ab864'],
];

// jsdom normalises a hex colour to rgb(); compare in that form.
function rgbOf(hex) {
  const probe = document.createElement('span');
  probe.style.color = hex;
  return probe.style.color;
}

/** The page without its row of ways to the sections (nav/JumpTo.jsx, 2026-12-25): buttons, not a word of the legal text. Their words are held
 *  by tests/components/jumpTo.test.jsx. */
const legalText = (container) => {
  const rows = container.querySelectorAll('nav.sg-jump');
  expect(rows.length, 'one row of ways').toBe(1);
  rows[0].remove();
  return container.textContent;
};

describe('P1: links on the legal pages are the body ink, underlined', () => {
  afterEach(() => cleanup());

  for (const [name, Page] of PAGES) {
    it(`${name}: every link draws in the body ink with an underline`, () => {
      const { container } = render(<Page />);
      // the buttons of the row "Jump to" (2026-12-25) are not links in running text: they carry the ink blot's own colours
      const links = [...container.querySelectorAll('a[href]:not(.sg-jump a)')];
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
      const digest = createHash('sha256').update(legalText(container), 'utf8').digest('hex');
      expect(digest).toBe(hash);
    });
  }
});
