/**
 * finalLinesPrintGate.walker.test.js — SURVEY S-A-2 (the chair's ruling: THE WORKER CARRIES NO TABLE).
 *
 * The stored descriptions and hooks are re-answered on the final record ONCE, on the caller's thread, where the
 * tables already live (`domain/display/printRecord.js :: printRecordOf`), and the PDF worker and the Foundry module
 * are handed the gated record: they print what they are given and carry no table.
 *   ARM 1. The static closures of the PDF worker, the Foundry module, the campaign book and the world book reach none of the description and hook
 *          tables nor the S-A leaves (the repository's one import walker, `tests/helpers/routeClosure.js`).
 *   ARM 2. EVERY importer of `buildViewModel`, `SettlementPDF` or the campaign book outside `src/pdf/**` is one this file names, and each
 *          gates: it calls `printRecordOf(` itself, or (the Foundry module, which may not reach the tables) every
 *          file that imports IT calls `printRecordOf(`. A new importer is red until it is named here and gates.
 *   ARM 3. S-E-1-b (the chair's ruling of 03:14 UTC, 2026-11-29; the survey's reader, finding 2): `printRecordOf` with NO audience
 *          hands back the record AS STORED (it fails closed for the veil and OPEN for the gate), so a caller that drops its
 *          audience turned the gate off on its surface and no test reddened (the PDF, Foundry, the campaign and world books, the
 *          owner's search, and `OutputContainer` handing `TableView` none). Every `printRecordOf(` call under src/ states its
 *          audience (the call names `audience`), and every `<TableView` mount passes `audience=`.
 *   ARM 4. S-E-3-a's reader held (the chair's message of 04:21 UTC, 2026-11-29; the survey's reader's mutants): a stress entry's
 *          stored crisis hook prints only through `crisis/crisisHooks.js :: crisisHookFor`, which re-answers it on the final
 *          record against the print-only set. Every read of a `.crisisHook` field under src/, outside src/generators/ and
 *          src/data/, is in the inventory below (the reader itself, and the catalogue's own definitions, no town's stored hook);
 *          a new read (the Overview or Summary card, the Quick Guide, any surface reading the stored hook) is red here.
 */
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { FOLLOW_ALL, FOLLOW_STATIC, chainTo, importClosure, moduleSpecifiers, resolveRelative } from '../helpers/routeClosure.js';

const ROOT = resolve(__dirname, '../..');
const rel = (f) => relative(ROOT, f).split('\\').join('/');
const BANNED = [
  'src/data/institutionDescVariants.js', 'src/data/historyData.js', 'src/data/historyDescVariants.js', 'src/data/npcData.js',
  'src/domain/display/institutionDescShown.js', 'src/domain/dossier/storedHookShown.js', 'src/domain/facts/lineOnFinal.js',
  'src/domain/display/printRecord.js',
];
const ENTRIES = ['src/utils/pdfRender.worker.js', 'src/foundry/generateFoundryModule.js', 'src/utils/generateCampaignPDF.js', 'src/utils/generateWorldBook.js'];
const PRINT_DOORS = ['src/pdf/lib/viewModel.js', 'src/pdf/SettlementPDF.jsx', 'src/utils/generateCampaignPDF.js', 'src/utils/generateWorldBook.js'];
/** every importer the gate knows, and how it gates */
const KNOWN = Object.freeze({
  'src/utils/generateSettlementPDF.js': 'gates', // the export: worker props and the main-thread fallback
  'src/utils/pdfRender.worker.js': 'handed', // renders the props the export gated
  'src/foundry/generateFoundryModule.js': 'gated by its importers', // may not reach the tables (ARM 1)
  'src/components/settlements/CampaignFolder.jsx': 'gates', // the campaign book's one caller: each save gated
  'src/utils/generateWorldBook.js': 'gated by its importers', // the world book: handed each save gated by its caller
});

const srcFiles = (dir = join(ROOT, 'src')) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? srcFiles(p) : /\.(m?js|jsx)$/.test(n) ? [p] : [];
});
const importsOf = (file, follow) => moduleSpecifiers(readFileSync(file, 'utf8'), follow).map((s) => resolveRelative(file, s)).filter(Boolean).map(rel);

describe('S-A-2: the PDF worker and Foundry carry no table', () => {
  for (const entry of ENTRIES) {
    it(`ARM 1: ${entry}'s static closure reaches none of the tables or the S-A leaves`, () => {
      const { seen, parent } = importClosure([join(ROOT, entry)], FOLLOW_STATIC);
      const hit = [...seen].map(rel).filter((f) => BANNED.includes(f));
      expect(hit.map((f) => chainTo(parent, join(ROOT, f), ROOT)), 'gate on the caller\'s thread (printRecordOf); the worker prints what it is handed').toEqual([]);
    });
  }

  it('ARM 2: every importer of buildViewModel / SettlementPDF outside src/pdf is named and gates', () => {
    const files = srcFiles().map((f) => ({ f, r: rel(f) })).filter(({ r }) => !r.startsWith('src/pdf/'));
    const importers = files.filter(({ f }) => importsOf(f, FOLLOW_ALL).some((d) => PRINT_DOORS.includes(d))).map(({ r }) => r);
    expect(importers.filter((r) => !(r in KNOWN)), 'a new importer: name it in KNOWN and gate it').toEqual([]);
    const text = (r) => readFileSync(join(ROOT, r), 'utf8');
    const failures = [];
    for (const r of importers) {
      if (KNOWN[r] === 'gates' && !text(r).includes('printRecordOf(')) failures.push(`${r}: does not call printRecordOf(`);
      if (KNOWN[r] === 'gated by its importers') {
        const by = files.filter(({ f }) => importsOf(f, FOLLOW_ALL).includes(r)).map(({ r: x }) => x);
        expect(by.length, `${r} has importers`).toBeGreaterThan(0);
        for (const x of by) if (!text(x).includes('printRecordOf(')) failures.push(`${x} (imports ${r}): does not call printRecordOf(`);
      }
    }
    expect(failures).toEqual([]);
  });

  it('ARM 3 (S-E-1-b): every printRecordOf( call states its audience, and every <TableView mount passes one', () => {
    /** the text of the call (balanced parentheses) or the element (to its closing `>` at brace depth 0) starting at `at` */
    const spanAt = (src, at) => {
      if (src[at] === '<') { let d = 0; for (let k = at; k < src.length; k++) { const c = src[k]; if (c === '{') d++; else if (c === '}') d--; else if (c === '>' && d === 0) return src.slice(at, k + 1); } return src.slice(at, at + 600); }
      let depth = 0;
      for (let k = src.indexOf('(', at); k >= 0 && k < src.length; k++) { if (src[k] === '(') depth++; else if (src[k] === ')' && --depth === 0) return src.slice(at, k + 1); }
      return src.slice(at, at + 600);
    };
    const missing = []; let calls = 0; let mounts = 0;
    for (const f of srcFiles()) {
      const r = rel(f);
      if (r === 'src/domain/display/printRecord.js') continue; // the gate itself
      const src = readFileSync(f, 'utf8');
      for (const m of src.matchAll(/\bprintRecordOf\(|<TableView\b/g)) {
        const lineStart = src.lastIndexOf('\n', m.index) + 1;
        if (/^\s*(\*|\/\/)/.test(src.slice(lineStart, m.index))) continue; // a comment
        if (/function\s$/.test(src.slice(Math.max(0, m.index - 9), m.index))) continue; // a definition
        if (src.slice(Math.max(0, m.index - 1), m.index) === '`') continue; // a name quoted in prose
        const span = spanAt(src, m.index);
        if (m[0] === '<TableView') { mounts++; if (!/\baudience\s*=/.test(span)) missing.push(`${r}: ${span.slice(0, 90).replace(/\s+/g, ' ')}`); continue; }
        calls++;
        if (!span.includes('audience')) missing.push(`${r}: ${span.slice(0, 90).replace(/\s+/g, ' ')}`);
      }
    }
    expect(calls, 'NOT VACUOUS: the callers (the PDF, Foundry, the campaign and world books, the search, Table View, Session Mode, the History tab)').toBeGreaterThanOrEqual(8);
    expect(mounts, 'NOT VACUOUS: OutputContainer mounts Table View').toBeGreaterThanOrEqual(1);
    expect(missing, 'state the audience: owner (the owner\'s surfaces and documents) or reader; none hands back the record as stored, the gate off').toEqual([]);
  });


/** The audience a call or a mount states: the expression after `audience:` / inside `audience={…}`, else the name it passes on. */
const audienceOf = (span) => {
  const m = /\baudience\s*:\s*([^,})\n]+)/.exec(span) || /\baudience\s*=\s*\{([^}\n]*)\}/.exec(span);
  if (m) return m[1].trim();
  if (/\boptions\.audience\b/.test(span)) return 'options.audience';
  return /\baudience\b/.test(span) ? 'audience' : '(none)';
};
  /** S-E-1-b (the chair, 04:43 UTC): ARM 3 asks that a caller state an audience; this pins WHICH, per file (a swap reds). */
  const PRINT_AUDIENCES = {
    'src/utils/generateSettlementPDF.js': ["'owner'", "'owner'"], // the plain copy and the narrated one (row 1454)
    'src/components/SettlementDetail.jsx': ["'owner'", "'owner'"], // the plain copy and the narrated one (row 1454)
    'src/components/settlements/CampaignFolder.jsx': ["'owner'", "'owner'"],
    'src/components/townPages/saidOnPages.js': ["'owner'"], // which pages still name a thing taken out, told to the maker alone
    'src/components/dossier/DossierSearchResults.jsx': ["'owner'"],
    // the search and, since 3027abe8ee, the field's example: one gate for both, the shared page's own record handed as it is; both ask with the page's viewer
    'src/components/dossier/DossierSearchBar.jsx': ["'owner'", "'owner'"],
    'src/components/new/tabs/HistoryTab.jsx': ["'owner'"],
    'src/components/changeLog/changeFacts.js': ["'owner'"], // CHRONICLE 2: the maker's own Chronicle, which reaches nobody else
    'src/components/session/SessionMode.jsx': ["'owner'"],
    'src/components/TableView.jsx': ['audience'],
    'src/components/OutputContainer.jsx': ["publicDossier || playerView ? 'reader' : 'owner'"],
  };
  it('ARM 3b (S-E-1-b): each printRecordOf( caller and each <TableView mount states the audience its surface is', () => {
    const spanAt = (src, at) => {
      if (src[at] === '<') { let d = 0; for (let k = at; k < src.length; k++) { const c = src[k]; if (c === '{') d++; else if (c === '}') d--; else if (c === '>' && d === 0) return src.slice(at, k + 1); } return src.slice(at, at + 600); }
      let depth = 0;
      for (let k = src.indexOf('(', at); k >= 0 && k < src.length; k++) { if (src[k] === '(') depth++; else if (src[k] === ')' && --depth === 0) return src.slice(at, k + 1); }
      return src.slice(at, at + 600);
    };
    /** @type {Record<string, string[]>} */ const live = {};
    for (const f of srcFiles()) {
      const r = rel(f);
      if (r === 'src/domain/display/printRecord.js') continue;
      const src = readFileSync(f, 'utf8');
      for (const m of src.matchAll(/\bprintRecordOf\(|<TableView\b/g)) {
        const lineStart = src.lastIndexOf('\n', m.index) + 1;
        if (/^\s*(\*|\/\/)/.test(src.slice(lineStart, m.index))) continue;
        if (/function\s$/.test(src.slice(Math.max(0, m.index - 9), m.index))) continue;
        if (src.slice(Math.max(0, m.index - 1), m.index) === '`') continue;
        (live[r] ||= []).push(audienceOf(spanAt(src, m.index)));
      }
    }
    for (const k of Object.keys(live)) live[k].sort();
    const want = Object.fromEntries(Object.entries(PRINT_AUDIENCES).map(([k, v]) => [k, [...v].sort()]));
    expect(live, 'the audience each surface states; a swap reds here').toEqual(want);
  });

  /** file -> [reads of `.crisisHook`, why it is not a town's stored hook printed round the reader] */
  const CRISIS_HOOK_READS = {
    'src/domain/crisis/crisisHooks.js': [3, 'the one reader (`crisisHookFor`) re-answering the stored hook'],
    'src/domain/compendium/sectionLists.js': [1, 'a catalogue stress definition (the compendium\'s list of crises, no town)'],
    'src/domain/stressorPicker.js': [1, 'a catalogue stress definition (the generator\'s picker, no town)'],
    'src/domain/townEdit/crisisChoices.js': [1, 'a catalogue stress definition read for a maker\'s pick list and its search (the town editor\'s "Add a crisis" page; no town\'s stored entry; the chair\'s ruling of 2026-12-20, row 4)'],
  };
  it('ARM 4 (S-E-3-a): a stress entry\'s crisis hook is read only by the one reader and the catalogue', () => {
    /** @type {Record<string, number>} */ const live = {};
    for (const f of srcFiles()) {
      const r = rel(f);
      if (r.startsWith('src/generators/') || r.startsWith('src/data/')) continue;
      const src = readFileSync(f, 'utf8');
      for (const m of src.matchAll(/\.crisisHook\b|\[\s*['"]crisisHook['"]\s*\]|\{[^}]*\bcrisisHook\b[^}]*\}\s*=/g)) {
        const lineStart = src.lastIndexOf('\n', m.index) + 1;
        if (/^\s*(\*|\/\/)/.test(src.slice(lineStart, m.index))) continue; // a comment
        live[r] = (live[r] || 0) + 1;
      }
    }
    expect(Object.keys(live).length, 'NOT VACUOUS: the reader and the catalogue read it').toBeGreaterThanOrEqual(3);
    const unexplained = Object.entries(live).filter(([r, n]) => !CRISIS_HOOK_READS[r] || n > CRISIS_HOOK_READS[r][0]).map(([r, n]) => `${r} x${n}${CRISIS_HOOK_READS[r] ? ` (inventory ${CRISIS_HOOK_READS[r][0]})` : ''}`);
    expect(unexplained, 'a stored crisis hook prints through crisisHookFor; name any other read here with why it is not one').toEqual([]);
  });
});
