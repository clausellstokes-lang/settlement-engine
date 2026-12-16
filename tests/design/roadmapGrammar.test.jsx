/**
 * @vitest-environment jsdom
 *
 * tests/design/roadmapGrammar.test.jsx — THE ROADMAP IN THE SITE GRAMMAR (SITE-PAGE ABOUT, the seventeenth chair,
 * 2026-12-08; the roadmap's 4.I4 and wave 4; the recipe in docs/chair/2026-12-08/seventeenth/site-ground/STATE.md).
 *
 * What a visitor is promised on /roadmap, held on the rendered page:
 *   (a) the page's root is the grammar's: one `.sg`, the reading sheet, the grammar's head;
 *   (b) its text stands in the grammar's devices, and nothing in the page's own markup carries a size, a stripe, a
 *       border, a corner, a shadow or a fill of its own (the status chip and the product's Button are drawn as they
 *       were, and read apart);
 *   (c) the three states, in the ledger's order, each stand under the grammar's rule as a section, each item its
 *       title with its chip beside it and its line in the prose; the one action is the product's gold button, in the
 *       grammar's action row;
 *   (d) the view is listed on the wash under its own outline, at the reading width.
 * The page has no id and no anchor today, so none is held.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { VIEW_GROUNDS, WASH_NAMES } from '../../src/config/pageBackgrounds.js';
import { orderedRoadmap, ROADMAP_STATUS_LABELS } from '../../src/data/roadmapLedger.js';

afterEach(cleanup);

const CHIP_WORDS = new Set(Object.values(ROADMAP_STATUS_LABELS));
const isChip = (e) => e.tagName === 'SPAN' && CHIP_WORDS.has(e.textContent);
const SHARED = 'button';
const OWN = /^(font-size|border|border-left|border-top|border-bottom|border-right|border-radius|box-shadow|background|background-color|background-image)/;

async function renderRoadmap() {
  const Roadmap = (await import('../../src/components/howto/RoadmapPage.jsx')).default;
  return render(<Roadmap onNavigate={() => {}} />);
}

describe('the Roadmap in the site grammar (SITE-PAGE ABOUT)', () => {
  it('(a) the root is the grammar\'s: one .sg, the reading sheet, the grammar\'s head', async () => {
    const { container } = await renderRoadmap();
    expect(container.firstElementChild.className, 'the page\'s root').toBe('sg');
    const sheets = [...container.querySelectorAll('.sg-sheet')];
    expect(sheets.length, 'one sheet').toBe(1);
    expect(sheets[0].classList.contains('sg-sheet--reading'), 'the reading sheet').toBe(true);
    const head = container.querySelector('.sg-sheet > .sg-head');
    // RE-AIMED (the strict pass, unit H, rows 108 and 109): the tab's word is the heading; the kicker said it twice.
    expect(head?.querySelector('.sg-kicker')).toBeNull();
    expect(head?.querySelector('h1')?.textContent).toBe('Roadmap');
    // PLAIN REST 1 (unit 8): the deck ("What is here now, what we are building, ...") was a sentence about the page
    // in the app's "we", and went; the head is the kicker and the title.
    expect(head?.querySelector('.sg-deck'), 'the head carries no deck').toBeNull();
  });

  it('(b) none of the page\'s own markup carries a size, a stripe, a corner, a shadow or a fill', async () => {
    const { container } = await renderRoadmap();
    const own = [...container.querySelector('.sg').querySelectorAll('*')].filter((e) => !e.closest(SHARED) && !isChip(e));
    expect(own.length, 'the page\'s own markup was read').toBeGreaterThan(20);
    const carrying = own.map((e) => [e, [...e.style].filter((p) => OWN.test(p))]).filter(([, p]) => p.length)
      .map(([e, p]) => `<${e.tagName.toLowerCase()}> ${p.join(',')}: ${e.textContent.slice(0, 40)}`);
    expect(carrying).toEqual([]);
    const loose = own.filter((e) => e.tagName === 'P' && !e.closest('.sg-prose, .sg-head')).map((p) => p.textContent);
    expect(loose, 'a paragraph outside the grammar\'s prose or head').toEqual([]);
  });

  it('(c) each state is a section under the rule, its items titled with their chips; the one gold action', async () => {
    const { container } = await renderRoadmap();
    const entries = orderedRoadmap();
    const states = [...new Set(entries.map((e) => e.status))];
    const sections = [...container.querySelectorAll('.sg-sheet > section.sg-prose')];
    expect(sections.length, 'one section a state').toBe(states.length);
    sections.forEach((s, i) => {
      expect(s.previousElementSibling?.matches('hr.sg-rule'), `state ${states[i]} under the rule`).toBe(true);
      const items = entries.filter((e) => e.status === states[i]);
      const titles = [...s.querySelectorAll('h2')].map((h) => h.textContent);
      expect(titles, `the items of ${states[i]}, in order`).toEqual(items.map((e) => e.title));
      for (const h of s.querySelectorAll('h2')) {
        const chip = h.parentElement.querySelector(':scope > span');
        expect(chip?.textContent, `${h.textContent}: its chip beside it`).toBe(ROADMAP_STATUS_LABELS[states[i]]);
      }
      // The strict pass, unit H, row 110 (T-49 3(k)): every entry headed by its date, from the ledger's own record.
      const dates = [...s.querySelectorAll('time')].map((t) => [t.getAttribute('datetime'), t.textContent]);
      expect(dates, `the dates of ${states[i]}`).toEqual(items.map((e) => [e.date, 'July 20, 2026']));
    });
    const row = container.querySelector('.sg-actions');
    expect(row?.querySelectorAll('button').length, 'one action').toBe(1);
    expect(row.querySelector('button').textContent).toBe('Forge a settlement');
  });

  it('(d) the view stands on the wash under its own outline, at the reading width', () => {
    expect(WASH_NAMES).toContain('roadmap');
    expect(VIEW_GROUNDS.roadmap).toEqual({ wash: 'roadmap', width: 'reading' });
  });
});
