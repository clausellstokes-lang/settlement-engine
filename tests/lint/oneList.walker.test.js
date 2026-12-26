/**
 * oneList.walker.test.js: THE GUARD OF THE ONE LIST (the strict pass, unit J, point (e); T-49 points 4 and 10 (g);
 * built by STRICT J 1, 2026-12-16).
 *
 * ONE WORD FOR ONE THING. T-49 point 4 retired words across every surface but a settlement's page: "Generation
 * failed" and "Generate" for the act (it is "Forge"); "Forge a draft"; "Forgot password"; every form of "try again"
 * but "Try again"; "Refresh" (it is "Reload"); "Retry"; "Customer Support" (it is "Support"); "the Narrative Layer"
 * and "narrative credits" (the Surveyor; credits); "Founder Charter"; "Mark Canon" (it is "Canonize"); "fork" and
 * "gallery import" (it is "Copy"); "slot" (a saved settlement); "PREMIUM"; "tier" (a plan; a size); and the British
 * spelling where the app speaks (point 4 (h)), on a CLOSED list. THE LAST RULE IS RE-AIMED BY THE OWNER'S ORDER (the
 * owner's word of 2026-12-19, "British spelling everywhere"; the chair's ruling of 18:08 UTC, Z-33 point 9): it
 * keeps the -ise forms alone (the -ize ending is kept); the -our and -re forms are the one spelling now.
 *
 * THE REACH is the app-voice walker's (`tests/lint/appVoice.walker.test.js`: `src/copy` and `src/components`, read
 * as `scripts/lib/style-law-scan.mjs` `extractUnits` reads them, never a comment), LESS A SETTLEMENT'S PAGE in every
 * form, the Realm and the map (the pass does not reach them: `START-STRICT-PASS.txt` A 2), and less a log's own
 * line (a string that opens with a bracketed tag, never shown).
 *
 * THE REGISTER (`oneList.register.json`) holds every place that holds a retired word today, each row by rule, file
 * and line text, with its count and THE UNIT OF THE STRICT PASS THAT CURES IT (A to J), or, for a key of the
 * strings' files that only a settlement's page, the Realm or the map prints, `OUT` and its printer. THE REGISTER
 * ONLY SHRINKS: a line in no row reds; a row met more often than its count reds; the rows' sum stays under a ceiling
 * that only falls. A row met fewer times than its count passes (a unit cured it on its own lane, and the lanes join
 * in any order) and is reported, to be taken out at the join.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { extractUnits } from '../../scripts/lib/style-law-scan.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const REGISTER = JSON.parse(readFileSync(join(ROOT, 'tests/lint/oneList.register.json'), 'utf8'));

/** THE CEILING: the register's lines. It only falls. */
const CEILING_LINES = 35; // (VERSIONS, 2026-12-24: 11 cured lines out, two of its own in; was 44) (the words, 2026-12-24: 72 cured rows taken out; was 113) 143 at its first writing; 30 lines of the -our and -re rows left with the owner's order of 2026-12-19

/** THE RULES: each a closed list, each with a line it must catch (the plant) and a cured line it must not. */
export const RULES = Object.freeze([
  { id: 'generate', re: /\bGenerat(?:e|ion failed)\b/g, plant: 'Generation failed', cured: 'Not forged' },
  { id: 'forge-a-draft', re: /\bForge a draft\b/gi, plant: 'Forge a Draft', cured: 'Forge a settlement' },
  { id: 'forgot-password', re: /\bForgot (?:your )?password\b/gi, plant: 'Forgot password?', cured: 'Reset password' },
  { id: 'try-again-forms', re: /\bTry once more\b|\btry again (?:later|in a (?:little )?(?:while|moment))\b/gi,
    plant: 'The map could not be saved. Try once more.', cured: 'The map could not be saved. Try again.' },
  { id: 'refresh', re: /\bRefresh\b/g, plant: 'Refresh and try again.', cured: 'Reload and try again.' },
  { id: 'retry', re: /\bRetry\b/g, plant: 'Retry sync', cured: 'Try again' },
  { id: 'customer-support', re: /\bCustomer Support\b/gi, plant: 'write to Customer Support', cured: 'write to Support' },
  { id: 'narrative-layer', re: /\bNarrative Layer\b|\bnarrative credits?\b/gi, plant: 'Try the Narrative Layer once', cured: 'Enhance it' },
  { id: 'founder-charter', re: /\bFounder Charter\b/gi, plant: 'The Founder Charter', cured: 'A Founder’s chair' },
  { id: 'mark-canon', re: /\bMark Canon\b/gi, plant: 'Mark Canon', cured: 'Canonize' },
  { id: 'fork', re: /\bfork(?:s|ed|ing)?\b|\bgallery import\b/gi, plant: 'Three samples you can fork', cured: 'Three samples you can copy' },
  { id: 'slot', re: /\bslots?\b/gi, plant: 'Free a slot', cured: 'Delete a saved settlement' },
  { id: 'premium', re: /\bPREMIUM\b/g, plant: 'PREMIUM plan', cured: 'Cartographer plan' },
  { id: 'tier', re: /\btiers?\b/gi, plant: 'Free tier holds 3 saves.', cured: 'The free plan holds 3 saved settlements.' },
  // RE-AIMED BY THE OWNER'S ORDER, NOT WEAKENED (the owner's word of about 17:00 UTC on 2026-12-19, "British spelling
  // everywhere"; the chair's ruling of 18:08 UTC, Z-33 point 9): the rule keeps its -ise arm alone, the -ize ending
  // being kept; its -our and -re forms are the one spelling now, and the case of the one spelling forbids the
  // American side.
  { id: 'british', re: /\b(?:normalis|organis|recognis)\w*/gi,
    plant: 'Your settlements, organised by campaign', cured: 'Your settlements, organized by campaign' },
]);

/** THE REACH: the app-voice walker's. */
const REACH_ROOTS = ['src/copy', 'src/components'];
const OUT_OF_REACH = [
  /^src\/components\/(?:admin|legal|map|dev)\//,
  /^src\/components\/(?:AdminPanel|StaffOnlyPage)\.jsx$/,
  /^src\/components\/organic\/samples\//,
  /\.test\./,
];

/**
 * NOT THE PASS'S (`START-STRICT-PASS.txt` A 2): a settlement's page in every form (a made draft, a saved
 * settlement, a shared or public page, the players' page, the print, its dialogs and drawers), the Realm and the
 * map. A file listed here is a settlement's page's; the strings' files' keys such a page prints are register rows
 * marked OUT.
 */
export const OUT_OF_PASS = Object.freeze([
  /^src\/components\/(?:dossier|settlement|settlementDetail|new|surveyor|edit|townMap|interior|tableLedger|session|region|auspice|instant)\//,
  /^src\/components\/(?:OutputContainer|SettlementDetail|PublicDossierView|PartyLinkView|ChroniclePanel|InterviewPanel|AiAnalystPanel|TableView|TonightSheet|ProseParagraph|BuyThisDossier|StaleNarrativeModal|ShareToGallery|MapOverlay|WorldMap|UndoHistoryPanel|PipelineRail)\.jsx$/,
  /^src\/components\/generate\/(?:WizardOutputToolbar|SaveToLibraryButton|ExportDraftButton)\.jsx$/,
]);

/** A log's own line, never shown: it opens with a bracketed tag ("[SettlementsPanel] fork failed:"). */
const LOG_LINE = /^\[[\w.\-: ]+\]/;
const SOURCE = /\.(?:jsx?|mjs)$/;

function listReach() {
  const out = [];
  const walk = (rel) => {
    for (const name of readdirSync(join(ROOT, rel))) {
      const r = posix.join(rel, name);
      if (statSync(join(ROOT, r)).isDirectory()) walk(r);
      else if (SOURCE.test(name) && !OUT_OF_REACH.some((x) => x.test(r)) && !OUT_OF_PASS.some((x) => x.test(r))) out.push(r);
    }
  };
  for (const root of REACH_ROOTS) walk(root);
  return out.sort();
}

/** Every retired word one source holds: `{ rule, text, line }`, the text as the extractor normalises it. */
export function hitsOf(source, file) {
  const hits = [];
  for (const unit of extractUnits(source, file)) {
    if (LOG_LINE.test(unit.text)) continue;
    for (const { id, re } of RULES) {
      re.lastIndex = 0;
      if (re.test(unit.text)) hits.push({ rule: id, text: unit.text, line: unit.line });
    }
  }
  return hits;
}

export const FILES = listReach();
export const HITS = FILES.flatMap((file) => hitsOf(readFileSync(join(ROOT, file), 'utf8'), file).map((h) => ({ ...h, file })));
const rowKey = (r) => `${r.rule}\u0000${r.file}\u0000${r.text}`;
const ROWS = new Map(REGISTER.rows.map((r) => [rowKey(r), r]));
const UNITS = new Set(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'OUT']);

describe('the one list: the walker', () => {
  test('anti-vacuity: the reach holds the strings and the shell, and leaves out a settlement\'s page', () => {
    expect(FILES.length).toBeGreaterThan(300);
    for (const f of ['src/copy/en.js', 'src/components/AccountMenu.jsx', 'src/components/HowToUse.jsx']) expect(FILES).toContain(f);
    // anchored: FILES is asserted above to hold over 300 files and three named ones
    expect(FILES).not.toContain('src/components/OutputContainer.jsx');
    expect(FILES.some((f) => f.startsWith('src/components/dossier/'))).toBe(false);
  });

  test('every retired word in the reach is a row of the register (else: write the one word)', () => {
    const loose = HITS.filter((h) => !ROWS.has(rowKey(h))).map((h) => `${h.rule} ${h.file}:${h.line} ${JSON.stringify(h.text.slice(0, 120))}`);
    expect(loose, 'a retired word of T-49 point 4 and no row: write the one word').toEqual([]);
  });

  test('THE REGISTER ONLY SHRINKS: no row met more often than counted; every row names its unit; the sum under the ceiling', () => {
    const met = new Map();
    for (const h of HITS) met.set(rowKey(h), (met.get(rowKey(h)) ?? 0) + 1);
    const grown = REGISTER.rows.filter((r) => (met.get(rowKey(r)) ?? 0) > r.count).map((r) => `${r.rule} ${r.file} ${r.count} -> ${met.get(rowKey(r))} ${r.text.slice(0, 80)}`);
    expect(grown, 'a row is met more often than registered: write the one word').toEqual([]);
    const cured = REGISTER.rows.filter((r) => (met.get(rowKey(r)) ?? 0) < r.count);
    if (cured.length) console.info(`oneList: ${cured.length} row(s) cured, to take out at the join:\n${cured.map((r) => `  ${r.unit} ${r.file} ${r.text.slice(0, 80)}`).join('\n')}`);
    expect(REGISTER.rows.filter((r) => !UNITS.has(r.unit) || !(typeof r.keeps === 'string' && r.keeps.trim().length > 8)), 'a row names no unit or no reason').toEqual([]);
    expect(REGISTER.rows.reduce((n, r) => n + r.count, 0), 'the register\'s lines grew').toBeLessThanOrEqual(CEILING_LINES);
    expect(new Set(REGISTER.rows.map(rowKey)).size, 'a row twice').toBe(REGISTER.rows.length);
  });

  test('THE SHELL\'S OWN ROWS ARE HELD ONLY: unit J keeps no row but a held line awaiting the chair', () => {
    expect(REGISTER.rows.filter((r) => r.unit === 'J' && !r.keeps.startsWith('HELD')).map((r) => `${r.file} ${r.text.slice(0, 80)}`)).toEqual([]);
  });

  test('every rule catches its plant and not its cured line (in memory)', () => {
    for (const { id, plant, cured } of RULES) {
      const planted = `export const PLANTED = { line: ${JSON.stringify(plant)} };\n`;
      expect(hitsOf(planted, 'planted.js').map((h) => h.rule), `${id} misses its plant`).toContain(id);
      const curedSrc = `export const CURED = { line: ${JSON.stringify(cured)} };\n`;
      // anchored: the same rule's plant is asserted caught on the line above, so the hit list is live
      expect(hitsOf(curedSrc, 'cured.js').map((h) => h.rule), `${id} catches its cured line`).not.toContain(id);
    }
    expect(hitsOf('export const LOG = "[SettlementsPanel] fork failed:";\n', 'log.js')).toEqual([]);
  });
});
