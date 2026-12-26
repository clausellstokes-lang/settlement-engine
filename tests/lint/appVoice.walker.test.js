/**
 * appVoice.walker.test.js: THE APP DOES NOT SPEAK OF ITSELF, KEPT (the owner's word of 2026-12-13, "remove, rewrite,
 * and prevent all machinery like language"; N-90, N-91; built by PLAIN LAST 1, unit 6, 2026-12-14).
 *
 * A GUARD FOR WHAT WAS CURED AND FOR NOTHING SUPPOSED: five rules, each drawn from rows the three plain lanes changed
 * (their OLD-NEW lists; the count beside each rule is theirs), over every surface where the app speaks in its own
 * voice: the copy files and the words of the components and pages, the Guide and the pills among them. The text is
 * read as the style walker reads it (scripts/lib/style-law-scan.mjs `extractUnits`: string literals, templates and
 * JSX text; never a comment).
 *
 * NOT ITS REACH: a town's own content and voice (the generators, the data, the domain's writers); the legal pages;
 * the admin's and the staff's pages; the four shut doors' own pages (the Realm's map); the look's sample pages;
 * anything under `supabase` (never read).
 *
 * WHAT THE TREE STILL HOLDS AGAINST A RULE stands in ONE SHRINK-ONLY REGISTER (`appVoice.register.json`), each row
 * naming the ruling that keeps its line. A line no ruling keeps is cured, not registered. THE REGISTER'S FIRST ROWS
 * ARE SIGNED BY THE CHAIR; after them no seat adds a row without the chair's word: the ceiling below only falls.
 *
 * THIS FILE REDS WHEN: a line of the reach breaks a rule and is not a row of the register; a row of the register is
 * no longer met (cure it out: the register only shrinks); a row names no keeper; the register grows past its ceiling;
 * a rule no longer catches the line of its own row (the plants, run in memory on every run).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { extractUnits } from '../../scripts/lib/style-law-scan.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const REGISTER = JSON.parse(readFileSync(join(ROOT, 'tests/lint/appVoice.register.json'), 'utf8'));

/** THE CEILING: the register's first rows, as the chair signs them. It only falls. */
const CEILING = 19;
/** The lines those rows hold (one row, the pricing page's subtitle, is met twice). It only falls. */
const CEILING_LINES = 20;

/**
 * THE RULES. Each names, beside it, the rows of the plain lanes' OLD-NEW lists it is drawn from, by their count, and
 * the line of theirs that plants it.
 */
export const RULES = Object.freeze([
  // (i) THE MACHINERY'S NAMES, a closed list of the words the lanes took out (48 rows). "The simulator" is not on it:
  // where the machinery is named at all, that is its one name (N-106 point 4 (d)).
  { id: 'machinery', re: /\b(?:engine|pipeline|generator|command plane|session boundary)s?\b|\bthe server\b/gi,
    plant: 'Roughly 10 to 20 seconds. Watch the pipeline as it runs.' },
  // (ii) A FORECAST OF A WAIT: a figure of seconds or of minutes (1 row: the wait under the forge's button). A time past ("1 min ago") is a state.
  { id: 'wait-forecast', re: /\b\d+(?:\s*(?:to|-|–)\s*\d+)?\s*(?:seconds?|secs?|minutes?|mins?)\b(?!\s+ago)(?!\()/gi, // 2026-12-25: "0 min(48px, 3vh)" is a length of the page's style, no wait: `min(` opens it
    plant: 'Roughly 10 to 20 seconds. Watch the pipeline as it runs.' },
  // (iii) THE APP'S "WE" (23 rows). Case kept, so the country's "US" is not the app.
  { id: 'app-we', re: /\b(?:[Ww]e|[Ww]e[’'](?:re|ve|ll|d)|[Oo]urs?|us)\b/g,
    plant: 'We couldn’t verify this dossier' },
  // (iv) THE OLD VERB for making a settlement: to forge (N-105 point 6 (b)) (13 rows).
  { id: 'old-verb', re: /\bgenerat(?:e|es|ed|ing)\s+(?:a\s+|an\s+|any\s+|the\s+|your\s+|another\s+|new\s+|this\s+)?(?:settlement|town|size|draft|city|village|hamlet|thorp|metropolis|world)s?\b|\bgeneration\s+settings\b/gi,
    plant: 'Generate any size, from hamlet to metropolis, and save your work.' },
  // (v) ONE WORD FOR ONE THING, a closed list of the second words the lanes retired: "reroll" for regenerate; "GM"
  // for the DM (N-105 point 6 (c), (f)) (6 rows). The owner's order of 2026-12-26 gives "GM" back to two names and no more:
  // the bookmark "GM’s Tab" and its page "GM notes".
  { id: 'retired-word', re: /\bre-?roll(?:s|ed|ing)?\b|\bGM\b(?!’s Tab\b| notes\b)/g,
    plant: 'Edit dossier prose. Edited NPCs survive a reroll.' },
]);

/** THE REACH. */
const REACH_ROOTS = ['src/copy', 'src/components'];
const OUT_OF_REACH = [
  /^src\/components\/(?:admin|legal|map|dev)\//, // the admin's, the legal pages, the Realm's map (a shut door), a developer's
  /^src\/components\/(?:AdminPanel|StaffOnlyPage)\.jsx$/,
  /^src\/components\/organic\/samples\//, // the look's sample pages: not a person's
  /\.test\./,
];
const SOURCE = /\.(?:jsx?|mjs)$/;

function listReach() {
  const out = [];
  const walk = (rel) => {
    for (const name of readdirSync(join(ROOT, rel))) {
      const r = posix.join(rel, name);
      if (statSync(join(ROOT, r)).isDirectory()) walk(r);
      else if (SOURCE.test(name) && !OUT_OF_REACH.some((x) => x.test(r))) out.push(r);
    }
  };
  for (const root of REACH_ROOTS) walk(root);
  return out.sort();
}

/** Every line of one source that breaks a rule: `{ rule, text }`, the text as the extractor normalises it. */
export function hitsOf(source, file) {
  const hits = [];
  for (const unit of extractUnits(source, file)) {
    for (const { id, re } of RULES) {
      re.lastIndex = 0;
      if (re.test(unit.text)) hits.push({ rule: id, text: unit.text, line: unit.line });
    }
  }
  return hits;
}

const FILES = listReach();
const HITS = FILES.flatMap((file) => hitsOf(readFileSync(join(ROOT, file), 'utf8'), file).map((h) => ({ ...h, file })));
const rowKey = (r) => `${r.rule}\u0000${r.file}\u0000${r.text}`;
const ROWS = new Map(REGISTER.rows.map((r) => [rowKey(r), r]));

describe('the app does not speak of itself: the walker', () => {
  test('anti-vacuity: the reach holds the copy, the Guide and the pills', () => {
    expect(FILES.length).toBeGreaterThan(400);
    for (const f of ['src/copy/en.js', 'src/copy/sectionHelp.js', 'src/components/HowToUse.jsx']) expect(FILES).toContain(f);
    expect(FILES.some((f) => f.startsWith('src/components/legal/'))).toBe(false);
  });

  test('every line of the reach that breaks a rule is a row of the register (else: cure the line)', () => {
    const loose = HITS.filter((h) => !ROWS.has(rowKey(h))).map((h) => `${h.rule} ${h.file}:${h.line} ${JSON.stringify(h.text.slice(0, 120))}`);
    expect(loose, 'a line breaks the rule and no ruling keeps it: rewrite it').toEqual([]);
  });

  test('THE REGISTER ONLY SHRINKS: every row is still met, names its keeper, and the rows stay under the ceiling', () => {
    const met = new Map();
    for (const h of HITS) met.set(rowKey(h), (met.get(rowKey(h)) ?? 0) + 1);
    const moved = REGISTER.rows.filter((r) => met.get(rowKey(r)) !== r.count).map((r) => `${r.rule} ${r.file} ${r.count} -> ${met.get(rowKey(r)) ?? 0} ${r.text.slice(0, 80)}`);
    expect(moved, 'a row is cured (take it out, or lower its count) or met more often than registered (cure the line)').toEqual([]);
    expect(REGISTER.rows.filter((r) => !(typeof r.keeps === 'string' && r.keeps.trim().length > 8)), 'a row names no keeper').toEqual([]);
    expect(REGISTER.rows.length, 'the register grew: a row needs the chair\'s word').toBeLessThanOrEqual(CEILING);
    expect(REGISTER.rows.reduce((n, r) => n + r.count, 0), 'the register\'s lines grew').toBeLessThanOrEqual(CEILING_LINES);
    expect(new Set(REGISTER.rows.map(rowKey)).size, 'a row twice').toBe(REGISTER.rows.length);
  });

  test('every rule catches the line of its own row (the plants, in memory)', () => {
    for (const { id, plant } of RULES) {
      const planted = `export const PLANTED = { line: ${JSON.stringify(plant)} };\n`;
      expect(hitsOf(planted, 'planted.js').map((h) => h.rule), `${id} misses its plant`).toContain(id);
    }
    // and none catches the cured form of its own row
    const cured = 'export const CURED = ["Checking the payment.", "Forge any size.", "Edited NPCs are kept when NPCs are regenerated.", "This dossier could not be verified", "1 min ago", "0 0 min(48px, 3vh)", "Prices are in US dollars."];\n';
    expect(hitsOf(cured, 'cured.js')).toEqual([]);
  });
});
