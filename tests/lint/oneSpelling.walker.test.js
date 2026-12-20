// SPELLING 4, (S4): THE CASE OF THE ONE SPELLING (the owner's word of about 17:00 UTC on 2026-12-19; the chair's
// rulings Z-31 point 11, Z-32, Z-33; SPELLING 1's plan (vii)). The walk is `oneSpelling.scan.mjs` beside this file.
// Every American form a person could read in `src/` stands only with its row in `oneSpelling.register.json`, which
// only shrinks: a cured string leaves it, and no new string joins it but by the rule of growth below. Each row names
// its keeper.
// THE REGISTER'S RULE OF GROWTH (the chair's ruling A (iii) of the seating of SPELLING 5, 2026-12-20): a row joins only
// as a key of a frozen table from a stored name to its printed form, only under the keeper "stored-or-matched", and
// only on the chair's word, named in the commit's message; every other row only leaves.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REGISTER_REL, TABLE_REL, hitsOf, outOfReach, walkKeys } from './oneSpelling.scan.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const register = JSON.parse(readFileSync(join(ROOT, REGISTER_REL), 'utf8'));
const forms = JSON.parse(readFileSync(join(ROOT, TABLE_REL), 'utf8')).forms;

/** @returns {Map<string, number>} */
const banked = () => {
  const m = new Map();
  for (const [file, rows] of Object.entries(register.rows)) for (const [word, hash, count] of rows) m.set(`${file}\t${word}\t${hash}`, count);
  return m;
};

/** What the walk finds beyond the register, and what the register holds beyond the walk. */
const compare = (/** @type {Map<string, number>} */ found, /** @type {Map<string, number>} */ bank) => ({
  unbanked: [...found].filter(([k, n]) => (bank.get(k) || 0) < n).map(([k]) => k),
  stale: [...bank].filter(([k, n]) => (found.get(k) || 0) < n).map(([k]) => k),
});

describe('THE ONE SPELLING: British in every word a person reads, the -ize ending kept', () => {
  const found = walkKeys(ROOT);
  const bank = banked();

  it('⛔ every American form in the walk has its row (a new one is written British, or brought to the chair)', () => {
    expect(compare(found, bank).unbanked).toEqual([]);
  });

  it('⛔ no stale row: a cured string leaves the register (shrink-only)', () => {
    expect(compare(found, bank).stale).toEqual([]);
  });

  it('every row names a keeper the register defines', () => {
    const bad = Object.entries(register.rows).flatMap(([f, rows]) => rows.filter((r) => !Object.hasOwn(register.keepers, r[3])).map((r) => `${f} ${r[0]}`));
    expect(bad).toEqual([]);
  });

  it('the table keeps the -ize ending: no form turns -ize into -ise', () => {
    expect(Object.entries(forms).filter(([a, b]) => /iz(e|es|ed|ing|ation)$/.test(a) && /is(e|es|ed|ing|ation)$/.test(b))).toEqual([]);
  });

  it('THE PLANT, run in memory: a new American line is red, and a key, a joined word and CSS stay out of reach', () => {
    const src = "const a = 'The colorful honor of the harbor';\nconst k = 'color';\nconst j = 'lk-color-row';\nconst c = 'border-color: red;';\n";
    const hits = hitsOf(src, 'src/planted.js', forms);
    expect(hits.length).toBeGreaterThanOrEqual(2);
    expect(hits.map((h) => h.word).sort()).toEqual(['colorful', 'harbor', 'honor'].filter((w) => Object.hasOwn(forms, w)).sort());
    const planted = new Map(found);
    for (const h of hits) planted.set(`src/planted.js\t${h.word}\t${h.hash}`, 1);
    expect(compare(planted, bank).unbanked.length).toBe(hits.length);
    expect(outOfReach('color')).toBe(true);
    expect(outOfReach('lk-color-row')).toBe(true);
    expect(outOfReach('border-color: red;')).toBe(true);
  });
});
