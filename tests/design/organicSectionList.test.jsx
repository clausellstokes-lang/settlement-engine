/**
 * organicSectionList.test.jsx — F3, THE SECTION LIST, its SECOND CUT (a sample for the owner; DOSSIER-LOOK 5's first cut,
 * DOSSIER-LOOK 6's second, 2026-12-06, to the sixteenth chair's rulings under the owner's deferral). The laws R1 to R11,
 * each a test, on the F3 pages rendered fresh from the registry (the committed docs/samples/organic-craft/look-f3-*.html
 * are held byte-equal to that render by organicSamples) and on the device (samples/look/LookSectionList.jsx, its sheet
 * look-f3.css). The page's behaviour (R4 to R6) is run in jsdom with the page's own inline script, the heads' places stubbed.
 *
 * LAWS THE RULINGS CHANGED, old -> new:
 *  R1 "the entries are the printed heads, in their own words" -> "an entry is the head's NAME WITHOUT ITS FIGURE" (ruling b).
 *  R3 "pinned under the dossier's bar (the bar sticky)" -> "the bar is not pinned; the list pins by itself under the site's
 *     header" (ruling c).
 *  R4 "form A ink and weight; form B a rule to the sheet's edge (?form=b)" -> "form A alone" (ruling a).
 *  R5 "form B carries the select in the pinned bar" -> "one row at the tab's head that alone docks under the site's header,
 *     opaque, one hairline, a head landing whole below it; nothing in the bar" (ruling d).
 *  R9 "the thorp prints the list; ?list=none shows the sheet without it" -> "THE RULE OF FOUR: a list only with four section
 *     heads or more" (ruling e).
 *  New: R10 the site's header in one custom property (ruling c); R11 the rule is general, over every look tab (ruling f).
 *  R9 GROWS (the chair's unit 4, 2026-12-06): a tab with fewer than four heads and four or more GROUP LABELS lists the labels.
 *  R9 GROWS AGAIN, R12 NEW (the chair's unit 7, ruled (a) on DOSSIER-LOOK 7's LOOK STOP 7, 2026-12-06): a tab with neither
 *     lists its houses' CATEGORY RUNS when it holds four or more categories and twelve or more houses: the roll's runs in
 *     page order, then the fabric's own printed label; nothing new printed in the body. R11's table grows by Institutions.
 *  SECTION LIST 3, unit 1 (the chair's ruling on LOOK STOP 4, 2026-12-06): R4 "the last head at or above the band's foot +
 *     16" -> "ONE pure function, MARK_SOURCE: the line at the band's foot + 96 while a full screen of page remains below,
 *     moving down evenly within the last screen of scroll to the screen's foot at the page's end"; R6 "a head the reader chose
 *     stays marked until a scroll by hand (wheel, touch, key)" -> "the pick is marked at once and stays marked while the page
 *     stands where the jump left it; the first scroll after returns the mark to the line". New: R13, the laws (i) to (v) on
 *     that function over made layouts (no geometry recorded from a browser; Chromium proves them once, tools/reach.cjs).
 *  SECTION LIST 3, unit 2 (the chair's, for the owner's veto, 2026-12-06): A RUN PRINTS ITS CATEGORY ONCE on the F3
 *     Institutions pages. R2 "Institutions' column is S2's form-B page byte for byte" -> "… less, within a roll, the category
 *     word of each house whose category is the house above's (its element absent) and with the kit's run class on that
 *     card, nothing else"; R12 "every card of a category run prints that category" -> "a run's first card prints it, no later
 *     card of the run does". New: R14, the rule itself.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { JSDOM } from 'jsdom';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOOK_SAMPLES } from '../../src/components/organic/samples/look/registry.jsx';
import { headsOf, groupsOf, runsOf, entriesOf, JUMP_LABEL, LIST_MIN, RUN_MIN_CATEGORIES, RUN_MIN_HOUSES, MARK_SOURCE, SECTION_LIST_SCRIPT } from '../../src/components/organic/samples/look/LookSectionList.jsx';
import { LEDGER_HEADS } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { headIn } from '../../src/design/organic/deviceChoices.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const CSS = readFileSync(resolve(process.cwd(), 'src/components/organic/samples/look/look-f3.css'), 'utf-8');
// Each page rendered fresh from the registry (the committed fixture is held byte-equal to this render by organicSamples).
const page = (id) => `<!doctype html><html lang="en"><body>${renderToStaticMarkup(LOOK_SAMPLES.find((s) => s.id === id).render())}</body></html>`;
const F3 = ['look-f3-economics-city', 'look-f3-economics-thorp', 'look-f3-economics-players-city', 'look-f3-overview-city', 'look-f3-overview-thorp', 'look-f3-people-city', 'look-f3-people-thorp', 'look-f3-institutions-city', 'look-f3-institutions-thorp'];
const LISTED = ['look-f3-economics-city', 'look-f3-economics-players-city', 'look-f3-overview-city', 'look-f3-overview-thorp', 'look-f3-people-city', 'look-f3-institutions-city'];
/** The look page whose main page each F3 column is, byte for byte. */
const SOURCE = { 'look-f3-economics-city': 'look-f2-economics-city', 'look-f3-economics-thorp': 'look-f2-economics-thorp', 'look-f3-economics-players-city': 'look-f2-economics-players-city', 'look-f3-overview-city': 'look-overview-city', 'look-f3-overview-thorp': 'look-overview-thorp', 'look-f3-people-city': 'look-people-city', 'look-f3-people-thorp': 'look-people-thorp', 'look-f3-institutions-city': 'look-institutions-city-b', 'look-f3-institutions-thorp': 'look-institutions-thorp-b' };

/**
 * SECTION LIST 3, unit 2: S2's form-B page as the F3 page prints it. Within a roll, a house whose category word (its margin
 * key) is the house above's loses that word's element and takes the kit's run class (its body stays in its column);
 * nothing else changes. Returns the page's markup and the count of words taken away.
 */
function onceOf(main) {
  let taken = 0;
  for (const roll of main.querySelectorAll('.lk-inst-roll')) {
    let above = null;
    for (const card of roll.querySelectorAll(':scope > section.lk-entry')) {
      const key = card.querySelector(':scope > .lk-entry__key');
      const word = key ? key.textContent : null;
      if (word != null && word === above) { key.remove(); card.className = 'lk-entry lk-inst--b lk-keyed-run'; taken += 1; }
      above = word;
    }
  }
  return { html: main.outerHTML, taken };
}

/** The page's parts, read from its markup with a DOM (no script run). */
function partsOf(id) {
  const doc = new JSDOM(page(id)).window.document;
  const column = doc.querySelector('.lk-f3-column');
  const heads = [...column.querySelectorAll('h2.lk-sechead__text')].map((h) => ({ id: h.id, words: h.textContent }));
  const groups = [...column.querySelectorAll('[id] > h3.lk-group')].map((g) => ({ id: g.parentElement.id, words: g.textContent }));
  // R12: a run's first card carries its address; its word is the category its cards print, or the label it stands under.
  const runs = [...column.querySelectorAll('section[id^="institutions-run-"]')].map((c) => {
    const label = c.parentElement.previousElementSibling;
    return { id: c.id, words: c.parentElement.firstElementChild === c && label?.matches('h3.lk-group') ? label.textContent : c.querySelector('.lk-entry__key, .lk-entry__parts').textContent };
  });
  const houses = column.querySelectorAll('section.lk-entry[id]').length;
  // What the list may take (R9): the heads; with fewer than four heads and four or more group labels, the group labels;
  // with neither, the category runs where the tab holds four or more categories and twelve or more houses (R12).
  const printed = heads.length >= LIST_MIN ? heads : groups.length >= LIST_MIN ? groups : runs.length ? runs : heads;
  const entries = [...doc.querySelectorAll('nav.lk-f3-list a')].map((a) => ({ href: a.getAttribute('href'), words: a.textContent, current: a.getAttribute('aria-current') }));
  return { doc, column, printed, entries, heads, groups, runs, houses };
}

/**
 * The page run with its own script; `places` stubs each head's top (by id); the site's band is 41 px tall; the page is 6,000
 * px long (jsdom lays nothing out: without a length the page would not scroll, and a page that does not scroll marks its
 * first entry); `scrollTo(y)` stands in for the scroll's place.
 */
function run(id, { places = {} } = {}) {
  const dom = new JSDOM(page(id), { runScripts: 'dangerously', pretendToBeVisual: true, url: `http://sample.invalid/${id}.html`,
    beforeParse(w) { Object.defineProperty(w.HTMLHtmlElement.prototype, 'scrollHeight', { configurable: true, get: () => 6000 }); } });
  const { window } = dom;
  window.Element.prototype.scrollIntoView = function () { window.intoView = this.id; }; // jsdom has none: recorded, not run
  const rect = (top, h = 20) => ({ top, bottom: top + h, left: 0, right: 0, width: 0, height: h, x: 0, y: top });
  window.HTMLElement.prototype.getBoundingClientRect = function () {
    if (this.id && this.id in places) return rect(places[this.id]);
    if (this.classList.contains('lk-f3-site')) return rect(0, 41);
    return rect(0, 0);
  };
  window.dispatchEvent(new window.Event('scroll')); // the places are known from here on
  return dom;
}
const frame = (window) => new Promise((r) => window.requestAnimationFrame(() => setTimeout(r, 0)));
/** The scroll's place, set by hand (jsdom does not scroll), then the scroll event the browser would fire. */
const scrollAt = (window, y) => { Object.defineProperty(window, 'scrollY', { configurable: true, value: y }); window.dispatchEvent(new window.Event('scroll')); };
/** THE definition the page's script carries, run as it is written there (R13): no hand copy. */
const markOf = new Function(`return ${MARK_SOURCE}`)();
const block = (sel) => { const m = CSS.match(new RegExp(`(^|\\n)\\s*${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{([^}]*)\\}`)); return m ? m[2] : null; };

describe('F3 · the section list, second cut (sample pages only)', () => {
  it('the nine F3 pages are registered, each with its stylesheet and its index note', () => {
    const f3 = LOOK_SAMPLES.filter((s) => s.id.startsWith('look-f3-'));
    expect(f3.map((s) => s.id)).toEqual(F3);
    for (const s of f3) {
      expect(s.stylesheet.at(-1)).toBe('src/components/organic/samples/look/look-f3.css');
      expect(typeof s.note).toBe('function');
    }
  });

  it('R1 · an entry is the head\'s name without its figure, from the code\'s own name where it holds one; page order, one level', () => {
    expect(partsOf('look-f3-economics-city').entries.map((e) => e.words)).toEqual(['Income sources', 'Trade profile', 'Food security', 'Supply chains', 'Shadow economy']);
    expect(partsOf('look-f3-overview-city').entries.map((e) => e.words)).toEqual(['The place', 'Systems Health', 'Tensions & Conflicts', 'Settlement Origin']);
    expect(partsOf('look-f3-institutions-city').entries.map((e) => e.words)).toEqual(['Adventuring', 'Crafts', 'Criminal', 'Defense', 'Economy', 'Entertainment', 'Government', 'Infrastructure', 'Magic', 'Religious', 'The fabric of the place']);
    expect(partsOf('look-f3-people-city').entries.map((e) => e.words)).toEqual(['Merchant Guilds', 'Religious Authorities', 'Thieves\' Guild', 'Merchant Guild Council', 'The Commercial Circle', 'Unranked members', 'In no power']);
    for (const id of LISTED) {
      const { doc, printed, entries } = partsOf(id);
      expect(entries.map((e) => e.href), id).toEqual(printed.map((h) => `#${h.id}`));
      entries.forEach((e, i) => {
        expect(printed[i].words.startsWith(e.words), `${id}: "${e.words}" is not the name "${printed[i].words}" prints`).toBe(true);
        expect(e.words, `${id}: an entry carries a figure`).not.toMatch(/\d|:|\(/); // anchored: the entries are asserted equal to their names above
        if (id.includes('economics')) expect(e.words).toBe(headIn(LEDGER_HEADS[e.href.slice(1)])); // the ledger's own name
      });
      expect(doc.querySelectorAll('nav.lk-f3-list ol ol, nav.lk-f3-list ul').length, id).toBe(0);
      expect(doc.querySelector('nav.lk-f3-list').textContent, id).toBe(entries.map((e) => e.words).join(''));
      const jumps = doc.querySelectorAll('.lk-f3-jump');
      expect(jumps.length, id).toBe(1);
      expect(jumps[0].querySelector('label .lk-f3-jump__label').textContent).toBe(JUMP_LABEL);
      expect([...jumps[0].querySelectorAll('option')].map((o) => o.textContent), id).toEqual(entries.map((e) => e.words));
      expect(jumps[0].textContent).toBe(JUMP_LABEL + entries.map((e) => e.words).join(''));
    }
    // The flows' and the shadow's printed heads carry a figure; their entries are the names alone.
    const city = partsOf('look-f3-economics-city').printed.map((h) => h.words);
    expect(city.filter((w) => /\d/.test(w))).toEqual([expect.stringMatching(/^Supply chains \(\d+ active(?:, \d+ [a-z ]+)*\)$/), expect.stringMatching(/^Shadow economy: \d+% of trade unrecorded$/)]);
    expect(JUMP_LABEL).toBe('Jump to'); // the one new wording, on the owner's veto list
  });

  it('R2 · built from what the page prints: a withheld section has no entry and no id; every entry lands on an id printed once', () => {
    const owner = partsOf('look-f3-economics-city');
    const players = partsOf('look-f3-economics-players-city');
    expect(owner.entries.map((e) => e.href)).toContain('#economics-shadow');
    expectAbsentWithAnchor(players.entries.map((e) => e.href), '#economics-shadow', '#economics-flows', 'the players’ page withholds the shadow economy');
    expect(players.doc.getElementById('economics-shadow')).toBeNull();
    for (const id of F3) {
      const { doc, column, entries, printed } = partsOf(id);
      if (LISTED.includes(id)) expect(entries.map((e) => e.href), id).toEqual(printed.map((h) => `#${h.id}`));
      for (const e of entries) expect(doc.querySelectorAll(`[id="${e.href.slice(1)}"]`).length, `${id} ${e.href}`).toBe(1);
      // The list is read from the page's own markup (headsOf), and the column is the tab's own look page, byte for byte.
      expect(headsOf(column.innerHTML).map((h) => h.id)).toEqual(partsOf(id).heads.map((h) => h.id));
      expect(groupsOf(column.innerHTML).map((g) => g.id)).toEqual(partsOf(id).groups.map((g) => g.id));
      expect(runsOf(column.innerHTML).runs).toEqual(partsOf(id).runs);
      const main = new JSDOM(page(SOURCE[id])).window.document.querySelector('.lk-ledger-page, [data-look-page="main"]');
      // Institutions (SECTION LIST 3, unit 2): S2's form-B page less each repeated category word, and nothing else.
      const src = id.startsWith('look-f3-institutions') ? onceOf(main).html : main.outerHTML;
      expect(column.innerHTML, `${id}: the column is not ${SOURCE[id]}'s page`).toBe(src);
    }
  });

  it('R3 · desk: the list in the margin pins by itself under the site\'s header; the dossier\'s bar is not pinned; the margin is kept', () => {
    const desk = CSS.slice(CSS.indexOf('@media (min-width: 60rem)'));
    expect(desk).toMatch(/\.lk-f3-sheet \{[^}]*display: grid; grid-template-columns: var\(--lk-f3-margin\) minmax\(0, 1fr\);/);
    expect(desk).toMatch(/\.lk-f3-list \{[^}]*position: sticky; top: var\(--lk-site-header\);/);
    expect(desk).toMatch(/\.lk-f3-column \{ grid-column: 2;/);
    // anchored: the same sheet's selectors are read whole; its list, row and band rules are asserted present above and below
    expect(CSS).not.toMatch(/\.lk-bar/); // nothing in this sheet reaches the dossier's bar: it stands unpinned, as live
    const { doc } = partsOf('look-f3-economics-thorp'); // three heads: no list, the margin still there (the grid's first column)
    expect(doc.querySelector('.lk-f3-sheet > .lk-f3-column')).not.toBeNull();
    expect(doc.querySelectorAll('nav.lk-f3-list, .lk-f3-jump, script').length).toBe(0);
  });

  it('R4 · the current section\'s entry is marked as the reader scrolls, in the names\' ink, bold (the one form)', async () => {
    const dom = run('look-f3-economics-city', { places: { 'economics-income': -900, 'economics-trade': -300, 'economics-food': 400, 'economics-flows': 900, 'economics-shadow': 1300 } });
    const { window } = dom; const doc = window.document;
    await frame(window);
    const current = () => [...doc.querySelectorAll('nav.lk-f3-list a[aria-current]')].map((a) => a.getAttribute('href'));
    expect(current()).toEqual(['#economics-trade']);
    expect(doc.querySelector('#lk-f3-jump').value).toBe('#economics-trade');
    window.HTMLElement.prototype.getBoundingClientRect = function () {
      if (this.classList.contains('lk-f3-site')) return { top: 0, bottom: 41 };
      const top = { 'economics-income': -1500, 'economics-trade': -900, 'economics-food': -50, 'economics-flows': 50, 'economics-shadow': 900 }[this.id] ?? 0;
      return { top, bottom: top + (this.id ? 20 : 0) };
    };
    window.dispatchEvent(new window.Event('scroll'));
    await frame(window);
    expect(current()).toEqual(['#economics-flows']); // 50 px is at or above the line: the band's foot and 96 px (R)
    expect(doc.querySelector('#lk-f3-jump').value).toBe('#economics-flows');
    // R is 96 (SECTION LIST 3): a head 130 px down (89 under the band's foot) is at or above the line; at 138 it is not.
    for (const [top, want] of [[130, '#economics-shadow'], [137, '#economics-shadow'], [138, '#economics-flows']]) {
      window.HTMLElement.prototype.getBoundingClientRect = function () {
        if (this.classList.contains('lk-f3-site')) return { top: 0, bottom: 41 };
        const t = { 'economics-income': -2500, 'economics-trade': -1900, 'economics-food': -1050, 'economics-flows': -300, 'economics-shadow': top }[this.id] ?? 0;
        return { top: t, bottom: t + (this.id ? 20 : 0) };
      };
      window.dispatchEvent(new window.Event('scroll'));
      await frame(window);
      expect(current(), `the shadow economy's head at ${top}`).toEqual([want]);
    }
    expect(block('.lk-f3-list a[aria-current]')).toBe(' color: var(--_ink); font-weight: 700; ');
    // anchored: the same sheet is read whole; its one mark (the ink and the weight) is asserted present on the line above
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsl|--_rubric|border-left|::before|--b\b|form=b|box-shadow: (?!none)|border-radius: (?!0)/i);
    expect(doc.querySelector('.lk-f3').className).toBe('lk-f3'); // one form: no form class, no address switch
  });

  it('R5 · below the desk: one "Jump to" row at the tab\'s head docks alone under the site\'s header, opaque, one hairline; a head lands below it', () => {
    for (const id of LISTED) {
      const { doc } = partsOf(id);
      expect(doc.querySelectorAll('select').length, id).toBe(1);
      const row = doc.querySelector('.lk-f3-jump');
      expect(row.closest('.lk-bar'), id).toBeNull();
      expect(row.nextElementSibling.className, id).toBe('lk-f3-column'); // at the head of the tab, in the flow
      expect(doc.querySelectorAll('.lk-bar select, .lk-bar .lk-f3-jump').length, id).toBe(0);
    }
    const r = block('.lk-f3-jump');
    expect(r).toMatch(/position: sticky; top: var\(--lk-site-header\);/);
    expect(r).toMatch(/height: var\(--lk-f3-row\);/);
    expect(r).toMatch(/background-color: var\(--_ground\);/); // opaque: the sheet's ground, so it docks over no text
    expect(r).toMatch(/border-bottom: 1px solid var\(--_hairline\);/); // one hairline under it
    expect(block('.lk-f3-select')).toMatch(/border: 0;/); // the row's hairline is the only line
    expect(block('.lk-f3 .lk-f3-column [id]')).toMatch(/scroll-margin-top: calc\(var\(--lk-site-header\) \+ var\(--lk-f3-row\) \+ 0\.75rem\);/);
    // anchored: the same sheet's positions are live; its three sticky ones are counted on the next line
    expect(CSS).not.toMatch(/position: fixed/);
    expect(CSS.match(/position: sticky/g)).toHaveLength(3); // the band, the row, the desk list
  });

  it('R6 · each entry is a link to the head; it opens a shut fold and moves focus there; the select jumps; no animation under reduced motion', async () => {
    for (const id of LISTED) for (const a of partsOf(id).doc.querySelectorAll('nav.lk-f3-list a')) expect(a.getAttribute('href')).toMatch(/^#(economics|overview|people-group|institutions-run)-[a-z-]+$/);
    const dom = run('look-f3-economics-city');
    const { window } = dom; const doc = window.document;
    const flows = doc.getElementById('economics-flows');
    // RE-AIMED BY CURES AFTER 12 (C7, Z-15 point 5): a settlement's section does not fold, so the head stands in no disclosure
    // on first paint or after the jump (OLD: shut on first paint, opened by the link).
    expect(flows.closest('details')).toBeNull();
    expect(flows.closest('.lk-secfold').querySelector(':scope > .lk-secfold__body'), 'the body stands').toBeTruthy();
    doc.querySelector('nav.lk-f3-list a[href="#economics-flows"]').click();
    await new Promise((r) => setTimeout(r, 5));
    expect(flows.closest('details')).toBeNull();
    expect(doc.activeElement).toBe(flows);
    expect(window.location.hash).toBe('#economics-flows');
    const select = doc.querySelector('#lk-f3-jump');
    select.value = '#economics-food'; select.dispatchEvent(new window.Event('change'));
    expect(window.location.hash).toBe('#economics-food');
    expect(doc.activeElement).toBe(doc.getElementById('economics-food'));
    // (2) THE READER'S PICK IS MARKED at once, and stays marked while the page stands where the jump left it (SECTION LIST 3).
    const marked = () => doc.querySelector('nav.lk-f3-list a[aria-current]').getAttribute('href');
    const at = (tops) => { window.HTMLElement.prototype.getBoundingClientRect = function () { const top = this.classList.contains('lk-f3-site') ? 0 : (tops[this.id] ?? -3000); return { top, bottom: top + (this.classList.contains('lk-f3-site') ? 41 : 20) }; }; };
    at({ 'economics-trade': 20, 'economics-food': 400 }); window.dispatchEvent(new window.Event('scroll')); await frame(window);
    expect([marked(), select.value]).toEqual(['#economics-food', '#economics-food']);
    at({ 'economics-income': -900, 'economics-trade': -600, 'economics-food': -200, 'economics-flows': 30, 'economics-shadow': 900 }); window.dispatchEvent(new window.Event('scroll')); await frame(window);
    expect(marked()).toBe('#economics-food'); // a scroll event that leaves the page where the jump left it keeps the pick
    for (const t of ['wheel', 'touchstart', 'keydown']) window.dispatchEvent(new window.Event(t));
    window.dispatchEvent(new window.Event('scroll')); await frame(window);
    expect(marked()).toBe('#economics-food'); // a wheel, a touch or a key that does not move the page keeps it (no timer)
    scrollAt(window, 40); await frame(window);
    expect(marked()).toBe('#economics-flows'); // the first scroll after: the line decides again
    // The jump's own motion keeps the pick; it holds where the motion ends; a scroll away from it, or the other way, ends it.
    const atPage = (tops) => { window.HTMLElement.prototype.getBoundingClientRect = function () { if (this.classList.contains('lk-f3-site')) return { top: 0, bottom: 41 }; const top = (tops[this.id] ?? -3000) - window.scrollY; return { top, bottom: top + 20 }; }; };
    atPage({ 'economics-income': 100, 'economics-trade': 600, 'economics-food': 1400, 'economics-flows': 2200, 'economics-shadow': 3000 });
    const choose = (id) => { select.value = `#${id}`; select.dispatchEvent(new window.Event('change')); };
    expect([window.location.hash, window.intoView]).toEqual(['#economics-food', undefined]);
    choose('economics-food'); // the address is already the head's: the page is moved to it all the same
    expect([marked(), window.intoView]).toEqual(['#economics-food', 'economics-food']); // marked at once
    scrollAt(window, 700); await frame(window); expect(marked()).toBe('#economics-food'); // on its way: the jump's own motion
    scrollAt(window, 1400); await frame(window); expect(marked()).toBe('#economics-food'); // where the jump left it
    scrollAt(window, 1400); await frame(window); expect(marked()).toBe('#economics-food');
    scrollAt(window, 1100); await frame(window); expect(marked()).toBe('#economics-trade'); // the first scroll after
    choose('economics-shadow');
    scrollAt(window, 1000); await frame(window); expect(marked()).toBe('#economics-trade'); // the other way: not the jump's
    choose('economics-flows');
    scrollAt(window, 1500); await frame(window); expect(marked()).toBe('#economics-flows');
    window.dispatchEvent(new window.Event('scrollend')); // the motion ended short of the head: there the jump left the page
    scrollAt(window, 1500); await frame(window); expect(marked()).toBe('#economics-flows');
    scrollAt(window, 1540); await frame(window); expect(marked()).toBe('#economics-food');
    // The motion's last frame may pass the head's place by a fraction (measured in Chromium, a desk, smooth motion: 1614, then
    // 1615, for a head whose place is 1614.6): the page still stands where the jump left it, though the line would mark the
    // head 99 px below; the first scroll after hands the mark to the line.
    atPage({ 'economics-income': 100, 'economics-trade': 600, 'economics-food': 1400, 'economics-flows': 2200.6, 'economics-shadow': 2300 });
    choose('economics-flows');
    scrollAt(window, 2200); await frame(window); expect(marked()).toBe('#economics-flows');
    scrollAt(window, 2201); await frame(window); expect(marked()).toBe('#economics-flows');
    scrollAt(window, 2241); await frame(window); expect(marked()).toBe('#economics-shadow');
    const ov = run('look-f3-overview-city').window;
    const s = ov.document.querySelector('#lk-f3-jump');
    s.value = '#overview-origin'; s.dispatchEvent(new ov.Event('change'));
    expect([ov.location.hash, ov.document.activeElement.id]).toEqual(['#overview-origin', 'overview-origin']);
    expect(CSS).toContain('@media (prefers-reduced-motion: no-preference) { html:has(.lk-f3) { scroll-behavior: smooth; } }');
    expect(CSS.match(/scroll-behavior/g)).toHaveLength(1);
  });

  it('R7 · a named nav, aria-current on one entry, the select labelled; chrome at 12 px or more, the select at 16 px', () => {
    for (const id of LISTED) {
      const { doc, entries } = partsOf(id);
      expect(doc.querySelector('nav.lk-f3-list').getAttribute('aria-label')).toBe(id.includes('overview') ? 'Overview' : id.includes('people') ? 'NPCs' : id.includes('institutions') ? 'Institutions' : 'Economics');
      expect(entries.filter((e) => e.current === 'location')).toHaveLength(1);
      const s = doc.querySelector('select.lk-f3-select');
      const label = doc.querySelector(`label[for="${s.id}"]`);
      expect(label.contains(s)).toBe(true); // the label names the select and holds it
      expect(label.querySelector('.lk-f3-jump__label').textContent).toBe(JUMP_LABEL);
    }
    expect(CSS).toMatch(/\.lk-f3-select \{[^}]*font-size: 16px;/);
    for (const m of CSS.matchAll(/font-size: ([^;]+);/g)) expect(['var(--lk-t5)', '16px']).toContain(m[1]);
    // --lk-t5 is the kit's ui step uiS (--oc-type-uiS): 12 px at the phone, 12.5 at the desk, never below the chrome floor.
    const scale = readFileSync(resolve(process.cwd(), 'src/design/organic/fluidScale.js'), 'utf-8');
    expect(scale).toMatch(/uiS: +step\(12, 12\.5\)/);
  });

  it('R8 · not printed, and never in the PDF (nothing outside the look samples draws it)', () => {
    const print = CSS.slice(CSS.indexOf('@media print'));
    expect(print).toMatch(/\.lk-f3-list, \.lk-f3-jump, \.lk-f3-site \{ display: none !important; \}/);
    const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
    const users = walk(resolve(process.cwd(), 'src')).filter((p) => /\.(jsx?|mjs)$/.test(p) && !p.includes(join('samples', 'look')))
      .filter((p) => /LookSectionList|look-f3\.css/.test(readFileSync(p, 'utf-8')));
    expect(users).toEqual([]);
  });

  it('R9 · the rule of four: a tab prints the list and the row with four section heads or more, and neither with fewer', () => {
    expect(LIST_MIN).toBe(4);
    for (const id of F3) {
      const { doc, printed, entries } = partsOf(id);
      const listed = printed.length >= LIST_MIN;
      expect(listed, id).toBe(LISTED.includes(id));
      expect(entries.length, id).toBe(listed ? printed.length : 0);
      expect(doc.querySelectorAll('.lk-f3-jump').length, id).toBe(listed ? 1 : 0);
      expect(doc.querySelectorAll('script').length, id).toBe(listed ? 1 : 0);
    }
    expect(partsOf('look-f3-economics-thorp').printed).toHaveLength(2); // set 2026-12-26: its one export was relics that nobody there digs, so no trade is told of
    expect(partsOf('look-f3-economics-players-city').printed).toHaveLength(4);
    // People: one head; its group labels (the city 7, the thorp 1) are what the list may take.
    const pc = partsOf('look-f3-people-city'); const pt = partsOf('look-f3-people-thorp');
    expect([pc.heads.length, pc.groups.length, pc.entries.length, pt.heads.length, pt.groups.length, pt.entries.length]).toEqual([1, 7, 7, 1, 1, 0]);
    // Institutions: no head, one group label; the city's 73 houses in 10 categories list 11 runs, the thorp's 6 in 4 none.
    const ic = partsOf('look-f3-institutions-city'); const it6 = partsOf('look-f3-institutions-thorp');
    expect([ic.heads.length, ic.groups.length, ic.houses, ic.runs.length, ic.entries.length, it6.houses, it6.runs.length, it6.entries.length]).toEqual([0, 0, 73, 11, 11, 6, 3, 0]);
    expect([RUN_MIN_CATEGORIES, RUN_MIN_HOUSES]).toEqual([4, 12]);
  });

  it('R10 · the site\'s header is ONE custom property; the sample keeps an empty band there', () => {
    const decl = [...CSS.matchAll(/--lk-site-header:/g)];
    expect(decl).toHaveLength(2); // the phone value and the desk value, both on .lk-f3 (the arrow's two compositions)
    expect(block('.lk-f3')).toMatch(/^ --lk-site-header: min\(40\.8px, calc\(100vw \* 68 \/ 1135\)\);/);
    expect(CSS).toContain('@media (min-width: 64rem) { .lk-f3 { --lk-site-header: min(40.8px, calc(100vw * 68 / 2133)); } }');
    expect(block('.lk-f3-site')).toBe(' position: sticky; top: 0; z-index: 3; height: var(--lk-site-header); ');
    for (const id of F3) {
      const band = partsOf(id).doc.querySelector('.lk-f3 > .lk-f3-site');
      expect(band.getAttribute('aria-hidden'), id).toBe('true');
      expect(band.childNodes.length, id).toBe(0); // nothing drawn in it
      expect(band.nextElementSibling.className, id).toBe('lk-frame'); // above the frame: where the site's header sits
    }
  });

  it('R11 · the rule is general: every look tab\'s heads carry addresses, and the list stands exactly where a tab prints four or more', () => {
    // THE TABLE (unit 1e): each look page's main page and its section heads. Institutions prints none (its parts are house
    // entries and one group label); People prints one (its parts are group labels and a fold per person).
    const TABLE = {
      'look-overview-city': 4, 'look-overview-thorp': 4, 'look-f1-overview-city': 4, 'look-f1-overview-thorp': 4,
      'look-f2-economics-city': 5, 'look-f2-economics-thorp': 2, 'look-f2-economics-players-city': 4, 'look-f2-economics-players-thorp': 2,
      'look-history-city': 3, 'look-history-thorp': 3, 'look-f1-history-city': 3, 'look-f1-history-thorp': 3,
      'look-people-city': 1, 'look-people-thorp': 1, 'look-notes-city': 3, 'look-notes-thorp': 3,
      'look-institutions-city-a': 0, 'look-institutions-city-b': 0, 'look-institutions-city-c': 0,
      'look-institutions-thorp-a': 0, 'look-institutions-thorp-b': 0, 'look-institutions-thorp-c': 0,
    };
    // The group labels each page prints (unit 4): People's carry addresses; Institutions prints one, "The fabric of the place".
    const GROUPS = { 'look-people-city': 7, 'look-people-thorp': 1, 'look-institutions-city-b': 1, 'look-institutions-thorp-b': 1 };
    // R12 (unit 7): Institutions' category runs, each first card addressed; the city lists them, the thorp does not.
    const RUNS = { 'look-institutions-city-a': 11, 'look-institutions-city-b': 11, 'look-institutions-city-c': 11, 'look-institutions-thorp-a': 0, 'look-institutions-thorp-b': 0, 'look-institutions-thorp-c': 0 };
    for (const [id, n] of Object.entries(TABLE)) {
      const main = new JSDOM(page(id)).window.document.querySelector('.lk-ledger-page, [data-look-page="main"]');
      const heads = [...main.querySelectorAll('h2.lk-sechead__text')];
      expect(heads.length, id).toBe(n);
      for (const h of heads) expect(h.id, `${id}: "${h.textContent}" has no address`).toMatch(/^[a-z][a-z-]+$/);
      const groups = main.querySelectorAll('h3.lk-group').length;
      if (GROUPS[id] != null) expect(groups, id).toBe(GROUPS[id]);
      if (id.startsWith('look-people')) for (const g of main.querySelectorAll('h3.lk-group')) expect(g.parentElement.id, `${id}: a group has no address`).toMatch(/^people-group-[a-z-]+$/);
      const runs = RUNS[id] ?? 0;
      expect(entriesOf(main.outerHTML).length, id).toBe(n >= LIST_MIN ? n : groups >= LIST_MIN ? groups : runs || n);
      TABLE[id] = n >= LIST_MIN ? n : Math.max(n, groups, runs); // what the rule counts
    }
    // People's one head is its name and a figure: the entry would be the name alone (if the tab ever printed four).
    const people = new JSDOM(page('look-people-city')).window.document.getElementById('people-figures');
    expect([people.textContent, people.querySelector('.lk-people-count').textContent]).toEqual(['63 Key Figures', '63']);
    // Where a tab prints four or more, an F3 page draws it with its list; no F3 page lists a tab that prints fewer.
    const listedTabs = Object.entries(TABLE).filter(([, n]) => n >= LIST_MIN).map(([id]) => id.replace(/^look-(f1-|f2-)?/, '')).sort();
    expect([...new Set(listedTabs)]).toEqual(['economics-city', 'economics-players-city', 'institutions-city-a', 'institutions-city-b', 'institutions-city-c', 'overview-city', 'overview-thorp', 'people-city']);
    expect(LISTED.map((id) => id.replace('look-f3-', '')).sort()).toEqual([...new Set(listedTabs)].map((t) => t.replace(/-[abc]$/, '')).filter((t, i, a) => a.indexOf(t) === i)); // Institutions' F3 page draws form B
  });
  it('R13 · the mark at the foot of the page: one pure function the page\'s script carries verbatim; laws (i) to (v) over made layouts', () => {
    // THE SAME DEFINITION: the page's script carries MARK_SOURCE character for character, and so does every listed page; the
    // old edge (+ 16) and the old release (wheel, touch, key) are gone from it. The suite runs MARK_SOURCE itself (markOf).
    expect(SECTION_LIST_SCRIPT).toContain(`var markOf = ${MARK_SOURCE};`);
    expect(SECTION_LIST_SCRIPT.match(/function markOf\(/g)).toHaveLength(1);
    // anchored: the script's one definition is asserted present on the two lines above
    expect(SECTION_LIST_SCRIPT).not.toMatch(/\+ 16|'wheel'|'touchstart'|'keydown'|setInterval|setTimeout\(function \(\) \{ [^}]*pick = -1/);
    for (const id of LISTED) expect(new JSDOM(page(id)).window.document.querySelector('script').textContent, id).toBe(SECTION_LIST_SCRIPT);
    // MADE LAYOUTS (numbers only; nothing recorded from a browser). Each: the screen's height, the band's foot (a function of
    // the scroll's place: on a phone the "Jump to" row stands in the flow until it docks), each head's place, where the last
    // section's text ends, and the page's length.
    const desk = (heads, length, end = length - 120) => ({ screen: 900, foot: () => 41, heads, end, length });
    const phone = (heads, length, end = length - 160) => ({ screen: 844, foot: (y) => Math.max(23, 305 - y), heads, end, length });
    const LAYOUTS = {
      'a long page': desk([300, 2100, 4000, 5800, 7600], 9800),
      'a long page on a phone': phone([420, 2600, 5200, 7900, 10400], 13000),
      'a short last section': desk([300, 2400, 4600, 6900], 7300, 7180),
      'two short sections at the end': desk([300, 1900, 3600, 3900, 4100], 4400, 4300),
      'two short sections at the end, on a phone': phone([420, 2000, 3800, 4080, 4300], 4620, 4500),
      'a page shorter than two screens': desk([200, 520, 900, 1250], 1500, 1420),
      'a page shorter than two screens, on a phone': phone([330, 700, 1100, 1300], 1600, 1500),
      'a page that does not scroll': desk([120, 300, 560, 700], 900, 860),
    };
    const stretches = {};
    const crossed = [];
    for (const [name, L] of Object.entries(LAYOUTS)) {
      const most = L.length - L.screen;
      const at = (y, pick = -1) => markOf(y, L.screen, L.length, L.heads, L.foot(y), pick);
      if (most <= 0) { // A page that does not scroll marks its first entry; a pick is marked.
        expect(at(0), name).toBe(0);
        L.heads.forEach((_, k) => expect(at(0, k), name).toBe(k));
        continue;
      }
      // Walk in 40 px steps, and within the last two screens in 8 px steps; down to the end, then back up.
      const ys = []; for (let y = 0; y < most; y += y >= most - 2 * L.screen ? 8 : 40) ys.push(y); ys.push(most);
      const down = ys.map((y) => [y, at(y)]);
      const up = [...ys].reverse().map((y) => [y, at(y)]);
      // (iii) walking down the mark never moves backwards; walking up never forwards.
      down.forEach(([y, m], i) => i && expect(m >= down[i - 1][1], `${name}: backwards at ${y}`).toBe(true));
      up.forEach(([y, m], i) => i && expect(m <= up[i - 1][1], `${name}: forwards at ${y}`).toBe(true));
      // (i) at every step the marked entry's section stands on the screen under the band's foot (a line of it: 20 px or more).
      for (const [y, m] of down) {
        const from = L.heads[m]; const to = m + 1 < L.heads.length ? L.heads[m + 1] : L.end;
        const shown = Math.min(to, y + L.screen) - Math.max(from, y + L.foot(y));
        expect(shown, `${name}: at ${y} the marked section (${m}) is not on the screen`).toBeGreaterThanOrEqual(20);
      }
      // (iv) at the top, what today's rule marks (the last head at or above the band's foot + 16, else the first): the first.
      const today = L.heads.reduce((i, h, k) => (h <= L.foot(0) + 16 ? k : i), 0);
      expect([at(0), today], name).toEqual([0, 0]);
      // (1) while a full screen of page remains below, the line stands at the band's foot + 96; at the end, the last entry.
      for (let y = 1; y <= most - L.screen; y++) {
        if (L.heads[1] - y !== L.foot(y) + 96 || L.foot(y) !== L.foot(y - 1)) continue;
        expect([at(y), at(y - 1)], `${name}: the second head 96 px under the band's foot is marked, 97 px under it is not`).toEqual([1, 0]);
        crossed.push(name);
      }
      expect(at(most), name).toBe(L.heads.length - 1);
      // (ii) every entry has a stretch of scroll in which it is the marked one, 24 px or more.
      stretches[name] = L.heads.map((_, k) => { const s = down.filter(([, m]) => m === k).map(([y]) => y); return s.length ? s.at(-1) - s[0] : -1; });
      stretches[name].forEach((s, k) => expect(s, `${name}: entry ${k} has a stretch of ${s} px`).toBeGreaterThanOrEqual(24));
      // (v) a pick is marked wherever the page stands; one scroll later (no pick) the line decides again.
      for (const [y] of down) L.heads.forEach((_, k) => expect(at(y, k)).toBe(k));
    }
    // R is 96, read where a full screen remains below (the long pages, desk and phone, and the short last section).
    expect(crossed).toEqual(['a long page', 'a long page on a phone', 'a short last section', 'two short sections at the end', 'two short sections at the end, on a phone']);
    // The two short sections at the end are each crossed (not skipped by the page's end, as with the old edge).
    expect(stretches['two short sections at the end'].slice(-2).every((s) => s >= 24)).toBe(true);
    expect(Object.keys(stretches)).toHaveLength(7); // every layout but the one that does not scroll was walked
  });

  it('R12 · Institutions lists its category runs in page order, then the fabric\'s own label; nothing new in the body; four categories and twelve houses', () => {
    const { doc, column, entries, runs } = partsOf('look-f3-institutions-city');
    // Each entry lands on the first card of its run; every card of a category run is of that category (its word as S2's
    // form-B page prints it on every card), in one run; the run's first card prints the word, no later card does (unit 2).
    const cards = [...column.querySelectorAll('section.lk-entry')];
    const kinds = [...new JSDOM(page('look-institutions-city-b')).window.document.querySelectorAll('[data-look-page="main"] section.lk-entry')].map((c) => c.querySelector('.lk-entry__key').textContent);
    expect(kinds).toHaveLength(cards.length);
    const start = new Set(runs.map((r) => r.id));
    let cur = null;
    const seen = new Set();
    cards.forEach((c, i) => {
      if (start.has(c.id)) { cur = runs.find((r) => r.id === c.id); expect(seen.has(cur.words), `${cur.words} has two runs`).toBe(false); seen.add(cur.words); }
      const inFabric = cur.words === 'The fabric of the place';
      if (!inFabric) {
        expect(kinds[i], c.id).toBe(cur.words);
        expect(c.querySelector('.lk-entry__key')?.textContent ?? null, c.id).toBe(c.id === cur.id ? cur.words : null);
      } else expect(c.closest('.lk-inst-roll').previousElementSibling.textContent).toBe('The fabric of the place');
    });
    expect(entries.map((e) => e.href)).toEqual(runs.map((r) => `#${r.id}`));
    expect(cards[0].id).toBe(runs[0].id);
    // Nothing new printed in the body: the column is the S2 form-B page byte for byte (R2), and no head was added.
    expect(column.querySelectorAll('h2, h3.lk-group').length).toBe(1);
    // An entry never counts houses.
    for (const e of entries) expect(e.words, e.words).not.toMatch(/\d/); // anchored: eleven entries asserted by name in R1
    expect(doc.querySelectorAll('nav.lk-f3-list a').length).toBe(11);
    // The thorp: four categories, six houses: no list.
    expect(partsOf('look-f3-institutions-thorp').doc.querySelectorAll('nav.lk-f3-list, .lk-f3-jump').length).toBe(0);
  });

  it('R14 · a run prints its category once: the first house of a run prints it, the houses after it none; nothing else moves', () => {
    const COUNTS = {}; // houses, category words printed, words taken away
    for (const town of ['city', 'thorp']) {
      const { doc, column, entries } = partsOf(`look-f3-institutions-${town}`);
      const s2 = new JSDOM(page(`look-institutions-${town}-b`)).window.document.querySelector('[data-look-page="main"]');
      const was = [...s2.querySelectorAll('section.lk-entry')];
      const now = [...column.querySelectorAll('section.lk-entry')];
      expect(now.map((c) => c.id), town).toEqual(was.map((c) => c.id));
      // Every card: its text is S2's less its category word where the house above, in the same roll, prints the same word.
      let printed = 0, taken = 0;
      now.forEach((c, i) => {
        const above = i > 0 && was[i - 1].parentElement === was[i].parentElement ? was[i - 1].querySelector('.lk-entry__key').textContent : null;
        const word = was[i].querySelector('.lk-entry__key').textContent;
        const key = c.querySelectorAll('.lk-entry__key');
        if (word === above) {
          taken += 1;
          expect(key.length, `${town} ${c.id}: the repeated word is absent, not hidden`).toBe(0);
          expect(c.textContent, c.id).toBe(was[i].textContent.slice(word.length));
          expect(c.className, c.id).toBe('lk-entry lk-inst--b lk-keyed-run'); // its body held in its column (below)
        } else {
          printed += 1;
          expect([key.length, key[0].textContent, c.textContent, c.className], c.id).toEqual([1, word, was[i].textContent, was[i].className]);
        }
      });
      COUNTS[town] = [now.length, printed, taken];
      // Every category S2 printed is printed once per run: the words, read in page order, are S2's with each run said once.
      const runsOf2 = (cards) => cards.map((c, i) => [c.parentElement, c.querySelector('.lk-entry__key')?.textContent]).filter(([p, w], i, a) => w != null && !(i > 0 && a[i - 1][0] === p && a[i - 1][1] === w)).map(([, w]) => w);
      expect([...column.querySelectorAll('.lk-entry__key')].map((k) => k.textContent), town).toEqual(runsOf2(was));
      // Nothing else in the body: the column is S2's page less those words (R2's law, by the same transformation).
      expect(onceOf(s2).taken, town).toBe(taken);
      expect(column.querySelectorAll('[hidden], [style*="display"]').length, town).toBe(0);
      // The list's entries and their addresses are what S2's own page gives (R12), word for word.
      expect(entries.map((e) => [e.href, e.words]), town).toEqual(entriesOf(s2.outerHTML).length >= LIST_MIN ? entriesOf(s2.outerHTML).map((r) => [`#${r.id}`, r.words]) : []);
      expect(doc.querySelectorAll('[id^="dossier-institution-"], [id^="institutions-run-"]').length, town).toBe(now.length);
    }
    expect(COUNTS).toEqual({ city: [73, 11, 62], thorp: [6, 4, 2] });
    // S2's pages A, B and C stay as the owner saw them: every house prints its category (the margin word, or run in).
    for (const town of ['city', 'thorp']) for (const f of ['a', 'b', 'c']) {
      const cards = [...new JSDOM(page(`look-institutions-${town}-${f}`)).window.document.querySelectorAll('[data-look-page="main"] section.lk-entry')];
      expect(cards.filter((c) => c.querySelector('.lk-entry__key, .lk-entry__parts')).length, `${town} ${f}`).toBe(town === 'city' ? 73 : 6);
    }
    // On a desk the body stands where it stood: the kit pads a run's card by the margin key's column and its gap, in the
    // same container query that sets the keyed card's grid (organicDevices.css; neither sheet is touched by this unit).
    const kit = readFileSync(resolve(process.cwd(), 'src/styles/organicDevices.css'), 'utf-8');
    const at = kit.indexOf('@container lkpage (min-width: 44rem) {');
    const q = kit.slice(at, kit.indexOf('}\n}', at) + 3); // the first such query, whole: the entry's
    expect(q).toContain('.lk-entry--keyed { display: grid; grid-template-columns: var(--lk-key) minmax(0, 1fr); column-gap: 1.25rem; }');
    expect(q).toContain('.lk-keyed-run { padding-left: calc(var(--lk-key) + 1.25rem); }');
  });
});
