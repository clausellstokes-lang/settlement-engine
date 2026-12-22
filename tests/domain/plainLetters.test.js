/** tests/domain/plainLetters.test.js: a name with accents and its plain letters compare as one, sign for sign (domain/display/plainLetters.js). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PLAIN_LETTERS, oneLetter, plainLetters } from '../../src/domain/display/plainLetters.js';

const NAMED = { '\u00d0': 'D', '\u00f0': 'd', '\u0110': 'D', '\u0111': 'd', '\u00d8': 'O', '\u00f8': 'o', '\u0141': 'L', '\u0142': 'l', '\u0126': 'H', '\u0127': 'h', '\u0166': 'T', '\u0167': 't', '\u0131': 'i' };

describe('the plain letters', () => {
  it('the table is every letter that is one plain letter and its marks, and the named ones, one sign for one', () => {
    const { marked, plain } = PLAIN_LETTERS;
    expect(marked.length).toBe(plain.length);
    expect([...marked].length).toBe(marked.length);
    const want = new Map(Object.entries(NAMED));
    for (let c = 0x80; c <= 0xffff; c += 1) {
      if (c >= 0xd800 && c <= 0xdfff) continue;
      const d = String.fromCodePoint(c).normalize('NFD');
      if (/^[A-Za-z]\p{M}+$/u.test(d)) want.set(String.fromCodePoint(c), d[0]);
    }
    expect(Object.fromEntries([...marked].map((m, i) => [m, plain[i]]))).toEqual(Object.fromEntries(want));
  });

  it('migration 258 holds the same table, letter for letter', () => {
    const sql = readFileSync(join(process.cwd(), 'supabase', 'migrations', '258_names_with_their_marks.sql'), 'utf8');
    const region = sql.slice(sql.indexOf('-- <plain-letters-table>'), sql.indexOf('-- </plain-letters-table>'));
    const [marked, plain, ...more] = [...region.matchAll(/'([^']*)'/g)].map((m) => m[1]);
    expect({ marked, plain, more }).toEqual({ ...PLAIN_LETTERS, more: [] });
  });

  it('names read as their plain letters at the same places; a letter without a single plain one stays', () => {
    for (const [name, read] of [['Bj\u00f6rn', 'Bjorn'], ['Gudr\u00fan', 'Gudrun'], ['Shir\u014d', 'Shiro'], ['al-Tam\u012bm\u012b', 'al-Tamimi'], ['Milo\u0161', 'Milos'], ['BJ\u00d6RN', 'BJORN'], ['\u00de\u00f3rr \u00c6gir \u00df \u0153', '\u00deorr \u00c6gir \u00df \u0153'], ['Bjorn', 'Bjorn']]) {
      expect(plainLetters(name)).toBe(read);
      expect(plainLetters(name)).toHaveLength(name.length);
    }
    expect(plainLetters(oneLetter('Bjo\u0308rn'))).toBe('Bjorn');
    expect(oneLetter('Bj\u00f6rn')).toBe('Bj\u00f6rn');
  });
});
