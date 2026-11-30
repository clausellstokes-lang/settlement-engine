/**
 * governmentMatchers127.test.js — CULTURE-TRUE 127, U6b (the thirteenth chair's ruling 127-11 (4) of 2026-11-30): THE
 * WORD MATCHERS ON A FACTION'S NAME READ A RENAMED GOVERNMENT AS ITS OLD NAME. Thirteen tests in the birth ask "is this
 * power the church's?" by the words of its name (`name.toLowerCase().includes('church')`, `includes('ecclesiast')`).
 * "Church Council" answered yes; its new name "Temple Council" holds no "church". Each now reads the name through
 * `data/governmentNameAliases.js :: governmentMatchName`, so the new names keep today's answers. THE THIRTEEN, BY MEANING:
 *   factionDynamics.js: `find()`'s name (the religious power found by 'religious' / 'church' / 'clergy'); the governing
 *     power's "theocratic" test ('church', 'ecclesiast'); the bloc's name (`isRel`)
 *   npcGenerator.js: the religious faction a cleric's card leans to
 *   historyGenerator.js: the religious faction the history names
 *   narrativeGenerator.js: the religious faction of the narrative; the "secular government" test
 *   power/stressFactions.js: the religious powers five stresses raise or weaken
 * The set is CLOSED: a new faction-name word test on 'church' or 'ecclesiast' anywhere in src that does not read the name
 * through the reader reds here (factionDynamics.js's findNonGov reads its name the same way: a fourteenth line, its keys
 * hold no word of the three names, so its answers are unchanged). MUTANT: one site's reader removed reds the scan.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { governmentMatchName } from '../../src/data/governmentNameAliases.js';

/** A faction-name word test on the old words, or the line that lower-cases a faction's name into `n` for such tests. */
const SITE_RE = /(faction[^;]*\.includes\('(church|ecclesiast)'\))|(const n = [^;]*f\.faction[^;]*toLowerCase\(\))/;
const EXPECTED = {
  'src/generators/factionDynamics.js': 5, // the four above, and findNonGov's name (its keys hold no word of the three names: answers unchanged)
  'src/generators/historyGenerator.js': 1,
  'src/generators/narrativeGenerator.js': 2,
  'src/generators/npcGenerator.js': 1,
  'src/generators/power/stressFactions.js': 5,
};

describe('127 U6b (4): the word matchers on a faction\'s name', () => {
  test('the reader: a renamed government reads as its old name; every other name as it stands', () => {
    expect(governmentMatchName('Temple Council').toLowerCase().includes('church')).toBe(true);
    expect(governmentMatchName('High Temple Council').toLowerCase().includes('church')).toBe(false); // as "Ecclesiastical Council" today
    expect(governmentMatchName('High Temple Council').toLowerCase().includes('ecclesiast')).toBe(true);
    expect(governmentMatchName('Council of Notables')).toBe('Council of Aldermen');
    expect(governmentMatchName('The Temple Union')).toBe('The Temple Union');
    expect(governmentMatchName('Church Council')).toBe('Church Council'); // a saved town's old name keeps its words
    expect(governmentMatchName(undefined)).toBe('');
  });

  test('every faction-name word test on the old words reads the name through the reader (the thirteen, and no other)', () => {
    /** @param {string} dir @returns {string[]} */
    const files = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.(js|jsx)$/.test(f) ? [p] : []; });
    /** @type {Record<string, number>} */ const sites = {}; const bare = [];
    for (const f of files('src')) {
      readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
        if (!SITE_RE.test(line)) return;
        sites[f] = (sites[f] || 0) + 1;
        if (!line.includes('governmentMatchName(')) bare.push(`${f}:${i + 1}`);
      });
    }
    expect(sites).toEqual(EXPECTED);
    expect(bare).toEqual([]);
  });
});
