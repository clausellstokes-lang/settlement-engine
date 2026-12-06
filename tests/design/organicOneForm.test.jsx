/**
 * organicOneForm.test.jsx — ONE FORM FOR A LABEL (the sixteenth chair's unit 5, 2026-12-06; DOSSIER-LOOK 7). Sample pages
 * only: the look's own code and the proving twin; no live component moves.
 *
 * UNIT 5 · NO COLON AFTER A CAPITALS LABEL, anywhere on a look page (a card's rows, a field list, a ledger entry): the
 *   capitals already part the label from its value. THE WALK: every look page, rendered fresh from the registry (the
 *   committed docs/samples/organic-craft/look-*.html are held byte-equal to that render by organicSamples, and the walk
 *   checks it covers every one of them); on each, every element of the page that a selector of the page's own sheets
 *   sets in capitals (text-transform: uppercase, or small capitals). The ledger's sheet sets some of those classes back
 *   to the plain word on its own page; the walk reads them still (the ruling names the ledger's "Via"). No such label
 *   ends in a colon, and none is followed by a run that opens with one. "Connection" keeps its word (the owner's own,
 *   2026-11-09); only its colon goes.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOOK_SAMPLES } from '../../src/components/organic/samples/look/registry.jsx';

const ROOT = process.cwd();
const docOf = (id) => new JSDOM(`<!doctype html><html lang="en"><body>${renderToStaticMarkup(LOOK_SAMPLES.find((s) => s.id === id).render())}</body></html>`).window.document;
const mainOf = (doc) => doc.querySelector('.lk-ledger-page, [data-look-page="main"]');

/** The selectors a page's own sheets set in capitals (each rule read whole; pseudo-elements and at-rules skipped). */
function capitalsSelectors(sheets) {
  const css = sheets.map((f) => readFileSync(resolve(ROOT, f), 'utf-8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  const out = new Set();
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/text-transform:\s*uppercase|font-variant(-caps)?:\s*(all-)?small-caps/.test(m[2])) continue;
    for (const s of m[1].split(',').map((x) => x.trim())) if (s && !s.includes('::') && !s.startsWith('@')) out.add(s);
  }
  return [...out];
}

/** Every capitals label on one look page, with what ends it and what follows it. */
function labelsOf(sample) {
  const page = mainOf(docOf(sample.id));
  const read = new Set();
  const els = new Set();
  for (const sel of capitalsSelectors(sample.stylesheet)) {
    let hit;
    try { hit = [...page.querySelectorAll(sel)]; } catch { continue; }
    if (hit.length) read.add(sel);
    for (const el of hit) els.add(el);
  }
  return { read, labels: [...els].map((el) => ({ words: el.textContent.trim(), next: el.nextSibling?.textContent ?? '', cls: el.className })) };
}

describe('UNIT 5 · one form for a label: no colon after a capitals label on any look page', () => {
  it('every look page, every capitals label: none ends in a colon, none is followed by a colon run', () => {
    const minted = readdirSync(resolve(ROOT, 'docs/samples/organic-craft')).filter((f) => /^look-.*\.html$/.test(f)).map((f) => f.replace(/\.html$/, '')).sort();
    expect(LOOK_SAMPLES.map((s) => s.id).sort()).toEqual(minted); // the walk covers every minted look page
    const read = new Set();
    let n = 0;
    const colons = [];
    const seen = {};
    for (const s of LOOK_SAMPLES) {
      const r = labelsOf(s);
      r.read.forEach((x) => read.add(x));
      for (const l of r.labels) {
        n += 1;
        const w = l.words.replace(/:\s*$/, ''); seen[w] = (seen[w] || 0) + 1;
        if (/:\s*$/.test(l.words)) colons.push(`${s.id}: "${l.words}" ends in a colon`);
        else if (/^\s*:/.test(l.next)) colons.push(`${s.id}: "${l.words}" is followed by a colon run`);
      }
    }
    // THE LABEL CLASSES THE WALK READS (each matched on at least one page).
    expect([...read].sort()).toEqual(['.lk-account__unit', '.lk-entry__key', '.lk-entry__label', '.lk-fields__label', '.lk-group',
      '.lk-head__label', '.lk-notes-label', '.lk-roll__label', '.lk-schedule__th', '.lk-situation th', '.lk-timeline__end', '.lk-voice__mark', '.lk-word']);
    expect(n).toBeGreaterThan(2000);
    // NON-VACUITY: the labels the ruling names are read, each in its one form.
    for (const w of ['Connection', 'Secret', 'Temperament', 'Flaw', 'Constraint', 'Founded by', 'Early trial', 'How survived', 'Origin', 'Via']) {
      expect(seen[w], `"${w}" is read on the pages`).toBeGreaterThan(0);
    }
    expect(colons).toEqual([]);
  });
});
