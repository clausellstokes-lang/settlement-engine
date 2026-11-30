/**
 * governmentNameClassifiers127.test.js — CULTURE-TRUE 127, U6b (the thirteenth chair's ruling 127-13 of 2026-11-30, on reader
 * 127's stopper): EVERY CLASSIFIER OF A GOVERNMENT BY ITS NAME READS THE NAME THROUGH ONE DOOR, the alias table's key
 * (`data/governmentNameAliases.js :: governmentMatchName`: a renamed government reads as its OLD name), so the old name and
 * the new name give the same answer. A newborn town stores no kind (124b's stored kind is written at the DM's first
 * rename), so these readers classify every new religious seat by its name.
 *   (1) the exported classifiers, each way, for the three renames (red before 127-13: "Temple Council" read as a civic
 *       `council`, "High Temple Council" lost the lawful order "Ecclesiastical Council" had, the archetype differed);
 *   (2) THE GUARD, in place of the matchers' "closed set": any line of src that reads a POWER'S NAME (124b's walker's
 *       spellings: `.faction`, `nameOf(`, `factionName(`, `nameOfRow(`, `factionLabel(`, `<faction|power|governing|gov|seat|
 *       rival|holder>.name`) and TESTS it (`.includes(`, `.match(`, `.test(`, `.search(`, `.startsWith(`, `.endsWith(`) for a word of the renamed names
 *       (church, ecclesiast, alderm, temple, notabl) reads it through the door on that line; a ninth classifier cannot be
 *       added beside it. MUTANT: one site's door removed reds (2).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { rulerKindOfLabel } from '../../src/domain/facts/rulerKindLabel.js';
import { faithOfLabel, orderOfLabel, warOfLabel } from '../../src/domain/seat/formPatterns.js';
import { factionArchetype } from '../../src/domain/factionArchetypes.js';

const PAIRS = /** @type {const} */ ([['Church Council', 'Temple Council'], ['Ecclesiastical Council', 'High Temple Council'], ['Council of Aldermen', 'Council of Notables']]);

describe('127-13 (1): every exported classifier of a government\'s name answers alike for the old and the new name', () => {
  for (const [oldName, name] of PAIRS) {
    test(`${oldName} / ${name}`, () => {
      expect(rulerKindOfLabel(name), 'ruler kind').toBe(rulerKindOfLabel(oldName));
      expect(orderOfLabel(name), 'order').toBe(orderOfLabel(oldName));
      expect(warOfLabel(name), 'war').toBe(warOfLabel(oldName));
      expect(faithOfLabel(name), 'faith').toEqual(faithOfLabel(oldName));
      expect(factionArchetype(name), 'archetype (a bare name)').toBe(factionArchetype(oldName));
      expect(factionArchetype({ faction: name }), 'archetype (a row)').toBe(factionArchetype({ faction: oldName }));
    });
  }
  test('anti-vacuity: today\'s answers for the old names are the ones the page printed before 127', () => {
    expect(rulerKindOfLabel('Church Council')).toBe('priest');
    expect(orderOfLabel('Ecclesiastical Council')).toBe('lawful');
  });
});

describe('127-13 (2): THE GUARD: no power\'s name is classified by a renamed word outside the door', () => {
  test('every such line in src reads the name through governmentMatchName', () => {
    const NAME = /\.faction\b|\bnameOf\(|\bfactionName\(|\bnameOfRow\(|\bfactionLabel\(|\b(?:faction|power|governing|gov|seat|rival|holder)\.name\b/;
    const TESTS = /\.(?:includes|match|test|search|startsWith|endsWith)\(/;
    const WORD = /(['"`/][^'"`/\n]*\b(?:church|ecclesiast|alderm|temple|notabl)[^'"`/\n]*['"`/])/i;
    /** @param {string} dir @returns {string[]} */
    const files = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.(js|jsx)$/.test(f) ? [p] : []; });
    const sites = []; const bare = [];
    for (const f of files('src')) {
      if (f === join('src', 'data', 'governmentNameAliases.js')) continue; // the door itself
      readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
        const code = line.replace(/\/\/ .*$/, '').trim();
        if (code.startsWith('*') || code.startsWith('/*') || !NAME.test(code) || !TESTS.test(code) || !WORD.test(code)) return;
        sites.push(`${f}:${i + 1}`);
        if (!code.includes('governmentMatchName(')) bare.push(`${f}:${i + 1}: ${code.slice(0, 140)}`);
      });
    }
    expect(sites.length, 'anti-vacuity: the guard finds the classifiers it guards').toBeGreaterThanOrEqual(12);
    expect(bare).toEqual([]);
    // the conflicts generator tests a name VARIABLE (govFacName): the variable is the door's own output
    expect(readFileSync('src/generators/power/conflicts.js', 'utf8')).toMatch(/const govFacName = governmentMatchName\(/);
  });
});
