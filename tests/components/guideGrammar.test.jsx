/** @vitest-environment jsdom */
/**
 * tests/components/guideGrammar.test.jsx — SITE-PAGE GUIDE (the seventeenth chair's rebuild, wave 4):
 * the Guide (/about/guide, components/HowToUse.jsx) is composed in the site grammar
 * (src/styles/siteGrammar.css, under `.sg`), as a visitor gets it (the `handbookVoice` flag at its shipped default).
 *
 * THREE ARMS, the start file's promise:
 *   1. THE ROOT IS THE GRAMMAR'S: `.sg > .sg-sheet`, its head `.sg-head` holding the one h1.
 *   2. THE BODY STANDS IN THE GRAMMAR'S DEVICES: no element of the page carries a size, a stripe (a border),
 *      a corner, a shadow or a fill of its own. Left out: the shared primitives the page uses as they are
 *      (the product's Button, the closed-door mark).
 *   3. EVERY ANCHOR RESOLVES: each of the parts is a `section` with its id from the mapping manifest,
 *      its h2 the part's name and today's scroll margin; the index at the head links each by `#id`, the
 *      link's text the part's name or its true shorter one.
 * Red on the base (954738e697: the page was a Page/PageHeader frame with inline sizes, stripes and fills, and its
 * menu links carried the part's line inside), green at the tip.
 *
 *   4. THE QUESTIONS SET OPEN (the seventeenth chair's ruling 2): in the FAQ part each question is an h3 and its
 *      answer the paragraph after it, nothing folded; the Guide's keys are the Account FAQ's copy keys in their
 *      order, and each question and answer is, to the character, what the Account page's FAQ prints for that key.
 *      Red on the base (the questions were the Account FAQ's folds, no h3), green at the tip.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const storeState = { auth: { tier: 'anon' } };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import HowToUse from '../../src/components/HowToUse.jsx';
import AccountFAQ from '../../src/components/account/AccountFAQ.jsx';
import { tx } from '../../src/copy/index.js';
import { fireEvent } from '@testing-library/react';
import { unitsForView, publishedUnitsForView, ABOUT_GUIDE_VIEW } from '../../src/lib/aboutMapping.js';
import { ANCHOR_OFFSET } from '../../src/components/theme.js';

afterEach(cleanup);

/** The style properties a body element may not carry of its own (size, stripe, corner, shadow, fill). */
const OWN = ['fontSize', 'border', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft', 'borderWidth',
  'borderLeftWidth', 'borderTopWidth', 'borderRadius', 'boxShadow', 'background', 'backgroundColor', 'backgroundImage'];
const SHARED = 'button, [data-under-development-mark]';

describe('the Guide in the site grammar', () => {
  test('arm 1: the root is the grammar\'s, one sheet, its head holding the one h1', () => {
    const { container } = render(<HowToUse />);
    const root = container.firstElementChild;
    expect(root?.className, 'the page root').toBe('sg');
    const sheet = root.firstElementChild;
    expect(sheet?.className, 'the sheet').toBe('sg-sheet'); // the one sheet of every page (the narrow one ended, 2026-12-25)
    const h1s = container.querySelectorAll('h1');
    expect(h1s.length).toBe(1);
    expect(h1s[0].parentElement.className).toBe('sg-head');
    expect(h1s[0].textContent).toBe('Guide');
  });

  test('arm 2: no element carries a size, a stripe, a corner, a shadow or a fill of its own', () => {
    const { container } = render(<HowToUse />);
    const all = [...container.querySelectorAll('*')].filter((el) => !el.closest(SHARED));
    expect(all.length, 'the page rendered nothing to read').toBeGreaterThan(200);
    const offenders = [];
    for (const el of all) {
      for (const k of OWN) {
        if (el.style?.[k]) offenders.push(`<${el.tagName.toLowerCase()}> ${k}: ${el.style[k]} "${(el.textContent || '').slice(0, 40)}"`);
      }
    }
    expect(offenders, offenders.slice(0, 12).join('\n')).toEqual([]);
  });

  test('arm 3: each part is a section with its id, its h2 and its scroll margin; the index links each', () => {
    const { container } = render(<HowToUse />);
    const units = unitsForView(ABOUT_GUIDE_VIEW);
    expect(units.map((u) => u.anchor)).toEqual(['quick-start', 'read-a-dossier', 'change-a-settlement', 'power-user',
      'keep-your-settlements', 'share-a-settlement', 'at-the-table', 'the-living-world', 'reference', 'faq']);
    // PLAIN LAST 3 (the chair's ruling (iii)): the page draws the published anchors, read from the doors' record.
    for (const u of publishedUnitsForView(ABOUT_GUIDE_VIEW)) {
      const s = container.querySelector(`#${u.anchor}`);
      expect(s?.tagName, `#${u.anchor}`).toBe('SECTION');
      expect(s.querySelector('h2')?.textContent, `#${u.anchor} heading`).toBe(u.heading);
      expect(s.style.scrollMarginTop, `#${u.anchor} scroll margin`).toBe(ANCHOR_OFFSET);
      const links = [...container.querySelectorAll(`.sg-sheet nav a[href="#${u.anchor}"]`)];
      // STRICT I 1: the link's whole text is the section's name alone (aboutSplit pins no second line). RE-AIMED (2026-12-25): on its
      // button a name of more than three words is the manifest's `short`.
      expect(links.map((a) => a.textContent), `the index link to #${u.anchor}`).toEqual([u.short || u.heading]);
    }
  });

  test('arm 4: the plans\' questions have left the Guide; its section points to Pricing; the Account still prints them', () => {
    // STRICT I 1 (the strict pass, 2026-12-16; the unit's file, item (d)): the plans' questions and the account of why the
    // thing works are another page's work and leave the Guide, not moved by it. The arm that held the Guide's questions
    // equal to the Account's moved with them: the Guide prints none of the Account FAQ's questions, its section (the
    // old address #faq kept) points to Pricing, and the Account page still prints every key, folded as before.
    const keys = Object.keys(tx('accountFaq'));
    expect(keys.length, 'the Account FAQ has questions to look for').toBeGreaterThan(0);
    const acct = render(<AccountFAQ />);
    expect(acct.container.querySelectorAll('button[aria-expanded]').length, 'the Account still prints each question').toBe(keys.length);
    acct.unmount();
    const { container } = render(<HowToUse />);
    const faq = container.querySelector('#faq');
    expect(faq.querySelectorAll('details, button[aria-expanded]').length, 'nothing folded').toBe(0);
    expect(faq.querySelector('a[href="/pricing"]')?.textContent).toBe('Pricing');
    for (const k of keys) {
      expectAbsentWithAnchor(container.textContent, tx('accountFaq')[k].q, 'answers the common questions', `the Guide, question ${k}`);
    }
    expect(faq.querySelectorAll('h3').length).toBe(0);
  });
});
