/**
 * houseDescReadCensus.test.js — EVERY PLACE THAT READS A HOUSE'S DESCRIPTION FOR PRINTING (the sixteenth chair's seat
 * DESC-EYE 2, 2026-12-06; the ruling "THE POPOVER TOO, ONE RULE").
 *
 * The guarantee (`houseDescEyeClosed.test.jsx`): on a players' page, a house whose description the share hides prints no
 * description line, in the tab, in the search, in the popover. Its rule lives once, in
 * `src/domain/display/houseDescriptionLine.js`. This census holds every call in src code that reads a house's description
 * for printing, by file and by reader, its count pinned: each row either goes through the shared reader or is listed here
 * with the reason it stands apart. A new place that prints a house's description reds this file until it is classified.
 *
 * What it counts (code only: comments and string contents blanked, `tests/helpers/codeOnlySource.js`):
 *   - a call of a house-description reader anywhere in src: the shared reader, the tab's wrapper of it, the profile the
 *     popover prints, the stored-line reader beneath them all, and the authored one-liner's lookup; and every read of a
 *     profile's printed line (`.oneLiner`);
 *   - a bare read of a house's stored description (`inst.desc`, `institution.desc`, `house.desc`, `i.desc`) in the page
 *     and document code (src/components, src/pdf).
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { codeOnly } from '../helpers/codeOnlySource.js';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const READER = /\b(identityForInstitution|institutionDescShown|houseDescriptionLine|institutionDescription|deriveInstitutionProfile)\s*\(|\.oneLiner\b/g;
const BARE = /\b(?:inst|institution|house|i)\??\.desc\b/g;
const PRINTING_CODE = /^src\/(components|pdf)\//;

/** Every row: `file reader` -> its pinned count and why it stands where it does. */
const CENSUS = Object.freeze({
  // ── THROUGH THE SHARED READER ──
  'src/domain/display/houseDescriptionLine.js institutionDescShown': { count: 1, why: 'the shared reader itself: the house\'s own line as the page prints it' },
  'src/domain/display/houseDescriptionLine.js identityForInstitution': { count: 1, why: 'the shared reader itself: the authored one-liner, under the rule' },
  'src/components/new/tabs/InstitutionsTab.jsx houseDescriptionLine': { count: 1, why: 'the house card (the tab and the search), through the shared reader' },
  'src/components/new/tabs/InstitutionsTab.jsx institutionDescription': { count: 1, why: 'the card asks its wrapper of the shared reader, with the page\'s audience' },
  // ── APART, WITH ITS REASON ──
  // the same one read, moved out of TownAddingPage.jsx so that the name the mouse is on is told by it too (WHAT CHANGES, 2026-12-25); the total stands
  'src/components/townPages/houseDesc.js institutionDescShown': { count: 1, why: 'the change pages (TOWN PAGES 1) print an institution\'s description for the maker alone (audience owner), through the shared reader; drawn only on the maker\'s own page in Edit mode' },
  'src/components/new/tabs/DefenseTab.jsx institutionDescShown': { count: 1, why: 'the defence copy of a house prints its own line or none, never the one-liner; the veil strips a hidden line from the copy' },
  'src/components/new/tabs/DefenseTab.jsx BARE': { count: 2, why: 'the same row: the gate on the copy\'s own line' },
  // SEARCH WORDS, 2026-12-25: a group of the Defence page is found by the words that page prints of its houses
  'src/domain/dossier/dossierSearch.js houseDescriptionLine': { count: 1, why: 'the search of a dossier reads each house by the very line its card prints, through the shared reader, for the reader it answers (audience reader, or owner): nothing where that card prints nothing' },
  'src/domain/dossier/dossierSearchPages.js institutionDescShown': { count: 1, why: 'the search of a dossier reads each house of the Defence page as that page prints it, through the shared reader, for the reader it answers (audience reader, or owner); what it finds is drawn by the page\'s own piece' },
  'src/domain/display/printRecord.js institutionDescShown': { count: 2, why: 'the whole-document record (the PDF, the owner\'s search) re-answers stored lines; the PDF has no players\' version' },
  'src/pdf/lib/viewModelBodySlices.js BARE': { count: 1, why: 'the PDF, the owner\'s document, which has no players\' version' },
  'src/components/compendium/CatalogTabs.jsx BARE': { count: 1, why: 'the compendium prints the catalogue\'s entries, not a settlement\'s house; it has no share' },
  // the same reading, moved out of CatalogTabs.jsx so that the site's search reads the line its row prints (SITE SEARCH, 2026-12-25); the total stands
  'src/components/compendium/institutionSearchEntries.js BARE': { count: 1, why: 'the compendium\'s own line of a catalogue entry, not a settlement\'s house; it has no share' },
  'src/components/settlement/CatalogPicker.jsx BARE': { count: 1, why: 'the catalogue picker\'s search filter, before a settlement exists; it prints nothing of a house' },
  // ── LOOK HOUSES 1 (lane/dossier-look-houses-2026-12-11), authorised by the eighteenth chair's E-21 ──
  'src/components/new/tabs/institutionsView.js institutionDescription': { count: 1, why: 'the live Institutions tab\'s own view, which builds each house of the roll by the tab\'s wrapper of the shared reader, handed in by the tab, with the page\'s audience (the row `InstitutionsTab.jsx institutionDescription`)' },
});

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : /\.(js|jsx|mjs)$/.test(name) ? [path] : [];
});

/** The census as the source holds it now. */
function measure() {
  /** @type {Record<string, number>} */ const rows = {};
  for (const path of walk(join(ROOT, 'src'))) {
    const file = relative(ROOT, path).split(sep).join('/');
    const code = codeOnly(readFileSync(path, 'utf8'));
    for (const m of code.matchAll(READER)) {
      if (/function\s*$/.test(code.slice(Math.max(0, m.index - 9), m.index))) continue; // a declaration, not a read
      const key = `${file} ${m[1] || '.oneLiner'}`;
      rows[key] = (rows[key] || 0) + 1;
    }
    const bare = PRINTING_CODE.test(file) ? [...code.matchAll(BARE)].length : 0;
    if (bare) rows[`${file} BARE`] = bare;
  }
  return rows;
}

describe('every read of a house\'s description for printing is through the shared reader or listed with its reason', () => {
  it('the census holds every row, each at its pinned count', () => {
    const rows = measure();
    const unlisted = Object.keys(rows).filter((k) => !CENSUS[k]).map((k) => `${k} ×${rows[k]}`);
    expect(unlisted, 'a new place reads a house\'s description: route it through houseDescriptionLine.js or list it here with its reason').toEqual([]);
    const moved = Object.entries(CENSUS).filter(([k, row]) => (rows[k] || 0) !== row.count).map(([k, row]) => `${k}: pinned ${row.count}, found ${rows[k] || 0}`);
    expect(moved).toEqual([]);
  });

  it('the census\'s pinned total, a recorded figure the owner signs', () => {
    // 19 -> 21 (THE CHAIR'S NAMED RE-AIM, FIX 2, under the owner's signing of 19:28:49 UTC on 2026-12-20): the rows
    // TownAddingPage.jsx institutionDescShown (TOWN PAGES 1) and institutionsView.js institutionDescription (LOOK HOUSES 1).
    // 21 -> 16 (THE CHAIR'S NAMED RE-AIM, 04:06 UTC on 2026-12-22, LINKS 2): the small page of a house left, and its four rows with it.
    // 16 -> 15 (NEW WORDS 18, at the joining of the lanes): one bare reading left CatalogTabs.jsx; both falls count.
    // 15 -> 16 (THE CHAIR'S NAMED RE-AIM, 13:25 UTC on 2026-12-25, SEARCH WORDS): the row dossierSearchPages.js institutionDescShown.
    // 16 -> 17 (2026-12-25, the chair's order of the second round on the place, point 10): the row dossierSearch.js houseDescriptionLine.
    expect(Object.values(CENSUS).reduce((n, row) => n + row.count, 0)).toBe(17);
  });
});
