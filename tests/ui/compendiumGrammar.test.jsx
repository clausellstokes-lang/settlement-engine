/** @vitest-environment jsdom */
/**
 * tests/ui/compendiumGrammar.test.jsx — the Compendium's pages in the site grammar (SITE-PAGE
 * COMPENDIUM, seventeenth chair; the accepted sample's `hub-new.html`, `section-new.html`,
 * `entry-new.html`). What the visitor is promised, held by execution:
 *
 *   THE FRONT PAGE (/compendium): its root is the grammar's (`.sg` > `.sg-sheet`); its head is the
 *   grammar's head (kicker, h1, deck); its one search is the page's field (`.cx-search`); the twelve
 *   paintings stand whole in the tile list under the two group heads, each name and count on the
 *   paper; no element of the page's own carries an inline size, stripe, corner, shadow or fill.
 *   THE SECTIONS' FRAME (/compendium/<section>): the same root; Back, the path line, the h1 and the
 *   section's own field; the old panel box gone.
 *   THE CUSTOM CONTENT PAGE (/compendium/custom) is NOT rebuilt: it keeps today's frame.
 *
 * Inline styles are read from the page's own elements; a shared primitive (a button, the launch
 * pill) is drawn by its own file and is skipped.
 */
import ROWS_TODAY from '../fixtures/searchIdeas/rowsToday.json';
import { tokenCase } from '../../src/domain/display/labelCase.js';
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
// RE-AIMED (CURES AFTER 16, item (32)): the Compendium's Operations section is hidden as the build stands
// (lib/compendiumOperationsGate.js compendiumOperationsShown; its HIDDEN branch is held by tests/ui/compendiumOperationsHidden.test.jsx).
// This file reads the section drawn: the build's switch is set on before the modules load (the search index is built at
// load), and again before each case where the file clears its stubs; every assertion is as it was.
// The Calamity section is hidden in the same way since 2026-12-25 (compendiumCalamityShown): it is read here drawn, by the same switch.
vi.hoisted(() => { vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); vi.stubEnv('VITE_COMPENDIUM_CALAMITY_SHOWN', 'true'); });
import { render, cleanup, fireEvent } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { orderByName } from '../../src/design/organic/lookOrder.js';
import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { SIZE_LABEL } from '../../src/config/tierFacts.js';
import { formatCount } from '../../src/domain/formatNumber.js';
import { askCompendium } from '../../src/components/compendium/compendiumSearchList.js';
import { compendiumGlobalSearchIndex } from '../../src/components/compendium/institutionSearchEntries.js';
import {
  CRISES, GOODS_AND_SERVICES, PLACES_OF_PEOPLE, POWERS_AFTER, TIES_OF_POWERS, TIES_OF_POWERS_AFTER, TIES_OF_POWERS_HEAD, TIES_OF_POWERS_NOTE, WORKS_TEXT, PRICES_HEAD, PRICES_TEXT, PRICE_MOVERS, RESOURCES, RESOURCES_HEAD, TIES_OF_PEOPLE,
} from '../../src/domain/compendium/sectionLists.js';

// THE CUSTOM CONTENT SWITCH (src/lib/launchGate.js customContentShown; the owner, 2026-12-19: "Hide the custom content
// button and page"): this file holds the Compendium as it is drawn when the build shows that page, its assertions as they
// were; the hidden branch is held by tests/ui/compendiumCustomHidden.test.jsx.
beforeEach(() => { vi.stubEnv('VITE_CUSTOM_CONTENT_SHOWN', 'true'); vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); vi.stubEnv('VITE_COMPENDIUM_CALAMITY_SHOWN', 'true'); });
afterEach(() => { vi.unstubAllEnvs(); });

const { default: CompendiumPanel } = await import('../../src/components/CompendiumPanel.jsx');

// RE-AIMED (2026-12-25): every page stands on the one wide sheet (the narrow, "reading" one is gone), and a page's index is the row
// "Jump to" (nav/JumpTo.jsx): a link's words carry its count, "Crafts (55)"; a page or a search with fewer than two parts draws no row.
const linksOf = (root) => [...root.querySelectorAll('nav.sg-jump a')];
const wordOf = (a) => a.textContent.replace(/ \(\d+\)$/, '');
const countOf = (a) => /\((\d+)\)$/.exec(a.textContent)?.[1] ?? null;

const BANNED = /font-size|border|radius|shadow|background|gradient/i;

/** Every element under `root` (not inside a button or the launch pill, and outside `skip`) with a banned inline style. */
function ownInlineBreaches(root, skip) {
  const out = [];
  for (const el of root.querySelectorAll('[style]')) {
    // The shared launch pill, and the shared door's mark that stands in its place on a shut door's tile (the join's
    // ONE DOOR, ONE MARK, N-136 point 2 (c)): shared parts, not the page's own elements.
    if (el.closest('button') || el.closest('[data-launch-pill]') || el.closest('[data-under-development-mark]')) continue;
    if (skip && el.closest(skip)) continue;
    const s = el.getAttribute('style') || '';
    if (BANNED.test(s)) out.push(`${el.tagName.toLowerCase()}${el.className ? '.' + el.className : ''}: ${s}`);
  }
  return out;
}

// UNDER A SEARCH, SET TO THE NEW TRUTH 2026-12-25 (SEARCH IDEAS; the owner: "not just exact matching text but related text or ideas as well
// sorted appropriately by relevance", over the word of 2026-11-10 that it filters by strings). Every row a section showed for a word is
// shown still, unless the word stood only inside another word of it (`INSIDE`, each named); rows found by another word join them, the best
// first; what is only related stands apart (`[data-related]`) and is none of them. The counts and the index are held as before.
const RELATED = '[data-related]';
/** What a word was found in only as letters inside another word. */
const INSIDE = {
  Rel: ['inst-cooper', 'inst-fighting-pits', 'inst-hireling-hall'], // "barrel", "quarrel", "hireling"
  Economy: ['inst-slave-market', 'inst-slave-market-district'], // the rows the table holds back
  Magic: ['inst-apothecary', 'inst-charlatan-fortune-tellers'], // "No magical compounds": what a line says is not there is not found by it
  core: ['inst-parish-churches-50-100'], // "Scores"
  trade: ['inst-slave-market-district'], // the row the table holds back is found by its own name alone
  stock: ['Resources'], // "livestock"
  band: ['Abandoned site'], // "abandoned"
  the: ['Law', 'Hostile', 'Neutral'], // "other", "neither"
};
const stillShown = (got, want, q, inside = []) => {
  expect(want.filter((n) => !got.includes(n) && !inside.includes(n)), `${q}: shown before and gone`).toEqual([]);
  expect(inside.filter((n) => got.includes(n)), `${q}: held only inside a word, and found`).toEqual([]);
};

describe('the Compendium front page in the grammar', () => {
  afterEach(() => cleanup());

  it('stands on the grammar\'s root and sheet, with the grammar\'s head', () => {
    const { container } = render(<CompendiumPanel standalone />);
    const sheet = container.querySelector('.sg > .sg-sheet');
    expect(sheet, 'the page\'s root is .sg > .sg-sheet').toBeTruthy();
    expect(sheet.querySelector('.sg-head .sg-kicker'), 'the kicker is struck (STRICT E row 3)').toBeNull();
    expect(sheet.querySelector('.sg-head h1')?.textContent).toBe('Compendium');
    expect(sheet.querySelector('.sg-head .sg-deck')?.textContent).toBe('What a settlement is forged from, and what the words on its pages mean.');
  });

  it('its one search is the page\'s field, labelled as today', () => {
    const { container } = render(<CompendiumPanel standalone />);
    const fields = container.querySelectorAll('.sg input.cx-search');
    expect(fields).toHaveLength(1);
    expect(document.getElementById(fields[0].getAttribute('aria-labelledby'))?.textContent).toBe('Search the Compendium');
  });

  it('the twelve paintings stand in the tile lists under the two group heads, each name on the paper', () => {
    const { container } = render(<CompendiumPanel standalone />);
    const nav = container.querySelector('.sg nav[aria-label="Compendium sections"]');
    expect(nav).toBeTruthy();
    expect([...nav.querySelectorAll('h2.cx-group')].map((h) => h.textContent)).toEqual(['How it works', 'The world']); // LISTS 97: the groups A to Z, the tiles A to Z in each
    expect([...nav.querySelectorAll('.cx-tile-name')].map((x) => x.textContent)).toEqual(['Operations', 'Calamity', 'Crises and safety', 'Economy', 'Institutions', 'Living world', 'Magic and religion', 'Neighbours', 'Powers and people', 'Size and region', 'A–Z index', 'Custom content']);
    const links = nav.querySelectorAll('ul.cx-tiles > li > a');
    expect(links).toHaveLength(12);
    for (const a of links) {
      expect(a.querySelector('img'), a.getAttribute('href')).toBeTruthy();
      expect(a.querySelector('.cx-tile-line .cx-tile-name')?.textContent.length, a.getAttribute('href')).toBeGreaterThan(0);
    }
  });

  it('no element of the page\'s own carries an inline size, stripe, corner, shadow or fill', () => {
    const { container } = render(<CompendiumPanel standalone />);
    const root = container.querySelector('.sg');
    expect(root).toBeTruthy();
    expect(ownInlineBreaches(root)).toEqual([]);
  });
});

describe('the sections\' common frame in the grammar', () => {
  afterEach(() => cleanup());

  it('a section page has Back, its h1 and its own field, and no path line over its own name (second pass, row 1247) on the grammar\'s root', () => {
    const { container, getByRole } = render(<CompendiumPanel standalone routeSection="tiers" />);
    const sheet = container.querySelector('.sg > .sg-sheet');
    expect(sheet, 'the page\'s root is .sg > .sg-sheet').toBeTruthy();
    expect(getByRole('button', { name: /Back/ })).toBeTruthy();
    expect(sheet.querySelector('.sg-head').children).toHaveLength(1);
    expect(sheet.querySelector('.sg-head h1')?.textContent).toBe('Size and region');
    const field = sheet.querySelector('input.cx-search');
    expect(document.getElementById(field?.getAttribute('aria-labelledby'))?.textContent).toBe('Search this section');
    expect(ownInlineBreaches(container.querySelector('.sg'), '[data-compendium-filter-root]')).toEqual([]);
  });

  it('the custom content page keeps today\'s frame (not rebuilt)', () => {
    const { container } = render(<CompendiumPanel standalone routeSection="custom" />);
    expect(container.querySelector('.sg')).toBeNull();
  });
});

// ================================================ THE INSTITUTIONS SECTION (SITE-PAGE COMPENDIUM 3) ====
// The sample's `section-new.html`: the reading sheet; the deck in the head (the product's own line);
// an index by class; one h2 per class with its anchor; the 282 institutions as anchored rows of a
// ruled roll, each folding its entry's own text (the description, then its facts as a field list).
describe('the Institutions section in the sample\'s form', () => {
  afterEach(() => cleanup());
  const page = () => render(<CompendiumPanel standalone routeSection="institutions" />).container;

  // RE-AIMED (CURES AFTER 14, C3 part two, the chair's order: one order on every section page): the product's line leaves the head and stands first
  // among the opening lines, every letter kept. Before, it read the line as the head's deck (`.sg-head .sg-deck`).
  it('stands on the sheet with the product\'s line first among the opening lines', () => {
    const c = page();
    const sheet = c.querySelector('.sg > .sg-sheet');
    expect(sheet, 'the sheet').toBeTruthy();
    expect(sheet.querySelector('.sg-head .sg-deck')).toBeNull();
    expect(sheet.querySelector('[data-compendium-filter-root] > .cx-note')?.textContent)
      .toBe('Every institution a settlement can hold, with the powers it backs, the services it can offer, and what it needs and makes.');
  });

  it('has an index by class whose every link lands on its class heading', () => {
    const c = page();
    const nav = c.querySelector('nav.sg-jump[aria-label="Jump to"]');
    expect(nav).toBeTruthy();
    const links = [...nav.querySelectorAll('a')];
    expect(links.map(wordOf)).toEqual(['Adventuring', 'Crafts', 'Criminal', 'Defence', 'Economy', 'Entertainment', 'Exotic', 'Government', 'Infrastructure', 'Magic', 'Religious']); // A to Z as printed (LISTS 110)
    for (const a of links) {
      const id = a.getAttribute('href').replace(/^#/, '');
      expect(c.querySelector(`h2[id="${id}"]`)?.textContent, id).toBe(wordOf(a));
    }
  });

  it('sets every institution as an anchored row of a ruled roll, folding its own text', () => {
    const c = page();
    const rows = c.querySelectorAll('ul.cx-roll > li[id^="inst-"]');
    expect(rows).toHaveLength(282);
    for (const li of rows) {
      expect(li.hasAttribute('data-filter-entry'), li.id).toBe(true);
      expect(li.querySelector(':scope > details.cx-fold > summary .cx-name')?.textContent.length, li.id).toBeGreaterThan(0);
      for (const dt of li.querySelectorAll('.cx-body dl.cx-facts dt')) {
        expect(['People', 'Size', 'Priority', 'Backs', 'Services', 'Needs', 'Makes', 'Flows into'], li.id).toContain(dt.textContent); // RE-AIMED: row 104 of the apple pass (12:18 UTC on 2026-12-19) // TOWN FIT 1 (F4): "People", ruled by the chair at 20:19 UTC on 2026-12-18
      }
    }
    expect(c.querySelectorAll('ul.cx-roll .cx-core')).toHaveLength(c.querySelectorAll('ul.cx-roll [title="Stands in almost every settlement of its size."]').length);
  });

  it('no element of the page\'s own, its body included, carries an inline size, stripe, corner, shadow or fill', () => {
    const c = page();
    expect(ownInlineBreaches(c.querySelector('.sg'))).toEqual([]);
  });
  // SITE-PAGE COMPENDIUM 4 (the chair's ruling, 2026-12-08: BUILT): the two things the accepted sample prints.
  // UNIT (0), THE COUNTS UNDER A SEARCH (the chair's ruling, 2026-12-08): a count beside a class link is the
  // number of rows the page prints under that heading NOW. At rest, the class's whole count; under a search,
  // the rows the search keeps in that class, the counts adding to the count line's figure.
  // THE GUARANTEE (the chair, 2026-12-08 23:00 UTC): a count that is DISPLAYED equals the number of rows DISPLAYED under
  // its heading. Displayed: no `display: none` on the element or an ancestor (the page's in-place filter hides whole
  // blocks, the index and the count line among them, when their text lacks the typed word). And every count, displayed
  // or not, adds to the count line's figure.
  const displayed = (el) => { for (let e = el; e; e = e.parentElement) if (e.style?.display === 'none') return false; return true; };
  const countsHold = (c, lineFor) => {
    const marks = linksOf(c);
    let sum = 0, shown = 0;
    if (!marks.length) { // a search that keeps one class draws no row (2026-12-25): the count line alone is held to its rows
      expect(c.querySelectorAll('[data-compendium-filter-root] section > h2'), 'one class, so no row').toHaveLength(1);
      sum = [...c.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter(displayed).length;
      expect(sum).toBeGreaterThan(0);
    }
    for (const a of marks) {
      const id = a.getAttribute('href').replace(/^#/, '');
      const n = Number(countOf(a));
      sum += n;
      if (!displayed(a)) continue;
      shown += 1;
      const rows = [...c.querySelector(`h2[id="${id}"]`).parentElement.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter(displayed);
      expect(n, id).toBe(rows.length);
    }
    expect(c.querySelector('.cx-lead p').textContent).toBe(lineFor(sum));
    return { marks: marks.length, shown, sum };
  };
  const RESULTS = (n) => `${n} ${n === 1 ? 'result' : 'results'}`; // one is no plural (second pass, row 1303)
  it('prints beside each class link the count of the rows under that class, the counts summing to the count line (at rest)', () => {
    const c = page();
    const { marks, shown, sum } = countsHold(c, (n) => `${n} institutions`);
    expect(marks).toBe(11);
    expect(shown).toBe(11);
    expect(sum).toBe(282);
  });
  it('under a search, each class link\'s count is the rows the search keeps under that heading, summing to the count line', () => {
    const c = page();
    const field = c.querySelector('input.cx-search');
    // the chair's three: a class's whole name; a three-letter fragment of one; a word in one class's name and in
    // the printed text of rows of other classes (under "Magic", rows of Crafts, Entertainment and Exotic print)
    for (const q of ['Economy', 'Rel', 'Magic']) {
      fireEvent.change(field, { target: { value: q } });
      const { shown, sum } = countsHold(c, RESULTS);
      expect(sum, q).toBeGreaterThan(0);
      expect(sum, q).toBeLessThan(282);
      expect(shown, `${q}: a count is displayed, where more classes than one stand`).toBe(c.querySelectorAll('[data-compendium-filter-root] section > h2').length > 1 ? c.querySelectorAll('[data-compendium-filter-root] section > h2').length : 0);
    }
    expect(countsHold(c, RESULTS).shown, 'under "Magic" several counts are displayed').toBeGreaterThan(3);
  });
  // SITE-PAGE COMPENDIUM 10, unit 1 (the chair's ruling on the reader's R1-1): UNDER A SEARCH THE PAGE SHOWS EXACTLY
  // THE ROWS THE BASE SHOWED FOR THAT SEARCH, and every displayed count equals its displayed rows. The base's rows
  // are pinned by id (`compendiumInstitutionsSearch.base.json`), read by execution on the base `cdd43784ba` in Chromium.
  it('under a search, shows exactly the rows the page showed before its rebuild (pinned by id), its counts equal to them', () => {
    const pinned = JSON.parse(readFileSync('tests/ui/compendiumInstitutionsSearch.base.json', 'utf8')).rows;
    // Second pass, rows 1299 and 1306 to 1315: a text in new words holds a word it did not hold, or no longer holds one.
    // What an institution needs, makes and flows into finds it as well since 2026-12-24 ("trade access", "Shepherd", "Craft guilds").
    // 2026-12-25 (every sentence said plainly): the cobbler, the commercial sawmill and the docks no longer say "trade", the bandits do; the cobbler no longer holds "rel"; the ropemaker holds "farm".
    const MOVED = {
      trade: { gone: ['inst-salt-works', 'inst-craft-guilds-100-150', 'inst-black-market', 'inst-cobbler', 'inst-sawmill-commercial', 'inst-docks-port-facilities'],
        come: ['inst-smuggling-waypoint', 'inst-annual-fair', 'inst-carriers-guild', 'inst-carriers-hiring-hall', 'inst-chroniclers-exchange', 'inst-common-grazing-land', 'inst-customs-house', 'inst-district-markets-5-10', 'inst-farmland', 'inst-harbour-master-s-office', 'inst-listening-post', 'inst-major-annual-fairs', 'inst-shepherd-collective', 'inst-slave-market-district', 'inst-stable-master', 'inst-subsistence-farming', 'inst-warehouse-district', 'inst-waystation', 'inst-multiple-court-buildings', 'inst-bandit-affiliate'] },
      Rel: { gone: ['inst-cobbler'],
        come: ['inst-common-grazing-land', 'inst-farmland', 'inst-shepherd', 'inst-shepherd-collective', 'inst-stable-master', 'inst-subsistence-farming', 'inst-fighting-pits', 'inst-multiple-courthouses'] },
      Magic: { gone: [],
        come: ['inst-sage-s-quarter', 'inst-alchemist-quarter', 'inst-printing-house', 'inst-gambling-district', 'inst-major-monasteries-5-10', 'inst-multiple-monasteries', 'inst-monastery-or-friary'] },
      Guild: { gone: ['inst-furrier-s-district'],
        come: ['inst-sage-s-quarter', 'inst-glassblower', 'inst-glassmakers', 'inst-printing-house', 'inst-smelter', 'inst-carriers-hiring-hall', 'inst-mine', 'inst-mine-open-cast', 'inst-major-monasteries-5-10', 'inst-multiple-monasteries', 'inst-monastery-or-friary'] },
      farm: { gone: [],
        come: ['inst-common-grazing-land', 'inst-shepherd', 'inst-shepherd-collective', 'inst-ropemaker'] },
      // two lines that named a village are said for the settlement
      Village: { gone: ['inst-underground-network', 'inst-multiple-water-sources'], come: [] },
    };
    for (const [q, { gone, come }] of Object.entries(MOVED)) {
      for (const id of gone) expect(pinned[q], `${q}: ${id}`).toContain(id);
      pinned[q] = [...pinned[q].filter((id) => !gone.includes(id)), ...come];
    }
    // COMPENDIUM TRUE (2026-12-25): the shepherds make no feed and no dairy, one that flows into another shares a size with it, and the
    // fish market speaks of a village: the rows that hold a word by those lines alone move with them.
    const TRUE = {
      trade: { gone: ['inst-shepherd-collective'], come: [] },
      Rel: { gone: ['inst-common-grazing-land', 'inst-farmland', 'inst-shepherd', 'inst-shepherd-collective', 'inst-stable-master', 'inst-subsistence-farming'], come: [] },
      Magic: { gone: ['inst-multiple-monasteries', 'inst-monastery-or-friary'], come: [] },
      Guild: { gone: ['inst-glassblower', 'inst-mine-open-cast', 'inst-major-monasteries-5-10'], come: ['inst-dungeon-delving-supply-district', 'inst-apothecary-district', 'inst-tanners'] },
      farm: { gone: ['inst-shepherd-collective'], come: [] },
      Village: { gone: [], come: ['inst-fish-market'] },
    };
    for (const [q, { gone, come }] of Object.entries(TRUE)) {
      for (const id of gone) expect(pinned[q], `${q}: ${id}`).toContain(id);
      pinned[q] = [...pinned[q].filter((id) => !gone.includes(id)), ...come];
    }
    // THE LANES OF 2026-12-26 (slips-place, r2-road): no line says that a guild may pay the crier, and the mill's names no village.
    const PLAIN = { Guild: { gone: ['inst-town-crier'], come: [] }, Village: { gone: ['inst-mill'], come: [] } };
    for (const [q, { gone, come }] of Object.entries(PLAIN)) {
      for (const id of gone) expect(pinned[q], `${q}: ${id}`).toContain(id);
      pinned[q] = [...pinned[q].filter((id) => !gone.includes(id)), ...come];
    }
    expect(Object.keys(pinned)).toEqual(expect.arrayContaining(['trade', 'Rel', 'Magic', 'Guild', 'Economy', 'farm']));
    expect(pinned.trade).toHaveLength(43);
    const c = page();
    const field = c.querySelector('input.cx-search');
    // LISTS 110: the pinned rows, each class A to Z by the name printed: in the order they stand in at rest (held below).
    const atRest = [...c.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].map((li) => li.id);
    for (const [q, base] of Object.entries(pinned)) {
      const ids = atRest.filter((id) => base.includes(id));
      expect(ids, q).toHaveLength(base.length);
      fireEvent.change(field, { target: { value: q } });
      const rows = [...c.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter((el) => !el.closest(RELATED) && displayed(el)).map((li) => li.id);
      stillShown(rows, ids, q, INSIDE[q]);
      if (ids.length > (INSIDE[q] || []).length) countsHold(c, RESULTS);
    }
  });

  it('under a search, today\'s own rows (2026-12-25), written down: a newcomer that does not belong turns this red', () => {
    const c = page();
    const field = c.querySelector('input.cx-search');
    for (const [q, ids] of Object.entries(ROWS_TODAY.section)) {
      fireEvent.change(field, { target: { value: q } });
      expect([...c.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter((el) => !el.closest(RELATED) && displayed(el)).map((li) => li.id).sort(), q).toEqual(ids);
    }
  });

  it('prints the institutions of each class A to Z by the name printed (LISTS 110)', () => {
    for (const ul of page().querySelectorAll('ul.cx-roll')) {
      const names = [...ul.querySelectorAll(':scope > li[data-filter-entry] .cx-name')].map((n) => n.textContent);
      expect(names.length).toBeGreaterThan(0);
      expect(names).toEqual(orderByName(names, (n) => n));
    }
  });

  it('prints each institution\'s size once, on its row under the roll\'s head "Size", heard as "Size"', () => {
    const c = page();
    const rolls = [...c.querySelectorAll('ul.cx-roll')];
    expect(rolls).toHaveLength(11);
    for (const ul of rolls) {
      const head = ul.querySelector(':scope > li.cx-rollhead');
      expect(head?.textContent, 'the roll\'s head').toBe('Size');
      expect(head.hasAttribute('data-filter-entry')).toBe(false);
    }
    const rows = [...c.querySelectorAll('ul.cx-roll > li[data-filter-entry]')];
    expect(rows).toHaveLength(282);
    for (const li of rows) {
      const fact = li.querySelector(':scope > details.cx-fold > summary .cx-row > .cx-fact[data-inst-fact="Size"]');
      expect(fact, li.id).toBeTruthy();
      // what a screen reader hears: the label "Size" (hidden from the eye) and then the value
      expect(fact.querySelector('.sr-only')?.textContent, li.id).toBe('. Size: '); // second pass, row 1304: "Mill. Size: Village"
      expect(fact.textContent.length, li.id).toBeGreaterThan('. Size: '.length);
      // printed ONCE: no "Size" inside the fold
      // anchored: the fold's labels are reached by this selector (the section's "Priority" asserted below)
      expect([...li.querySelectorAll('.cx-body dt')].map((d) => d.textContent), li.id).not.toContain('Size');
    }
    expect(c.querySelectorAll('.cx-body dt').length).toBeGreaterThan(282);
    // RE-AIMED to the ruled label (row 104 of the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19): "Priority slider" is now "Priority"
    expect([...c.querySelectorAll('.cx-body dt')].map((d) => d.textContent)).toContain('Priority');
  });
});

// ================================================ THE ENTRY PAGE (SITE-PAGE COMPENDIUM 5, unit 2) ====
// The sample's `entry-new.html` (the chair's rulings: the entry as a field list; the path line; Back kept;
// one colour for the tiers; at 390 a one- or two-word label beside its value, the label column about 112 px).
describe('the entry page /compendium/tier-village in the sample\'s form', () => {
  afterEach(() => cleanup());
  const entry = () => render(<CompendiumPanel standalone routeEntry="tier-village" />).container;

  it('stands on the sheet with Back, the path line to the entry and the section\'s title', () => {
    const c = entry();
    const sheet = c.querySelector('.sg > .sg-sheet');
    expect(sheet, 'the sheet').toBeTruthy();
    expect([...sheet.querySelectorAll('.cx-back button')].map((b) => b.textContent)).toEqual(['Back to the Compendium']);
    const path = sheet.querySelector('.sg-head ol.cx-path[aria-label="Path"]');
    expect([...path.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['Compendium', 'Size and region', 'Village']);
    expect([...path.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/compendium', '/compendium/tiers']);
    expect(path.querySelector('li:last-child').getAttribute('aria-current')).toBe('page');
    expect(sheet.querySelector('.sg-head h1')?.textContent).toBe('Size and region');
    expect(document.getElementById(sheet.querySelector('input.cx-search')?.getAttribute('aria-labelledby'))?.textContent).toBe('Search this section');
  });

  it('sets each tier, route, threat and terrain as a field list, its headings and anchors kept', () => {
    const LAND = { riverside: 'River valley', hills: 'Rolling hills', plains: 'Farmland' }; // row 1400
    const landName = (t) => LAND[t.id] || t.id.charAt(0).toUpperCase() + t.id.slice(1);
    const LANDS = orderByName(CD.terrain, landName); // LISTS 99: the lands A to Z
    const c = entry();
    const root = c.querySelector('[data-compendium-filter-root]');
    expect(root.querySelector(':scope > div.sg-prose.cx-note#tiers > p')?.textContent)
      .toBe('A settlement’s size sets its population and which institutions it can have.');
    const lists = [...root.querySelectorAll(':scope > section > dl.sg-fields.cx-side')];
    expect(lists).toHaveLength(4);
    // the tiers: each its own landing, its word, its band under it in the label's column, its line
    const tiers = [...lists[0].children];
    expect(tiers.map((d) => d.id)).toEqual(CD.tiers.map((t) => `tier-${t.id}`));
    CD.tiers.forEach((t, i) => {
      const band = t.id === 'metropolis' ? `${formatCount(t.min)}+` : `${formatCount(t.min)}–${formatCount(t.max)}`;
      const dt = tiers[i].querySelector(':scope > dt');
      expect(dt.firstChild.textContent, t.id).toBe(SIZE_LABEL[t.id] || t.label);
      expect(dt.querySelector(':scope > span.cx-pop')?.textContent, t.id).toBe(`population ${band}`);
      expect(tiers[i].querySelector(':scope > dd')?.textContent.length, t.id).toBeGreaterThan(0);
    });
    // RE-AIMED (CURES AFTER 14, C3 part two, the chair's order: one order on every section page): a section's heading is the bare h2 every section
    // page uses. Before, it read `:scope > h2.cx-sec`.
    expect([...root.querySelectorAll(':scope > section > h2:not([class])')].map((h) => [h.id, h.textContent]))
      .toEqual([['sizes', 'Sizes'], ['trade-routes', 'Trade routes'], ['threat', 'Regional threat'], ['terrain', 'Terrain']]);
    expect([...lists[1].querySelectorAll(':scope > div > dt')].map((d) => d.textContent))
      .toEqual(['Crossroads', 'Mountain pass', 'Port', 'River', 'Road', 'Isolated']); // LISTS 98
    // 2026-12-25: four parts, so the row "Jump to" stands over them, each link at its head with its count
    expect(linksOf(root).map((a) => [a.getAttribute('href'), a.textContent]))
      .toEqual([['#sizes', 'Sizes (6)'], ['#trade-routes', 'Trade routes (6)'], ['#threat', 'Regional threat (3)'], ['#terrain', `Terrain (${LANDS.length})`]]);
    expect([...lists[2].querySelectorAll(':scope > div > dt')].map((d) => d.textContent))
      .toEqual(['Safe heartland', 'Active frontier', 'Embattled region']); // STRICT E 2 (ruled 17:46 UTC): Create's words (old Title Case)
    expect([...lists[3].querySelectorAll(':scope > div > dt')].map((d) => d.textContent)).toEqual(LANDS.map(landName));
    expect([...lists[3].querySelectorAll(':scope > div > dd')].map((d) => d.textContent)).toEqual(LANDS.map((t) => t.reading));
    for (const id of ['tiers', 'sizes', 'trade-routes', 'threat', 'terrain', ...CD.tiers.map((t) => `tier-${t.id}`)]) {
      expect(c.querySelectorAll(`[id="${id}"]`), id).toHaveLength(1);
    }
  });

  // The base's words (2de7961ab: 2,142 characters) but for the threat's one line, which the join reworded by its
  // ruling ("The regional threat set at generation. The engine has three arms" became "The regional threat, set when
  // a settlement is forged. It has three arms"): 2,149 characters (SITE-PAGE COMPENDIUM 11's merge; that line put
  // back reads the base's 2,142 and its sha256 e39a4a66... exactly).
  // STRICT E 1 (the strict pass, 2026-12-16) moved the page's words by its table's rows 73, 75, 76, 79 and 80: 2,160
  // characters, the pin moved with its strings (old 2,149 and d750cfe1...; listed in the lane's STATE for the signing).
  // STRICT E 2 moved them by its table's row 77, the threat's note ("The regional threat, set when a settlement is
  // forged. It has three arms (heartland, frontier, plagued)." became "Chosen in Create under Regional Threat, or
  // rolled when a settlement is forged."): 2,135 characters (old 2,160 and 6ced15a7...; listed in the lane's STATE for the signing).
  // STRICT E 2 (ruled 17:46 UTC): the threat's three rows and the note take Create's sentence case; the length stays
  // 2,135, the sha moves (old 8ba4ccc8..., new a7bb0dd2...).
  // STRICT L 1, unit (F) ("Create" becomes "Forge", the owner's word), merged over STRICT E 2: "Chosen in Create under
  // Regional threat" became "Chosen in Forge under Regional threat": 2,134 characters (old 2,135 and a7bb0dd2...;
  // recomputed from the merged text, sent to the chair for the signing).
  // LISTS 98 and 99: the routes and the lands A to Z, no word moved: the sha moves. The length 2,135 stood already on the ground
  // cb1d721e76, where this pin was red (old 2,134 and 20c63e48..., the ground f914ff80...).
  // The second pass (rows 1390 to 1401) rewrote the page's words: 2,135 characters became 2,100.
  // 2026-12-25 (every sentence said plainly): the page's words moved and the length stood; the sha moves with them (old 71795a1a...).
  // COMPENDIUM TRUE (2026-12-25): the threat and three lands say what the forge does: 2,101 characters (old 2,100 and 5df72d08...).
  it('prints the words the pass ruled, to the character (2,101 characters)', () => {
    // The row "Jump to" (2026-12-25) is read above, in the case of the lists; every other word stands as it was, in its order.
    const root = entry().querySelector('[data-compendium-filter-root]');
    root.querySelector('nav.sg-jump').remove();
    const t = root.textContent;
    expect(t.length).toBe(2101);
    expect(createHash('sha256').update(t).digest('hex')).toBe('c802ba1cdfe7dafdd214e90b953b47db806688fe03bbbcbda2a11c5523294f8d');
  });

  it('no element of the page\'s own carries an inline size, stripe, corner, shadow, fill or colour (one colour for the tiers)', () => {
    const c = entry();
    expect(ownInlineBreaches(c.querySelector('.sg'))).toEqual([]);
    expect([...c.querySelectorAll('[data-compendium-filter-root] [style]')].map((el) => el.getAttribute('style'))).toEqual([]);
  });

  it('the page\'s own stylesheet carries the entry\'s rules: the band, the note, the heading, the anchor, and a name above its text', () => {
    const css = readFileSync('src/styles/compendiumPage.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).toMatch(/\.sg \.cx-pop \{[^}]*display: block;[^}]*color: var\(--oc-ink-secondary\)/);
    // 2026-12-25: a note runs the paper's full length, as every text does (it stood at 34.5rem).
    expect(css.match(/\.sg \.cx-note \{([^}]*)\}/)[1]).not.toMatch(/max-width/); // anchored: the match itself holds the rule
    // RE-AIMED (CURES AFTER 14, C3 part two, the chair's order: one order on every section page): the heading is the bare h2 and the room above it is
    // the roll's, left by the field list. Before, it read `.sg h2.cx-sec { margin-top: var(--space-8); }`.
    expect(css).not.toMatch(/h2\.cx-sec/); // anchored: the same sheet is found to hold the pop and note rules above
    expect(css).toMatch(/\.sg \.sg-fields\.cx-side \{[^}]*margin-bottom: var\(--space-7\);/);
    expect(css).toMatch(/\.sg \.sg-fields\.cx-side > div \{[^}]*scroll-margin-top: calc\(var\(--sf-header-h\) \+ var\(--space-4\)\);/);
    // Row 1403 set each name above its text on a phone; since 2026-12-25 it stands so at every width, in every list and roll.
    const above = css.match(/\n\.sg \.sg-fields\.cx-side > div \{ grid-template-columns: ([^;]*);/);
    expect(above?.[1], 'one column, in no media query').toBe('minmax(0, 1fr)');
    expect(css).toMatch(/\n\.sg \.cx-pair \{ display: grid; grid-template-columns: minmax\(0, 1fr\);/);
    expect(css).not.toMatch(/grid-template-columns: 112px/); // anchored: the same sheet is found to hold the pop and note rules above
  });
});

// ================================================ THE ECONOMY SECTION (SITE-PAGE COMPENDIUM 11) ====
// On the Institutions page's own pattern (the start file's unit 4; no new device): the reading sheet, the section's
// line as the deck; an index of its classes (each ladder's concept, then "Exports & Imports"), each counting the rows
// a search leaves; one h2 per class with its anchor; each ladder's levels as rows of a ruled roll, each folding its
// reading. UNDER A SEARCH the classes shown are those the page showed before its rebuild (the join `997fec6966`, read by
// execution in its own tree: a ladder or the card kept whole when its printed text holds the word), each whole.
describe('the Economy section on the Institutions page\'s pattern', () => {
  afterEach(() => cleanup());
  const page = () => render(<CompendiumPanel standalone routeSection="economy" />).container;
  // LISTS 100: the parts A to Z by heading; 101: the states of a supply chain A to Z, every other ladder in its steps.
  const LADDERS = orderByName(CD.bandLadders.filter((l) => l.tab === 'economy'), (l) => l.concept)
    .map((l) => ({ ...l, levels: [...(l.id === 'chain-status' ? orderByName(l.levels, (v) => v.name) : l.levels), ...(l.after || [])] })); // the rows behind the steps, 2026-12-25
  // The goods, their prices and the resources joined on 2026-12-24.
  const ROLLS = { ...Object.fromEntries(LADDERS.map((l) => [l.concept, l.levels.length])), [PRICES_HEAD]: PRICE_MOVERS.length, [RESOURCES_HEAD]: RESOURCES.length };
  const CLASSES = orderByName([...LADDERS.map((l) => l.concept), 'Exports and imports', GOODS_AND_SERVICES[0], PRICES_HEAD, RESOURCES_HEAD, 'Shadow economy'], (w) => w);
  const shownEl = (el) => { for (let e = el; e; e = e.parentElement) { if (e.style && e.style.display === 'none') return false; } return true; };

  it('stands on the sheet with its line as the deck, an index of its classes, a head and a roll a class', () => {
    const c = page();
    const sheet = c.querySelector('.sg > .sg-sheet');
    expect(sheet, 'the sheet').toBeTruthy();
    // RE-AIMED (CURES AFTER 14, C3 part two, the chair's order: one order on every section page): the section's line leaves the head and stands first
    // among the opening lines, every letter kept. Before, it read the line as the head's deck (`.sg-head .sg-deck`).
    expect(sheet.querySelector('.sg-head .sg-deck')).toBeNull();
    const root = c.querySelector('[data-compendium-filter-root]');
    expect(root.querySelector(':scope > .cx-note')?.textContent).toBe('How a settlement makes its living, feeds itself, and trades.');
    expect(root.querySelectorAll('[id="economy"]'), 'the section\'s landing anchor').toHaveLength(1);
    const ix = root.querySelector('nav.sg-jump');
    expect(linksOf(root).map(wordOf)).toEqual(CLASSES);
    const heads = [...root.querySelectorAll('section > h2')];
    expect(heads.map((h) => h.textContent)).toEqual(CLASSES);
    expect([...ix.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(heads.map((h) => `#${h.id}`));
    expect(linksOf(root).map(countOf).filter(Boolean)).toEqual(CLASSES.filter((k) => ROLLS[k]).map((k) => String(ROLLS[k])));
    LADDERS.forEach((l) => {
      const sec = heads.find((h) => h.textContent === l.concept).parentElement;
      expect(sec.querySelector('p')?.textContent, `${l.id} blurb`).toBe(l.blurb);
      const rows = [...sec.querySelectorAll('ul.cx-roll > li.cx-pair[data-filter-entry]')];
      expect(rows.map((d) => d.querySelector('.cx-name').textContent), l.id).toEqual(l.levels.map((v) => v.name));
      expect(rows.map((d) => d.querySelector('.cx-body').textContent), l.id).toEqual(l.levels.map((v) => v.reading));
    });
    expect(heads.find((h) => h.textContent === 'Exports and imports').parentElement.querySelector('p')?.textContent).toMatch(/^Exports are what a settlement sells: what it makes beyond its own needs, and goods that only pass through\. Imports are what it lacks/);
    const part = (word) => heads.find((h) => h.textContent === word).parentElement;
    expect([...part(GOODS_AND_SERVICES[0]).querySelectorAll('p')].map((p) => p.textContent)).toEqual([...GOODS_AND_SERVICES[1]]);
    expect(part(PRICES_HEAD).querySelector('p').textContent).toBe(PRICES_TEXT);
    expect(part(RESOURCES_HEAD).querySelector('p').textContent).toBe(CD.landText);
    const resources = [...part(RESOURCES_HEAD).querySelectorAll('ul.cx-roll > li[data-filter-entry]')];
    expect(resources.map((li) => [li.id, li.querySelector('.cx-name').textContent, li.querySelector('.cx-body > p').textContent])).toEqual(RESOURCES.map((r) => [r.id, r.name, r.desc]));
    expect(resources.map((li) => [...li.querySelectorAll('.cx-facts > div')].map((d) => [d.querySelector('dt').textContent, d.querySelector('dd').textContent])))
      .toEqual(RESOURCES.map((r) => [['Land', r.land], ...(r.gives ? [['Gives', r.gives]] : [])]));
    expect(ownInlineBreaches(root)).toEqual([]);
  });

  it('under a search, shows the classes the page showed before its rebuild, each whole, its counts equal to its rows', () => {
    const before = {
      trade: ['Exports and imports', 'Food security', 'Goods and services', 'Prosperity', 'Resource exploitation', 'Resources', 'Shadow economy', 'Supply chains'],
      food: ['Exports and imports', 'Food security', 'Prosperity', 'Resource exploitation', 'Resources'],
      chain: ['Supply chains'],
      surplus: ['Food security', 'Prosperity'],
      stock: ['Resources'], // livestock
      import: ['Exports and imports', 'Food security'],
    };
    const c = page();
    const field = c.querySelector('input.cx-search');
    for (const [q, classes] of Object.entries(before)) {
      fireEvent.change(field, { target: { value: q } });
      const root = c.querySelector('[data-compendium-filter-root]');
      const heads = [...root.querySelectorAll('section > h2')].filter(shownEl);
      stillShown(heads.map((h) => h.textContent), classes, q, INSIDE[q]);
      expect(linksOf(root).map(wordOf), q).toEqual(heads.length > 1 ? heads.map((h) => h.textContent) : []);
      // the resources are kept one by one, each by its own words, as the institutions are; every other class whole
      const rowsOfHead = (h) => [...h.parentElement.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter(shownEl).length;
      for (const h of heads) {
        const l = ROLLS[h.textContent];
        const rows = [...h.parentElement.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter(shownEl);
        if (h.textContent !== RESOURCES_HEAD) expect(rows.length, `${q}: ${h.textContent}`).toBe(l ?? 0);
        if (l) expect(rows.every((li) => !li.querySelector('details')), `${q}: nothing to press`).toBe(true);
      }
      expect(linksOf(root).map(countOf).filter(Boolean), q)
        .toEqual(heads.length > 1 ? heads.map(rowsOfHead).filter(Boolean).map(String) : []);
    }
  });
});

// ================================================ THE POWERS SECTION (SITE-PAGE COMPENDIUM 12) ====
// On the Institutions page's pattern (`CompendiumRoll.jsx`): an index of its classes; each archetype category a head and
// a roll of its archetypes; the two ladders a head and a roll of their levels each; the four lists (kinds of power,
// governance stability, how power changes hands, how corruption moves) a head and a roll each. The category buttons and
// their "Clear filter" kept. No word moves. UNDER A SEARCH the rows shown are the rows the page showed before its rebuild
// (measured by execution at the lane's tip `0faba4d7d`, whose Powers page is the join's `997fec6966`'s).
describe('the Powers section on the Institutions page\'s pattern', () => {
  afterEach(() => cleanup());
  const page = () => render(<CompendiumPanel standalone routeSection="powers" />).container;
  const shownEl = (el) => { for (let e = el; e; e = e.parentElement) { if (e.style && e.style.display === 'none') return false; } return true; };
  const LADDERS = CD.bandLadders.filter((l) => l.tab === 'power');
  const byLabel = (rows) => orderByName(rows, (r) => r.label);
  const named = (entries) => entries.map((a) => ({ label: a.name, reading: a.desc }));
  // LISTS 102 to 108 with sheet 11, rows 1376 to 1389: the parts A to Z by heading; what waits on the Realm last. Every roll A to Z but
  // the two ladders, which keep their steps.
  const SORTED = [
    ...orderByName([
      ...LADDERS.map((l) => ({ head: l.concept, note: l.blurb, rows: l.levels.map((v) => ({ label: v.name, reading: v.reading })) })),
      { head: TIES_OF_POWERS_HEAD, note: TIES_OF_POWERS_NOTE, rows: [...byLabel(TIES_OF_POWERS), ...TIES_OF_POWERS_AFTER] }, // 2026-12-25
      { head: 'Archetypes', note: CD.archetypes.note, rows: byLabel(named(CD.archetypes.entries)) },
      { head: 'When priorities combine', note: CD.priorityTurns.note, rows: byLabel(named(CD.priorityTurns.entries)) },
      { head: 'The powers', note: CD.powers.note, rows: [...byLabel(CD.powers.rows), ...POWERS_AFTER] },
      { head: 'Governments', note: CD.governments.note, rows: byLabel(CD.governments.rows), governments: true },
      { head: 'Stability', note: CD.governance.note, rows: byLabel(CD.governance.labels) },
      { head: 'How corruption moves', note: CD.corruption.note, rows: byLabel(CD.corruption.vectors) },
      // the people, 2026-12-24
      { head: PLACES_OF_PEOPLE[0], note: PLACES_OF_PEOPLE[1], rows: [] },
      { head: TIES_OF_PEOPLE[0], note: TIES_OF_PEOPLE[1], rows: byLabel(CD.ties) },
    ], (g) => g.head),
    { head: 'How power changes hands', note: `${CD.powerStructure.note}Under development`, rows: byLabel(CD.powerStructure.transferCauses) },
  ];
  // row 1295: the priorities stand first, before the archetypes they shape
  const PARTS = [...SORTED.filter((g) => g.head === 'Priorities'), ...SORTED.filter((g) => g.head !== 'Priorities')];
  const CLASSES = PARTS.map((g) => g.head);
  const rowsUnder = (h) => [...h.parentElement.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter(shownEl);

  it('an index of its classes, a head and a roll a class, every row folding its own words; the anchors and the buttons kept', () => {
    const c = page();
    expect(c.querySelector('.sg > .sg-sheet'), 'the sheet').toBeTruthy();
    const root = c.querySelector('[data-compendium-filter-root]');
    for (const id of ['archetypes', 'power', 'factions']) expect(root.querySelectorAll(`[id="${id}"]`), `#${id}`).toHaveLength(1);
    const ix = root.querySelector('nav.sg-jump');
    expect(linksOf(root).map(wordOf)).toEqual(CLASSES);
    const heads = [...root.querySelectorAll('section > h2')];
    expect(heads.map((h) => h.textContent)).toEqual(CLASSES);
    expect([...ix.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(heads.map((h) => `#${h.id}`));
    // a part with no rows of its own prints no count
    expect(linksOf(root).map(countOf).filter(Boolean)).toEqual(heads.map((h) => rowsUnder(h).length).filter(Boolean).map(String));
    PARTS.forEach((g, i) => {
      const h = heads[i];
      expect([...h.parentElement.querySelectorAll(':scope > p')].map((p) => p.textContent), g.head).toEqual([g.note]);
      const rows = rowsUnder(h).map((li) => [li.querySelector('.cx-name').textContent, li.querySelector('.cx-body').textContent]);
      expect(rows.map(([name]) => name), g.head).toEqual(g.rows.map((r) => r.label));
      if (!g.governments) expect(rows.map(([, text]) => text), g.head).toEqual(g.rows.map((r) => r.reading));
    });
    expect(heads[CLASSES.indexOf('The powers')].id).toBe('factions');
    expect(root.querySelector('[id="power"]').parentElement.querySelector('h2').textContent).toBe('Crime and the hall');
    expect(root.querySelector('.sg-prose p')?.textContent).toBe('A power\u2019s strength comes from the institutions that back it. It rises or falls with how the people see whoever rules, and a little with how well its own people stand together. In most crises some institutions turn part of their backing to another power, such as the Military in a siege.');
    expect(root.querySelector('.cx-filters'), 'row 1388: the row of buttons is gone').toBeNull();
    expect(ownInlineBreaches(root)).toEqual([]);
  });

  it('the governments: each power with its ways A to Z and their names by size; none under Organized Crime', () => {
    const c = page();
    const h = [...c.querySelectorAll('section > h2')].find((x) => x.textContent === 'Governments');
    const facts = Object.fromEntries(rowsUnder(h).map((li) => [li.querySelector('.cx-name').textContent,
      [...li.querySelectorAll('.cx-facts > div')].map((d) => [d.querySelector('dt').textContent, d.querySelector('dd').textContent])]));
    expect(Object.keys(facts)).toEqual(['Arcane', 'Artisans', 'Elders and Officials', 'Merchants', 'Military', 'Nobility', 'The Occupiers', 'Religion']);
    expect(facts.Arcane).toEqual([
      ['Assembly', 'Conclave of Mages (Town and larger)'], ['Council', 'Arcane Council (Village to city), Arcane Senate (Metropolis)'],
      ['Crown', 'Wizard Lord or Wizard Lady (Village to town), Wizard King or Wizard Queen (City and larger)'],
      ['Office', 'Mage Warden (Village), Archmage (Town and larger)'], ['Steward', 'Tower Stewardship (Village and larger)'],
    ]);
    expect(facts['The Occupiers']).toEqual([['Office', 'Occupation Authority (Thorpe and larger)']]);
    expect(h.nextElementSibling.textContent).toContain('Organized Crime rules under the names the Elders and Officials use.');
    expect(rowsUnder(h).map((li) => li.textContent).join(' ')).not.toMatch(/Organi[sz]ed Crime/); // anchored: the same section's rows are found to read each government above
  });

  it('under a search, shows the rows that hold the word, each roll in its order, open, its counts equal to its rows', () => {
    const before = {
      trade: ['Criminal haven', 'Devout community', 'Mage city', 'Merchants\u2019 haven', 'Mining colony', 'Safe province capital', 'Trade crossroads', 'Merchants', 'Crooked trade', 'Rivals', 'Mages in place of priests', 'Merchant army', 'Merchant crime', 'State crime', 'Temple economy'],
      military: ['Very low', 'Low', 'Medium', 'High', 'Very high', 'Military fortress', 'Military', 'Military', 'Ordered'],
      crime: ['Very low', 'Low', 'Medium', 'High', 'Very high', 'Criminal haven', 'Holy sanctuary', 'Lawless frontier', 'Not in criminal hands', 'Fighting the criminals', 'Living with the criminals', 'Partly in criminal hands', 'Run by the criminals', 'Organized Crime', 'Endorsed', 'Approved', 'Tolerated', 'Contested', 'Legitimacy crisis', 'Contender', 'Could contend', 'Unstable', 'Arcane black market', 'Crime in charge', 'Merchant crime', 'Religious fraud', 'State crime'],
      coup: ['Coup'],
      legitimacy: ['Endorsed', 'Approved', 'Tolerated', 'Contested', 'Legitimacy crisis'],
      faith: ['Beset by creatures', 'Besieged holdout', 'Crusader chapter', 'Devout community', 'Holy sanctuary', 'Merchants\u2019 haven', 'Religion', 'Powers of a crisis', 'Faith and arms', 'Heresy suppression', 'Mage theocracy', 'Mages in place of priests', 'Religious fraud', 'Rule by force', 'Temple economy'],
    };
    const c = page();
    const field = c.querySelector('input.cx-search');
    for (const [q, names] of Object.entries(before)) {
      fireEvent.change(field, { target: { value: q } });
      const root = c.querySelector('[data-compendium-filter-root]');
      const rows = [...root.querySelectorAll('li[data-filter-entry]')].filter((el) => !el.closest(RELATED) && shownEl(el));
      stillShown(rows.map((li) => li.querySelector('.cx-name').textContent), names, q, INSIDE[q]);
      expect(rows.every((li) => !li.querySelector('details')), `${q}: nothing to press`).toBe(true);
      for (const a of linksOf(root)) {
        const h = root.querySelector(`h2[id="${a.getAttribute('href').slice(1)}"]`);
        expect(countOf(a) ?? '0', `${q}: ${a.textContent}`).toBe(String(rowsUnder(h).length));
      }
    }
  });
});

// ================================================ THE MAGIC AND RELIGION SECTION (SITE-PAGE COMPENDIUM 12) ====
// On the Institutions page's pattern: an index of its classes; the deity axes a head (its anchor `faith`), the authorship
// line with its door's mark, a roll of the four axes and the temper note; each ladder a head and a roll of its levels;
// Magic a head (its anchor `magic`) and a roll of its five entries; Cultures a head (its anchor `cultures`), its note and
// a roll of its names. No word moves. UNDER A SEARCH the rows shown are the rows the page showed before its rebuild
// (measured by execution at the lane's tip `ba6262d92`, whose Magic and Religion page is the join's `997fec6966`'s).
describe('the Magic and Religion section on the Institutions page\'s pattern', () => {
  afterEach(() => cleanup());
  const page = () => render(<CompendiumPanel standalone routeSection="magic-and-religion" />).container;
  const shownEl = (el) => { for (let e = el; e; e = e.parentElement) { if (e.style && e.style.display === 'none') return false; } return true; };
  const L = (id) => CD.bandLadders.find((l) => l.id === id);
  // Row 1367: the parts in an order that means something; what waits on a closed door (the gods) last.
  const CLASSES = ['Magic level', 'Magic in a settlement', 'Magic legality', 'Reliance on magic', 'Magical capability', 'What magic can make up for', 'Cultural tradition', 'Gods', 'A god’s rank'];
  const rowsUnder = (h) => [...h.parentElement.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter(shownEl);
  const names = (h) => rowsUnder(h).map((li) => li.querySelector('.cx-name').textContent);

  it('an index of its classes, a head and a roll a class, its notes, its door\'s mark and its anchors kept', () => {
    const c = page();
    expect(c.querySelector('.sg > .sg-sheet'), 'the sheet').toBeTruthy();
    const root = c.querySelector('[data-compendium-filter-root]');
    const ix = root.querySelector('nav.sg-jump');
    expect(linksOf(root).map(wordOf)).toEqual(CLASSES);
    const heads = [...root.querySelectorAll('section > h2')];
    expect(heads.map((h) => h.textContent)).toEqual(CLASSES);
    expect([...ix.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(heads.map((h) => `#${h.id}`));
    const by = (word) => heads.find((h) => h.textContent === word);
    const [faith, magic, cultures] = [by('Gods'), by('What magic can make up for'), by('Cultural tradition')];
    expect([faith.id, magic.id, cultures.id]).toEqual(['faith', 'magic', 'cultures']);
    expect(rowsUnder(magic)).toHaveLength(0);
    heads.forEach((h, i) => {
      const count = countOf(linksOf(root)[i]);
      if (h === magic || h === by('Magical capability')) expect(count, h.textContent).toBeNull();
      else expect(count, h.textContent).toBe(String(rowsUnder(h).length));
    });
    expect(names(faith)).toEqual(CD.faith.axes.map((a) => a.label));
    expect(rowsUnder(faith).map((li) => [...li.querySelectorAll('.cx-body p')].map((p) => p.textContent))).toEqual(CD.faith.axes.map((a) => a.lines));
    const faithPs = [...faith.parentElement.querySelectorAll(':scope > p')];
    expect(faithPs).toHaveLength(1);
    expect(faithPs[0].textContent.startsWith(CD.faith.authorship), 'the authorship line').toBe(true);
    ['pantheon-rank', 'magic-level', 'magic-rows', 'magic-legality', 'magic-reliance'].forEach((id) => {
      const h = by(L(id).concept);
      expect(h.parentElement.querySelector('p').textContent, id).toBe(L(id).blurb);
      expect(rowsUnder(h).map((li) => [li.querySelector('.cx-name').textContent, li.querySelector('.cx-body').textContent]), id)
        .toEqual(L(id).levels.map((v) => [v.name, v.reading]));
    });
    expect(magic.parentElement.querySelector('p').textContent).toBe(WORKS_TEXT);
    expect(cultures.parentElement.querySelector('p').textContent).toBe(CD.cultures.note);
    expect(names(cultures)).toEqual([...orderByName(CD.cultures.values.map((v) => v.label).filter((w) => w !== 'Mixed'), (w) => w), 'Mixed']);
    expect(ownInlineBreaches(root)).toEqual([]);
  });

  it('under a search, shows exactly the rows the page showed before its rebuild, its counts equal to its rows', () => {
    const LEVEL = ['None', 'Low', 'Medium', 'High'];
    const LEGAL = ['Forbidden', 'Restricted', 'Regulated', 'Tolerated', 'Celebrated'];
    // RE-AIMED (rows 1358 to 1365): every value of the same query, against the words the page prints now.
    const ROWS = ['Availability', 'Control', 'Religion', 'Risk', 'Uses of magic'];
    const RELIANCE = ['None', 'Present', 'Relied upon', 'Integral'];
    const ALL = [...LEVEL, ...ROWS, ...LEGAL, ...RELIANCE];
    const RANKS = ['Cult', 'Minor', 'Major'];
    const before = {
      magic: [...ALL, ...RANKS],
      faith: ROWS,
      law: [...LEVEL, ...LEGAL, 'Law', 'Temperament', ...RANKS],
      religion: [...ROWS, ...RANKS],
      black: [],
      latin: ['Latin-inspired'],
      the: [...ALL, 'Law', ...RANKS],
    };
    const c = page();
    const field = c.querySelector('input.cx-search');
    for (const [q, want] of Object.entries(before)) {
      fireEvent.change(field, { target: { value: q } });
      const root = c.querySelector('[data-compendium-filter-root]');
      const rows = [...root.querySelectorAll('li[data-filter-entry]')].filter((el) => !el.closest(RELATED) && shownEl(el));
      stillShown(rows.map((li) => li.querySelector('.cx-name').textContent), want, q, INSIDE[q]);
      for (const a of linksOf(root)) {
        const h = root.querySelector(`h2[id="${a.getAttribute('href').slice(1)}"]`);
        const count = countOf(a); // the part of one paragraph carries none
        if (count) expect(count, `${q}: ${a.textContent}`).toBe(String(rowsUnder(h).length));
      }
    }
  });
});

// ================================================ THE STRESS SECTION (SITE-PAGE COMPENDIUM 12) ====
// On the Institutions page's pattern: an index of its classes; "Stresses Compound" a head (anchor `stress`), its line and
// a roll of the stress types (each folding its note and its "At the table" line); "Reading a Settlement" a head over the
// six ladders, each a head of the next rank and a roll of its levels. No word moves. UNDER A SEARCH the rows shown are
// the rows the page showed before its rebuild (measured by execution at the lane's tip `a4bbcdef1`, whose Stress page is
// the join's `997fec6966`'s).
describe('the Stress section on the Institutions page\'s pattern', () => {
  afterEach(() => cleanup());
  const page = () => render(<CompendiumPanel standalone routeSection="stress" />).container;
  const shownEl = (el) => { for (let e = el; e; e = e.parentElement) { if (e.style && e.style.display === 'none') return false; } return true; };
  const LADDERS = CD.bandLadders.filter((l) => l.tab === 'stress');
  const rowsUnder = (h) => [...h.parentElement.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter(shownEl);

  it('an index of its parts; the crises a head, its line and a roll; the scales beside them; the sixteen things under Foundations', () => {
    const c = page();
    expect(c.querySelector('.sg > .sg-sheet'), 'the sheet').toBeTruthy();
    const root = c.querySelector('[data-compendium-filter-root]');
    const ix = root.querySelector('nav.sg-jump');
    // LISTS 114: one run of parts A to Z by heading, the crises among them; no heading stands over the scales.
    const CLASSES = orderByName(['Crises', 'Defensive posture', ...LADDERS.map((l) => l.concept)], (w) => w);
    expect(CLASSES).toEqual(['Criminal structure', 'Crises', 'Defence', 'Defensive posture', 'Foundations', 'Grain relief', 'Health', 'Safety', 'Severity']);
    expect(linksOf(root).map(wordOf)).toEqual(CLASSES);
    const targets = [...root.querySelectorAll('section > h2')];
    expect(targets.map((h) => h.textContent)).toEqual(CLASSES);
    // RE-AIMED (COMPENDIUM TRUE, 2026-12-25): one heading stands under a scale, over the words a crisis puts in place of the five.
    expect([...root.querySelectorAll('h3')].map((h) => h.textContent)).toEqual(['In a crisis']);
    const by = (word) => targets.find((h) => h.textContent === word);
    const crises = by('Crises');
    expect(crises.id).toBe('stress');
    expect([...ix.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(targets.map((h) => `#${h.id}`));
    targets.forEach((h, i) => expect(countOf(linksOf(root)[i]) ?? '0', h.textContent).toBe(String(rowsUnder(h).length)));
    expect(crises.parentElement.querySelector(':scope > p').textContent).toBe('A settlement in two crises at once bears the losses of both.');
    expect(CRISES).toHaveLength(15);
    expect(rowsUnder(crises).map((li) => [li.querySelector('.cx-name').textContent, ...[...li.querySelectorAll('.cx-body p')].map((p) => p.textContent)]))
      .toEqual(CRISES.map((k) => [k.name, k.note, `At the table: ${k.table}`]));
    expect(crises.parentElement.textContent).not.toContain("'"); // anchored: the row above reads every sentence of the part; the curled mark alone (row 1280)
    const MEASURES = orderByName(CD.causal.variableEntries, (v) => v.label).map((v) => [v.label, v.description]);
    expect(MEASURES).toHaveLength(16);
    LADDERS.forEach((l) => {
      const realm = ['severity', 'magnitude'].includes(l.id);
      const line = by(l.concept).parentElement.querySelector(':scope > p');
      expect(line.textContent, l.id).toBe(realm ? `${l.blurb}Under development` : l.blurb);
      expect(line.querySelectorAll('[data-under-development-mark]'), l.id).toHaveLength(realm ? 1 : 0);
      expect(rowsUnder(by(l.concept)).map((li) => [li.querySelector('.cx-name').textContent, li.querySelector('.cx-body').textContent]), l.id)
        .toEqual([...[...l.levels, ...(l.after || [])].map((v) => [v.name, v.reading]), ...(l.id === 'strain' ? MEASURES : [])]);
    });
    expect(ownInlineBreaches(root)).toEqual([]);
  });

  it('under a search, shows the rows that hold the word, its counts equal to its rows', () => {
    const MARKS = ['Strong', 'Adequate', 'Strained', 'Critical', 'Collapsed'];
    const SAFETY = ['Very safe', 'Safe', 'Moderate', 'Unsafe', 'Dangerous', 'Tense', 'Strained', 'Suspicious', 'Volatile', 'Desperate', 'Restricted', 'Quarantined', 'Critical', 'Controlled'];
    const before = {
      siege: ['Under siege', ...SAFETY], // "Desperate" is a siege's word; the measures say what rows 1317 and 1324 say: none names a siege now
      food: ['Famine', 'Mass migration', 'Under siege', ...MARKS, 'Food security', 'Stable', 'Strained', 'Vulnerable', 'Critical'], // the Library's word for health weighs food, and its sentence says so
      trade: ['Beast and raider threat', 'Religious conversion', 'Under siege', 'Wartime', ...MARKS, 'Economic capacity', 'Trade connectivity'],
      safety: SAFETY,
      crisis: ['Stable', 'Strained', 'Vulnerable', 'Critical', ...SAFETY, 'Minor', 'Moderate', 'Severe'],
    };
    const c = page();
    const field = c.querySelector('input.cx-search');
    for (const [q, want] of Object.entries(before)) {
      fireEvent.change(field, { target: { value: q } });
      const root = c.querySelector('[data-compendium-filter-root]');
      const rows = [...root.querySelectorAll('li[data-filter-entry]')].filter((el) => !el.closest(RELATED) && shownEl(el));
      stillShown(rows.map((li) => li.querySelector('.cx-name').textContent), want, q, INSIDE[q]);
      expect(rows.every((li) => !li.querySelector('details')), `${q}: nothing to press`).toBe(true);
      for (const a of linksOf(root)) {
        const h = root.querySelector(`[id="${a.getAttribute('href').slice(1)}"]`);
        expect(countOf(a) ?? '0', `${q}: ${a.textContent}`).toBe(String(rowsUnder(h).length));
      }
    }
  });
});

// ================================================ THE CALAMITY SECTION (SITE-PAGE COMPENDIUM 12) ====
// On the Institutions page's pattern: the lead as the page's note; an index of its classes; "Flavours", "Severity bands"
// (with its note) and "Terrain chooses the flavour" a head and a roll each; every flavour keeps its address
// (`calamity-<key>`) on its row; the anchor `calamity` kept. No word moves. UNDER A SEARCH the rows shown are the rows
// the page showed before its rebuild (measured by execution at the lane's tip `549dd1f8f`, whose Calamity page is the
// join's `997fec6966`'s).
describe('the Calamity section on the Institutions page\'s pattern', () => {
  afterEach(() => cleanup());
  const page = () => render(<CompendiumPanel standalone routeSection="calamity" />).container;
  const shownEl = (el) => { for (let e = el; e; e = e.parentElement) { if (e.style && e.style.display === 'none') return false; } return true; };
  const CAL = CD.calamity;
  const CLASSES = ['Kinds', 'Severity']; // LISTS 116: A to Z by heading; the second pass took the third part out (row 1270)
  const rowsUnder = (h) => [...h.parentElement.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter(shownEl);
  const pairs = (h) => rowsUnder(h).map((li) => [li.querySelector('.cx-name').textContent, li.querySelector('.cx-body').textContent]);

  it('the lead, an index of its classes, a head and a roll a class, each flavour at its address', () => {
    const c = page();
    expect(c.querySelector('.sg > .sg-sheet'), 'the sheet').toBeTruthy();
    const root = c.querySelector('[data-compendium-filter-root]');
    expect(root.querySelectorAll('[id="calamity"]')).toHaveLength(1);
    expect(root.querySelector('.sg-prose p').textContent).toBe('A calamity is a rare disaster. It ruins a few of a settlement’s lesser institutions, kills some of its people, and drives others away. The land decides its kind, but a flood and a fire do the same harm.');
    const ix = root.querySelector('nav.sg-jump');
    expect(linksOf(root).map(wordOf)).toEqual(CLASSES);
    const heads = [...root.querySelectorAll('section > h2')];
    expect(heads.map((h) => h.textContent)).toEqual(CLASSES);
    expect([...ix.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(heads.map((h) => `#${h.id}`));
    heads.forEach((h, i) => expect(countOf(linksOf(root)[i]), h.textContent).toBe(String(rowsUnder(h).length)));
    expect(pairs(heads[0])).toEqual([['Great Fire', 'Strikes in forest and farmland.'], ['Great Flood', 'Strikes in river valleys.'], ['Great Quake', 'Strikes in mountains and rolling hills.'], ['Great Storm', 'Strikes on the coast and in the desert.']]);
    expect(rowsUnder(heads[0]).map((li) => li.id)).toEqual(orderByName(CAL.flavors, (f) => f.title).map((f) => `calamity-${f.key}`));
    expect(heads[1].parentElement.querySelector(':scope > p').textContent).toBe('When you bring on a calamity yourself, you choose how hard it strikes.');
    expect(pairs(heads[1])).toEqual([
      ['Minor', 'Fewer people die or leave, and about half as many institutions are ruined.'],
      ['Moderate', 'It strikes as hard as one that comes by itself.'],
      ['Severe', 'More people die or leave. No more institutions are ruined than in a moderate one.'],
    ]);
    expect(ownInlineBreaches(root)).toEqual([]);
  });

  it('under a search, shows exactly the rows the page showed before its rebuild, its counts equal to its rows', () => {
    const before = {
      flood: ['Great Flood'], fire: ['Great Fire'], minor: ['Minor'], river: ['Great Flood'], the: ['Great Storm'], die: ['Minor', 'Severe'], scale: [],
    };
    const c = page();
    const field = c.querySelector('input.cx-search');
    for (const [q, want] of Object.entries(before)) {
      fireEvent.change(field, { target: { value: q } });
      const root = c.querySelector('[data-compendium-filter-root]');
      const rows = [...root.querySelectorAll('li[data-filter-entry]')].filter((el) => !el.closest(RELATED) && shownEl(el));
      stillShown(rows.map((li) => li.querySelector('.cx-name').textContent), want, q, INSIDE[q]);
      expect(rows.every((li) => !li.querySelector('details')), `${q}: nothing to press`).toBe(true);
      for (const a of linksOf(root)) {
        const h = root.querySelector(`[id="${a.getAttribute('href').slice(1)}"]`);
        expect(countOf(a) ?? '0', `${q}: ${a.textContent}`).toBe(String(rowsUnder(h).length));
      }
    }
  });
});

// ============================================= THE NEIGHBOURS SECTION (SITE-PAGE COMPENDIUM 13) ====
// On the Institutions page's pattern: the relationship types a roll under the lead (the lead their paragraph, the anchor
// `neighbours` on their class; the join printed no head over them and none is added), each row folding its effect;
// "Cross-Settlement Systems" a head and a roll, each row folding its line. No word moves. UNDER A SEARCH the rows shown
// are the rows the page showed before its rebuild (measured by execution at the lane's tip `c93a5b022`, whose Neighbours
// page and panel filter are the join's `997fec6966`'s).
describe('the Neighbours section on the Institutions page\'s pattern', () => {
  afterEach(() => cleanup());
  const page = () => render(<CompendiumPanel standalone routeSection="neighbours" />).container;
  const shownEl = (el) => { for (let e = el; e; e = e.parentElement) { if (e.style && e.style.display === 'none') return false; } return true; };
  const REL = orderByName(CD.relationships.entries, (r) => r.label); // LISTS 119
  const CROSS = ['Conflicts', 'Contacts', 'Ending a link', 'Renaming']; // LISTS 120, the names of row 1374
  const pairs = (sec) => [...sec.querySelectorAll(':scope > ul.cx-roll > li[data-filter-entry]')].filter(shownEl)
    .map((li) => [li.querySelector('.cx-name').textContent, li.querySelector('.cx-body').textContent]);

  it('the relationship types a roll under the lead at `neighbours`; "Cross-Settlement Systems" a head and a roll', () => {
    const c = page();
    expect(c.querySelector('.sg > .sg-sheet'), 'the sheet').toBeTruthy();
    const root = c.querySelector('[data-compendium-filter-root]');
    const secs = [...root.querySelectorAll(':scope > section')];
    expect(secs).toHaveLength(2);
    expect(secs[0].id).toBe('neighbours');
    expect(root.querySelectorAll('[id="neighbours"]')).toHaveLength(1);
    // SPELLING 1 (the owner, 2026-12-19, "Do British spelling everywhere"; the chair's ruling of 17:09 UTC): the word moved to its British form.
    expect(secs[0].querySelector(':scope > p').textContent).toBe('How two settlements of one campaign can stand to each other, and what passes between them.');
    expect(secs[0].querySelectorAll(':scope > p [data-under-development-mark]')).toHaveLength(1); // row 1371
    expect(pairs(secs[0])).toEqual(REL.map((r) => [r.label, r.effect]));
    expect([...root.querySelectorAll('h2')].map((h) => h.textContent)).toEqual(['Between linked settlements']);
    expect(secs[1].querySelector(':scope > h2').textContent).toBe('Between linked settlements');
    expect(pairs(secs[1]).map(([n]) => n)).toEqual(CROSS);
    expect(pairs(secs[1]).find(([n]) => n === 'Ending a link')[1]).toBe('Delete one of the two settlements, and the contacts and conflicts between them leave the other.'); // the code's own way (2026-12-25): no press ends a link alone
    expect(ownInlineBreaches(root)).toEqual([]);
  });

  it('under a search, shows exactly the rows the page showed before its rebuild, open', () => {
    // RE-AIMED (rows 1370 to 1374): every value of the same query, against the words the page prints now.
    const before = {
      trade: ['Allied', 'Hostile', 'Trade partner'], military: [], npc: [],
      conflict: ['Conflicts', 'Ending a link'], 'leave the other': ['Ending a link'], both: [], // 2026-12-25: a link ends with one of its two settlements, and the line says so
      the: ['Allied', 'Cold war', 'Criminal network', 'Hostile', 'Neutral', 'Patron', 'Rival', 'Trade partner', 'Conflicts', 'Contacts', 'Ending a link', 'Renaming'],
      settlement: ['Client', 'Contacts', 'Ending a link', 'Renaming'], 'war ': ['Cold war'], cold: ['Cold war'],
    };
    const c = page();
    const field = c.querySelector('input.cx-search');
    for (const [q, want] of Object.entries(before)) {
      fireEvent.change(field, { target: { value: q } });
      const root = c.querySelector('[data-compendium-filter-root]');
      const rows = [...root.querySelectorAll('li[data-filter-entry]')].filter((el) => !el.closest(RELATED) && shownEl(el));
      stillShown(rows.map((li) => li.querySelector('.cx-name').textContent), want, q, INSIDE[q]);
      expect(rows.every((li) => !li.querySelector('details')), `${q}: nothing to press`).toBe(true);
    }
  });
});

// ============================================= THE OPERATIONS SECTION (SITE-PAGE COMPENDIUM 13) ====
// On the Institutions page's pattern: the page's two lines as notes and its count line as the lead; the class buttons,
// the legend and the keys' toggle kept; an index of its classes; each class (canon, macro, mechanical) a head and a roll,
// each operation at its address (`op-<key>`) folding its own words. No word moves. UNDER A SEARCH the rows shown are the
// rows the page showed before its rebuild (measured by execution at the lane's tip `f68361028`, whose Operations page is
// the join's `997fec6966`'s), as sets: the rows now stand under their class heads.
describe('the Operations section on the Institutions page\'s pattern', () => {
  afterEach(() => cleanup());
  const page = () => render(<CompendiumPanel standalone routeSection="operations" />).container;
  const shownEl = (el) => { for (let e = el; e; e = e.parentElement) { if (e.style && e.style.display === 'none') return false; } return true; };
  const rowsUnder = (h) => [...h.parentElement.querySelectorAll(':scope > ul.cx-roll > li[data-filter-entry]')].filter(shownEl);
  const shownIds = (root) => [...root.querySelectorAll('li[data-filter-entry]')].filter((el) => !el.closest(RELATED) && shownEl(el)).map((li) => li.id);

  it('the notes, the lead, the buttons, the legend, the toggle; an index; a head and a roll a class, each row at its address', async () => {
    const { shownOperations } = await import('../../src/lib/underDevelopmentOperations.js');
    const OPS = shownOperations(CD.operations.entries);
    const c = page();
    expect(c.querySelector('.sg > .sg-sheet'), 'the sheet').toBeTruthy();
    const root = c.querySelector('[data-compendium-filter-root]');
    expect(root.querySelectorAll('[id="operations"]')).toHaveLength(1);
    expect(root.querySelector('.cx-lead p').textContent).toBe(`${OPS.length} operations`);
    // RE-AIMED (CURES AFTER 14, C3 part two, the chair's order: one order on every section page): a filter carries no figure; each class's count
    // stands in the index beside its link (asserted below). Before, it read 'Canon (5)', 'Macro (14)', 'Mechanical (60)' (STRICT E 2,
    // signed by the chair 07:17 UTC: 59 to 60, the one regenerated entry op-setbookmarksside (mechanical)).
    expect([...root.querySelectorAll('.cx-filters button')].map((b) => b.textContent)).toEqual(['All', 'Canon', 'Macro', 'Mechanical', 'Show keys']);
    const ix = root.querySelector('nav.sg-jump');
    expect(ix.getAttribute('aria-label')).toBe('Jump to');
    const heads = [...root.querySelectorAll('section > h2')];
    expect(heads.map((h) => h.textContent)).toEqual(['Canon', 'Macro', 'Mechanical']);
    expect([...ix.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(heads.map((h) => `#${h.id}`));
    heads.forEach((h, i) => {
      const want = orderByName(OPS.filter((o) => o.klass === h.textContent.toLowerCase()), (o) => o.label); // LISTS 121
      expect(countOf(linksOf(root)[i])).toBe(String(want.length));
      expect(rowsUnder(h).map((li) => [li.id, li.querySelector('.cx-name').textContent, [...li.querySelectorAll('.cx-body p')].map((p) => p.textContent)]))
        .toEqual(want.map((o) => [`op-${o.opType.toLowerCase()}`, o.label, [o.description, o.undoToken ? 'Can be undone' : 'Cannot be undone']]));
    });
    expect(root.querySelector('[data-key]')).toBeNull();
    fireEvent.click([...root.querySelectorAll('button')].find((b) => b.textContent === 'Show keys'));
    const first = root.querySelector('#op-applyevent');
    expect([...first.querySelectorAll('.cx-body p')].map((p) => p.textContent)).toEqual([OPS[0].description, 'applyEvent', 'scope: save', 'receipt: eventLog-entry', 'Can be undone']);
    expect(ownInlineBreaches(root)).toEqual([]);
  });

  it('under a search, shows exactly the rows the page showed before its rebuild, open, its counts equal to its rows', () => {
    const c = page();
    const field = c.querySelector('input.cx-search');
    const before = {
      // RE-AIMED 2026-12-25: the account's file is gone, and three rows with it (op-importaccountdata, op-executeimportreconciliationdraft,
      // op-createimportedcampaign): macro 14 to 12, undo 78 to 75, save 19 to 17, the 60 to 59, settlement 38 to 37, with the keys save 44 to 42 and receipt 78 to 75
      // RE-AIMED 2026-12-24 (VERSIONS): the store's own snapshots left the registry, two rows with them (op-recordsnapshot, op-reverttosnapshot): canon 10 to 8,
      // undo 80 to 78, save 20 to 19, the 62 to 60, settlement 40 to 38, with the keys save 46 to 44 and receipt 80 to 78; "can be undone" 17 to 15 (the first, and a commit, which claims none)
      // RE-AIMED 2026-12-22 (RUN 2, 6cc78bf585, "Hide marks"): op-setdossiermarks joins: undo 79 to 80, the 61 to 62, settlement 39 to 40, receipt with the keys 79 to 80
      // SET TO THE NEW TRUTH 2026-12-25 (SEARCH IDEAS): "undo" is a word of its own and not the start of "undone", 75 to 2; "can be undone" is asked by its one telling
      // word, the exact line first, 15 to 75; an operation is found by its own key though the keys are not shown, "applyevent" 0 to 2
      canon: 8, macro: 12, event: 6, undo: 2, 'can be undone': 77, // 2026-12-26: 75 to 77, the two choices of the printed sheet (setPrintSize, setPrintPaper); // STRICT E 2, signed: undo 78 to 79 by op-setbookmarksside's "Cannot be undone"; // STRICT E row 120: every row now says whether it can be undone
      save: 17, receipt: 0, applyevent: 2, the: 61, /* STRICT E 2: 60 to 61, op-setbookmarksside ("Choose the side ...") */ settlement: 39, /* 37 to 38, the same entry ("a settlement's page"); 38 to 39, part 8 row 199's label "Save an edit to the open settlement" */
    };
    const check = (want, q) => {
      const root = c.querySelector('[data-compendium-filter-root]');
      const ids = shownIds(root);
      if (Array.isArray(want)) stillShown(ids, want, q, INSIDE[q]); else expect(ids.length, q).toBe(want);
      expect([...root.querySelectorAll('li[data-filter-entry]')].filter((el) => !el.closest(RELATED) && shownEl(el)).every((li) => !li.querySelector('details')), `${q}: nothing to press`).toBe(true);
      for (const a of linksOf(root)) {
        const h = root.querySelector(`[id="${a.getAttribute('href').slice(1)}"]`);
        expect(countOf(a) ?? '0', `${q}: ${a.textContent}`).toBe(String(rowsUnder(h).length));
      }
    };
    for (const [q, want] of Object.entries(before)) { fireEvent.change(field, { target: { value: q } }); check(want, q); }
    fireEvent.change(field, { target: { value: '' } });
    fireEvent.click([...c.querySelectorAll('button')].find((b) => b.textContent === 'Show keys'));
    for (const [q, want] of Object.entries({ event: 6 /* 2026-12-25: 7 to 6, a key that only holds the letters */, save: 42, receipt: 77 /* STRICT E 2: 78 to 79, op-setbookmarksside's row prints its keys */, applyevent: ['op-applyevent'] /* 2026-12-25: a very name answers alone */ })) {
      fireEvent.change(field, { target: { value: q } }); check(want, `keys shown, ${q}`);
    }
  });
});

// =========================================== THE LIVING WORLD SECTION (SITE-PAGE COMPENDIUM 13) ====
// On the Institutions page's pattern: the lead (its Realm mark kept) and the keys' toggle; an index of its classes; each
// class a head (its anchor kept), its paragraph and a roll, each row folding its own words. No word moves. UNDER A SEARCH
// the rows shown are the rows the page showed before its rebuild (measured by execution at the lane's tip `0a2d443bd`,
// whose Living World page is the join's `997fec6966`'s), as sets; the pressures all or none, as their block was.
describe('the Living World section on the Institutions page\'s pattern', () => {
  afterEach(() => cleanup());
  const page = () => render(<CompendiumPanel standalone routeSection="living-world" />).container;
  const shownEl = (el) => { for (let e = el; e; e = e.parentElement) { if (e.style && e.style.display === 'none') return false; } return true; };
  const rowsUnder = (h) => [...h.parentElement.querySelectorAll(':scope > ul.cx-roll > li[data-filter-entry]')].filter(shownEl);
  const names = (h) => rowsUnder(h).map((li) => li.querySelector('.cx-name').textContent);

  it('the lead and its mark, an index of its classes; a head, a paragraph and a roll a class, anchors kept', () => {
    const c = page();
    expect(c.querySelector('.sg > .sg-sheet'), 'the sheet').toBeTruthy();
    const root = c.querySelector('[data-compendium-filter-root]');
    expect(root.querySelectorAll('[id="living-world"]')).toHaveLength(1);
    expect(root.querySelector('.cx-note p').textContent).toMatch(/^The living world is what happens in a campaign’s realm as time passes\./);
    expect(root.querySelectorAll('.cx-note > [data-under-development-mark]')).toHaveLength(1);
    const heads = [...root.querySelectorAll('section > h2')];
    // Second pass, row 1354: the sixteen measures stand on Crises and safety (read there). LISTS 122: the parts A to Z by heading; 123 to 125: every list A to Z by the name printed.
    const [PRESSURES, SYSTEMS, PRESETS] = ['Pressures', 'Systems', 'Presets'];
    expect(heads.map((h) => h.textContent)).toEqual(orderByName([PRESSURES, SYSTEMS, PRESETS, 'Birth and death', 'NPC goals'], (w) => w));
    const by = (word) => heads.find((h) => h.textContent === word);
    expect([PRESSURES, SYSTEMS, PRESETS, 'Birth and death', 'NPC goals'].map((w) => by(w).id)).toEqual(['pressures', 'systems', 'presets', 'lifecycle', 'npc-goals']);
    const ix = root.querySelector('nav.sg-jump');
    expect(ix.getAttribute('aria-label')).toBe('Jump to');
    expect([...ix.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(heads.map((h) => `#${h.id}`));
    heads.forEach((h, i) => expect(countOf(linksOf(root)[i]), h.textContent).toBe(String(rowsUnder(h).length)));
    expect(names(by(PRESSURES))).toEqual(orderByName(CD.pressures.entries, (p) => p.label).map((p) => p.label));
    expect(rowsUnder(by(SYSTEMS)).map((li) => li.id)).toEqual(orderByName(CD.systems, (s) => s.label).map((s) => `system-${s.id.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`));
    expect(names(by(PRESETS))).toEqual(orderByName(CD.presets, (p) => p.label).map((p) => `${p.label}${p.isDefault ? ' (the default)' : ''}`));
    expect(names(by('Birth and death'))).toEqual(orderByName(CD.lifecycle.remnants, (r) => r.label).map((r) => r.label));
    expect(by('Birth and death').parentElement.querySelector(':scope > p').textContent).toBe(CD.lifecycle.satellites);
    expect(rowsUnder(by('NPC goals')).map((li) => [li.querySelector('.cx-name').textContent, li.querySelector('.cx-body').textContent]))
      .toEqual(orderByName(CD.npcGoals.entries, (g) => g.label).map((g) => [g.label, g.reading]));
    expect(root.querySelector('[data-key]')).toBeNull();
    expect([...root.querySelectorAll('button')].filter((b) => b.textContent === 'Show keys'), 'row 1327').toHaveLength(0);
    expect(ownInlineBreaches(root)).toEqual([]);
  });

  it('under a search, shows exactly the rows the page showed before its rebuild, open, its counts equal to its rows', () => {
    const c = page();
    const field = c.querySelector('input.cx-search');
    const shownNames = () => [...c.querySelector('[data-compendium-filter-root]').querySelectorAll('li[data-filter-entry]')].filter((el) => !el.closest(RELATED) && shownEl(el))
      .map((li) => li.querySelector('.cx-name').textContent).sort();
    const P = CD.pressures.entries.map((p) => p.label);
    const check = (q, want) => {
      fireEvent.change(field, { target: { value: q } });
      const root = c.querySelector('[data-compendium-filter-root]');
      if (Array.isArray(want)) stillShown(shownNames(), want, q, INSIDE[q]); else expect(shownNames().length, q).toBe(want);
      expect([...root.querySelectorAll('li[data-filter-entry]')].filter((el) => !el.closest(RELATED) && shownEl(el)).every((li) => !li.querySelector('details')), `${q}: nothing to press`).toBe(true);
      for (const a of linksOf(root)) {
        const h = root.querySelector(`[id="${a.getAttribute('href').slice(1)}"]`);
        expect(countOf(a) ?? '0', `${q}: ${a.textContent}`).toBe(String(rowsUnder(h).length));
      }
    };
    // RE-AIMED (rows 1316 to 1355): every value of the same query, against the words the page prints now.
    check('food', ['Food', 'Static campaign']); // 2026-12-25: each pressure by its own words, where the block stood whole before; and the preset that says what still changes
    check('ruin', ['New and lost steadings', 'The Great Calamity', 'Relic ruin']);
    check('seat', ['Secure office']);
    check('band', ['Abandoned site']);
    check('no preset', 1); // row 1321: the two dormant systems left the page; 2026-12-25: a line of chair-words says it once
    check('runs in', 22); // 2026-12-25: 19 to 22, its telling word is "run"
    check('intensity', 0); // row 1348: the line says "How eventful the realm is"
    check('the', 37); // 2026-12-25: 42 to 37, a word and not the letters inside "other", and the static campaign's line; // row 1354: the sixteen measures moved to Crises and safety
    check('goal', 0);
    check('surplus', 0);
    fireEvent.change(field, { target: { value: '' } });
    check('enabled', 0); check('food_security', []); // rows 1327: no key is printed, so none is searched
  });
});

// ================================================= THE A TO Z SECTION (SITE-PAGE COMPENDIUM 13) ====
// On the Institutions page's pattern: its line as a note; an index of its letters; each letter a head and a roll, each
// entry a plain row whose name is its link and whose kind is its mark (the index before `#az`, whose every link is an
// entry's). No word moves. `#az` stays the body's one wrapper,
// so UNDER A SEARCH each letter is kept or hidden whole, as on the join (measured by execution at the lane's tip
// `e5906305d`, whose A to Z is the join's `997fec6966`'s: the same links in the same order on eleven words).
describe('the A to Z section on the Institutions page\'s pattern', () => {
  afterEach(() => cleanup());
  const page = () => render(<CompendiumPanel standalone routeSection="a-z" />).container;
  const shownEl = (el) => { for (let e = el; e; e = e.parentElement) { if (e.style && e.style.display === 'none') return false; } return true; };
  const rowsUnder = (h) => [...h.parentElement.querySelectorAll(':scope > ul.cx-roll > li[data-filter-entry]')].filter(shownEl);

  it('an index of its letters with no figure, a head and a roll a letter, each row its link and its kind', () => {
    const c = page();
    expect(c.querySelector('.sg > .sg-sheet'), 'the sheet').toBeTruthy();
    const az = c.querySelector('[data-compendium-filter-root] > #az');
    const heads = [...az.querySelectorAll('section > h2')];
    const rows = heads.flatMap(rowsUnder);
    expect(az.querySelector('.cx-note'), 'no line over the letters (row 1260)').toBeNull();
    expect(rows).toHaveLength(compendiumGlobalSearchIndex().length);
    expect(heads.map((h) => h.textContent).join('')).toMatch(/^[A-Z#]+$/);
    const ix = az.previousElementSibling;
    expect(ix.matches('nav.sg-jump'), 'the index stands before #az').toBe(true);
    expect(az.querySelector('nav')).toBeNull();
    expect(ix.getAttribute('aria-label')).toBe('Jump to');
    expect([...ix.querySelectorAll('a')].map((a) => [a.getAttribute('href'), a.textContent])).toEqual(heads.map((h) => [`#${h.id}`, h.textContent]));
    expect(linksOf(c).map(countOf).filter(Boolean), 'the letters alone (row 1264)').toHaveLength(0);
    expect([...az.querySelectorAll('section > ul')].every((ul) => ul.matches('.cx-roll.cx-roll--index')), 'two columns, as a book\'s index (row 1263)').toBe(true);
    // LISTS 126: a leading "The" is not counted: The Great Calamity stands under G; the names of a letter A to Z
    const nameOf = (li) => li.querySelector('.cx-name a').textContent;
    expect(heads.find((h) => rowsUnder(h).some((li) => nameOf(li) === 'The Great Calamity'))?.textContent).toBe('G');
    expect(rows.map(nameOf)).toEqual(orderByName(rows.map(nameOf), (w) => w));
    const row = (name) => rows.find((li) => nameOf(li) === name);
    expect(row('Village').querySelector('a').getAttribute('href')).toBe('/compendium/tiers#tier-village');
    expect(row('Village').querySelector('.cx-core').textContent).toBe('Size');
    for (const [name, kind] of [['Blacksmith', 'Institution'], ['Famine', 'Crisis'], ['Port', 'Trade route'], ['Desert', 'Size and region'], ['Active frontier', 'Regional threat'], ['Struggling', 'Prosperity']]) {
      expect(row(name)?.querySelector('.cx-core').textContent, name).toBe(kind);
    }
    expect(row('The Great Calamity').querySelectorAll('[data-under-development-mark]')).toHaveLength(1);
    expect(row('Village').querySelectorAll('[data-under-development-mark]')).toHaveLength(0);
    expect(rows.every((li) => li.querySelector('.cx-plain') && !li.querySelector('details'))).toBe(true);
    expect(ownInlineBreaches(az, '[data-under-development-mark]')).toEqual([]);
  });

  it('under a search, keeps or hides each letter whole, as the page did before its rebuild', () => {
    const before = { war: 23, trade: 39, // trade 41 to 42: part 8 row 199's label moves from P to S, beside "Set trade-good choices"
      // STRICT E 2, signed: war 23 to 24, op-setbookmarksside under C beside "Cold War"
      fire: 6, village: 1, the: 89, zzz: 0 }; // the: 110 to 111, the same entry ("Choose the side ..."); 111 to 109, part 8 row 199: P (Plague of Beasts, Patron) holds no "the" once "Persist ..." leaves it and hides whole (-3), S gains "Save an edit ..." (+1)
    // sheet 11, rows 1376 to 1378: 17 archetypes and 13 turns stand where 30 stood, by their new names: war 24 to 23, trade 42 to 39, the 109 to 89
    const c = page();
    const field = c.querySelector('input.cx-search');
    for (const q of ['war', 'fire', 'village', 'mages\u2019', 'Cemetery network', 'zzz']) {
      fireEvent.change(field, { target: { value: q } });
      const names = [...c.querySelectorAll('#az section .cx-name a')].filter(shownEl).map((a) => a.textContent).sort();
      expect(names, q).toEqual(askCompendium(q).direct.map((e) => e.term).sort());
      expect(names.length > 0, q).toBe(q !== 'zzz');
      expect([...c.querySelectorAll('#az section')].every((k) => k.querySelector('li')), q).toBe(true);
      expect(c.textContent.includes('No entry matches this search.'), q).toBe(q === 'zzz');
    }
  });
});

// ======================================== UNIT 5: NO MAGNIFIER; A NAMED ENTRY A LINK (SITE-PAGE COMPENDIUM 14) ====
// T-44 point 1: a section's field draws no magnifier (the front page draws none). The site's roadmap's sixth wave (4.E,
// Add 4): where an entry names another entry that has an address, the name is a link to it; a name with no address
// stays words. The names are linked where an entry's own field names another entry by its printed name: a system's
// "lit in" line names presets (each at `preset-<key>`), a terrain's row names its calamity's flavour (each at
// `calamity-<key>`), and an institution's services name an institution (each at `inst-<name>`). No word moves: each
// link's text is the word the page printed.
describe('unit 5: the sections\' field draws no magnifier; a named entry with an address is a link', () => {
  afterEach(() => { cleanup(); window.location.hash = ''; });

  it('no section page draws a magnifier in its field', () => {
    for (const s of ['tiers', 'economy', 'powers', 'institutions', 'operations', 'magic-and-religion', 'living-world', 'stress', 'calamity', 'neighbours', 'a-z']) {
      const { container } = render(<CompendiumPanel standalone routeSection={s} />);
      const field = container.querySelector('.sg .cx-hubsearch');
      expect(field, s).toBeTruthy();
      expect(field.querySelector('svg'), `${s}: no magnifier`).toBeNull();
      cleanup();
    }
  });

  it('follows two such links, each landing on its entry with the entry\'s text in view', async () => {
    // `from` names the naming entry's row by the name it prints.
    const follow = async (section, from, word) => {
      const { container } = render(<CompendiumPanel standalone routeSection={section} />);
      const row = [...container.querySelectorAll('li[data-filter-entry]')].find((li) => li.querySelector('.cx-name')?.textContent === from);
      expect(row, `${section}: the naming entry ${from}`).toBeTruthy();
      const link = [...row.querySelectorAll('.cx-body a')].find((a) => a.textContent === word);
      expect(link, `${section}: "${word}" is a link in ${from}`).toBeTruthy();
      const to = link.getAttribute('href');
      expect(to, `${section}: "${word}" links to an address`).toMatch(/^#[a-z0-9-]+$/);
      const target = container.querySelector(`li[id="${to.slice(1)}"]`);
      expect(target, `${section}: ${to} is an entry on the page`).toBeTruthy();
      const fold = target.querySelector('details'); // an institution's row alone folds its text (second pass, row 1296)
      expect(!!fold, section).toBe(section === 'institutions');
      if (fold) expect(fold.open, `${section}: ${to} folded before the click`).toBe(false);
      // The panel's own hash listener was added at mount, so it has run when this one hears the same event.
      const landed = new Promise((r) => {
        const on = (e) => { if (String(e.newURL).endsWith(to)) { window.removeEventListener('hashchange', on); r(); } };
        window.addEventListener('hashchange', on);
      });
      fireEvent.click(link);
      await landed;
      expect(window.location.hash, `${section}: the address followed`).toBe(to);
      if (fold) expect(fold.open, `${section}: ${to} open on landing`).toBe(true);
      expect(target.querySelector('.cx-body').textContent.length, `${section}: ${to} has its text`).toBeGreaterThan(0);
      cleanup();
      window.location.hash = '';
      return to;
    };
    expect(await follow('living-world', 'Momentum', CD.presets.find((p) => p.id === 'dramatic_campaign').label)).toBe('#preset-dramatic-campaign');
    expect(await follow('institutions', 'Market square', 'Weekly market')).toBe('#inst-weekly-market');
  });

  it('a name with no address stays words: the dormant line, the severity bands, a service no institution bears', () => {
    const { container } = render(<CompendiumPanel standalone routeSection="institutions" />);
    const market = container.querySelector('li[id="inst-market-square"] .cx-body');
    const services = market.querySelector('[data-inst-fact="Services"] dd');
    expect(services.textContent).toMatch(/Weekly market/);
    const linked = [...services.querySelectorAll('a')].map((a) => a.textContent);
    expect(linked).toEqual(['Weekly market']);
    cleanup();
    const cal = render(<CompendiumPanel standalone routeSection="calamity" />).container;
    const sev = [...cal.querySelectorAll('section')].find((s) => s.querySelector('h2')?.textContent === 'Severity');
    expect(sev.querySelectorAll('ul a')).toHaveLength(0);
  });
});

// ======================================== THE INDEX UNDER A SEARCH (SITE-PAGE COMPENDIUM 14) ====
// The panel's in-place filter hid a section's index under a search whose string is not among the index's own words,
// though the index's links and counts already narrow with the search (measured by execution at `ef589e803`: on the
// eight sections whose index narrows, 24 of 64 probes showed rows under a hidden index). The filter now keeps an index
// that narrows (`data-filter-keep`); an index left with no links is not kept, and the filter hides it as before. The A to Z's index does not narrow
// with the search (its letters and counts are the whole index's), so it is not kept and stands as before.
describe('the index under a search: kept where it narrows, every link to a shown head', () => {
  afterEach(() => cleanup());
  const shownEl = (el) => { for (let e = el; e; e = e.parentElement) { if (e.style && e.style.display === 'none') return false; } return true; };
  const SECTIONS = ['tiers', 'economy', 'powers', 'institutions', 'operations', 'magic-and-religion', 'living-world', 'stress', 'calamity'];

  it('wherever rows show, the index shows, and each of its links lands on a head the search shows', () => {
    for (const s of SECTIONS) {
      const { container } = render(<CompendiumPanel standalone routeSection={s} />);
      const field = container.querySelector('input.cx-search');
      for (const q of ['the', 'war', 'trade', 'fire', 'market', 'stress', 'zzz']) {
        fireEvent.change(field, { target: { value: q } });
        const root = container.querySelector('[data-compendium-filter-root]');
        // the parts that stand: a shown head with something shown under it
        const parts = [...root.querySelectorAll('section > h2')].filter((h) => shownEl(h) && [...h.parentElement.children].some((el) => el !== h && shownEl(el) && el.textContent.trim()));
        const ix = root.querySelector('nav.sg-jump');
        if (parts.length > 1) expect(ix && shownEl(ix), `${s} "${q}": ${parts.length} parts, the index shown`).toBe(true);
        expect(linksOf(root).map((a) => a.getAttribute('href')), `${s} "${q}": every part that stands is offered, and no other`)
          .toEqual(parts.length > 1 ? parts.map((h) => `#${h.id}`) : []);
        for (const a of linksOf(root)) {
          const h = root.querySelector(`[id="${a.getAttribute('href').slice(1)}"]`);
          expect(h && shownEl(h), `${s} "${q}": ${a.textContent} lands on a shown head`).toBe(true);
        }
        if (ix && shownEl(ix)) expect(ix.querySelectorAll('a').length, `${s} "${q}": a shown index draws links`).toBeGreaterThan(0);
      }
      cleanup();
    }
  });
});

// ======================================== UNIT 6: THE FLOOR OF WRITING (SITE-PAGE COMPENDIUM 14) ====
// The roadmap's decided item 5: no writing a visitor reads stands under 14 px, at 1,440 or at 390. Measured in the
// browser at `119f80b6d`: the page's own sheet set two runs under it, both at 390 (a fact's label, 12 px; the front
// page's group heads, 12 px). Every size the page's own sheet sets, at every width, is 14 px or more. (A size a shared
// part sets, the grammar's field labels and the house's small button among them, is listed in the lane's STATE.)
describe('unit 6: the floor of writing on the Compendium\'s own sheet', () => {
  it('every font size the page\'s own sheet sets is 14 px or more, at every width', () => {
    const css = readFileSync('src/styles/compendiumPage.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const sizes = [...css.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g)].map((m) => Number(m[1]));
    expect(sizes.length).toBeGreaterThan(5);
    expect(sizes.filter((px) => px < 14)).toEqual([]);
  });
});
