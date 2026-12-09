/** @vitest-environment jsdom */
/**
 * tests/components/guideGrammar.test.jsx — SITE-PAGE GUIDE (the seventeenth chair's rebuild, wave 4):
 * the Guide (/about/guide, components/HowToUse.jsx) is composed in the site grammar
 * (src/styles/siteGrammar.css, under `.sg`), as a visitor gets it (the `handbookVoice` flag at its shipped default).
 *
 * THREE ARMS, the start file's promise:
 *   1. THE ROOT IS THE GRAMMAR'S: `.sg > .sg-sheet.sg-sheet--reading`, its head `.sg-head` holding the one h1.
 *   2. THE BODY STANDS IN THE GRAMMAR'S DEVICES: no element of the page carries a size, a stripe (a border),
 *      a corner, a shadow or a fill of its own. Left out: the shared primitives the page uses as they are
 *      (the product's Button, the closed-door mark).
 *   3. EVERY ANCHOR RESOLVES: each of the five parts is a `section` with its id from the mapping manifest,
 *      its h2 the part's name and today's scroll margin; the index at the head links each by `#id`, the
 *      link's first line the part's name.
 * Red on the base (954738e697: the page was a Page/PageHeader frame with inline sizes, stripes and fills, and its
 * menu links carried the part's line inside), green at the tip.
 *
 *   4. THE QUESTIONS SET OPEN (the seventeenth chair's ruling 2): in the FAQ part each question is an h3 and its
 *      answer the paragraph after it, nothing folded; the Guide's keys are the Account FAQ's copy keys in their
 *      order, and each question and answer is, to the character, what the Account page's FAQ prints for that key.
 *      Red on the base (the questions were the Account FAQ's folds, no h3), green at the tip.
 *
 *   5. THE REFERENCE'S EIGHT COMPENDIUM LINKS ARE EACH THE WHOLE ROW (finding G-1, the chair's guarantee): each is
 *      spoken as its label and its line, takes a click anywhere on the row and keeps its address. Here: the link's
 *      accessible name is the label then the line (as before the rebuild, 25593112d), its href `/compendium?tab=`
 *      its key, and it is the row's only content (the item's one child, its words all the item's words). The row's
 *      BOX as the link's box is a browser's reading: the lane's probe (STATE, SITE-PAGE GUIDE 5) measures it.
 *      Red on the join 4945e4495 (the link was the label alone, the line beside it), green at the tip.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, within } from '@testing-library/react';

const storeState = { auth: { tier: 'anon' } };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

import HowToUse, * as GuideModule from '../../src/components/HowToUse.jsx';
import AccountFAQ from '../../src/components/account/AccountFAQ.jsx';
import { tx } from '../../src/copy/index.js';
import { fireEvent } from '@testing-library/react';
import { unitsForView, ABOUT_GUIDE_VIEW } from '../../src/lib/aboutMapping.js';
import { ANCHOR_OFFSET } from '../../src/components/theme.js';

afterEach(cleanup);

/** The style properties a body element may not carry of its own (size, stripe, corner, shadow, fill). */
const OWN = ['fontSize', 'border', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft', 'borderWidth',
  'borderLeftWidth', 'borderTopWidth', 'borderRadius', 'boxShadow', 'background', 'backgroundColor', 'backgroundImage'];
const SHARED = 'button, [data-under-development-mark]';

describe('the Guide in the site grammar', () => {
  test('arm 1: the root is the grammar\'s, a reading sheet, its head holding the one h1', () => {
    const { container } = render(<HowToUse />);
    const root = container.firstElementChild;
    expect(root?.className, 'the page root').toBe('sg');
    const sheet = root.firstElementChild;
    expect(sheet?.className, 'the sheet').toBe('sg-sheet sg-sheet--reading');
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
    expect(units.map((u) => u.anchor)).toEqual(['quick-start', 'power-user', 'the-living-world', 'reference', 'faq']);
    for (const u of units) {
      const s = container.querySelector(`#${u.anchor}`);
      expect(s?.tagName, `#${u.anchor}`).toBe('SECTION');
      expect(s.querySelector('h2')?.textContent, `#${u.anchor} heading`).toBe(u.heading);
      expect(s.style.scrollMarginTop, `#${u.anchor} scroll margin`).toBe(ANCHOR_OFFSET);
      const links = [...container.querySelectorAll(`.sg-sheet nav a[href="#${u.anchor}"]`)];
      expect(links.map((a) => a.firstElementChild?.textContent), `the index link to #${u.anchor}`).toEqual([u.heading]);
    }
  });

  test('arm 4: the questions are set open, each an h3 over its answer, the Account FAQ\'s keys and sentences', () => {
    const keys = GuideModule.GUIDE_FAQ_KEYS;
    expect(keys, 'the Guide reads the Account FAQ\'s copy keys, in their order').toEqual(Object.keys(tx('accountFaq')));
    // What the Account page prints for each key: its folds' titles, then each answer once opened.
    const acct = render(<AccountFAQ />);
    const folds = [...acct.container.querySelectorAll('button[aria-expanded]')];
    expect(folds.length).toBe(keys.length);
    const want = folds.map((b) => {
      const shown = b.cloneNode(true);
      shown.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());   // the fold's caret, not a word
      const q = shown.textContent.trim();
      fireEvent.click(b);
      const panel = acct.container.querySelector(`#${b.getAttribute('aria-controls')}`);
      return [q, panel.textContent.trim()];
    });
    acct.unmount();
    const { container } = render(<HowToUse />);
    const faq = container.querySelector('#faq');
    expect(faq.querySelectorAll('details, button[aria-expanded]').length, 'nothing folded').toBe(0);
    const got = [...faq.querySelectorAll('h3')].map((h) => [h.textContent, h.nextElementSibling?.tagName === 'P' ? h.nextElementSibling.textContent : null]);
    expect(got).toEqual(want);
  });

  test('arm 5: each of the Reference\'s eight Compendium links is the whole row, spoken as its label and its line', () => {
    const { container } = render(<HowToUse />);
    const want = [
      ['tiers', 'Tiers & Routes', 'Size tiers, trade routes, and what each unlocks.'],
      ['economy', 'Economy', 'Exports, imports, prosperity, and supply chains.'],
      ['power', 'Powers', 'Government types, blocs of powers, and legitimacy.'],
      ['arcane', 'Magic & Religion', 'Arcane institutions, deities, and faith systems.'],
      ['living', 'Living World', 'The simulation verbs, dials, and how a region moves.'],
      ['stress', 'Stress', 'Stressors, severity, and how compound conditions read.'],
      ['neighbour', 'Neighbour System', 'Relationship types and their mechanical effects.'],
      ['institutions', 'Institutions', 'The full institution catalog and what each provides.'],
    ];
    const ref = container.querySelector('#reference');
    for (const [tab, label, line] of want) {
      const link = within(ref).getByRole('link', { name: `${label}${line}` });
      expect(link.getAttribute('href'), label).toBe(`/compendium?tab=${tab}`);
      const row = link.parentElement;
      expect(row.tagName, `${label}: the link's row`).toBe('LI');
      expect(row.children.length, `${label}: the link is the row's one child`).toBe(1);
      expect(row.textContent, `${label}: the row's words are the link's`).toBe(link.textContent);
      expect(link.firstElementChild?.textContent, `${label}: the label first`).toBe(label);
    }
    expect(ref.querySelectorAll('a[href^="/compendium?tab="]').length, 'eight, no more').toBe(8);
  });
});
