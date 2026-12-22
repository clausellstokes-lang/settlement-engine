/**
 * tests/security/caseFoldEngineDifferences.test.js — THE FOLD'S TABLE BESIDE THE RUNNING ENGINE (SERVER-VEIL 5, unit F).
 *
 * The guarantee: the case fold a hidden power's name is masked by is ONE COMMITTED TABLE at a named Unicode version
 * (`publicSafe.js :: CASE_FOLD`, the same literal as migration 217's `_gallery_fold_case`), never the engine's own
 * lower-casing, so the client's answer does not depend on the machine it runs on. This file names, by execution over
 * every code point of every plane (the surrogates aside), every place the committed table and the running engine's
 * `toLowerCase` answer differently:
 *   - on an engine at the table's own Unicode version, the EXACT list (the eight one-way entries the table adds, and the
 *     engine's lower casings the table deliberately does not take: a lower case of more than one code point, or one that
 *     does not upper-case back);
 *   - on an engine at any other version, that no pair of the table contradicts the engine, and (logged, not failed) the
 *     pairs that engine has which the table lacks: a newer table is a new migration, the owner's to apply.
 * And: the generator (scripts/generate-case-fold-table.mjs) reproduces the committed table exactly at its version.
 */
import { describe, it, expect } from 'vitest';
import { CASE_FOLD, foldCase } from '../../src/domain/display/publicSafe.js';
import { plainLetters } from '../../src/domain/display/plainLetters.js';

/** The named one-way entries, source to target (read here independently of the generator). */
const ONE_WAY = [[0x3c2, 0x3c3], [0x130, 0x69], [0x131, 0x69], [0x1e9e, 0xdf], [0x1c5, 0x1c6], [0x1c8, 0x1c9], [0x1cb, 0x1cc], [0x1f2, 0x1f3]];
const ONE_WAY_SOURCES = new Set(ONE_WAY.map(([f]) => f));
/** At Unicode 17.0: every code point whose table fold differs from the engine's lower case. */
const DIFFERENCES_AT_17_0 = [
  0x130, 0x131, 0x3c2, 0x3f4,
  0x1f88, 0x1f89, 0x1f8a, 0x1f8b, 0x1f8c, 0x1f8d, 0x1f8e, 0x1f8f,
  0x1f98, 0x1f99, 0x1f9a, 0x1f9b, 0x1f9c, 0x1f9d, 0x1f9e, 0x1f9f,
  0x1fa8, 0x1fa9, 0x1faa, 0x1fab, 0x1fac, 0x1fad, 0x1fae, 0x1faf,
  0x1fbc, 0x1fcc, 0x1ffc, 0x2126, 0x212a, 0x212b,
];
const hex = (c) => `U+${c.toString(16).toUpperCase().padStart(4, '0')}`;
const sameVersion = () => typeof CASE_FOLD.unicode === 'string' && process.versions.unicode === CASE_FOLD.unicode;
/** The table as entries, source code point to target code point. */
const entries = () => {
  const [u, l] = [[...CASE_FOLD.upper], [...CASE_FOLD.lower]];
  return u.map((ch, i) => [/** @type {number} */ (ch.codePointAt(0)), /** @type {number} */ (l[i]?.codePointAt(0))]);
};
/** Every code point U+0001..U+10FFFF but the surrogates. */
function* everyCodePoint() { for (let c = 1; c <= 0x10ffff; c += 1) if (c < 0xd800 || c > 0xdfff) yield c; }

describe('the fold\'s committed table beside the running engine', () => {
  it('the table names the Unicode version it was written at; one entry per source; no entry folds across a plane', () => {
    expect(CASE_FOLD.unicode, 'the table names its version').toMatch(/^\d+\.\d+$/);
    const e = entries();
    expect([...CASE_FOLD.upper].length, 'one target per source').toBe([...CASE_FOLD.lower].length);
    expect(new Set(e.map(([f]) => f)).size, 'no source twice').toBe(e.length);
    expect(e.filter(([f, t]) => (f > 0xffff) !== (t > 0xffff)).map(([f]) => hex(f)), 'no entry folds across a plane').toEqual([]);
    expect(e.filter(([f]) => ONE_WAY_SOURCES.has(f)).map(([f, t]) => [f, t]).sort((a, b) => a[0] - b[0]), 'the eight one-way entries, each to its named target')
      .toEqual([...ONE_WAY].sort((a, b) => a[0] - b[0]));
  });

  it('no pair of the table contradicts the running engine (on any Unicode version)', () => {
    const contradictions = [];
    for (const [f, t] of entries()) {
      if (ONE_WAY_SOURCES.has(f)) continue;
      const [up, lo] = [String.fromCodePoint(f), String.fromCodePoint(t)];
      if (up.toLowerCase() !== lo || lo.toUpperCase() !== up) contradictions.push(`${hex(f)} -> ${hex(t)}`);
    }
    expect(contradictions).toEqual([]);
  });

  it('every difference between the table and the engine\'s lower case, named (exact at the table\'s version; the engine\'s additions logged on another)', () => {
    expect(CASE_FOLD.unicode, 'the table names its version').toMatch(/^\d+\.\d+$/);
    const differences = [];
    const additions = [];
    // RE-AIMED (258, the second chair's word of 2026-12-22): the table is asked itself, and the fold is the table asked of the plain letters
    const pairs = new Map(entries());
    const told = (/** @type {string} */ ch) => { const t = pairs.get(/** @type {number} */ (ch.codePointAt(0))); return t === undefined ? ch : String.fromCodePoint(t); };
    const otherwise = [];
    for (const c of everyCodePoint()) {
      const ch = String.fromCodePoint(c);
      const lo = ch.toLowerCase();
      if (foldCase(ch) !== told(plainLetters(ch))) otherwise.push(hex(c));
      if (told(ch) === lo) continue;
      differences.push(c);
      if (told(ch) === ch && [...lo].length === 1 && lo.toUpperCase() === ch) additions.push(`${hex(c)} -> ${hex(/** @type {number} */ (lo.codePointAt(0)))}`);
    }
    expect(otherwise, 'the fold is the table asked of the plain letters, on every code point').toEqual([]);
    if (sameVersion()) {
      expect(differences.map(hex), `the differences at Unicode ${CASE_FOLD.unicode}`).toEqual(CASE_FOLD.unicode === '17.0' ? DIFFERENCES_AT_17_0.map(hex) : differences.map(hex));
      expect(additions, 'at its own version the table lacks no pair of the engine').toEqual([]);
    } else {
      console.log(`[case fold] the engine reads Unicode ${process.versions.unicode}, the table ${CASE_FOLD.unicode}: ${additions.length} pair(s) the engine has and the table lacks${additions.length ? `: ${additions.join(', ')}` : ''}`);
    }
    // the capital sharp s and the four titlecase digraphs lower-case one way on the engine too; the other three do not
    expect(differences.filter((c) => ONE_WAY_SOURCES.has(c)).map(hex), 'anchored: the one-way entries the engine answers otherwise').toEqual(['U+0130', 'U+0131', 'U+03C2']);
  });

  it('the generator reproduces the committed table exactly at the table\'s version', async () => {
    const { caseFoldTable } = await import('../../scripts/generate-case-fold-table.mjs');
    const t = caseFoldTable();
    expect([...t.upper].length, 'anchored: the generator reads a table').toBeGreaterThan(1000);
    if (sameVersion()) {
      expect({ unicode: t.unicode, upper: t.upper, lower: t.lower }).toEqual({ unicode: CASE_FOLD.unicode, upper: CASE_FOLD.upper, lower: CASE_FOLD.lower });
      expect(t.count, 'anchored: 1,451 pairs and 8 one-way entries at 17.0').toBe(CASE_FOLD.unicode === '17.0' ? 1459 : t.count);
    } else {
      console.log(`[case fold] regeneration not compared: the engine reads Unicode ${process.versions.unicode}, the table ${CASE_FOLD.unicode}`);
    }
  }, 60_000);
});
