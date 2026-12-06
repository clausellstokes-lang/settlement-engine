/**
 * organicSectionList.test.jsx — F3, THE SECTION LIST (a sample for the owner, DOSSIER-LOOK 5, 2026-12-06). The laws R1 to R9
 * of the chair's order, each a test, on the three F3 pages rendered fresh from the registry (the
 * committed docs/samples/organic-craft/look-f3-economics-*.html are held byte-equal to that render by organicSamples) and on the device (samples/look/LookSectionList.jsx, its sheet
 * look-f3.css). The page's behaviour (R4 to R6) is run in jsdom with the page's own inline script, the heads' places stubbed.
 * Sample-side only: the live Economics tab is not touched; the proving ledger only gained ids on its heads.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { JSDOM } from 'jsdom';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOOK_SAMPLES } from '../../src/components/organic/samples/look/registry.jsx';
import { headsOf, JUMP_LABEL } from '../../src/components/organic/samples/look/LookSectionList.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const CSS = readFileSync(resolve(process.cwd(), 'src/components/organic/samples/look/look-f3.css'), 'utf-8');
// Each page rendered fresh from the registry (the committed fixture is held byte-equal to this render by organicSamples).
const page = (id) => `<!doctype html><html lang="en"><body>${renderToStaticMarkup(LOOK_SAMPLES.find((s) => s.id === id).render())}</body></html>`;
const F3 = ['look-f3-economics-city', 'look-f3-economics-thorp', 'look-f3-economics-players-city'];
const F2_OF = { 'look-f3-economics-city': 'look-f2-economics-city', 'look-f3-economics-thorp': 'look-f2-economics-thorp', 'look-f3-economics-players-city': 'look-f2-economics-players-city' };

/** The page's parts, read from its markup with a DOM (no script run). */
function partsOf(id) {
  const doc = new JSDOM(page(id)).window.document;
  const column = doc.querySelector('.lk-f3-column');
  const printed = [...column.querySelectorAll('h2.lk-sechead__text')].map((h) => ({ id: h.id, words: h.textContent }));
  const entries = [...doc.querySelectorAll('nav.lk-f3-list a')].map((a) => ({ href: a.getAttribute('href'), words: a.textContent, current: a.getAttribute('aria-current') }));
  return { doc, column, printed, entries };
}

/** The page run with its own script, at an address; `places` stubs each head's top (by id) and the select's foot. */
function run(id, { query = '', places = {}, flowBottom = 500 } = {}) {
  const dom = new JSDOM(page(id), { runScripts: 'dangerously', pretendToBeVisual: true, url: `http://sample.invalid/${id}.html${query}` });
  const { window } = dom;
  const rect = (top, h = 20) => ({ top, bottom: top + h, left: 0, right: 0, width: 0, height: h, x: 0, y: top });
  window.HTMLElement.prototype.getBoundingClientRect = function () {
    if (this.id && this.id in places) return rect(places[this.id]);
    if (this.classList.contains('lk-f3-jump')) return rect(flowBottom - 40, 40);
    return rect(0, 0);
  };
  window.dispatchEvent(new window.Event('scroll')); // the places are known from here on
  return dom;
}
const frame = (window) => new Promise((r) => window.requestAnimationFrame(() => setTimeout(r, 0)));

describe('F3 · the section list (sample pages only)', () => {
  it('the three F3 pages are registered, each with its stylesheet and its index note', () => {
    const f3 = LOOK_SAMPLES.filter((s) => s.id.startsWith('look-f3-'));
    expect(f3.map((s) => s.id)).toEqual(F3);
    for (const s of f3) {
      expect(s.stylesheet.at(-1)).toBe('src/components/organic/samples/look/look-f3.css');
      expect(typeof s.note).toBe('function');
    }
  });

  it('R1 · the entries are the printed heads, in page order, in their own words, one level; the list adds no other words', () => {
    for (const id of F3) {
      const { doc, printed, entries } = partsOf(id);
      expect(printed.length, id).toBeGreaterThan(0);
      expect(entries.map((e) => e.words), id).toEqual(printed.map((h) => h.words));
      expect(doc.querySelectorAll('nav.lk-f3-list ol ol, nav.lk-f3-list ul').length, id).toBe(0);
      expect(doc.querySelector('nav.lk-f3-list').textContent, id).toBe(printed.map((h) => h.words).join(''));
      for (const jump of doc.querySelectorAll('.lk-f3-jump, .lk-f3-barjump')) {
        expect(jump.querySelector('label .lk-f3-jump__label').textContent).toBe(JUMP_LABEL);
        expect([...jump.querySelectorAll('option')].map((o) => o.textContent), id).toEqual(printed.map((h) => h.words));
        expect(jump.textContent).toBe(JUMP_LABEL + printed.map((h) => h.words).join(''));
      }
    }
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
      expect(entries.map((e) => e.href), id).toEqual(printed.map((h) => `#${h.id}`));
      for (const e of entries) expect(doc.querySelectorAll(`[id="${e.href.slice(1)}"]`).length, `${id} ${e.href}`).toBe(1);
      // The list is read from the ledger's own markup (headsOf), and the column is the F2 page's ledger, byte for byte.
      expect(headsOf(column.innerHTML).map((h) => h.words)).toEqual(printed.map((h) => h.words));
      const f2 = new JSDOM(page(F2_OF[id])).window.document.querySelector('.lk-ledger-page').outerHTML;
      expect(column.innerHTML, `${id}: the column is not the F2 ledger`).toBe(f2);
    }
  });

  it('R3 · desk: the list in the margin, pinned under the bar; the margin is kept with no list, so the column stands in place', () => {
    const desk = CSS.slice(CSS.indexOf('@media (min-width: 60rem)'));
    expect(desk).toMatch(/\.lk-f3-sheet \{[^}]*display: grid; grid-template-columns: var\(--lk-f3-margin\) minmax\(0, 1fr\);/);
    expect(desk).toMatch(/\.lk-f3-list \{[^}]*position: sticky; top: var\(--lk-f3-top, 4\.5rem\);/);
    expect(desk).toMatch(/\.lk-f3-column \{ grid-column: 2;/);
    expect(CSS).toMatch(/\.lk-f3 \.lk-bar \{ position: sticky; top: 0;/);
    const noList = CSS.split('\n').filter((l) => l.includes('.lk-f3--nolist'));
    expect(noList).toEqual(['.lk-f3--nolist .lk-f3-list, .lk-f3--nolist .lk-f3-jump, .lk-f3--nolist .lk-f3-barjump { display: none; }']);
  });

  it('R4 · the current section is marked as the reader scrolls (form A ink and weight; form B the bookmark rule)', async () => {
    const dom = run('look-f3-economics-city', { places: { 'economics-income': -900, 'economics-trade': -300, 'economics-food': 400, 'economics-flows': 900, 'economics-shadow': 1300 } });
    const { window } = dom; const doc = window.document;
    await frame(window);
    const current = () => [...doc.querySelectorAll('nav.lk-f3-list a[aria-current]')].map((a) => a.getAttribute('href'));
    expect(current()).toEqual(['#economics-trade']);
    expect(doc.querySelector('#lk-f3-jump-flow').value).toBe('#economics-trade');
    window.HTMLElement.prototype.getBoundingClientRect = function () {
      const top = { 'economics-income': -1500, 'economics-trade': -900, 'economics-food': -50, 'economics-flows': 10, 'economics-shadow': 900 }[this.id] ?? 0;
      return { top, bottom: top + (this.id ? 20 : 0) };
    };
    window.dispatchEvent(new window.Event('scroll'));
    await frame(window);
    expect(current()).toEqual(['#economics-flows']);
    expect(doc.querySelector('#lk-f3-jump-bar').value).toBe('#economics-flows');
    // The two forms, and nothing else: no colour but the page's inks, no rubric, no stripe, pill, icon, rounding or shadow.
    expect(CSS).toContain('.lk-f3--a .lk-f3-list a[aria-current] { color: var(--_ink); font-weight: 700; }');
    expect(CSS).toMatch(/\.lk-f3--b \.lk-f3-list a\[aria-current\]::before \{[^}]*border-top: 1px solid var\(--_ink-strong\);/);
    // anchored: the same sheet is read whole; its two marks (the ink and the rule) are asserted present on the lines above
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsl|--_rubric|border-left|box-shadow: (?!none)|border-radius: (?!0)/i);
    expect(doc.querySelector('.lk-f3').classList.contains('lk-f3--a')).toBe(true);
    const b = run('look-f3-economics-city', { query: '?form=b' }).window.document.querySelector('.lk-f3');
    expect([b.classList.contains('lk-f3--b'), b.classList.contains('lk-f3--a')]).toEqual([true, false]);
  });

  it('R5 · below the desk nothing floats: one native select in the flow (A); the same carried in the pinned bar once the head is gone (B)', async () => {
    const { doc } = partsOf('look-f3-economics-city');
    expect(doc.querySelectorAll('.lk-f3-jump select').length).toBe(1);
    expect(doc.querySelector('.lk-f3-jump').closest('.lk-bar')).toBeNull();
    expect(doc.querySelector('.lk-f3-barjump').closest('.lk-bar')).not.toBeNull();
    expect(doc.querySelector('.lk-f3-barjump').hasAttribute('hidden')).toBe(true);
    // anchored: the same sheet's positions are live; its two sticky ones are counted on the next line
    expect(CSS).not.toMatch(/position: fixed/);
    expect(CSS.match(/position: sticky/g)).toHaveLength(2); // the dossier's bar, and the desk list
    const a = run('look-f3-economics-city', { flowBottom: -10 }); await frame(a.window);
    expect(a.window.document.querySelector('.lk-f3-barjump').hidden).toBe(true); // form A never carries it
    const b = run('look-f3-economics-city', { query: '?form=b', flowBottom: -10 }); await frame(b.window);
    expect(b.window.document.querySelector('.lk-f3-barjump').hidden).toBe(false);
    const back = run('look-f3-economics-city', { query: '?form=b', flowBottom: 300 }); await frame(back.window);
    expect(back.window.document.querySelector('.lk-f3-barjump').hidden).toBe(true);
  });

  it('R6 · each entry is a link to the head; it opens a shut fold and moves focus there; no animation under reduced motion', async () => {
    for (const id of F3) for (const a of partsOf(id).doc.querySelectorAll('nav.lk-f3-list a')) expect(a.getAttribute('href')).toMatch(/^#economics-[a-z-]+$/);
    const dom = run('look-f3-economics-city');
    const { window } = dom; const doc = window.document;
    const flows = doc.getElementById('economics-flows');
    expect(flows.closest('details').open).toBe(false); // shut on first paint, as the live section is
    doc.querySelector('nav.lk-f3-list a[href="#economics-flows"]').click();
    await new Promise((r) => setTimeout(r, 5));
    expect(flows.closest('details').open).toBe(true);
    expect(doc.activeElement).toBe(flows);
    expect(window.location.hash).toBe('#economics-flows');
    const select = doc.querySelector('#lk-f3-jump-flow');
    select.value = '#economics-food'; select.dispatchEvent(new window.Event('change'));
    expect(window.location.hash).toBe('#economics-food');
    expect(doc.activeElement).toBe(doc.getElementById('economics-food'));
    expect(CSS).toContain('@media (prefers-reduced-motion: no-preference) { html:has(.lk-f3) { scroll-behavior: smooth; } }');
    expect(CSS.match(/scroll-behavior/g)).toHaveLength(1);
  });

  it('R7 · a named nav, aria-current on one entry, the select labelled; chrome at 12 px or more, the select at 16 px', () => {
    for (const id of F3) {
      const { doc, entries } = partsOf(id);
      expect(doc.querySelector('nav.lk-f3-list').getAttribute('aria-label')).toBe('Economics');
      expect(entries.filter((e) => e.current === 'location')).toHaveLength(1);
      for (const s of doc.querySelectorAll('select.lk-f3-select')) {
        const label = doc.querySelector(`label[for="${s.id}"]`);
        expect(label.contains(s)).toBe(true); // the label names the select and holds it
        expect(label.querySelector('.lk-f3-jump__label').textContent).toBe(JUMP_LABEL);
      }
    }
    expect(CSS).toMatch(/\.lk-f3-select \{[^}]*font-size: 16px;/);
    for (const m of CSS.matchAll(/font-size: ([^;]+);/g)) expect(['var(--lk-t5)', '16px']).toContain(m[1]);
    // --lk-t5 is the kit's ui step uiS (--oc-type-uiS): 12 px at the phone, 12.5 at the desk, never below the chrome floor.
    const scale = readFileSync(resolve(process.cwd(), 'src/design/organic/fluidScale.js'), 'utf-8');
    expect(scale).toMatch(/uiS: +step\(12, 12\.5\)/);
  });

  it('R8 · not printed, and never in the PDF (nothing outside the look samples draws it)', () => {
    const print = CSS.slice(CSS.indexOf('@media print'));
    expect(print).toMatch(/\.lk-f3-list, \.lk-f3-jump, \.lk-f3-barjump \{ display: none !important; \}/);
    const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
    const users = walk(resolve(process.cwd(), 'src')).filter((p) => /\.(jsx?|mjs)$/.test(p) && !p.includes(join('samples', 'look')))
      .filter((p) => /LookSectionList|look-f3\.css/.test(readFileSync(p, 'utf-8')));
    expect(users).toEqual([]);
  });

  it('R9 · the city prints the list; the thorp prints it, and the same sheet with no list keeps the column in place', () => {
    expect(partsOf('look-f3-economics-city').entries).toHaveLength(5);
    expect(partsOf('look-f3-economics-thorp').entries).toHaveLength(3);
    const none = run('look-f3-economics-thorp', { query: '?list=none' }).window.document;
    expect(none.querySelector('.lk-f3').classList.contains('lk-f3--nolist')).toBe(true);
    expect(none.querySelector('.lk-f3-sheet > .lk-f3-column')).not.toBeNull();
  });
});
