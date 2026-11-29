/**
 * tests/architecture/powerKindNameReads.test.js — POINT 124b, unit K3 (the chair's ruling K3-2, A4): A POWER's KIND IS
 * NOT READ OFF ITS NAME OUTSIDE THE ONE LEAF, unless the read is listed here with its reason.
 *
 * THE CLASS. The engine read what KIND of power a place has off the power's NAME, so the DM's rename re-classed the place.
 * K3 stores the kind at the DM's first rename (`src/domain/facts/powerKind.js`) and the classifiers read it where they read
 * the name. A classifier added later that reads a power's `.faction` or `.name` by a regex or a name table would re-class
 * every renamed town again. THIS WALKER source-scans `src/` (code only: comments and string contents blanked by
 * `tests/helpers/codeOnlySource.js`) for every line that reads a power's name by a regex (`.test(`, `.exec(`, `.match(`,
 * `.search(`, `.startsWith(`, `.endsWith(`) or a name table (`.has(`, `.includes(`), or AS A WHOLE-MATCH KEY of a name-keyed
 * table (the chair's ruling K3-3 (c): `.get(<name>)`, an index `table[<name>]`, or a whole-match key reader of the seat
 * table: `formKindOf(`, `officeKeysOfForm(`, `seatRowOf(`, `bareForm(`, and the catalogue's `catalogIdForName(`), the name spelled as `.faction`,
 * `nameOf(`, `factionName(`, `nameOfRow(`, `factionLabel(` or `<faction|power|governing|gov|seat|rival|holder>.name`.
 * Every file with such a line is listed in EXEMPT with its count and its reason, or the walker reds; a count that grows
 * reds; a row whose file no longer reads reds (the list shrinks with the code).
 *
 * THE REASONS:
 *   - identity: the read asks WHICH power (a set of names, the roster's own join, a veil's hidden set, a dedupe), not what
 *     kind: a rename moves the name on both sides of the join, as the cascade writes it;
 *   - generation: a generator's draw reads the name it drew itself, at birth, before any DM rename (PLAUSIBLE, by the file's
 *     place; not traced function by function);
 *   - not a power: the read is of a house's or a person's name;
 *   - classifier, NAMED: a read of a power's KIND off its name that K3-2's ruling did not route (it routed the ruler kind,
 *     the ruling body, the families, the crisis face and the archetype's name fallback). Each is reached only where the
 *     category does not decide (PLAUSIBLE, by reading), and a DM's rename can still move it. They are NAMED for the chair.
 * ITS SCOPE, NAMED: a line-level scan. A name read into a variable on one line and tested on another, or a `.name` of a
 * receiver spelled otherwise (`f.name`, `p.name`: a person as often as a power), is not seen. So `officesOf`'s read as K3
 * found it (`const form = nameOf(g)`, then `formKindOf(form)` on the next line) was NOT seen, and would not be today; its
 * read since K3-3 (`officeKeysOfForm(nameOf(live))`, one line) is, and so is the same read planted in any other file.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { codeOnly } from '../helpers/codeOnlySource.js';

const ROOT = resolve(__dirname, '../..');
const LEAF = 'src/domain/facts/powerKind.js';

const IDENTITY = 'identity — which power, not what kind: a set or join of names the rename moves on both sides';
const GENERATION = 'generation — the generator reads the name it drew, at birth (PLAUSIBLE, by the file\'s place)';
const NOT_A_POWER = 'not a power — the name read is a house\'s';
/** @param {string} what */
const ROUTED = 'routed (K3-3) — the governing row\'s stored office keys answer first; the name only where none is stored';
/** @param {string} what */
const ROUTED4 = (what) => `routed (K3-2 (4), the chair's ruling of 01:13 UTC on 2026-11-29) — ${what}: the stored verdict answers first (facts/powerKind.js), the name only where none is stored`;
/** @param {string} what */
const NAMED = (what) => `classifier, NAMED — ${what}: a kind read off the name that K3-2 did not route; reached after the category (PLAUSIBLE)`;

/** @type {Readonly<Record<string, { count: number, reason: string }>>} */
const EXEMPT = Object.freeze({
  'src/domain/crimeSignal.js': { count: 1, reason: `${ROUTED4('a criminal seat named a thieves\' guild (/thie|criminal guild/): dmKind.thievesGuild, owner-only (K3-2 (6))')}` },
  'src/domain/crisis/crisisCast.js': { count: 2, reason: `${ROUTED4('an occupation by name, after its archetype (534): kind.occupier')}; ${IDENTITY} (699)` },
  'src/domain/display/defenseDisplay.js': { count: 1, reason: IDENTITY },
  'src/domain/display/governanceAccount.js': { count: 1, reason: IDENTITY },
  'src/domain/display/stateProse/magicFlagTruth.js': { count: 1, reason: `${IDENTITY} (a backer's category, looked up by its name: the K3-3 key form)` },
  'src/domain/display/publicSafe.js': { count: 2, reason: `${IDENTITY} (the share's name shield and its hidden set)` },
  'src/domain/dossier/powerStrata.js': { count: 1, reason: ROUTED4('an occupation by name, after its archetype: kind.occupier') },
  'src/domain/dossier/powerSupport.js': { count: 5, reason: `${ROUTED4('a craft power by /craft|artisan/ (152): kind.craftPower')}; ${IDENTITY} (310, 313; the backing tallies keyed by name, 507 and 557, the K3-3 key form)` },
  'src/domain/events/batch.js': { count: 3, reason: `${IDENTITY} (the event namespace)` },
  'src/domain/facts/crisisBody.js': { count: 1, reason: `${IDENTITY} (the crisis names its powers)` },
  'src/domain/facts/officeForms.js': { count: 1, reason: ROUTED },
  'src/domain/facts/tradeAtWork.js': { count: 1, reason: NOT_A_POWER },
  'src/domain/people/allegiance.js': { count: 1, reason: 'EXEMPT by measure (K3-2 (4), K3c8-MEASURE.md) — a criminal power by /thie/, after its category: with every power of 900 + 900 towns renamed it fires on 36 | 128 powers and moves on 0 | 0 (the category decides)' },
  'src/domain/roles/roleClass.js': { count: 1, reason: IDENTITY },
  'src/domain/seat/seatCircumstances.js': { count: 1, reason: ROUTED4('an outside creditor by /creditor/: kind.creditor') },
  'src/domain/seat/seatTable.js': { count: 1, reason: ROUTED4('a craft power by /craft|artisan/: kind.craftPower') },
  'src/domain/worldPulse/thievesGuild.js': { count: 1, reason: ROUTED4('a criminal power by CRIMINAL_NAME_RE (the world pulse): dmKind.guild, owner-only (K3-2 (5))') },
  'src/generators/density/applyDensityLaw.js': { count: 1, reason: GENERATION },
  'src/generators/factionDynamics.js': { count: 2, reason: GENERATION },
  'src/generators/historyGenerator.js': { count: 2, reason: GENERATION },
  'src/generators/legacyGenerator.js': { count: 1, reason: GENERATION },
  'src/generators/narrativeGenerator.js': { count: 1, reason: GENERATION },
  'src/generators/npcGenerator.js': { count: 3, reason: `${GENERATION}; the assignment tallies keyed by name (922, 955, the K3-3 key form)` },
  'src/generators/people/castPowers.js': { count: 2, reason: `${GENERATION}; the roster's members joined by name (291, the K3-3 key form)` },
  'src/generators/power/claimStanding.js': { count: 1, reason: GENERATION },
  'src/generators/power/conflictIssues.js': { count: 1, reason: GENERATION },
  'src/generators/power/conflicts.js': { count: 1, reason: GENERATION },
  'src/generators/power/factionStanding.js': { count: 3, reason: GENERATION },
  'src/generators/power/governanceNarrative.js': { count: 3, reason: GENERATION },
  'src/generators/power/rulerKin.js': { count: 4, reason: GENERATION },
  'src/generators/power/stressFactions.js': { count: 14, reason: GENERATION },
});

const NAME = String.raw`(?:\.faction\b|\bnameOf\(|\bfactionName\(|\bnameOfRow\(|\bfactionLabel\(|\b(?:faction|power|governing|gov|seat|rival|holder)\??\.name\b)`;
/** A line that reads a power's name by a regex or a name table. */
const READS = Object.freeze([
  new RegExp(String.raw`\.(?:test|exec|has|includes)\(\s*[^;]{0,80}?` + NAME),
  new RegExp(NAME + String.raw`[^;=]{0,40}?\)?\s*\.(?:match|search|startsWith|endsWith)\(`),
  // K3-3 (c): a name as a whole-match KEY of a name-keyed table
  new RegExp(String.raw`(?:\.get\(|\b(?:formKindOf|officeKeysOfForm|catalogIdForName|seatRowOf|bareForm)\()\s*(?:String\()?\s*[\w$]*` + NAME),
  new RegExp(String.raw`[\w$)\]]\[\s*(?:String\()?\s*[\w$]*` + NAME),
]);
/** @param {string} source @returns {number} */
const readsIn = (source) => codeOnly(source).split('\n').filter((line) => READS.some((re) => re.test(line))).length;

/** @returns {Record<string, number>} */
function scan() {
  /** @type {string[]} */
  const files = [];
  /** @param {string} dir */
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(?:js|jsx|mjs)$/.test(entry)) files.push(path);
    }
  };
  walk(join(ROOT, 'src'));
  /** @type {Record<string, number>} */
  const found = {};
  for (const abs of files) {
    const rel = relative(ROOT, abs).split(/[\\/]/).join('/');
    if (rel === LEAF) continue;
    const n = readsIn(readFileSync(abs, 'utf8'));
    if (n) found[rel] = n;
  }
  return found;
}

describe('a power\'s kind is read off its name only in the leaf, or where listed with its reason (POINT 124b K3, A4)', () => {
  const found = scan();

  test('every file that reads a power\'s name by a regex or a name table is listed, at its count', () => {
    const unlisted = Object.keys(found).filter((f) => !EXEMPT[f]).map((f) => `${f}: ${found[f]} read(s), not listed`);
    const grown = Object.keys(found).filter((f) => EXEMPT[f] && found[f] > EXEMPT[f].count).map((f) => `${f}: ${found[f]} > ${EXEMPT[f].count}`);
    expect([...unlisted, ...grown]).toEqual([]);
  });

  test('the list shrinks with the code: no row outlives its reads, none counts more than the file holds', () => {
    const stale = Object.keys(EXEMPT).filter((f) => (found[f] ?? 0) !== EXEMPT[f].count).map((f) => `${f}: listed ${EXEMPT[f].count}, found ${found[f] ?? 0}`);
    expect(stale).toEqual([]);
    for (const [file, row] of Object.entries(EXEMPT)) expect(row.reason.length, file).toBeGreaterThan(10);
  });

  test('the scan can fail: a classifier off a power\'s name is seen; the same words in a comment or a string are not', () => {
    // anchored: the scan finds the listed reads (not vacuous)
    expect(Object.keys(found).length).toBeGreaterThan(10);
    expect(readsIn('const merchant = /merchant|guild/i.test(String(f.faction || \'\'));')).toBe(1);
    expect(readsIn('if (CRAFT_NAMES.has(nameOf(power))) return A.CRAFT;')).toBe(1);
    expect(readsIn('const hit = governing.name.match(/elder/i);')).toBe(1);
    // K3-3 (c): the whole-match key form: officesOf's read planted in another file, a table indexed by a name, a Map keyed by
    // one; an array that merely holds a name is not a key read
    expect(readsIn('const held = officeKeysOfForm(nameOf(g));')).toBe(1);
    expect(readsIn('const kind = formKindOf(nameOf(governing));')).toBe(1);
    expect(readsIn('const row = SEAT_FORMS[nameOf(g)];')).toBe(1);
    expect(readsIn('const kind = KIND_BY_NAME.get(g.faction);')).toBe(1);
    expect(readsIn('const names = [nameOf(a), nameOf(b)];')).toBe(0);
    expect(readsIn('// /merchant/i.test(f.faction)\nconst s = "/merchant/i.test(f.faction)";')).toBe(0);
    // the leaf itself holds the families' name rule and is not scanned
    expect(found[LEAF]).toBeUndefined();
  });
});
