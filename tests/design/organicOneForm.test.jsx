/**
 * organicOneForm.test.jsx — ONE FORM FOR A LABEL, and A CARD SAYS A THING ONCE (the sixteenth chair's units 5 and 6,
 * 2026-12-06; DOSSIER-LOOK 7). Sample pages only: the look's own code and the proving twin; no live component moves.
 *
 * UNIT 5, FLIPPED · THE OWNER'S COLON (his word of 2026-12-12, "after want, temperment, outstanding, etc, please add a
 *   ":""; ruled by the eighteenth chair, E-124 point 4, reversing the sixteenth chair's unit 5). THE WALK: every look page,
 *   rendered fresh from the registry (the committed docs/samples/organic-craft/look-*.html are held byte-equal to that render
 *   by organicSamples, and the walk checks it covers every one of them); on each, every element of the page that a selector
 *   of the page's own sheets sets in capitals (text-transform: uppercase, or small capitals). The ledger's sheet sets some of
 *   those classes back to the plain word on its own page; the walk reads them still. Each class the walk reads is named in
 *   one of two lists: (1) a label that its value follows on the same line (a card's rows, a tie's kind, a field list, the
 *   head's "Governed by", the situation register, the voice's "DM") ends in EXACTLY ONE colon; (2) a label alone on its line
 *   (a group's label, a margin key, the clerk's word, a column's or an account's head, a roll's label, the notes' label, the
 *   timeline's ends) ends in none. NO WORD IS EXEMPT: the ledger's "Via" takes its colon as "From" and "Outputs" beside it do
 *   (the chair's correction of 18:36 UTC on 2026-12-12; the live tab printed "Via:"). No label is followed by a run that opens
 *   with a colon. The colon is printed by the kit's one helper
 *   (Devices.jsx :: labelWords); "Connection" keeps the owner's word of 2026-11-09.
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
import * as Kit from '../../src/components/organic/Devices.jsx';

const { labelWords } = Kit;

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

/** THE TWO LISTS OF THE OWNER'S COLON (E-124 point 4), by the class the walk reads. */
const TAKES_COLON = ['.lk-entry__label', '.lk-fields__label', '.lk-head__label', '.lk-situation th', '.lk-voice__mark'];
const TAKES_NONE = ['.lk-account__unit', '.lk-entry__key', '.lk-group', '.lk-notes-label', '.lk-roll__label', '.lk-schedule__th',
  '.lk-timeline__end', '.lk-word'];

describe('UNIT 5, FLIPPED · the owner\'s colon: a capitals label that its value follows ends in one colon, on every look page', () => {
  it('every look page, every capitals label: rule (1) ends in exactly one colon; rule (2) in none, "Via" included in rule (1); none is followed by a colon run', () => {
    const minted = readdirSync(resolve(ROOT, 'docs/samples/organic-craft')).filter((f) => /^look-.*\.html$/.test(f)).map((f) => f.replace(/\.html$/, '')).sort();
    expect(LOOK_SAMPLES.map((s) => s.id).sort()).toEqual(minted); // the walk covers every minted look page
    expect(Kit.RUN_IN_LABELS).toBeUndefined(); // anchored: no word is exempt (the chair, 18:36 UTC); every label of rule (1) is walked below
    const read = new Set();
    let n = 0;
    let colons = 0;
    const faults = [];
    const seen = {};
    for (const s of LOOK_SAMPLES) {
      const page = mainOf(docOf(s.id));
      for (const sel of capitalsSelectors(s.stylesheet)) {
        let hit;
        try { hit = [...page.querySelectorAll(sel)]; } catch { continue; }
        if (!hit.length) continue;
        read.add(sel);
        for (const el of hit) {
          const words = el.textContent.trim();
          if (!words) continue;
          n += 1;
          const bare = words.replace(/:+\s*$/, '');
          seen[bare] = (seen[bare] || 0) + 1;
          const takes = TAKES_COLON.includes(sel);
          if (takes && !/[^:]:$/.test(words)) faults.push(`${s.id}: "${words}" (${sel}) does not end in one colon`);
          const parts = [...el.querySelectorAll('*')].concat(el).map((x) => [...x.childNodes].filter((t) => t.nodeType === 3).map((t) => t.textContent).join(''));
          if (!takes && parts.some((t) => /:\s*$/.test(t))) faults.push(`${s.id}: "${words}" (${sel}) ends in a colon`); // a part too: a group's words before its count
          if (takes) colons += 1;
          if (/^\s*:/.test(el.nextSibling?.textContent ?? '')) faults.push(`${s.id}: "${words}" (${sel}) is followed by a colon run`);
        }
      }
    }
    // THE LABEL CLASSES THE WALK READS (each matched on at least one page), every one in one of the two lists.
    expect([...read].sort()).toEqual([...TAKES_COLON, ...TAKES_NONE].sort());
    expect(n).toBeGreaterThan(2000);
    expect(colons).toBeGreaterThan(1500);
    // NON-VACUITY: the labels the rulings name are read, each in its one form.
    for (const w of ['Connection', 'Wants', 'Secret', 'Temperament', 'Flaw', 'Constraint', 'Founded by', 'Early trial', 'How survived',
      'Origin', 'Governed by', 'Prosperity', 'DM', 'Via', 'Service economy', 'Exports']) {
      expect(seen[w], `"${w}" is read on the pages`).toBeGreaterThan(0);
    }
    expect(faults).toEqual([]);
  }, 60_000); // TIME (RUN 2, 2026-12-22): the whole walk of the look pages takes 14 to 17 s alone

  it('the twin\'s labels, its campaign-only field list included (on no look page), print through the kit and take its colon', () => {
    // The twin's "Inbound" / "Outbound" (Live trade flow, campaign towns only: on no look page and on none of the 120 corpus
    // pages), so the walk above cannot reach them: read the twin's own source, whose labels are words alone (no colon typed
    // by hand), printed by the kit's field list and entry, which add the colon.
    const src = readFileSync(resolve(ROOT, 'src/components/new/tabs/EconomicsTab.jsx'), 'utf-8');
    const labels = [...src.matchAll(/label: '([^']*)'/g)].map((m) => m[1]);
    // RE-AIMED 2026-12-22 (RUN 2, rows 574 and 583): "Trade" reads "Trade route", "Inbound" and "Outbound" read "Imports" and "Exports"
    expect(labels).toEqual(expect.arrayContaining(['Trade route', 'From', 'Via', 'Season', 'Treasury', 'Imports', 'Exports'])); // the walk is live
    expect(labels.filter((l) => /:\s*$/.test(l))).toEqual([]);
    expect(src).not.toMatch(/lk-(fields|entry)__label/); // anchored: the labels above are read from this source; the kit alone prints them
    expect(labels.map(labelWords)).toEqual(labels.map((l) => `${l}:`)); // "Via:" too
    expect([labelWords('Wants:'), labelWords(''), labelWords('Via'), labelWords('Via:')]).toEqual(['Wants:', '', 'Via:', 'Via:']); // never doubled; empty stays empty
  });
});

/** Each person's name, and the value of each of the card's rows by label, on a People page. */
function cardsOf(id) {
  const page = mainOf(docOf(id));
  return [...page.querySelectorAll('section.lk-people-person')].map((c) => {
    const rows = {};
    for (const p of c.querySelectorAll('.lk-people-fold > p.lk-entry__line')) {
      const label = p.querySelector('.lk-entry__label');
      if (label) (rows[label.textContent.replace(/:$/, '')] ??= []).push(p.textContent.slice(label.textContent.length).trim()); // keyed by the label's words, its colon (E-124 point 4) aside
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
      expect(own.map((l) => [l.own, l.p.textContent]), id).toEqual([['Spellcasting services', `Contributes 3${tail}.`]]); // RE-AIMED 2026-12-22 (RUN 2, rows 575 and 594): the income's name with one capital, the card's sentence with its stop
      const named = lines.filter((l) => l.p.querySelector('strong'));
      expect(named.length, id).toBeGreaterThan(0);
      const namedLine = new RegExp(`^Contributes to .+, \\d+${tail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.$`);
      for (const l of named) {
        expect(l.p.textContent, id).toMatch(namedLine);
        expect(l.p.querySelector('strong').textContent, `${id}: "${l.own}" names its own card`).not.toBe(l.own); // anchored: `named` is asserted non-empty above
      }
    }
    // The thorp's ledger prints no flows: nothing to cut.
    expectAbsentWithAnchor([...mainOf(docOf('look-f2-economics-thorp')).querySelectorAll('h2')].map((h) => h.id), 'economics-flows', 'economics-income', 'the thorp prints no flows');
  });
});
