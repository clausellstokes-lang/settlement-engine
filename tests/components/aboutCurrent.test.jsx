/** @vitest-environment jsdom */
/**
 * tests/components/aboutCurrent.test.jsx — ABOUT-CURRENT (2026-11-10): the Practical
 * Guide's lists hold to the product's own registries.
 *
 * THE OWNER (2026-11-10): "What are your thoughts on the about page? Can you update it
 * so that it's current?" The Guide had kept the header's old seat names (Settlements,
 * World Map, ten times "Settlements tab") and a flat thirteen-tab list after the
 * dossier regrouped its tabs. These pins bind each list to the source the product
 * renders from, so the Guide cannot fall behind again silently:
 *   1. the Guide keeps no second list of the header's seats, and names the Library as the header does;
 *   2. the dossier tab list is OutputContainer.jsx :: TAB_GROUPS, both directions, with
 *      each label the dossier's own;
 *   3. the sharing section names only controls the Sharing page's own copy prints.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { NAV } from '../../src/lib/routes.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import HowToUse, { DOSSIER_TAB_GROUPS, GUIDE_CONTROLS } from '../../src/components/HowToUse.jsx';
import { TAB_GROUPS } from '../../src/components/OutputContainer.jsx';
import { printedGroupingOf, storedGroupingOfPrinted } from '../../src/data/categoryVocabulary.js';

afterEach(cleanup);

// The page's FAQ and the living-world rungs read a few store selectors; the same
// minimal anon mock tests/components/aboutSplit.test.jsx uses.
const storeState = { auth: { tier: 'anon' } };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

const read = (p) => readFileSync(resolve(process.cwd(), p), 'utf-8');

describe('ABOUT-CURRENT — the Navigation list left the Guide', () => {
  // RE-AIMED (THE LONG PAGES (the owner's words of 21:55 UTC on 2026-12-21)): "Find each page" left the Guide, whose sections each say where to press; its export left with it.
  it('the Guide keeps no list of the header seats, neither in its source nor on its page', () => {
    const src = read('src/components/HowToUse.jsx');
    expectAbsentWithAnchor(src, 'NAV_DESCRIPTIONS', 'DOSSIER_TAB_GROUPS', 'Guide source');
    const { container } = render(<HowToUse />);
    const h3s = [...container.querySelectorAll('h3')].map((h) => h.textContent);
    expectAbsentWithAnchor(h3s, 'Find each page', 'Choose a page to read', 'rendered Guide');
  });

  it('the Guide names the saved-settlement seat by the header\'s own label', () => {
    const { container } = render(<HowToUse />);
    const seat = NAV.find((n) => n.id === 'settlements');
    expect(container.querySelector('#keep-your-settlements a[href="/settlements"]')?.textContent).toBe(seat.label);
  });

  it('the Guide no longer names the retired seat "Settlements tab"', () => {
    const { container } = render(<HowToUse />);
    const library = NAV.find((n) => n.id === 'settlements').label;
    // The anchor is the seat's own label where the page prints it (re-aimed, PLAIN LAST 3, section 4: the Library's
    // "Campaigns" row, the last "<label> tab", was said twice and left; and again with the long pages): "in the <label>".
    expectAbsentWithAnchor(container.textContent, 'Settlements tab', `in the ${library}`, 'rendered Guide');
    const src = read('src/components/HowToUse.jsx');
    expectAbsentWithAnchor(src, 'Settlements tab', 'beside a saved one in the Library', 'Guide source'); // SAVED ON CREATE: that sentence of the Guide now names the save on Forge too
    // Its liveness anchor re-aimed (PLAIN LAST 2, unit C section 2; STRICT I 1): the Guide names a control in quotation
    // marks now, through its <Q> part, and no longer in bold; a control it still quotes keeps the source collection live.
    expectAbsentWithAnchor(src, 'Settlements</Q> tab', '<Q>Export PDF</Q>', 'Guide source, quoted');
  });
});

describe('ABOUT-CURRENT — the dossier tab list is the dossier', () => {
  it('groups and tabs equal TAB_GROUPS exactly, in order (both directions)', () => {
    expect(DOSSIER_TAB_GROUPS.map((g) => g.group)).toEqual(Object.keys(TAB_GROUPS));
    for (const g of DOSSIER_TAB_GROUPS) {
      expect(g.label, g.group).toBe(TAB_GROUPS[g.group].label);
      expect(g.tabs.map(([id]) => id), g.group).toEqual([...TAB_GROUPS[g.group].tabs]);
    }
  });

  it("each label is the dossier's own label for that tab id", () => {
    const src = read('src/components/OutputContainer.jsx');
    for (const g of DOSSIER_TAB_GROUPS) {
      for (const [id, label] of g.tabs) {
        const esc = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        // RE-AIMED (SPELLING 2, unit (ii); the owner's word of 2026-12-19, ruled at 18:08 UTC, Z-33 point 9): a label the
        // dossier prints through the one print-step map stands in its source as printedGroupingOf('<stored word>'); the
        // map must print exactly the Guide's label from that stored word.
        const stored = storedGroupingOfPrinted(label);
        const storedEsc = stored.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`id:\\s*'${id}',\\s*label:\\s*(?:'${esc}'|printedGroupingOf\\('${storedEsc}'\\))`);
        expect(re.test(src), `${id} → '${label}' is not the dossier's label`).toBe(true);
        expect(printedGroupingOf(stored), `${id}: the map prints the Guide's label`).toBe(label);
      }
    }
  });
});

describe('ABOUT-CURRENT — the sharing section claims only what the Sharing page says', () => {
  // RE-AIMED (THE LONG PAGES (the owner's words of 21:55 UTC on 2026-12-21)): the row "Share" and its joined sentences left with "Use the Library and the Gallery"; the
  // section "Share a settlement" stands in their place, and is held to the same source.
  const section = () => render(<HowToUse />).container.querySelector('#share-a-settlement');
  it('every control of the Sharing page it names is printed by that page\'s copy', () => {
    const text = section().textContent;
    const panel = `${read('src/copy/sharing.js')} ${read('src/copy/shareSettings.js')}`;
    const named = Object.entries(GUIDE_CONTROLS).filter(([w, f]) => /copy\/share|copy\/sharing/.test(String(f)) && text.includes(`“${w}”`)).map(([w]) => w);
    expect(named).toEqual(expect.arrayContaining(['Private', 'Public', 'Share', 'Update shared page', 'Stop sharing', 'Make new link', 'Hide all secrets']));
    for (const w of named) expect(panel.includes(`'${w}'`), w).toBe(true);
  });

  it('the section never says what players cannot see', () => {
    const words = section().textContent.toLowerCase();
    for (const banned of ['cannot', "can't", 'never see']) {
      expectAbsentWithAnchor(words, banned, 'readers', 'the sharing section');
    }
  });
});

describe('ABOUT-CURRENT A4 — the FAQ states the Founders\' Hall count from its constant (ruling S8)', () => {
  it('the founder answer renders the seat cap through t(), never a typed count', async () => {
    const { t } = await import('../../src/copy/index.js');
    const { FOUNDER_SEATS } = await import('../../src/config/tierFacts.js');
    expect(t('accountFaq.founderLifetime.a', { seats: FOUNDER_SEATS })).toContain(`holds ${FOUNDER_SEATS} chairs`);
    expect(read('src/components/account/AccountFAQ.jsx')).toMatch(/ANSWER_VARS = Object\.freeze\(\{ seats: FOUNDER_SEATS \}\)/);
    expectAbsentWithAnchor(read('src/copy/en.js'), 'Hall holds thirty chairs', 'Hall holds {seats} chairs', 'founder answer');
  });
});
