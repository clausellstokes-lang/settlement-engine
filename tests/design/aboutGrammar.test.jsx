/**
 * @vitest-environment jsdom
 *
 * tests/design/aboutGrammar.test.jsx — ABOUT IN THE SITE GRAMMAR (SITE-PAGE ABOUT, the seventeenth chair,
 * 2026-12-08; the roadmap's 4.I1 and wave 4; the recipe in docs/chair/2026-12-08/seventeenth/site-ground/STATE.md,
 * "HOW A PAGE TAKES THE GROUND").
 *
 * What a visitor is promised on /about/what-this-is, held on the rendered page:
 *   (a) the page's root is the grammar's: one `.sg`, one sheet, the head the grammar's head
 *       (the small capitals line, the title, the line under it);
 *   (b) its body text stands in the grammar's devices, and nothing in the page's own markup carries a size, a
 *       stripe, a border, a corner, a shadow or a fill of its own (the shared parts it shows are read apart: the
 *       product's Button, the maker's seal, the door's mark, and the drawings, which are the subject's own);
 *   (c) every section stands under the grammar's rule with its heading, and the drawing stands as a plate;
 *   (d) every anchor the page publishes is present, on its section, and lands clear of the header as today;
 *   (e) the view is listed on the wash under its own outline, at the one width of every page (the owner, 2026-12-25).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { ANCHOR_OFFSET } from '../../src/components/theme.js';
import { VIEW_GROUNDS, WASH_NAMES } from '../../src/config/pageBackgrounds.js';

afterEach(cleanup);

const storeState = {
  generateSettlement: vi.fn(), updateConfig: vi.fn(), setWizardMode: vi.fn(), setRandomSliderMode: vi.fn(),
  clearNeighbour: vi.fn(), lastRefusal: null, clearRefusal: vi.fn(),
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

// The page's published anchors, as literals (the public contract; tests/components/aboutSplit.test.jsx holds the
// same list against the manifest). The opening section carries no heading of its own.
const ANCHORS = ['what-this-is', 'who-we-are', 'the-premise', 'how-it-works', 'for-everyone-at-the-table',
  'when-time-passes', 'how-we-compare', 'examine-it'];

// Shared parts the page shows and does not draw: read apart, as they are drawn for every page.
// RE-AIMED 2026-12-26: a button that leads to an address is drawn as a link (primitives/Button.jsx, `href`: "Visit Cnocby"), the site's own button all the same.
const SHARED = 'button, a.sf-btn, svg, .oc-colophon, [data-under-development-mark]';
// A property a page's own markup may not carry in the grammar: a size, a stripe or border, a corner, a shadow, a fill.
const OWN = /^(font-size|border|border-left|border-top|border-bottom|border-right|border-radius|box-shadow|background|background-color|background-image)/;

async function renderAbout() {
  const About = (await import('../../src/components/about/AboutWhatThisIs.jsx')).default;
  return render(<About />);
}

describe('About in the site grammar (SITE-PAGE ABOUT)', () => {
  it('(a) the root is the grammar\'s: one .sg, one sheet, the grammar\'s head', async () => {
    const { container } = await renderAbout();
    const root = container.firstElementChild;
    expect(root.className, 'the page\'s root').toBe('sg');
    const sheets = [...container.querySelectorAll('.sg-sheet')];
    expect(sheets.length, 'one sheet').toBe(1);
    expect(sheets[0].className, 'the one sheet of every page (the narrow one ended, 2026-12-25)').toBe('sg-sheet');
    const head = container.querySelector('.sg-sheet > .sg-head');
    expect(head, 'the grammar\'s head').toBeTruthy();
    // RE-AIMED (the strict pass, unit H, rows 3 to 5): the tab's word, the true title, the deck gone (it described the page).
    expect(head.querySelector('.sg-kicker')?.textContent).toBe('About');
    expect(head.querySelector('h1')?.textContent).toBe('A settlement that can tell you why.');
    expect(head.querySelector('.sg-deck')).toBeNull();
    expect(container.querySelectorAll('h1').length, 'one h1').toBe(1);
  });

  it('(b) the body text stands in the grammar\'s devices, and none of it carries a size, stripe, corner, shadow or fill', async () => {
    const { container } = await renderAbout();
    const sg = container.querySelector('.sg');
    const own = [...sg.querySelectorAll('*')].filter((e) => !e.closest(SHARED));
    expect(own.length, 'the page\'s own markup was read').toBeGreaterThan(40);
    const carrying = own
      .map((e) => [e, [...e.style].filter((p) => OWN.test(p))])
      .filter(([, props]) => props.length)
      .map(([e, props]) => `<${e.tagName.toLowerCase()}> ${props.join(',')}: ${e.textContent.slice(0, 40)}`);
    expect(carrying, 'markup of the page\'s own with a size, a stripe, a corner, a shadow or a fill').toEqual([]);
    const paras = own.filter((e) => e.tagName === 'P');
    expect(paras.length, 'the page\'s paragraphs').toBeGreaterThan(20);
    const loose = paras.filter((p) => !p.closest('.sg-prose, .sg-head, figcaption'))
      .map((p) => p.textContent.slice(0, 50));
    expect(loose, 'a paragraph outside the grammar\'s prose, head or caption').toEqual([]);
  });

  it('(c) each section stands under the grammar\'s rule with its heading; the drawing stands as a plate', async () => {
    const { container } = await renderAbout();
    for (const id of ANCHORS.slice(1)) {
      const s = container.querySelector(`#${id}`);
      expect(s.previousElementSibling?.matches('hr.sg-rule'), `#${id} under the rule`).toBe(true);
      expect(s.classList.contains('sg-prose'), `#${id} in the grammar's prose`).toBe(true);
      expect(s.querySelector(':scope > h2'), `#${id} under its heading`).toBeTruthy();
    }
    const plates = [...container.querySelectorAll('figure.sg-plate')];
    expect(plates.length, 'the loop and one page of a dossier, as plates').toBe(2);
    // the dossier's page is text (howto/AboutDossierPage.jsx), read on its own in tests/ui/aboutTown.test.jsx; the loop is a drawing
    expect(plates.filter((f) => f.classList.contains('sg-dossier')).map((f) => f.closest('section')?.id)).toEqual(['how-it-works']);
    for (const f of plates.filter((x) => !x.classList.contains('sg-dossier'))) {
      expect(f.querySelector('.sg-plate-ring svg[role="img"]'), 'the drawing in the plate\'s ring').toBeTruthy();
      expect(f.querySelector('figcaption')?.textContent.trim().length, 'its caption').toBeGreaterThan(20);
      expect(f.classList.contains('sg-plate--sheet'), 'at desk width the plate spans the sheet (styles/aboutPage.css)').toBe(true);
    }
  });

  it('(d) every anchor the page publishes is present on its section and lands clear of the header', async () => {
    const { container } = await renderAbout();
    for (const id of ANCHORS) {
      const el = container.querySelector(`#${id}`);
      expect(el, `#${id}`).toBeTruthy();
      expect(el.tagName, `#${id} is a section`).toBe('SECTION');
      expect(el.style.scrollMarginTop, `#${id} scroll margin`).toBe(ANCHOR_OFFSET);
    }
  });

  it('(e) the view stands on the wash under its own outline, at the one width of every page', () => {
    expect(WASH_NAMES).toContain('about');
    expect(VIEW_GROUNDS['about-what-this-is']).toEqual({ wash: 'about', width: 'working' }); // one wide paper for every page (the owner, 2026-12-25)
  });
});
