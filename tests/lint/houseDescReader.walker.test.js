/**
 * houseDescReader.walker.test.js — SURVEY S-A-4 (the chair's ruling on the independent reader's two findings): ONE READER
 * FOR A HOUSE's DESCRIPTION, AND EVERY CALLER STATES ITS AUDIENCE.
 *   ARM 1. Every call of the one reader (`institutionDescShown(`, `institutionDescription(` with a record,
 *          `<InstitutionCard`, the search's `InstitutionCard` renderer) states its `audience` (`owner` / `reader`); a
 *          caller that states none prints the stored line (the reader fails closed), so a new caller with none is red here.
 *   ARM 2. No print layer reads a house's `.desc` raw: every `.desc` read under src/components, src/pdf, src/foundry,
 *          src/domain/summary and src/utils is in the inventory below, each with why it is not a house's description
 *          printed raw; a new read (a file or a receiver, or one more of a known one) is red until it is justified here.
 *   ARM 3. SURVEY S-D-Y1-e (the chair's ruling of 01:40 UTC, 2026-11-29): a DM's own words are never re-answered, and the one
 *          helper (`display/ownWords.js :: isOwnWords`) FAILS CLOSED with no audience. Every call under src/ of `isOwnWords(`,
 *          `deriveSafetyLine(`, `deriveGuardAssessment(` or `safetyLineSaidOnce(` states its audience (the span names
 *          `audience`); a display caller that states none prints both safety fields as stored, so a new one is red here.
 */
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const ROOT = resolve(__dirname, '../..');
const rel = (f) => relative(ROOT, f).split('\\').join('/');
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : /\.(m?js|jsx)$/.test(n) ? [p] : [];
});

/** The text of a call or a JSX element starting at `at` (balanced parentheses, or up to `/>` / `>`). */
function spanAt(src, at) {
  if (src[at] === '<') { const end = src.indexOf('/>', at); return src.slice(at, end < 0 ? at + 600 : end); }
  let depth = 0;
  for (let k = src.indexOf('(', at); k < src.length && k >= 0; k++) {
    if (src[k] === '(') depth++;
    else if (src[k] === ')' && --depth === 0) return src.slice(at, k + 1);
  }
  return src.slice(at, at + 600);
}

/** The calls that hand on their caller's own `options` (the audience is the caller's, stated where IT is called). */
const PASS_THROUGH = Object.freeze({
  'src/components/new/tabs/InstitutionsTab.jsx': 'institutionDescription(inst, settlement, options) hands its caller\'s options to the leaf',
});

describe('S-A-4: one reader for a house\'s description', () => {
  it('ARM 1: every caller of the reader states its audience', () => {
    const missing = [];
    for (const file of walk(join(ROOT, 'src'))) {
      const r = rel(file);
      if (r === 'src/domain/display/institutionDescShown.js') continue; // the reader itself
      const src = readFileSync(file, 'utf8');
      // `InstitutionCard` is the Institutions tab's card only where the file IS that tab or imports it from there (the
      // popover in primitives/, the catalogue picker and the PDF's own section card are other components of that name,
      // and print no stored description: the PDF's reads the gated view model)
      const theCard = r === 'src/components/new/tabs/InstitutionsTab.jsx' || /import\s*\{[^}]*\bInstitutionCard\b[^}]*\}\s*from\s*'[^']*tabs\/InstitutionsTab\.jsx'/.test(src);
      for (const m of src.matchAll(/institutionDescShown\(|institutionDescription\(|<InstitutionCard\b|Component: InstitutionCard/g)) {
        if (!theCard && /InstitutionCard/.test(m[0])) continue;
        const before = src.slice(Math.max(0, m.index - 9), m.index);
        if (/function\s$/.test(before)) continue; // a definition
        const span = m[0] === 'Component: InstitutionCard' ? src.slice(m.index, m.index + 400) : spanAt(src, m.index);
        if (m[0] === 'institutionDescription(' && !span.includes(',')) continue; // no record: the stored line (the old leaf)
        if (span.includes('audience')) continue;
        if (PASS_THROUGH[r] && /options\)/.test(span)) continue;
        missing.push(`${r}: ${span.slice(0, 90).replace(/\s+/g, ' ')}`);
      }
    }
    expect(missing, 'state the audience: owner (the owner\'s page, the whole-document surfaces) or reader (a shared page)').toEqual([]);
  });

  it('ARM 3 (S-D-Y1-e): every caller of the own-words helper and of the three safety rewriters states its audience', () => {
    const missing = []; let calls = 0;
    for (const file of walk(join(ROOT, 'src'))) {
      const r = rel(file);
      const src = readFileSync(file, 'utf8');
      for (const m of src.matchAll(/\b(isOwnWords|deriveSafetyLine|deriveGuardAssessment|safetyLineSaidOnce)\(/g)) {
        const before = src.slice(Math.max(0, m.index - 16), m.index);
        if (/function\s$/.test(before)) continue; // a definition
        const lineStart = src.lastIndexOf('\n', m.index) + 1;
        if (/^\s*(\*|\/\/)/.test(src.slice(lineStart, m.index))) continue; // a comment
        if (src.slice(Math.max(0, m.index - 1), m.index) === '`') continue; // a name quoted in prose
        calls++;
        const span = spanAt(src, m.index);
        if (!span.includes('audience')) missing.push(`${r}: ${span.slice(0, 90).replace(/\s+/g, ' ')}`);
      }
    }
    expect(calls, 'NOT VACUOUS: the walker finds the callers (the Defense tab, the PDF, the rewriters\' own reads)').toBeGreaterThanOrEqual(6);
    expect(missing, 'state the audience: owner (the owner\'s page, the documents) or reader (a shared page); none fails closed').toEqual([]);
  });


/** The audience a call or a mount states: the expression after `audience:` / inside `audience={…}`, else the name it passes on. */
const audienceOf = (span) => {
  const m = /\baudience\s*:\s*([^,})\n]+)/.exec(span) || /\baudience\s*=\s*\{([^}\n]*)\}/.exec(span);
  if (m) return m[1].trim();
  if (/\boptions\.audience\b/.test(span)) return 'options.audience';
  return /\baudience\b/.test(span) ? 'audience' : '(none)';
};
  /**
   * S-D-Y1-e / S-E-1-b (the chair's message of 04:43 UTC, 2026-11-29; the survey's reader's surviving mutant: the PDF's guard
   * line stating `reader` for `owner` reddened 0 of 63): ARM 3 asks that a caller STATE an audience; this pins WHICH, per file.
   * An owner's surface states `owner`; the Defense tab its page's (`pageAudience`, from `safetyAudienceOf`); the rewriters pass
   * on their own caller's (`audience`, `options.audience`).
   */
  const SAFETY_AUDIENCES = {
    'src/components/new/tabs/DefenseTab.jsx': ['pageAudience', 'pageAudience', 'pageAudience'],
    // row 1508: `owner`, and `reader` for a copy the maker's veil is on (tests/pdf/crimeSaidInPrint.test.jsx holds both)
    'src/pdf/lib/viewModelBodySlices.js': ['audience', 'audience', 'audience'],
    'src/domain/display/defenseDisplay.js': ['audience', 'options.audience'],
    'src/domain/display/guardLineUnderTheLaw.js': ['options.audience'],
    'src/foundry/journalPages.js': ["'owner'", "'owner'"], // the maker's own module, its page Defence (row 1589)
    'src/components/townPages/saidOnPages.js': ["'owner'", "'owner'"], // which pages still name a thing taken out, told to the maker alone
    'src/components/editKit/printedWords.js': ["'owner'", "'owner'", "'owner'"], // the editing page of the maker's own settlement, as their page prints the two lines
  };
  it('ARM 3b (S-D-Y1-e): each caller of the own-words helper and the three rewriters states the audience its surface is', () => {
    /** @type {Record<string, string[]>} */ const live = {};
    for (const file of walk(join(ROOT, 'src'))) {
      const r = rel(file);
      const src = readFileSync(file, 'utf8');
      for (const m of src.matchAll(/\b(isOwnWords|deriveSafetyLine|deriveGuardAssessment|safetyLineSaidOnce)\(/g)) {
        if (/function\s$/.test(src.slice(Math.max(0, m.index - 16), m.index))) continue;
        const lineStart = src.lastIndexOf('\n', m.index) + 1;
        if (/^\s*(\*|\/\/)/.test(src.slice(lineStart, m.index))) continue;
        if (src.slice(Math.max(0, m.index - 1), m.index) === '`') continue;
        (live[r] ||= []).push(audienceOf(spanAt(src, m.index)));
      }
    }
    for (const k of Object.keys(live)) live[k].sort();
    const want = Object.fromEntries(Object.entries(SAFETY_AUDIENCES).map(([k, v]) => [k, [...v].sort()]));
    expect(live, 'the audience each surface states (an owner\'s document `owner`; a page its page\'s); a swap reds here').toEqual(want);
  });

  /** file → receiver → [count, why it is not a house's description printed raw] */
  const INVENTORY = {
    'src/components/ChroniclePanel.jsx': {
      c: [1, 'a conflict of the AI narrative snapshot'], f: [1, 'a power of the AI narrative snapshot'], n: [1, 'an NPC of the snapshot'],
      it: [1, 'a house of a chronicle entry\'s AI narrative snapshot (entry.aiSettlement: the narrative\'s own copy, dated by the entry; not the stored draw)'],
    },
    'src/components/CompendiumPanel.jsx': { LANDING_META: [1, 'page copy'] },
    'src/components/InstitutionalGrid.jsx': { def: [5, 'a catalogue definition (the generator\'s picker)'], instDef: [2, 'a catalogue definition'] },
    // SEARCH IDEAS (2026-12-25): the reads of the three panels' searches, moved out of them into the one file that matches
    'src/components/generate/searchWords.js': { def: [2, 'a catalogue definition, to be found by; nothing is printed'], d: [4, 'a service definition, the same'], g: [2, 'a trade good, the same'] },
    'src/components/ServicesTogglePanel.jsx': { d: [2, 'a service definition'], def: [2, 'a service definition'] },
    'src/components/TradeDynamicsPanel.jsx': { g: [2, 'a trade good'], good: [2, 'a trade good'] },
    'src/components/compendium/CatalogTabs.jsx': { a: [2, 'a catalogue entry'], i: [1, 'a catalogue entry (the compendium search)'], inst: [2, 'a catalogue house (the compendium, no town)'], meta: [1, 'page copy'], r: [1, 'a resource of the land, from its own table'], s: [2, 'a catalogue stress or service'] },
    // SEARCH IDEAS (2026-12-25): the search's words of a catalogue institution, moved out of the catalogue's page
    'src/components/compendium/institutionSearchEntries.js': { i: [1, 'a catalogue house (the compendium, no town)'] },
    'src/components/compendium/customContentPrinted.js': { entry: [1, 'a DM\'s custom definition'] },
    'src/components/generate/CharacterPresetCard.jsx': { a: [1, 'a preset'] },
    'src/components/new/dailyLifeLogic.js': { c: [1, 'a Daily Life row'] },
    'src/components/new/npcComponents.jsx': { c: [2, 'an NPC\'s tie or constraint'] },
    'src/components/new/tabs/DefenseTab.jsx': { i: [2, 'a force card\'s house: the presence test and the margin; the line prints through institutionDescShown'], ct: [2, 'a kind of crime of the safety record: its line, and whether it has one to change'] },
    'src/components/townPages/saidOnPages.js': { r: [1, 'a revenue row, read as Economics prints it, to tell which pages still name a thing'] }, // ROUND 2, after (2026-12-25)
    'src/components/new/tabs/EconomicsTab.jsx': { r: [1, 'a revenue row'], src: [1, 'an income line: whether it has words to change; they print through incomeDescShown'] },
    // THE PROVING TWIN of EconomicsTab.jsx (F2; the chair's ruling of 2026-12-05 20:57 UTC: the live tab's classification for the same read).
    'src/components/organic/proving/EconomicsLedger.jsx': { r: [1, 'a revenue row (EconomicsTab.jsx\'s read, in its proving twin)'] },
    // THE POWER PAGE'S CONFLICTS (from RelationshipsTab.jsx, 2026-12-25) draw ConflictCard's reads from the kit: npcComponents.jsx's classification for the same read.
    'src/components/new/tabs/power/PowerConflicts.jsx': { c: [2, 'a conflict (ConflictCard\'s read, in the tab that draws it from the kit)'] },
    'src/components/new/tabs/InstitutionsTab.jsx': { inst: [3, 'the reader\'s own fallback (no record) and the card\'s presence tests; the line prints through institutionDescShown'] },
    'src/components/new/tabs/ServicesTab.jsx': { svc: [2, 'a service row'] },
    'src/components/new/tabs/power/PowerStrata.jsx': { f: [3, 'a power'] },
    'src/components/settlement/CatalogPicker.jsx': { i: [1, 'a catalogue entry'], item: [2, 'a catalogue entry'] },
    'src/components/settlement/SystemStateBar.jsx': { meta: [1, 'page copy'] },
    'src/domain/summary/settlementQuickGuide.js': { conflict: [1, 'a conflict'] },
    'src/foundry/journalPages.js': { f: [2, 'a power'] },
    'src/pdf/lib/viewModel.js': { f: [1, 'a power'], q: [2, 'a quarter'] },
    'src/pdf/lib/viewModelBodySlices.js': { inst: [1, 'a house of the record the export hands the worker, already gated (printRecord.js)'] },
    'src/pdf/sections/DefenseSecurity.jsx': { force: [2, 'a defence copy of a house in the view model of the gated record (printRecord.js gates the copies)'] },
    'src/pdf/sections/EconomicsTrade.jsx': { r: [1, 'a revenue row'] },
    'src/pdf/sections/PowerStructure.jsx': { row: [5, 'a power, printed through powerDescShownOf, its notes on one rival taken out where the power speaks'] },
    'src/pdf/sections/Institutions.jsx': { svc: [1, 'a service row'] },
    // LOOK HOUSES 4 (lane/dossier-look-houses-2026-12-11), appended: THE PROVING TWIN of ServicesTab.jsx and its ServiceItem
    // (the fifteenth chair's ruling on F2: the live tab's classification for the same read; routed by nothing).
    'src/components/new/tabs/servicesView.js': { svc: [3, 'a service row (the old ServicesTab.jsx\'s two reads and ServiceItem\'s one, carried by the tab switched in place)'] },
    // LOOK HOUSES 6 (lane/dossier-look-houses-2026-12-11), appended: THE PROVING TWIN of PowerTab.jsx and its strata
    // (the fifteenth chair's ruling on F2: the live tab's classification for the same read; routed by nothing).
    'src/components/townPages/nameTold.js': { row: [1, 'a power, printed through powerDescShownOf; the house beside it goes through institutionDescShown (WHAT CHANGES, 2026-12-25)'] },
    'src/components/new/tabs/PowerTab.jsx': { f: [5, 'a power (PowerStrata.jsx\'s read, in the register, the Power tab since TABS SWITCH F 1), printed through powerDescShownOf; whether it has words to change (two); whether they are the maker\'s, and its notes on one rival taken out where the power speaks (two)'] },
    // the editing kit (QUILLS 1): three keys of its table of readers, `<part>.desc`, no read of a field
    'src/components/editKit/printedWords.js': { power: [1, 'a key: a power\'s words'], crimePattern: [1, 'a key: a kind of crime\'s words'], income: [1, 'a key: an income line\'s words'] },
    'src/components/townPages/AddingNames.jsx': { told: [2, 'what the adding page says first of a name: a house\'s line comes through institutionDescShown with `owner` (TownAddingPage.jsx :: descOf), a crisis\'s from its own page'] },
  };

  it('ARM 2: every .desc read in the print layers is in the inventory, at its count', () => {
    const live = {};
    for (const dir of ['src/components', 'src/pdf', 'src/foundry', 'src/domain/summary', 'src/utils']) {
      for (const file of walk(join(ROOT, dir))) {
        for (const m of readFileSync(file, 'utf8').matchAll(/([A-Za-z_]+)\??\.desc\b/g)) {
          const r = rel(file);
          (live[r] ||= {})[m[1]] = ((live[r] || {})[m[1]] || 0) + 1;
        }
      }
    }
    const unexplained = [];
    for (const [r, recv] of Object.entries(live)) {
      for (const [name, n] of Object.entries(recv)) {
        const row = INVENTORY[r]?.[name];
        if (!row || n > row[0]) unexplained.push(`${r} :: ${name}.desc x${n}${row ? ` (inventory ${row[0]})` : ''}`);
      }
    }
    expect(unexplained, 'a house\'s description prints through institutionDescShown with its audience; justify any other read here').toEqual([]);
  });
});
