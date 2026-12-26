/**
 * g5FirstSurveyPdfTwins.test.js — Wave R-2 Lane C: the PDF-twin half of the
 * G5 first-survey framing (carried from Wave R-1's recorded deferral: "PDF
 * twins ViabilityAssessment.jsx / Overview.jsx render G5 records unframed").
 *
 * The web halves are pinned in tests/components/g5FirstSurveyCopy.test.js;
 * this file holds their PDF chapters to the same vintage:
 *
 *   • ViabilityAssessment: the STRUCTURAL VIOLATIONS and MAGIC DEPENDENCY
 *     headers carry "· FIRST SURVEY" (both render generation-frozen G5
 *     records). The verdict summary is deliberately NOT framed — it is
 *     user-editable prose (EditableProse `viability.summary`), not a frozen
 *     record.
 *   • Overview: the Systems Health caption is the byte-for-byte twin of
 *     OverviewTab's caption (frozen bars/statuses + the declared-live Food
 *     Security carve-out, FROZEN_VS_LIVE grammar), and the WARNINGS & NOTES
 *     header carries the vintage (its merged sources — warnings,
 *     coherenceNotes, structuralSuggestions — are all generation-frozen).
 *
 * Copy is one-string vetoable: a deliberate reword updates the POSITIVE pins
 * in the same change; the NEGATIVE pins are the invariant (bare present-tense
 * headers stay dead). Idiom: comment-stripped source scans
 * (tests/components/frozenTenseDefenseCopy.test.js).
 */
import { describe, expect, test } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');
}
const read = (file) => stripComments(fs.readFileSync(path.join(ROOT, file), 'utf8'));

const VIABILITY_PDF = 'src/pdf/sections/ViabilityAssessment.jsx';
const OVERVIEW_PDF = 'src/pdf/sections/Overview.jsx';
const OVERVIEW_TAB = 'src/components/new/tabs/OverviewTab.jsx';

// The Systems Health caption — ONE sentence, kept byte-identical between the web tab's ? pill
// and its PDF twin by BOTH reading copy/sectionHelp.js :: SYSTEMS_HEALTH_VINTAGE (X-42; parity by
// construction: one constant, two readers).
const SYSTEMS_HEALTH_CAPTION = 'Food security is re-judged as your campaign goes on.'; // sheet 10, row 1138

describe('G5 first-survey framing — PDF ViabilityAssessment twin', () => {
  // ⭐ ONE LABEL PER CHAPTER (RULINGS-CROSS X-8, the chair's reading of owner-queue #28,
  // vetoable; RULINGS-T2 T2-11 print parity). The chapter's verdict callout carries the vintage
  // once, the same words as the Outlook tab, and the section headers drop their suffix.
  test('the chapter says no vintage: its verdict stands on the bare paper (row 1576)', () => {
    const src = read(VIABILITY_PDF);
    // RE-AIMED (row 1576 of the second pass): "Judged at the first survey." left the chapter with the box that held it
    expect(src).toMatch(/name="viability\.summary"/);
    expect(src).not.toMatch(/FIRST_SURVEY|first survey/i); // anchored: the summary it stood under is read in this same source above
    expect(src.match(/first survey|FIRST_SURVEY/gi) || [], 'the line is nowhere (sheet 10, row 1138)').toHaveLength(0);
  });

  test('the Structural violations and Reliance on magic headers carry no suffix', () => {
    const src = read(VIABILITY_PDF);
    // 2026-12-26: both are headings of the page now
    expect(src).toMatch(/>\s*Structural violations\s*<\/Heading>/);
    expect(src).toMatch(/>\s*Reliance on magic\s*<\/Heading>/);
    expect(src).not.toMatch(/· FIRST SURVEY/); // anchored: the two bare headers are matched in this same source above
  });
});

describe('G5 first-survey framing — PDF Overview twin', () => {
  test('the Systems Health caption is the byte-for-byte twin of the screen\'s pill: one constant, two readers', () => {
    const copy = read('src/copy/sectionHelp.js');
    expect(copy).toContain(SYSTEMS_HEALTH_CAPTION);
    expect(read(OVERVIEW_PDF)).toMatch(/\{SYSTEMS_HEALTH_VINTAGE\}/);
    // RE-AIMED (2026-12-21, POP-UPS 5, the chair's ruling (B) of 05:37 UTC), THE SCREEN'S HALF ALONE. OLD: the screen's tab
    // wears the sentence as `pill={SECTION_HELP.systemsHealth}`. NEW: the Systems Health head stands and wears no "?"; the
    // constant has one reader, the printed chapter. Cause: the owner's order "Remove the ? And their associated text".
    // The print's half (the lines above and below) is unchanged, letter for letter.
    expect(read(OVERVIEW_TAB)).toMatch(/<SectionFold head="Systems Health" id="overview-health">/);
    expect(read(OVERVIEW_TAB)).not.toMatch(/pill=|SECTION_HELP/); // anchored: the head is asserted present on this same source one line above
    expect(copy).toMatch(/systemsHealth: SYSTEMS_HEALTH_VINTAGE,/); // RE-AIMED (WORDS 2, group B): the pill is the vintage sentence alone
  });

  test('the vintage is said once in the chapter: the What the facts leave out header carries no suffix (X-8, 2026-10-30)', () => {
    // The Systems Health caption above (the screen's twin) is the chapter's one first-survey
    // label, as on the screen's Overview (RULINGS-CROSS X-8, the chair's reading, vetoable).
    const src = read(OVERVIEW_PDF);
    expect(src).toMatch(/What the facts leave out\s*<\/Heading>/); // row 1494
    // The chapter's one vintage label is the imported constant, drawn once; its own source spells
    // the words nowhere (the comment beside the import names the twin, not the vintage).
    expect((src.match(/\{SYSTEMS_HEALTH_VINTAGE\}/g) || []).length, 'the chapter draws the vintage exactly once').toBe(1);
    expect((src.match(/first survey/gi) || []).length, 'the chapter spells the vintage nowhere of its own').toBe(0);
  });
});
