/**
 * cultureTrueFallbacks.test.js — POINT 127, CULTURE-TRUE TITLES, ARM A: THE FALLBACK TABLES SCANNED (no render).
 *
 * The thirteenth chair's ruling 127-2 (2026-11-30) on TABLE-127.md (docs/chair/2026-11-30/culture-titles/): where a town's
 * culture gives no word of its own, the page falls back to a culture-blind table, and that table must print no word of one
 * living faith or one nation (tests/helpers/cultureTrueWords.js :: FROZEN_WORD_RE; the owner's "setting agnostic",
 * 2026-11-30). The census measured the old fallbacks on C 900 + V 900: a Christian or English word on 98.8% / 95.9% of the
 * owner's pages. The cultures' own rows (FACE_HONORIFICS_BY_CULTURE, CULTURE_OFFICE_TITLES) are never scanned: they stand.
 *
 * THE TABLES (each arm below names its row of the ruling):
 *   1. every base honorific pool (faceHonorifics.js :: FACE_HONORIFICS; A1–A3, A5, A7, A9, D1, D2), and a priest's pool
 *      holds no Father/Mother (A1, A2);
 *   2. every registry face whose own words are frozen has a holder's form for each sex, and the form is clean (Q-F, the
 *      mint form: data/holderTitleForms.js; `card.institution.title` keeps the face, the key every matcher reads);
 *   3. every catalogue house whose name is frozen prints through the display seam to a clean label (B2–B4, D3), and every
 *      label the seam prints is clean;
 *   4. the Faith tab's lines over every house mix and state (faithReading.js; B1, C1), and the invitation line;
 *   5. the government and income names (Q3): every engine government name and both tithe rows print clean through their
 *      seams, and the seams pass a name they do not know through unchanged (a DM's own words are never reworded).
 *
 * The SHRINK-ONLY allowance (127b, the office words U12 decides; the ruling 127-1 item 2): `the doge`'s pool. Each entry is
 * named, and a test reds when an entry is no longer needed, so the list only shrinks.
 */
import { describe, expect, test } from 'vitest';
import { FACE_HONORIFICS } from '../../src/data/faceHonorifics.js';
import { HOLDER_TITLE_FORMS, titleForHolder } from '../../src/data/holderTitleForms.js';
import { institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import { GOVERNMENT_FAMILY } from '../../src/data/cultureOfficeTitles.js';
import { INSTITUTION_DISPLAY_NAMES, institutionHouseLabel } from '../../src/domain/display/institutionDisplayName.js';
import { FAITH_YOURS_LINE, faithLinesOf, faithReadingOf } from '../../src/domain/dossier/faithReading.js';
import { FROZEN_WORD_RE, PRIEST_KIN_RE, frozenWordsIn } from '../helpers/cultureTrueWords.js';

/** 127b's (U12's) pools, allowed until U12 decides them. SHRINK-ONLY: a stale entry reds below. */
const ALLOWED_127B_POOLS = Object.freeze(['the doge']);

/** @param {unknown} h a pool form @returns {string[]} */
const formsOf = (h) => (typeof h === 'string' ? [h] : h && typeof h === 'object' ? [/** @type {any} */ (h).male, /** @type {any} */ (h).female] : []);

describe('127 arm A (1): no base honorific pool prints a frozen word', () => {
  test('every form of every base pool is clean (the 127b allowance excepted)', () => {
    const leaks = [];
    for (const [title, pool] of Object.entries(FACE_HONORIFICS)) {
      if (ALLOWED_127B_POOLS.includes(title)) continue;
      for (const f of pool.flatMap(formsOf)) if (FROZEN_WORD_RE.test(f)) leaks.push(`${title}: ${f}`);
    }
    expect(leaks).toEqual([]);
  });
  test('a priest\'s pool holds no Father or Mother (A1, A2)', () => {
    const kin = ['the priest', 'the elder priest'].flatMap((t) => (FACE_HONORIFICS[t] || []).flatMap(formsOf).filter((f) => PRIEST_KIN_RE.test(f)).map((f) => `${t}: ${f}`));
    expect(kin).toEqual([]);
  });
  test('the 127b allowance is still needed (shrink-only: an entry U12 has cleaned is removed here)', () => {
    for (const title of ALLOWED_127B_POOLS) expect((FACE_HONORIFICS[title] || []).flatMap(formsOf).some((f) => FROZEN_WORD_RE.test(f))).toBe(true);
  });
});

describe('127 arm A (2): every frozen face prints a clean holder\'s form (Q-F, the mint form)', () => {
  const frozenFaces = Object.keys(FACE_HONORIFICS).filter((t) => FROZEN_WORD_RE.test(t) && !ALLOWED_127B_POOLS.includes(t));
  test('the frozen faces are the six the ruling names (the reading is derived, so a new frozen face reds here)', () => {
    expect(frozenFaces.sort()).toEqual(['the bishop', 'the dean', 'the granary reeve', 'the hospitaller', 'the peat-reeve', 'the reeve']);
  });
  for (const face of frozenFaces) {
    test(`${face}: a man's form and a woman's form, each clean`, () => {
      for (const sex of ['male', 'female']) {
        const shown = titleForHolder(face, sex);
        expect(shown, `${face} for a ${sex} holder`).not.toBe(face);
        expect(frozenWordsIn(shown), `${face} -> ${shown}`).toEqual([]);
      }
      expect(Object.hasOwn(HOLDER_TITLE_FORMS, face)).toBe(true);
    });
  }
});

describe('127 arm A (3): every catalogue house with a frozen name prints a clean label', () => {
  const names = new Set();
  for (const tier of Object.values(institutionalCatalog)) for (const shelf of Object.values(tier)) for (const n of Object.keys(shelf)) names.add(n);
  const frozen = [...names].filter((n) => FROZEN_WORD_RE.test(n));
  test('the catalogue still holds frozen KEYS (anti-vacuity: the seam has work)', () => {
    expect(frozen.length).toBeGreaterThanOrEqual(10);
  });
  test('each prints through the house label clean', () => {
    expect(frozen.map((n) => [n, institutionHouseLabel(n)]).filter(([, l]) => FROZEN_WORD_RE.test(l))).toEqual([]);
  });
  test('every label the seam maps to is clean', () => {
    expect(Object.values(INSTITUTION_DISPLAY_NAMES).filter((l) => FROZEN_WORD_RE.test(l))).toEqual([]);
  });
});

describe('127 arm A (4): the Faith tab prints no frozen word, in every house mix and state', () => {
  const MIXES = [
    ['Parish church'], ['Parish churches (2-5)'], ['Parish churches (10-30)', 'Monastery or friary'],
    ['Cathedral (10,000+ only)', 'Parish churches (10-30)', 'Multiple monasteries'],
    ['Great cathedral', 'Parish churches (50-100+)', 'Major monasteries (5-10)'],
    ['Access to parish church'], ['Wayside shrine'], [],
  ];
  const lines = [];
  for (const mix of MIXES) {
    const base = faithReadingOf({ institutions: mix.map((name) => ({ name, category: 'Religious' })), tier: 'town', config: { priorityReligion: 50 } });
    for (const variant of [{}, { roadBarred: true }, { quarantined: true }, { religiousFaction: { name: 'Religious Authorities', power: 20, governs: false } }]) {
      lines.push(...faithLinesOf({ ...base, ...variant }, { tierNoun: 'town' }));
    }
  }
  test('anti-vacuity: the mixes reach a house line, the access line and the quiet line', () => {
    expect(lines.some((l) => /keep the faith/.test(l))).toBe(true);
    expect(lines.some((l) => /next village/.test(l))).toBe(true);
    expect(lines.some((l) => /People here worship/.test(l))).toBe(true);
  });
  test('no line holds a frozen word', () => {
    expect([...new Set(lines)].filter((l) => FROZEN_WORD_RE.test(l))).toEqual([]);
  });
  test('the invitation line is clean (C1)', () => {
    expect(frozenWordsIn(FAITH_YOURS_LINE)).toEqual([]);
  });
});

describe('127 arm A (5): the government and income names print clean through their seams (Q3)', () => {
  // RE-POINTED BY RULING (the thirteenth chair's 127-5 and 127-7, option (g1), 2026-11-30): the government names are not a
  // display seam but a BIRTH rename with read aliases (data/governmentNameAliases.js). Red at its base: GOVERNMENT_FAMILY
  // held the three frozen names, and no alias table stood.
  test('every engine government name is clean (the birth writes the plain name), each old name resolves to a clean one, and an unknown name passes unchanged', async () => {
    const seam = await import('../../src/data/governmentNameAliases.js').catch(() => null);
    expect(seam, 'data/governmentNameAliases.js exists').not.toBeNull();
    const frozen = Object.keys(GOVERNMENT_FAMILY).filter((g) => FROZEN_WORD_RE.test(g) && !/Reeve/.test(g)); // 'Elected Reeve': 127b's
    expect(frozen.sort()).toEqual([]);
    expect(['Church Council', 'Council of Aldermen', 'Ecclesiastical Council'].map((g) => seam.currentGovernmentName(g)).filter((l) => FROZEN_WORD_RE.test(l))).toEqual([]);
    expect(seam.currentGovernmentName('Stormwatch Assembly')).toBe('Stormwatch Assembly');
  });
  test('both tithe rows print a clean label, and an unknown row passes unchanged', async () => {
    const seam = await import('../../src/domain/display/incomeDisplayName.js').catch(() => null);
    expect(seam, 'domain/display/incomeDisplayName.js exists').not.toBeNull();
    expect(['Church Tithes', 'Church Tithes & Rents'].map((s) => seam.incomeDisplayName(s)).filter((l) => FROZEN_WORD_RE.test(l))).toEqual([]);
    expect(seam.incomeDisplayName('Gate Tolls')).toBe('Gate tolls'); // RE-AIMED, sheet 6 row 575
  });
});
