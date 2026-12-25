/**
 * @vitest-environment jsdom
 *
 * tests/design/roadmapGrammar.test.jsx — THE ROADMAP IN THE SITE GRAMMAR (SITE-PAGE ABOUT, the seventeenth chair,
 * 2026-12-08; the roadmap's 4.I4 and wave 4; the recipe in docs/chair/2026-12-08/seventeenth/site-ground/STATE.md).
 *
 * What a visitor is promised on /roadmap, held on the rendered page:
 *   (a) the page's root is the grammar's: one `.sg`, one sheet, the grammar's head and the row of ways;
 *   (b) its text stands in the grammar's devices, and nothing in the page's own markup carries a size, a stripe, a
 *       border, a corner, a shadow or a fill of its own (the status chip and the product's Button are drawn as they
 *       were, and read apart);
 *   (c) the states, in the ledger's order, each stand under the grammar's rule as a section headed by the state's word,
 *       each item its title and its line in the prose; the row "Jump to" leads to each state (the owner, 2026-12-25);
 *       the one action is the product's gold button, in the grammar's action row;
 *   (d) the view is listed on the wash under its own outline, at the one width of every page.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { VIEW_GROUNDS, WASH_NAMES } from '../../src/config/pageBackgrounds.js';
import { ANCHOR_OFFSET } from '../../src/components/theme.js';
import { orderedRoadmap, ROADMAP_STATUS_LABELS } from '../../src/data/roadmapLedger.js';

afterEach(cleanup);

const SHARED = 'button';
const OWN = /^(font-size|border|border-left|border-top|border-bottom|border-right|border-radius|box-shadow|background|background-color|background-image)/;

async function renderRoadmap() {
  const Roadmap = (await import('../../src/components/howto/RoadmapPage.jsx')).default;
  return render(<Roadmap onNavigate={() => {}} />);
}

describe('the Roadmap in the site grammar (SITE-PAGE ABOUT)', () => {
  it('(a) the root is the grammar\'s: one .sg, one sheet, the grammar\'s head', async () => {
    const { container } = await renderRoadmap();
    expect(container.firstElementChild.className, 'the page\'s root').toBe('sg');
    const sheets = [...container.querySelectorAll('.sg-sheet')];
    expect(sheets.length, 'one sheet').toBe(1);
    expect(sheets[0].className, 'the one sheet of every page (the narrow one ended, 2026-12-25)').toBe('sg-sheet');
    const head = container.querySelector('.sg-sheet > .sg-head');
    // RE-AIMED (the strict pass, unit H, rows 108 and 109): the tab's word is the heading; the kicker said it twice.
    expect(head?.querySelector('.sg-kicker')).toBeNull();
    expect(head?.querySelector('h1')?.textContent).toBe('Roadmap');
    // PLAIN REST 1 (unit 8): the deck ("What is here now, what we are building, ...") was a sentence about the page
    // in the app's "we", and went. RE-AIMED (the long pages, the owner's words of 21:55 UTC on 2026-12-21): the head carries
    // the approved line on how to read the page, which speaks of no one.
    expect(head?.querySelector('.sg-deck')?.textContent).toBe('What is here today, what opens at launch with purchases, what is being built and, marked “Exploring”, what is only a thought. What is still to come has no date.');
  });

  it('(b) none of the page\'s own markup carries a size, a stripe, a corner, a shadow or a fill', async () => {
    const { container } = await renderRoadmap();
    const own = [...container.querySelector('.sg').querySelectorAll('*')].filter((e) => !e.closest(SHARED));
    expect(own.length, 'the page\'s own markup was read').toBeGreaterThan(20);
    const carrying = own.map((e) => [e, [...e.style].filter((p) => OWN.test(p))]).filter(([, p]) => p.length)
      .map(([e, p]) => `<${e.tagName.toLowerCase()}> ${p.join(',')}: ${e.textContent.slice(0, 40)}`);
    expect(carrying).toEqual([]);
    const loose = own.filter((e) => e.tagName === 'P' && !e.closest('.sg-prose, .sg-head')).map((p) => p.textContent);
    expect(loose, 'a paragraph outside the grammar\'s prose or head').toEqual([]);
  });

  it('(c) each state is a section under the rule and its word, its items titled under it, the row leading to each; the one gold action', async () => {
    const { container } = await renderRoadmap();
    const entries = orderedRoadmap();
    const states = [...new Set(entries.map((e) => e.status))];
    const sections = [...container.querySelectorAll('.sg-sheet > section.sg-prose')];
    expect(sections.length, 'one section a state').toBe(states.length);
    sections.forEach((s, i) => {
      expect(s.previousElementSibling?.matches('hr.sg-rule'), `state ${states[i]} under the rule`).toBe(true);
      const items = entries.filter((e) => e.status === states[i]);
      // RE-AIMED (the owner, 2026-12-25: a row of ways to each section): the state's word heads its items, once, and is what the row leads to.
      expect([...s.querySelectorAll('h2')].map((h) => h.textContent), `${states[i]}: its word heads it`).toEqual([ROADMAP_STATUS_LABELS[states[i]]]);
      expect(s.firstElementChild.tagName).toBe('H2');
      const titles = [...s.querySelectorAll('h3')].map((h) => h.textContent);
      expect(titles, `the items of ${states[i]}, in order`).toEqual(items.map((e) => e.title));
      expect([s.id, s.style.scrollMarginTop]).toEqual([states[i], ANCHOR_OFFSET]);
    });
    const ways = [...container.querySelectorAll('.sg-head + nav.sg-jump a')];
    expect(ways.map((a) => [a.getAttribute('href'), a.textContent])).toEqual(states.map((s) => [`#${s}`, ROADMAP_STATUS_LABELS[s]]));
    const row = container.querySelector('.sg-actions');
    expect(row?.querySelectorAll('button').length, 'one action').toBe(1);
    expect(row.querySelector('button').textContent).toBe('Forge a settlement');
  });

  it('(d) the view stands on the wash under its own outline, at the one width of every page', () => {
    expect(WASH_NAMES).toContain('roadmap');
    expect(VIEW_GROUNDS.roadmap).toEqual({ wash: 'roadmap', width: 'working' }); // one wide paper for every page (the owner, 2026-12-25)
  });
});
