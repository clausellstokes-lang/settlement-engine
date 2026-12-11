/**
 * organicOneForm.test.jsx — ONE FORM FOR A LABEL, and A CARD SAYS A THING ONCE (the sixteenth chair's units 5 and 6,
 * 2026-12-06; DOSSIER-LOOK 7). Sample pages only: the look's own code and the proving twin; no live component moves.
 *
 * UNIT 5 · NO COLON AFTER A CAPITALS LABEL, anywhere on a look page (a card's rows, a field list, a ledger entry): the
 *   capitals already part the label from its value. THE WALK: every look page, rendered fresh from the registry (the
 *   committed docs/samples/organic-craft/look-*.html are held byte-equal to that render by organicSamples, and the walk
 *   checks it covers every one of them); on each, every element of the page that a selector of the page's own sheets
 *   sets in capitals (text-transform: uppercase, or small capitals). The ledger's sheet sets some of those classes back
 *   to the plain word on its own page; the walk reads them still (the ruling names the ledger's "Via"). No such label
 *   ends in a colon, and none is followed by a run that opens with one. "Connection" keeps its word (the owner's own,
 *   2026-11-09); only its colon goes.
 * UNIT 6 · A CARD SAYS A THING ONCE (the owner's order of unit 2, read as a rule by the chair; his word to build given):
 *   KIND 2 the standing: the head keeps it; the "Standing" row drops the words the head prints and keeps the rest; where
 *     nothing is left the row does not print (LookPeople.jsx :: onceOnCard).
 *   KIND 3 one trait twice: where Temperament and Disposition carry the same word, one row, "Temperament"; where they
 *     differ, both print (no card on these pages differs: that arm runs on a person built here).
 *   KIND 4 a flow line that names its own card: "Contributes to Spellcasting Services, 3% of income" -> "Contributes 3% of
 *     income" on the card whose own name that is; a line naming another card's income keeps the name (the twin,
 *     proving/EconomicsLedger.jsx :: LedgerFlows). On a players' page the tail is the FIGURES words, read from
 *     src/data/printedFigureWords.js: "Contributes 3% of the income listed" (E-14 point 7 (2)).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOOK_SAMPLES } from '../../src/components/organic/samples/look/registry.jsx';
import { onceOnCard } from '../../src/components/organic/samples/look/LookPeople.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { PRINTED_FIGURE_WORDS } from '../../src/data/printedFigureWords.js';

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

  it('the twin spells no label with a colon, its campaign-only field list included (it prints on no look page)', () => {
    // The chair's ruling of 2026-12-06 on the twin's "Inbound:" / "Outbound:" (Live trade flow, campaign towns only: on
    // no look page and on none of the 120 corpus pages), so the walk above cannot reach them: read the twin's own source.
    const src = readFileSync(resolve(ROOT, 'src/components/organic/proving/EconomicsLedger.jsx'), 'utf-8');
    const labels = [...src.matchAll(/label: '([^']*)'/g)].map((m) => m[1]);
    expect(labels).toEqual(expect.arrayContaining(['Trade', 'From', 'Via', 'Season', 'Treasury'])); // the walk is live
    expect(labels.filter((l) => /:\s*$/.test(l))).toEqual([]);
  });
});

/** Each person's name, and the value of each of the card's rows by label, on a People page. */
function cardsOf(id) {
  const page = mainOf(docOf(id));
  return [...page.querySelectorAll('section.lk-people-person')].map((c) => {
    const rows = {};
    for (const p of c.querySelectorAll('.lk-people-fold > p.lk-entry__line')) {
      const label = p.querySelector('.lk-entry__label');
      if (label) (rows[label.textContent] ??= []).push(p.textContent.slice(label.textContent.length).trim());
    }
    return { name: c.querySelector('.lk-entry__name').textContent, standing: c.querySelector('.lk-people-standing')?.textContent ?? null, rows };
  });
}

describe('UNIT 6 · a card says a thing once', () => {
  it('KIND 2 · the head keeps its standing; the Standing row keeps only what the head does not print', () => {
    const rows = ['look-people-city', 'look-people-thorp'].flatMap((id) => cardsOf(id).filter((c) => c.rows.Standing).map((c) => [c.name, c.standing, c.rows.Standing]));
    expect(rows).toEqual([
      ['Trebonianus Celer', 'first of Merchant Guilds', ['the strongest power here']],
      ['Floria Opimius', 'first of Religious Authorities', ['the second strongest power here']],
      ['Severus Scaeva', 'first of Thieves\' Guild', ['the third strongest power here']],
      ['Vergilius Tacitus', 'first of Merchant Guild Council', ['one of the lesser powers here']],
      ['Cassius Metellus', 'first of The Commercial Circle', ['the weakest power here']],
      ['Emilia Sidorov', 'first of Elder Council', ['the only power here']],
    ]);
    for (const id of ['look-people-city', 'look-people-thorp', 'look-f3-people-city', 'look-f3-people-thorp']) {
      for (const c of cardsOf(id)) for (const v of c.rows.Standing || []) expect(c.standing && v.includes(c.standing), `${id} ${c.name}: "${v}"`).toBeFalsy();
    }
    // Where nothing is left, the row does not print (no card on these pages: a card built here).
    const card = onceOnCard([{ label: 'Standing', values: [['first of Elder Council']] }, { label: 'Wants', values: [['Peace.']] }], 'first of Elder Council');
    expect(card.map((it) => it.label)).toEqual(['Wants']);
    // A Standing row that does not open with the head's standing is kept whole.
    expect(onceOnCard([{ label: 'Standing', values: [['the only power here']] }], 'first of Elder Council')).toEqual([{ label: 'Standing', values: [['the only power here']] }]);
  });

  it('KIND 3 · Temperament and Disposition with the same word print one row, "Temperament"; where they differ, both print', () => {
    const count = (id, label) => cardsOf(id).filter((c) => c.rows[label]).length;
    expect(['look-people-city', 'look-people-thorp'].map((id) => [count(id, 'Temperament'), count(id, 'Disposition')])).toEqual([[41, 0], [1, 0]]);
    // anchored: the same cards print their Temperament row (41 and 1, asserted on the line above)
    for (const id of ['look-f3-people-city', 'look-f3-people-thorp']) expect(count(id, 'Disposition'), id).toBe(0);
    const built = (d) => onceOnCard([{ label: 'Temperament', values: [['loyal']] }, { label: 'Wants', values: [['Peace.']] }, { label: 'Disposition', values: [[d]] }], null).map((it) => it.label);
    expect(built('loyal')).toEqual(['Temperament', 'Wants']);
    expect(built('wary')).toEqual(['Temperament', 'Wants', 'Disposition']);
  });

  it('KIND 4 · a flow line does not name its own card; a line naming another card\'s income keeps the name', () => {
    for (const id of ['look-f2-economics-city', 'look-f2-economics-players-city', 'look-f3-economics-city', 'look-f3-economics-players-city']) {
      const page = mainOf(docOf(id));
      const lines = [...page.querySelectorAll('.lk-ledger-flow')].flatMap((e) => [...e.querySelectorAll('.lk-entry__desc p')]
        .filter((p) => p.textContent.startsWith('Contributes')).map((p) => ({ own: e.querySelector('.lk-entry__name').textContent.trim(), p })));
      // THE TAIL FOLLOWS THE PAGE'S AUDIENCE (E-14 point 7 (2)): the owner's page "% of income"; a players' page the FIGURES
      // words, read from their one place (src/data/printedFigureWords.js), as the live players' page prints them.
      const tail = id.includes('-players-') ? PRINTED_FIGURE_WORDS.chainIncomeTail : '% of income';
      const own = lines.filter((l) => !l.p.querySelector('strong'));
      expect(own.map((l) => [l.own, l.p.textContent]), id).toEqual([['Spellcasting Services', `Contributes 3${tail}`]]);
      const named = lines.filter((l) => l.p.querySelector('strong'));
      expect(named.length, id).toBeGreaterThan(0);
      const namedLine = new RegExp(`^Contributes to .+, \\d+${tail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
      for (const l of named) {
        expect(l.p.textContent, id).toMatch(namedLine);
        expect(l.p.querySelector('strong').textContent, `${id}: "${l.own}" names its own card`).not.toBe(l.own); // anchored: `named` is asserted non-empty above
      }
    }
    // The thorp's ledger prints no flows: nothing to cut.
    expectAbsentWithAnchor([...mainOf(docOf('look-f2-economics-thorp')).querySelectorAll('h2')].map((h) => h.id), 'economics-flows', 'economics-income', 'the thorp prints no flows');
  });
});
