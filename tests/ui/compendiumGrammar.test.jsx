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
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
// RE-AIMED (CURES AFTER 16, item (32)): the Compendium's Operations section is hidden as the build stands
// (lib/compendiumOperationsGate.js compendiumOperationsShown; its HIDDEN branch is held by tests/ui/compendiumOperationsHidden.test.jsx).
// This file reads the section drawn: the build's switch is set on before the modules load (the search index is built at
// load), and again before each case where the file clears its stubs; every assertion is as it was.
vi.hoisted(() => { vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); });
import { render, cleanup, fireEvent } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { SIZE_LABEL } from '../../src/config/tierFacts.js';
import { formatCount } from '../../src/domain/formatNumber.js';
import { matchCompendium } from '../../src/components/compendium/CompendiumGlobalSearch.jsx';
import { compendiumGlobalSearchIndex } from '../../src/components/compendium/institutionSearchEntries.js';
import { CRISES } from '../../src/domain/compendium/sectionLists.js';
import { orderByName } from '../../src/design/organic/lookOrder.js';

// THE CUSTOM CONTENT SWITCH (src/lib/launchGate.js customContentShown; the owner, 2026-12-19: "Hide the custom content
// button and page"): this file holds the Compendium as it is drawn when the build shows that page, its assertions as they
// were; the hidden branch is held by tests/ui/compendiumCustomHidden.test.jsx.
beforeEach(() => { vi.stubEnv('VITE_CUSTOM_CONTENT_SHOWN', 'true'); vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); });
afterEach(() => { vi.unstubAllEnvs(); });

const { default: CompendiumPanel } = await import('../../src/components/CompendiumPanel.jsx');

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

describe('the Compendium front page in the grammar', () => {
  afterEach(() => cleanup());

  it('stands on the grammar\'s root and sheet, with the grammar\'s head', () => {
    const { container } = render(<CompendiumPanel standalone />);
    const sheet = container.querySelector('.sg > .sg-sheet');
    expect(sheet, 'the page\'s root is .sg > .sg-sheet').toBeTruthy();
    expect(sheet.querySelector('.sg-head .sg-kicker'), 'the kicker is struck (STRICT E row 3)').toBeNull();
    expect(sheet.querySelector('.sg-head h1')?.textContent).toBe('Compendium');
    expect(sheet.querySelector('.sg-head .sg-deck')?.textContent).toBe('How a settlement is forged, what it is made of, and how it runs.');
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
    expect([...nav.querySelectorAll('.cx-tile-name')].map((x) => x.textContent)).toEqual(['Living world', 'Operations', 'Calamity', 'Crises and safety', 'Economy', 'Institutions', 'Magic and religion', 'Neighbours', 'Powers', 'Size and region', 'A–Z index', 'Custom content']);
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
  it('stands on the reading sheet with the product\'s line first among the opening lines', () => {
    const c = page();
    const sheet = c.querySelector('.sg > .sg-sheet.sg-sheet--reading');
    expect(sheet, 'the reading sheet').toBeTruthy();
    expect(sheet.querySelector('.sg-head .sg-deck')).toBeNull();
    expect(sheet.querySelector('[data-compendium-filter-root] > .cx-note')?.textContent)
      .toBe('Every institution a settlement can hold: what calls for it, what it brings, and how it ties to the others.');
  });

  it('has an index by class whose every link lands on its class heading', () => {
    const c = page();
    const nav = c.querySelector('nav.sg-index[aria-label="Jump to"]');
    expect(nav).toBeTruthy();
    const links = [...nav.querySelectorAll('a')];
    expect(links.map((a) => a.textContent)).toEqual(['Economy', 'Crafts', 'Religious', 'Government', 'Infrastructure', 'Defense', 'Criminal', 'Magic', 'Adventuring', 'Entertainment', 'Exotic']);
    for (const a of links) {
      const id = a.getAttribute('href').replace(/^#/, '');
      expect(c.querySelector(`h2[id="${id}"]`)?.textContent, id).toBe(a.textContent);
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
        expect(['People', 'Size', 'Priority', 'Backing', 'Services', 'Flows into'], li.id).toContain(dt.textContent); // RE-AIMED: row 104 of the apple pass (12:18 UTC on 2026-12-19) // TOWN FIT 1 (F4): "People", ruled by the chair at 20:19 UTC on 2026-12-18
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
    const marks = [...c.querySelectorAll('nav.sg-index .cx-ix')];
    expect(marks.length).toBeGreaterThan(0);
    let sum = 0, shown = 0;
    for (const ix of marks) {
      const id = ix.querySelector('a').getAttribute('href').replace(/^#/, '');
      const count = ix.querySelector('.cx-count');
      const n = Number(count?.textContent);
      sum += n;
      if (!displayed(count)) continue;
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
      expect(shown, `${q}: a count is displayed`).toBeGreaterThan(0);
    }
    expect(countsHold(c, RESULTS).shown, 'under "Magic" four counts are displayed').toBe(4);
  });
  // SITE-PAGE COMPENDIUM 10, unit 1 (the chair's ruling on the reader's R1-1): UNDER A SEARCH THE PAGE SHOWS EXACTLY
  // THE ROWS THE BASE SHOWED FOR THAT SEARCH, and every displayed count equals its displayed rows. The base's rows
  // are pinned by id (`compendiumInstitutionsSearch.base.json`), read by execution on the base `cdd43784ba` in Chromium.
  it('under a search, shows exactly the rows the page showed before its rebuild (pinned by id), its counts equal to them', () => {
    const pinned = JSON.parse(readFileSync('tests/ui/compendiumInstitutionsSearch.base.json', 'utf8')).rows;
    // Second pass, rows 1299 and 1306 to 1315: a text in new words holds a word it did not hold, or no longer holds one.
    const MOVED = {
      trade: { gone: ['inst-craft-guilds-100-150', 'inst-smuggling-operation', 'inst-black-market'], come: ['inst-multiple-court-buildings', 'inst-district-markets-5-10', 'inst-slave-market-district'] },
      Rel: { gone: [], come: ['inst-multiple-courthouses', 'inst-fighting-pits'] },
      Magic: { gone: [], come: ['inst-gambling-district'] },
      Guild: { gone: [], come: ['inst-carriers-hiring-hall'] },
    };
    for (const [q, { gone, come }] of Object.entries(MOVED)) {
      for (const id of gone) expect(pinned[q], `${q}: ${id}`).toContain(id);
      pinned[q] = [...pinned[q].filter((id) => !gone.includes(id)), ...come];
    }
    expect(Object.keys(pinned)).toEqual(expect.arrayContaining(['trade', 'Rel', 'Magic', 'Guild', 'Economy', 'farm']));
    expect(pinned.trade).toHaveLength(30);
    const c = page();
    const field = c.querySelector('input.cx-search');
    // LISTS 110: the pinned rows, each class A to Z by the name printed: in the order they stand in at rest (held below).
    const atRest = [...c.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].map((li) => li.id);
    for (const [q, base] of Object.entries(pinned)) {
      const ids = atRest.filter((id) => base.includes(id));
      expect(ids, q).toHaveLength(base.length);
      fireEvent.change(field, { target: { value: q } });
      const rows = [...c.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter(displayed).map((li) => li.id);
      expect(rows, q).toEqual(ids);
      if (ids.length) countsHold(c, RESULTS);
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

  it('stands on the reading sheet with Back, the path line to the entry and the section\'s title', () => {
    const c = entry();
    const sheet = c.querySelector('.sg > .sg-sheet.sg-sheet--reading');
    expect(sheet, 'the reading sheet').toBeTruthy();
    expect([...sheet.querySelectorAll('.cx-back button')].map((b) => b.textContent)).toEqual(['Back to the Compendium']);
    const path = sheet.querySelector('.sg-head ol.cx-path[aria-label="Path"]');
    expect([...path.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['Compendium', 'Size and region', 'Village']);
    expect([...path.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/compendium', '/compendium/tiers']);
    expect(path.querySelector('li:last-child').getAttribute('aria-current')).toBe('page');
    expect(sheet.querySelector('.sg-head h1')?.textContent).toBe('Size and region');
    expect(document.getElementById(sheet.querySelector('input.cx-search')?.getAttribute('aria-labelledby'))?.textContent).toBe('Search this section');
  });

  it('sets each tier, route, threat and terrain as a field list, its headings and anchors kept', () => {
    const LANDS = orderByName(CD.terrain, (t) => t.id); // LISTS 99: the lands A to Z
    const c = entry();
    const root = c.querySelector('[data-compendium-filter-root]');
    expect(root.querySelector(':scope > div.sg-prose.cx-note#tiers > p')?.textContent)
      .toBe("A settlement's size sets its population range, the most institutions it can hold, and which kinds of institution it can have.");
    const lists = [...root.querySelectorAll(':scope > dl.sg-fields.cx-side')];
    expect(lists).toHaveLength(4);
    // the tiers: each its own landing, its word, its band under it in the label's column, its line
    const tiers = [...lists[0].children];
    expect(tiers.map((d) => d.id)).toEqual(CD.tiers.map((t) => `tier-${t.id}`));
    CD.tiers.forEach((t, i) => {
      const band = t.id === 'metropolis' ? `${formatCount(t.min)}+` : `${formatCount(t.min)}–${formatCount(t.max)}`;
      const dt = tiers[i].querySelector(':scope > dt');
      expect(dt.firstChild.textContent, t.id).toBe(SIZE_LABEL[t.id] || t.label);
      expect(dt.querySelector(':scope > span.cx-pop')?.textContent, t.id).toBe(`${band} pop.`);
      expect(tiers[i].querySelector(':scope > dd')?.textContent.length, t.id).toBeGreaterThan(0);
    });
    // RE-AIMED (CURES AFTER 14, C3 part two, the chair's order: one order on every section page): a section's heading is the bare h2 every section
    // page uses. Before, it read `:scope > h2.cx-sec`.
    expect([...root.querySelectorAll(':scope > h2:not([class])')].map((h) => [h.id, h.textContent]))
      .toEqual([['trade-routes', 'Trade routes'], ['threat', 'Monster threat'], ['terrain', 'Terrain']]);
    expect([...lists[1].querySelectorAll(':scope > div > dt')].map((d) => d.textContent))
      .toEqual(['Crossroads', 'Mountain Pass', 'Port', 'River', 'Road', 'Isolated']); // LISTS 98
    // a label longer than the phone's label column stays above its value
    expect([...lists[2].children].every((d) => d.classList.contains('cx-long'))).toBe(true);
    expect([...lists[2].querySelectorAll(':scope > div > dt')].map((d) => d.textContent))
      .toEqual(['Safe heartland', 'Active frontier', 'Embattled region']); // STRICT E 2 (ruled 17:46 UTC): Create's words (old Title Case)
    expect([...lists[3].querySelectorAll(':scope > div > dt')].map((d) => d.textContent)).toEqual(LANDS.map((t) => t.id.charAt(0).toUpperCase() + t.id.slice(1)));
    expect([...lists[3].querySelectorAll(':scope > div > dd')].map((d) => d.textContent)).toEqual(LANDS.map((t) => t.reading));
    for (const id of ['tiers', 'trade-routes', 'threat', 'terrain', ...CD.tiers.map((t) => `tier-${t.id}`)]) {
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
  it('prints the words the pass ruled, to the character (2,135 characters)', () => {
    const t = entry().querySelector('[data-compendium-filter-root]').textContent;
    expect(t.length).toBe(2135);
    expect(createHash('sha256').update(t).digest('hex')).toBe('54e9b1cb98d0b17ac8c0659e757c5b5d43ca37caf5e19ac8c37fee09fc955278');
  });

  it('no element of the page\'s own carries an inline size, stripe, corner, shadow, fill or colour (one colour for the tiers)', () => {
    const c = entry();
    expect(ownInlineBreaches(c.querySelector('.sg'))).toEqual([]);
    expect([...c.querySelectorAll('[data-compendium-filter-root] [style]')].map((el) => el.getAttribute('style'))).toEqual([]);
  });

  it('the page\'s own stylesheet carries the entry\'s rules: the band, the note, the heading, the anchor, and at 390 the label beside its value', () => {
    const css = readFileSync('src/styles/compendiumPage.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).toMatch(/\.sg \.cx-pop \{[^}]*display: block;[^}]*color: var\(--oc-ink-secondary\)/);
    expect(css).toMatch(/\.sg \.cx-note \{[^}]*max-width: 34\.5rem;/);
    // RE-AIMED (CURES AFTER 14, C3 part two, the chair's order: one order on every section page): the heading is the bare h2 and the room above it is
    // the roll's, left by the field list. Before, it read `.sg h2.cx-sec { margin-top: var(--space-8); }`.
    expect(css).not.toMatch(/h2\.cx-sec/);
    expect(css).toMatch(/\.sg \.sg-fields\.cx-side \{[^}]*margin-bottom: var\(--space-7\);/);
    expect(css).toMatch(/\.sg \.sg-fields\.cx-side > div \{[^}]*scroll-margin-top: calc\(var\(--sf-header-h\) \+ var\(--space-4\)\);/);
    const phone = css.match(/@media \(max-width: 600px\) \{\s*\.sg \.sg-fields\.cx-side > div \{([^}]*)\}\s*\.sg \.sg-fields\.cx-side > div\.cx-long \{([^}]*)\}/);
    expect(phone, 'the 390 rule').toBeTruthy();
    expect(phone[1]).toMatch(/grid-template-columns: 112px 1fr;/);
    expect(phone[2]).toMatch(/grid-template-columns: 1fr;/);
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
    .map((l) => (l.id === 'chain-status' ? { ...l, levels: orderByName(l.levels, (v) => v.name) } : l));
  const CLASSES = orderByName([...LADDERS.map((l) => l.concept), 'Exports and imports'], (w) => w);
  const shownEl = (el) => { for (let e = el; e; e = e.parentElement) { if (e.style && e.style.display === 'none') return false; } return true; };

  it('stands on the reading sheet with its line as the deck, an index of its classes, a head and a roll a class', () => {
    const c = page();
    const sheet = c.querySelector('.sg > .sg-sheet.sg-sheet--reading');
    expect(sheet, 'the reading sheet').toBeTruthy();
    // RE-AIMED (CURES AFTER 14, C3 part two, the chair's order: one order on every section page): the section's line leaves the head and stands first
    // among the opening lines, every letter kept. Before, it read the line as the head's deck (`.sg-head .sg-deck`).
    expect(sheet.querySelector('.sg-head .sg-deck')).toBeNull();
    const root = c.querySelector('[data-compendium-filter-root]');
    expect(root.querySelector(':scope > .cx-note')?.textContent).toBe('How a settlement makes its living, feeds itself, and trades.');
    expect(root.querySelectorAll('[id="economy"]'), 'the section\'s landing anchor').toHaveLength(1);
    const ix = root.querySelector('nav.sg-index');
    expect([...ix.querySelectorAll('a')].map((a) => a.textContent)).toEqual(CLASSES);
    const heads = [...root.querySelectorAll('section > h2')];
    expect(heads.map((h) => h.textContent)).toEqual(CLASSES);
    expect([...ix.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(heads.map((h) => `#${h.id}`));
    expect([...ix.querySelectorAll('.cx-count')].map((n) => n.textContent)).toEqual(LADDERS.map((l) => String(l.levels.length)));
    LADDERS.forEach((l) => {
      const sec = heads.find((h) => h.textContent === l.concept).parentElement;
      expect(sec.querySelector('p')?.textContent, `${l.id} blurb`).toBe(l.blurb);
      const rows = [...sec.querySelectorAll('ul.cx-roll > li.cx-pair[data-filter-entry]')];
      expect(rows.map((d) => d.querySelector('.cx-name').textContent), l.id).toEqual(l.levels.map((v) => v.name));
      expect(rows.map((d) => d.querySelector('.cx-body').textContent), l.id).toEqual(l.levels.map((v) => v.reading));
    });
    expect(heads.find((h) => h.textContent === 'Exports and imports').parentElement.querySelector('p')?.textContent).toMatch(/^Exports are what a settlement makes beyond its own needs; imports are what it lacks/);
    expect(ownInlineBreaches(root)).toEqual([]);
  });

  it('under a search, shows the classes the page showed before its rebuild, each whole, its counts equal to its rows', () => {
    const before = {
      trade: ['Exports and imports', 'Food security', 'Prosperity', 'Supply chains'],
      food: ['Exports and imports', 'Food security', 'Prosperity'],
      chain: ['Supply chains'],
      surplus: ['Food security', 'Prosperity'],
      stock: [],
      import: ['Exports and imports', 'Food security'],
    };
    const c = page();
    const field = c.querySelector('input.cx-search');
    for (const [q, classes] of Object.entries(before)) {
      fireEvent.change(field, { target: { value: q } });
      const root = c.querySelector('[data-compendium-filter-root]');
      const heads = [...root.querySelectorAll('section > h2')].filter(shownEl);
      expect(heads.map((h) => h.textContent), q).toEqual(classes);
      const ix = root.querySelector('nav.sg-index');
      expect([...ix.querySelectorAll('a')].map((a) => a.textContent), q).toEqual(classes);
      for (const h of heads) {
        const l = LADDERS.find((x) => x.concept === h.textContent);
        const rows = [...h.parentElement.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter(shownEl);
        expect(rows.length, `${q}: ${h.textContent}`).toBe(l ? l.levels.length : 0);
        if (l) expect(rows.every((li) => !li.querySelector('details')), `${q}: nothing to press`).toBe(true);
      }
      expect([...ix.querySelectorAll('.cx-count')].map((n) => n.textContent), q)
        .toEqual(classes.filter((k) => k !== 'Exports and imports').map((k) => String(LADDERS.find((x) => x.concept === k).levels.length)));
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
  const CATS = CD.archetypes.categories;
  const LISTS = [
    ['Kinds of power', CD.factionArchetypes],
    ['Governance stability', CD.governance.labels],
    ['How power changes hands', CD.powerStructure.transferCauses],
    ['How corruption moves', CD.corruption.vectors],
  ];
  const CLASSES = [...CATS, ...LADDERS.map((l) => l.concept), ...LISTS.map(([h]) => h)];
  const rowsUnder = (h) => [...h.parentElement.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter(shownEl);

  it('an index of its classes, a head and a roll a class, every row folding its own words; the anchors and the buttons kept', () => {
    const c = page();
    expect(c.querySelector('.sg > .sg-sheet.sg-sheet--reading'), 'the reading sheet').toBeTruthy();
    const root = c.querySelector('[data-compendium-filter-root]');
    for (const id of ['archetypes', 'power', 'factions']) expect(root.querySelectorAll(`[id="${id}"]`), `#${id}`).toHaveLength(1);
    const ix = root.querySelector('nav.sg-index');
    expect([...ix.querySelectorAll('a')].map((a) => a.textContent)).toEqual(CLASSES);
    const heads = [...root.querySelectorAll('section > h2')];
    expect(heads.map((h) => h.textContent)).toEqual(CLASSES);
    expect([...ix.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(heads.map((h) => `#${h.id}`));
    heads.forEach((h, i) => expect(ix.querySelectorAll('.cx-count')[i].textContent, h.textContent).toBe(String(rowsUnder(h).length)));
    CATS.forEach((cat, i) => {
      const want = CD.archetypes.entries.filter((a) => a.cat === cat);
      const rows = rowsUnder(heads[i]);
      expect(rows.map((d) => d.querySelector('.cx-name').textContent), cat).toEqual(want.map((a) => a.name));
      expect(rows.map((d) => [...d.querySelectorAll('.cx-body p')].map((p) => p.textContent)), cat).toEqual(want.map((a) => [a.cond, a.desc]));
    });
    LADDERS.forEach((l, i) => {
      const sec = heads[CATS.length + i].parentElement;
      expect(sec.querySelector('p')?.textContent, l.id).toBe(l.blurb);
      expect(rowsUnder(heads[CATS.length + i]).map((li) => [li.querySelector('.cx-name').textContent, li.querySelector('.cx-body').textContent]), l.id)
        .toEqual(l.levels.map((v) => [v.name, v.reading]));
    });
    LISTS.forEach(([head, list], i) => {
      const h = heads[CATS.length + LADDERS.length + i];
      expect(rowsUnder(h).map((li) => [li.querySelector('.cx-name').textContent, li.querySelector('.cx-body').textContent]), head)
        .toEqual(list.map((r) => [r.label, r.reading]));
    });
    expect(heads[CATS.length + LADDERS.length].id).toBe('factions');
    const notes = (i) => [...heads[CATS.length + LADDERS.length + i].parentElement.querySelectorAll(':scope > p')].map((p) => p.textContent);
    expect(notes(0)).toEqual(['A power\'s category, not its name, decides its kind. Its kind shapes how it seizes or loses power, its people\'s roles, and how it answers events.']);
    expect(notes(1)).toEqual([CD.governance.note]);
    expect(notes(2)).toEqual([CD.powerStructure.note]);
    expect(notes(3)).toEqual([CD.corruption.note]);
    expect(root.querySelector('.sg-prose p')?.textContent).toMatch(/^No single slider picks an archetype: one appears only when several settings lean far enough its way\./);
    expect(['All', ...CATS].every((w) => [...root.querySelectorAll('button')].some((b) => b.textContent === w)), 'the category buttons').toBe(true);
    expect(ownInlineBreaches(root)).toEqual([]);
  });

  it('under a search, shows exactly the rows the page showed before its rebuild, open, its counts equal to its rows', () => {
    const before = {
      trade: ['Merchant Republic', 'Trade Crossroads', 'Theocratic Economy', 'Holy Sanctuary', 'Merchant'],
      military: ['Military Fortress', 'Secular Brutalism', 'State Crime', 'Crusader Synthesis', 'Magic Militarized', 'Military', 'Ordered'],
      crime: ['State Crime', 'Crime Fills Vacuum', 'Endorsed', 'Approved', 'Tolerated', 'Contested', 'Legitimacy crisis', 'None', 'Adversarial', 'Equilibrium', 'Corrupted', 'Capture', 'Criminal', 'Unstable'],
      coup: ['Coup'],
      legitimacy: ['Endorsed', 'Approved', 'Tolerated', 'Contested', 'Legitimacy crisis', 'None', 'Adversarial', 'Equilibrium', 'Corrupted', 'Capture'],
      faith: ['Arcane Academy', 'Mage Theocracy', 'Religious'],
    };
    const c = page();
    const field = c.querySelector('input.cx-search');
    for (const [q, names] of Object.entries(before)) {
      fireEvent.change(field, { target: { value: q } });
      const root = c.querySelector('[data-compendium-filter-root]');
      const rows = [...root.querySelectorAll('li[data-filter-entry]')].filter(shownEl);
      expect(rows.map((li) => li.querySelector('.cx-name').textContent), q).toEqual(names);
      expect(rows.every((li) => !li.querySelector('details')), `${q}: nothing to press`).toBe(true);
      const ix = root.querySelector('nav.sg-index');
      for (const a of ix.querySelectorAll('a')) {
        const h = root.querySelector(`h2[id="${a.getAttribute('href').slice(1)}"]`);
        expect(a.parentElement.querySelector('.cx-count').textContent, `${q}: ${a.textContent}`).toBe(String(rowsUnder(h).length));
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
  const CARDS = ['Arcane-Criminal Ecosystem', 'Magic & Faith Unified', 'Magic as Economic Buffer', 'Magic Suppression', 'Religion & Governance']; // LISTS 112
  const CLASSES = ['Cultures', 'Magic', 'Magic legality', 'Magic level', 'Deity axes', 'Pantheon rank']; // LISTS 111: A to Z, what waits on a closed door last
  const rowsUnder = (h) => [...h.parentElement.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter(shownEl);
  const names = (h) => rowsUnder(h).map((li) => li.querySelector('.cx-name').textContent);

  it('an index of its classes, a head and a roll a class, its notes, its door\'s mark and its anchors kept', () => {
    const c = page();
    expect(c.querySelector('.sg > .sg-sheet.sg-sheet--reading'), 'the reading sheet').toBeTruthy();
    const root = c.querySelector('[data-compendium-filter-root]');
    const ix = root.querySelector('nav.sg-index');
    expect([...ix.querySelectorAll('a')].map((a) => a.textContent)).toEqual(CLASSES);
    const heads = [...root.querySelectorAll('section > h2')];
    expect(heads.map((h) => h.textContent)).toEqual(CLASSES);
    expect([...ix.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(heads.map((h) => `#${h.id}`));
    const by = (word) => heads.find((h) => h.textContent === word);
    const [faith, magic, cultures] = [by('Deity axes'), by('Magic'), by('Cultures')];
    expect([faith.id, magic.id, cultures.id]).toEqual(['faith', 'magic', 'cultures']);
    heads.forEach((h, i) => expect(ix.querySelectorAll('.cx-count')[i].textContent, h.textContent).toBe(String(rowsUnder(h).length)));
    expect(names(faith)).toEqual(CD.faith.axes.map((a) => `${a.label}${a.derived ? ' (derived)' : ''}`));
    expect(rowsUnder(faith).map((li) => [...li.querySelectorAll('.cx-body p')].map((p) => p.textContent))).toEqual(CD.faith.axes.map((a) => a.lines));
    const faithPs = [...faith.parentElement.querySelectorAll(':scope > p')];
    expect(faithPs[0].textContent.startsWith(CD.faith.authorship), 'the authorship line').toBe(true);
    expect(faithPs[1].textContent).toBe(CD.faith.temperNote);
    ['pantheon-rank', 'magic-level', 'magic-legality'].forEach((id) => {
      const h = by(L(id).concept);
      expect(h.parentElement.querySelector('p').textContent, id).toBe(L(id).blurb);
      expect(rowsUnder(h).map((li) => [li.querySelector('.cx-name').textContent, li.querySelector('.cx-body').textContent]), id)
        .toEqual(L(id).levels.map((v) => [v.name, v.reading]));
    });
    expect(names(magic)).toEqual(CARDS);
    expect(rowsUnder(magic).find((li) => li.querySelector('.cx-name').textContent === 'Magic & Faith Unified').querySelector('.cx-body').textContent).toBe('Magic 70+ and Religion 65+ produces Mage Theocracy. Arcane clergy governs.');
    expect(cultures.parentElement.querySelector('p').textContent).toBe(CD.cultures.note);
    expect(names(cultures)).toEqual(['Mixed', ...orderByName(CD.cultures.values.map((v) => v.label).filter((w) => w !== 'Mixed'), (w) => w)]);
    expect(ownInlineBreaches(root)).toEqual([]);
  });

  it('under a search, shows exactly the rows the page showed before its rebuild, its counts equal to its rows', () => {
    const LEVEL = ['None', 'Low', 'Medium', 'High'];
    const LEGAL = ['Forbidden', 'Restricted', 'Regulated', 'Tolerated', 'Celebrated'];
    const before = {
      magic: ['Arcane-Criminal Ecosystem', 'Magic & Faith Unified', 'Magic as Economic Buffer', 'Magic Suppression', 'Forbidden', 'Restricted', 'Regulated', 'Tolerated', 'Celebrated', 'None', 'Low', 'Medium', 'High', 'Cult', 'Minor', 'Major'],
      faith: ['Magic & Faith Unified'],
      law: ['Forbidden', 'Restricted', 'Regulated', 'Tolerated', 'Celebrated', 'Law'],
      religion: ['Magic & Faith Unified', 'Magic Suppression', 'Religion & Governance'],
      black: ['Arcane-Criminal Ecosystem'],
      latin: ['Latin'],
      the: ['Magic & Faith Unified', 'Magic as Economic Buffer', 'Religion & Governance', 'Forbidden', 'Restricted', 'Regulated', 'Tolerated', 'Celebrated', 'None', 'Low', 'Medium', 'High', 'Law', 'Temperament (derived)', 'Cult', 'Minor', 'Major'],
    };
    const c = page();
    const field = c.querySelector('input.cx-search');
    for (const [q, want] of Object.entries(before)) {
      fireEvent.change(field, { target: { value: q } });
      const root = c.querySelector('[data-compendium-filter-root]');
      const rows = [...root.querySelectorAll('li[data-filter-entry]')].filter(shownEl);
      expect(rows.map((li) => li.querySelector('.cx-name').textContent), q).toEqual(want);
      for (const a of root.querySelector('nav.sg-index').querySelectorAll('a')) {
        const h = root.querySelector(`h2[id="${a.getAttribute('href').slice(1)}"]`);
        expect(a.parentElement.querySelector('.cx-count').textContent, `${q}: ${a.textContent}`).toBe(String(rowsUnder(h).length));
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
  const rowsUnder = (h) => [...h.parentElement.querySelectorAll(':scope > ul.cx-roll > li[data-filter-entry]')].filter(shownEl);

  it('an index of its parts; the crises a head, its line and a roll; the scales beside them; the sixteen things under Foundations', () => {
    const c = page();
    expect(c.querySelector('.sg > .sg-sheet.sg-sheet--reading'), 'the reading sheet').toBeTruthy();
    const root = c.querySelector('[data-compendium-filter-root]');
    const ix = root.querySelector('nav.sg-index');
    // LISTS 114: one run of parts A to Z by heading, the crises among them; no heading stands over the scales.
    const CLASSES = orderByName(['Crises', ...LADDERS.map((l) => l.concept)], (w) => w);
    expect(CLASSES).toEqual(['Crises', 'Defence', 'Foundations', 'Grain relief', 'Health', 'Safety', 'Severity']);
    expect([...ix.querySelectorAll('a')].map((a) => a.textContent)).toEqual(CLASSES);
    const targets = [...root.querySelectorAll('section > h2')];
    expect(targets.map((h) => h.textContent)).toEqual(CLASSES);
    expect(root.querySelectorAll('h3')).toHaveLength(0);
    const by = (word) => targets.find((h) => h.textContent === word);
    const crises = by('Crises');
    expect(crises.id).toBe('stress');
    expect([...ix.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(targets.map((h) => `#${h.id}`));
    targets.forEach((h, i) => expect(ix.querySelectorAll('.cx-count')[i].textContent, h.textContent).toBe(String(rowsUnder(h).length)));
    expect(crises.parentElement.querySelector(':scope > p').textContent).toBe('Crises make each other worse. When a settlement is both politically fractured and in famine, its powers fight over the food.');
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
        .toEqual([...l.levels.map((v) => [v.name, v.reading]), ...(l.id === 'strain' ? MEASURES : [])]);
    });
    expect(ownInlineBreaches(root)).toEqual([]);
  });

  it('under a search, shows the rows that hold the word, its counts equal to its rows', () => {
    const MARKS = ['Strong', 'Adequate', 'Strained', 'Critical', 'Collapsed'];
    const SAFETY = ['Very safe', 'Safe', 'Moderate', 'Unsafe', 'Dangerous'];
    const before = {
      siege: ['Under siege', ...MARKS, 'Defense readiness'],
      food: ['Famine', 'Mass migration', 'Under siege', ...MARKS, 'Food security'],
      trade: ['Beast and raider threat', 'Religious conversion', 'Under siege', 'Wartime', ...MARKS, 'Food security', 'Trade connectivity'],
      safety: SAFETY,
      crisis: ['Stable', 'Strained', 'Vulnerable', 'Critical', ...SAFETY, 'Minor', 'Moderate', 'Severe'],
    };
    const c = page();
    const field = c.querySelector('input.cx-search');
    for (const [q, want] of Object.entries(before)) {
      fireEvent.change(field, { target: { value: q } });
      const root = c.querySelector('[data-compendium-filter-root]');
      const rows = [...root.querySelectorAll('li[data-filter-entry]')].filter(shownEl);
      expect(rows.map((li) => li.querySelector('.cx-name').textContent), q).toEqual(want);
      expect(rows.every((li) => !li.querySelector('details')), `${q}: nothing to press`).toBe(true);
      for (const a of root.querySelector('nav.sg-index').querySelectorAll('a')) {
        const h = root.querySelector(`[id="${a.getAttribute('href').slice(1)}"]`);
        expect(a.parentElement.querySelector('.cx-count').textContent, `${q}: ${a.textContent}`).toBe(String(rowsUnder(h).length));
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
    expect(c.querySelector('.sg > .sg-sheet.sg-sheet--reading'), 'the reading sheet').toBeTruthy();
    const root = c.querySelector('[data-compendium-filter-root]');
    expect(root.querySelectorAll('[id="calamity"]')).toHaveLength(1);
    expect(root.querySelector('.sg-prose p').textContent).toBe('A calamity is a rare disaster. It ruins a few of a settlement’s lesser institutions, kills some of its people, and drives others away. The land decides its kind, which changes only the telling: a flood and a fire do the same harm.');
    const ix = root.querySelector('nav.sg-index');
    expect([...ix.querySelectorAll('a')].map((a) => a.textContent)).toEqual(CLASSES);
    const heads = [...root.querySelectorAll('section > h2')];
    expect(heads.map((h) => h.textContent)).toEqual(CLASSES);
    expect([...ix.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(heads.map((h) => `#${h.id}`));
    heads.forEach((h, i) => expect(ix.querySelectorAll('.cx-count')[i].textContent, h.textContent).toBe(String(rowsUnder(h).length)));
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
      const rows = [...root.querySelectorAll('li[data-filter-entry]')].filter(shownEl);
      expect(rows.map((li) => li.querySelector('.cx-name').textContent), q).toEqual(want);
      expect(rows.every((li) => !li.querySelector('details')), `${q}: nothing to press`).toBe(true);
      for (const a of root.querySelector('nav.sg-index').querySelectorAll('a')) {
        const h = root.querySelector(`[id="${a.getAttribute('href').slice(1)}"]`);
        expect(a.parentElement.querySelector('.cx-count').textContent, `${q}: ${a.textContent}`).toBe(String(rowsUnder(h).length));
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
  const CROSS = ['Bidirectional Cascade', 'Cross-Settlement Conflicts', 'Delink Cleanup', 'NPC Contacts']; // LISTS 120
  const pairs = (sec) => [...sec.querySelectorAll(':scope > ul.cx-roll > li[data-filter-entry]')].filter(shownEl)
    .map((li) => [li.querySelector('.cx-name').textContent, li.querySelector('.cx-body').textContent]);

  it('the relationship types a roll under the lead at `neighbours`; "Cross-Settlement Systems" a head and a roll', () => {
    const c = page();
    expect(c.querySelector('.sg > .sg-sheet.sg-sheet--reading'), 'the reading sheet').toBeTruthy();
    const root = c.querySelector('[data-compendium-filter-root]');
    const secs = [...root.querySelectorAll(':scope > section')];
    expect(secs).toHaveLength(2);
    expect(secs[0].id).toBe('neighbours');
    expect(root.querySelectorAll('[id="neighbours"]')).toHaveLength(1);
    // SPELLING 1 (the owner, 2026-12-19, "Do British spelling everywhere"; the chair's ruling of 17:09 UTC): the word moved to its British form.
    expect(secs[0].querySelector(':scope > p').textContent).toBe("Before a settlement is forged, each neighbour's relationship shapes its economy, the weight of its powers, and which institutions it is likely to hold.");
    expect(pairs(secs[0])).toEqual(REL.map((r) => [r.label, r.effect]));
    expect([...root.querySelectorAll('h2')].map((h) => h.textContent)).toEqual(['Between linked settlements']);
    expect(secs[1].querySelector(':scope > h2').textContent).toBe('Between linked settlements');
    expect(pairs(secs[1]).map(([n]) => n)).toEqual(CROSS);
    expect(pairs(secs[1]).find(([n]) => n === 'Delink Cleanup')[1]).toBe('Removing a link removes all cross-settlement contacts and conflicts from both settlements.');
    expect(ownInlineBreaches(root)).toEqual([]);
  });

  it('under a search, shows exactly the rows the page showed before its rebuild, open', () => {
    const before = {
      trade: ['Client', 'Trade Partner'], military: ['Allied', 'Cold War', 'Hostile'], npc: ['Bidirectional Cascade', 'NPC Contacts'],
      conflict: ['Cold War', 'Hostile', 'Cross-Settlement Conflicts', 'Delink Cleanup'],
      both: ['Allied', 'Cold War', 'Delink Cleanup', 'NPC Contacts'], the: ['Client', 'Neutral', 'Patron', 'Rival', 'Trade Partner', 'Cross-Settlement Conflicts'], // STRICT E 2: the two lines it rewrote now hold "the" (old: the first four)
      settlement: ['Neutral', 'Patron', 'Cross-Settlement Conflicts', 'Delink Cleanup', 'NPC Contacts'], // STRICT E 2: Neutral's rewritten line holds "settlement" 'war ': [], cold: ['Cold War'],
    };
    const c = page();
    const field = c.querySelector('input.cx-search');
    for (const [q, want] of Object.entries(before)) {
      fireEvent.change(field, { target: { value: q } });
      const root = c.querySelector('[data-compendium-filter-root]');
      const rows = [...root.querySelectorAll('li[data-filter-entry]')].filter(shownEl);
      expect(rows.map((li) => li.querySelector('.cx-name').textContent), q).toEqual(want);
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
  const shownIds = (root) => [...root.querySelectorAll('li[data-filter-entry]')].filter(shownEl).map((li) => li.id);

  it('the notes, the lead, the buttons, the legend, the toggle; an index; a head and a roll a class, each row at its address', async () => {
    const { shownOperations } = await import('../../src/lib/underDevelopmentOperations.js');
    const OPS = shownOperations(CD.operations.entries);
    const c = page();
    expect(c.querySelector('.sg > .sg-sheet.sg-sheet--reading'), 'the reading sheet').toBeTruthy();
    const root = c.querySelector('[data-compendium-filter-root]');
    expect(root.querySelectorAll('[id="operations"]')).toHaveLength(1);
    expect(root.querySelector('.cx-lead p').textContent).toBe(`${OPS.length} operations`);
    // RE-AIMED (CURES AFTER 14, C3 part two, the chair's order: one order on every section page): a filter carries no figure; each class's count
    // stands in the index beside its link (asserted below). Before, it read 'Canon (5)', 'Macro (14)', 'Mechanical (60)' (STRICT E 2,
    // signed by the chair 07:17 UTC: 59 to 60, the one regenerated entry op-setbookmarksside (mechanical)).
    expect([...root.querySelectorAll('.cx-filters button')].map((b) => b.textContent)).toEqual(['All', 'Canon', 'Macro', 'Mechanical', 'Show keys']);
    const ix = root.querySelector('nav.sg-index');
    expect(ix.getAttribute('aria-label')).toBe('Jump to');
    const heads = [...root.querySelectorAll('section > h2')];
    expect(heads.map((h) => h.textContent)).toEqual(['Canon', 'Macro', 'Mechanical']);
    expect([...ix.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(heads.map((h) => `#${h.id}`));
    heads.forEach((h, i) => {
      const want = orderByName(OPS.filter((o) => o.klass === h.textContent.toLowerCase()), (o) => o.label); // LISTS 121
      expect(ix.querySelectorAll('.cx-count')[i].textContent).toBe(String(want.length));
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
      canon: 10, macro: 14, event: 6, undo: 79, 'can be undone': 17, // STRICT E 2, signed: undo 78 to 79 by op-setbookmarksside's "Cannot be undone"; // STRICT E row 120: every row now says whether it can be undone
      save: 20, receipt: 0, applyevent: 0, the: 61, /* STRICT E 2: 60 to 61, op-setbookmarksside ("Choose the side ...") */ settlement: 39, /* 37 to 38, the same entry ("a settlement's page"); 38 to 39, part 8 row 199's label "Save an edit to the open settlement" */
    };
    const check = (want, q) => {
      const root = c.querySelector('[data-compendium-filter-root]');
      const ids = shownIds(root);
      if (Array.isArray(want)) expect(ids, q).toEqual(want); else expect(ids.length, q).toBe(want);
      expect([...root.querySelectorAll('li[data-filter-entry]')].filter(shownEl).every((li) => !li.querySelector('details')), `${q}: nothing to press`).toBe(true);
      for (const a of root.querySelector('nav.sg-index').querySelectorAll('a')) {
        const h = root.querySelector(`[id="${a.getAttribute('href').slice(1)}"]`);
        expect(a.parentElement.querySelector('.cx-count').textContent, `${q}: ${a.textContent}`).toBe(String(rowsUnder(h).length));
      }
    };
    for (const [q, want] of Object.entries(before)) { fireEvent.change(field, { target: { value: q } }); check(want, q); }
    fireEvent.change(field, { target: { value: '' } });
    fireEvent.click([...c.querySelectorAll('button')].find((b) => b.textContent === 'Show keys'));
    for (const [q, want] of Object.entries({ event: 7, save: 46, receipt: 79 /* STRICT E 2: 78 to 79, op-setbookmarksside's row prints its keys */, applyevent: ['op-applyevent', 'op-applyeventbatch'] })) {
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

  it('the lead and its mark, the toggle, an index of its classes; a head, a paragraph and a roll a class, anchors kept', () => {
    const c = page();
    expect(c.querySelector('.sg > .sg-sheet.sg-sheet--reading'), 'the reading sheet').toBeTruthy();
    const root = c.querySelector('[data-compendium-filter-root]');
    expect(root.querySelectorAll('[id="living-world"]')).toHaveLength(1);
    expect(root.querySelector('.cx-note p').textContent).toMatch(/^A settlement is forged; the living world then runs its region for years\./);
    expect(root.querySelectorAll('.cx-note p [data-under-development-mark]')).toHaveLength(1);
    const heads = [...root.querySelectorAll('section > h2')];
    // Second pass, row 1354: the sixteen measures stand on Crises and safety (read there). LISTS 122: the parts A to Z by heading; 123 to 125: every list A to Z by the name printed.
    const [PRESSURES, SYSTEMS, PRESETS] = [`The ${CD.pressures.count} pressures`, 'The endgame systems', `The ${CD.presets.length} presets`];
    expect(heads.map((h) => h.textContent)).toEqual(orderByName([PRESSURES, SYSTEMS, PRESETS, 'Birth and death', 'NPC goals'], (w) => w));
    const by = (word) => heads.find((h) => h.textContent === word);
    expect([PRESSURES, SYSTEMS, PRESETS, 'Birth and death', 'NPC goals'].map((w) => by(w).id)).toEqual(['pressures', 'systems', 'presets', 'lifecycle', 'npc-goals']);
    const ix = root.querySelector('nav.sg-index');
    expect(ix.getAttribute('aria-label')).toBe('Jump to');
    expect([...ix.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(heads.map((h) => `#${h.id}`));
    heads.forEach((h, i) => expect(ix.querySelectorAll('.cx-count')[i].textContent, h.textContent).toBe(String(rowsUnder(h).length)));
    expect(names(by(PRESSURES))).toEqual(orderByName(CD.pressures.entries, (p) => p.label).map((p) => p.label));
    expect(rowsUnder(by(SYSTEMS)).map((li) => li.id)).toEqual(orderByName(CD.systems, (s) => s.label).map((s) => `system-${s.id.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`));
    expect(names(by(PRESETS))).toEqual(orderByName(CD.presets, (p) => p.label).map((p) => `${p.label}${p.isDefault ? ' · default' : ''}`));
    expect(names(by('Birth and death'))).toEqual(orderByName(CD.lifecycle.remnants, (r) => r.label).map((r) => r.label));
    expect(by('Birth and death').parentElement.querySelector(':scope > p').textContent).toBe(CD.lifecycle.satellites);
    expect(rowsUnder(by('NPC goals')).map((li) => [li.querySelector('.cx-name').textContent, li.querySelector('.cx-body').textContent]))
      .toEqual(orderByName(CD.npcGoals.entries, (g) => g.label).map((g) => [g.label, g.reading]));
    expect(root.querySelector('[data-key]')).toBeNull();
    fireEvent.click([...root.querySelectorAll('button')].find((b) => b.textContent === 'Show keys'));
    expect(root.querySelectorAll('[data-key]').length).toBe(CD.pressures.entries.length + CD.systems.length);
    expect(ownInlineBreaches(root)).toEqual([]);
  });

  it('under a search, shows exactly the rows the page showed before its rebuild, open, its counts equal to its rows', () => {
    const c = page();
    const field = c.querySelector('input.cx-search');
    const shownNames = () => [...c.querySelector('[data-compendium-filter-root]').querySelectorAll('li[data-filter-entry]')].filter(shownEl)
      .map((li) => li.querySelector('.cx-name').textContent).sort();
    const P = CD.pressures.entries.map((p) => p.label);
    const check = (q, want) => {
      fireEvent.change(field, { target: { value: q } });
      const root = c.querySelector('[data-compendium-filter-root]');
      if (Array.isArray(want)) expect(shownNames(), q).toEqual([...want].sort()); else expect(shownNames().length, q).toBe(want);
      expect([...root.querySelectorAll('li[data-filter-entry]')].filter(shownEl).every((li) => !li.querySelector('details')), `${q}: nothing to press`).toBe(true);
      for (const a of root.querySelector('nav.sg-index').querySelectorAll('a')) {
        const h = root.querySelector(`[id="${a.getAttribute('href').slice(1)}"]`);
        expect(a.parentElement.querySelector('.cx-count').textContent, `${q}: ${a.textContent}`).toBe(String(rowsUnder(h).length));
      }
    };
    check('food', [...P, 'Settlement lifecycle']); // the pressures' block holds "food": all nine
    check('strains', P); // STRICT E row 127: the pressures' note says "strains" where the heading said "axes"
    check('ruin', ['Settlement lifecycle', 'Relic ruin']);
    check('seat', ['The peace engine', 'Secure office']);
    check('band', ['Abandoned site']);
    // STRICT E row 130: the dormant line reads "Runs in no preset".
    check('no preset', 2);
    // STRICT E row 130: "Runs in" heads the 19 lit lines and the 2 dormant ones.
    check('runs in', 21);
    check('intensity', 7);
    check('the', 35); // 51 less the sixteen measures, which moved (row 1354)
    check('goal', 0);
    check('surplus', 0);
    fireEvent.change(field, { target: { value: '' } });
    fireEvent.click([...c.querySelectorAll('button')].find((b) => b.textContent === 'Show keys'));
    check('enabled', 21); check('economy', 11); check('the', 36);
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
    expect(c.querySelector('.sg > .sg-sheet.sg-sheet--reading'), 'the reading sheet').toBeTruthy();
    const az = c.querySelector('[data-compendium-filter-root] > #az');
    const heads = [...az.querySelectorAll('section > h2')];
    const rows = heads.flatMap(rowsUnder);
    expect(az.querySelector('.cx-note'), 'no line over the letters (row 1260)').toBeNull();
    expect(rows).toHaveLength(compendiumGlobalSearchIndex().length);
    expect(heads.map((h) => h.textContent).join('')).toMatch(/^[A-Z#]+$/);
    const ix = az.previousElementSibling;
    expect(ix.matches('nav.sg-index'), 'the index stands before #az').toBe(true);
    expect(az.querySelector('nav')).toBeNull();
    expect(ix.getAttribute('aria-label')).toBe('Jump to');
    expect([...ix.querySelectorAll('a')].map((a) => [a.getAttribute('href'), a.textContent])).toEqual(heads.map((h) => [`#${h.id}`, h.textContent]));
    expect(ix.querySelectorAll('.cx-count'), 'the letters alone (row 1264)').toHaveLength(0);
    expect([...az.querySelectorAll('section > ul')].every((ul) => ul.matches('.cx-roll.cx-roll--index')), 'two columns, as a book\'s index (row 1263)').toBe(true);
    // LISTS 126: a leading "The" is not counted: The Great Calamity stands under G; the names of a letter A to Z
    const nameOf = (li) => li.querySelector('.cx-name a').textContent;
    expect(heads.find((h) => rowsUnder(h).some((li) => nameOf(li) === 'The Great Calamity'))?.textContent).toBe('G');
    expect(rows.map(nameOf)).toEqual(orderByName(rows.map(nameOf), (w) => w));
    const row = (name) => rows.find((li) => nameOf(li) === name);
    expect(row('Village').querySelector('a').getAttribute('href')).toBe('/compendium/tiers#tier-village');
    expect(row('Village').querySelector('.cx-core').textContent).toBe('Size');
    for (const [name, kind] of [['Blacksmith', 'Institution'], ['Famine', 'Crisis'], ['Port', 'Trade route'], ['Desert', 'Size and region'], ['Active frontier', 'Monster threat'], ['Struggling', 'Prosperity']]) {
      expect(row(name)?.querySelector('.cx-core').textContent, name).toBe(kind);
    }
    expect(row('The Great Calamity').querySelectorAll('[data-under-development-mark]')).toHaveLength(1);
    expect(row('Village').querySelectorAll('[data-under-development-mark]')).toHaveLength(0);
    expect(rows.every((li) => li.querySelector('.cx-plain') && !li.querySelector('details'))).toBe(true);
    expect(ownInlineBreaches(az, '[data-under-development-mark]')).toEqual([]);
  });

  it('under a search, leaves the names the front page\'s search finds, each letter that has none gone', () => {
    const c = page();
    const field = c.querySelector('input.cx-search');
    for (const q of ['war', 'fire', 'village', 'mages\u2019', 'Cemetery network', 'zzz']) {
      fireEvent.change(field, { target: { value: q } });
      const names = [...c.querySelectorAll('#az section .cx-name a')].filter(shownEl).map((a) => a.textContent).sort();
      expect(names, q).toEqual(matchCompendium(q, compendiumGlobalSearchIndex()).map((e) => e.term).sort());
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
    expect(await follow('living-world', 'Momentum', CD.presets.find((p) => p.id === 'realistic_regional').label)).toBe('#preset-realistic-regional');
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
  const SECTIONS = ['economy', 'powers', 'institutions', 'operations', 'magic-and-religion', 'living-world', 'stress', 'calamity'];

  it('wherever rows show, the index shows, and each of its links lands on a head the search shows', () => {
    for (const s of SECTIONS) {
      const { container } = render(<CompendiumPanel standalone routeSection={s} />);
      const field = container.querySelector('input.cx-search');
      for (const q of ['the', 'war', 'trade', 'fire', 'market', 'stress', 'zzz']) {
        fireEvent.change(field, { target: { value: q } });
        const root = container.querySelector('[data-compendium-filter-root]');
        const rows = [...root.querySelectorAll('li[data-filter-entry]')].filter(shownEl);
        const ix = root.querySelector('nav.sg-index');
        if (rows.length) expect(ix && shownEl(ix), `${s} "${q}": ${rows.length} rows, the index shown`).toBe(true);
        for (const a of ix ? ix.querySelectorAll('a') : []) {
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
