/**
 * storedTitleHonorific127.test.js — CULTURE-TRUE 127 (the thirteenth chair's rulings 127-17 (6) and 127-18 of 2026-11-30,
 * reader 127's F5 and its addendum): THE HONORIFIC FOLLOWS THE STORED TITLE, AND NO READER PASSES A GENDER.
 *   (1) A SAVED TOWN: a card born before 127 stores its face's own word ("the dean"); it prints the honorific it printed
 *       before 127 ("Dean"), never the new one beside the old title ("Senior Priest" over "the dean": 37 of reader 127's
 *       60 saved towns). The stored word holds no sex, so a gendered pick of the old pool prints its sex-free word. A 127
 *       birth (the mint form) prints the new words. Read by all three readers: `cardHonorificOf`, `keeperHonorificOf` (the
 *       seat keeper) and patronage's face (`styledTitleOf` with the sex from the stored title).
 *   (2) THE GUARD: no reader of a card (src outside the generators, which MINT the holder's form by sex at birth) passes a
 *       gender to a title or honorific function; the sex reaches them only through `honorificSexOf` (the stored title).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { cardHonorificOf } from '../../src/domain/people/cardDoor.js';
import { savedFaceHonorific, styledTitleOf } from '../../src/data/faceHonorifics.js';
import { honorificSexOf } from '../../src/data/holderTitleForms.js';

/** A card of a face, as a town saved before 127 stores it (title = the face) or as 127 births it (the mint form). */
const card = (/** @type {string} */ face, /** @type {string} */ title, /** @type {string} */ gender, id = 'npc_x') => ({ id, name: 'Ayla Varn', title, role: title, gender, institution: { kind: 'house', title: face, name: 'House', key: 'House' } });
const SAVED = /** @type {const} */ ([['the dean', ['Dean']], ['the bishop', ['Bishop', 'Lord Bishop']], ['the hospitaller', ['Hospitaller']],
  ['the reeve', ['Reeve']], ['the granary reeve', ['Granary Reeve', 'Granger']], ['the peat-reeve', ['Peat-Reeve', 'Reeve']]]);

describe('127-17 (6): a saved town\'s old title prints its old honorific; a 127 birth prints the new', () => {
  test('every face whose word 127 changed: the stored face word gives a pre-127 honorific, for either sex, on both pages', () => {
    for (const [face, old] of SAVED) for (const gender of ['female', 'male', undefined]) for (const id of ['npc_a', 'npc_b', 'npc_c', 'npc_d']) {
      const h = cardHonorificOf(card(face, face, /** @type {any} */ (gender), id), {});
      expect(old, `${face} (${gender}, ${id}): ${h}`).toContain(h);
    }
    expect(cardHonorificOf(card('the dean', 'the dean', 'female'), {})).toBe('Dean'); // the chair's own case: a woman's "the dean"
  });
  test('a 127 birth: the mint form gives the new honorific', () => {
    expect(cardHonorificOf(card('the dean', 'the senior priestess', 'female'), {})).toBe('Senior Priestess');
    expect(cardHonorificOf(card('the reeve', 'the overseer', 'male'), {})).toBe('Overseer');
    expect(savedFaceHonorific('the dean', 'the senior priest', 'x')).toBeNull();
    expect(savedFaceHonorific('the midwife', 'the midwife', 'x')).toBeNull(); // a face 127 did not re-word keeps its own pool
  });
  test('patronage\'s face: the title styled by the stored title\'s sex (a saved woman dean stays "the dean"; a woman lord "the lady")', () => {
    const dean = card('the dean', 'the dean', 'female');
    expect(styledTitleOf(dean.title, honorificSexOf(dean))).toBe('the dean');
    const lady = card('the lord', 'the lady', 'female');
    expect(styledTitleOf(lady.title, honorificSexOf(lady))).toBe('the lady');
  });
});

describe('127-18: THE GUARD: no reader passes a gender to a title or honorific function', () => {
  test('outside the generators (the mint), every call reads the sex through the stored title', () => {
    const FN = /\b(?:honorificOfTitle|styledTitleOf|titleForHolder|savedFaceHonorific)\(/g;
    /** @param {string} dir @returns {string[]} */
    const files = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.(js|jsx)$/.test(f) ? [p] : []; });
    const bad = []; let calls = 0;
    for (const f of files('src')) {
      if (f.startsWith(join('src', 'generators'))) continue; // the mint: a birth writes the holder's form by sex (the stored title)
      if (f === join('src', 'domain', 'townEdit', 'addPerson.js')) continue; // the mint too: a person the maker adds is born there (`titleForHolder` once, as the birth's own writers)
      if (f === join('src', 'data', 'faceHonorifics.js') || f === join('src', 'data', 'holderTitleForms.js')) continue; // the functions themselves
      const src = readFileSync(f, 'utf8');
      // 127-21 (2c): a variable bound from a gender (`const g = c.gender`) counts as the gender itself
      const bound = [...src.matchAll(/(?:const|let|var)\s+([\w$]+)\s*=\s*[^;\n]*\.gender\b/g)].map((m) => m[1]);
      // 127-25 F5 (GG1b): a destructured alias of a gender (`const { gender: holderSex } = c`) counts as the gender itself
      bound.push(...[...src.matchAll(/(?:const|let|var)\s*\{[^}]*\bgender\s*:\s*([\w$]+)[^}]*\}\s*=/g)].map((m) => m[1]));
      const GENDER = new RegExp(`\\b(?:${['gender', ...bound].join('|')})\\b`);
      for (const m of src.matchAll(FN)) {
        if (/function\s+$/.test(src.slice(Math.max(0, (m.index ?? 0) - 9), m.index))) continue; // the definition itself
        let depth = 0; let i = (m.index ?? 0) + m[0].length - 1; const start = i;
        for (; i < src.length; i += 1) { if (src[i] === '(') depth += 1; else if (src[i] === ')' && --depth === 0) break; }
        const args = src.slice(start, i + 1); calls += 1;
        if (GENDER.test(args)) bad.push(`${f}: ${src.slice(m.index, i + 1).replace(/\s+/g, ' ').slice(0, 140)}`);
      }
    }
    expect(calls, 'anti-vacuity: the readers\' calls are seen').toBeGreaterThanOrEqual(5);
    expect(bad).toEqual([]);
  });
});

describe('127-24: THE SEX DOOR IS READ ONLY BY THE HONORIFIC\'S OWN READERS', () => {
  test('`honorificSexOf` is called by the three honorific readers alone (its fallback reads `gender` for the faces 127 does not table)', () => {
    // 127-24 (the fourteenth chair, 2026-12-01): 127-21's officeFormOf printed an OFFICE through honorificSexOf, whose fallback reads a
    // person's `gender` (a players' card carries none). The fallback is 127-15 (s1)'s named list of the old gendered pools (an
    // HONORIFIC); no other reader, an office's or a title's, may reach it. Each caller with its reason; any other call reds.
    const ALLOWED = Object.freeze({
      [join('src', 'domain', 'people', 'cardDoor.js')]: 1, // cardHonorificOf: the card's honorific (127-14)
      [join('src', 'domain', 'people', 'seatKeeper.js')]: 1, // keeperHonorificOf: the keeper's honorific (127-14)
      [join('src', 'domain', 'people', 'patronage.js')]: 1, // the patron's styled title (127-18), the honorific pool's sex
    });
    /** @param {string} dir @returns {string[]} */
    const files = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.(js|jsx)$/.test(f) ? [p] : []; });
    /** @type {Record<string, number>} */ const seen = {};
    for (const f of files('src')) {
      const src = readFileSync(f, 'utf8');
      const n = [...src.matchAll(/\bhonorificSexOf\(/g)].filter((m) => !/function\s+$/.test(src.slice(Math.max(0, (m.index ?? 0) - 9), m.index))).length;
      if (n) seen[f] = n;
    }
    expect(seen).toEqual(ALLOWED);
  });
});

describe('127-31 F3: EVERY READ OF A PERSON\'S `gender` OUTSIDE THE MINT IS ONE OF A CLOSED LIST (shrink-only)', () => {
  test('no file outside src/generators names `gender` in code more often than listed: a new reader in any shape reds', () => {
    // READER 127's FINAL 3 F3: the call guards above see named spellings (a call's arguments, a bound or destructured alias);
    // S1b c['gender'], S2b a helper returning x.gender, S3b two hops and S4 the Connection row deriving her form at print
    // stepped around them. Every one names `gender` in a file's CODE (comments blanked; a string key counts), so a count per
    // file closes the class: the list is today's (127-31), each the line's own reader (the honorific's fallback, the pronouns,
    // the PDF's and the people's sex words, the veil's key list, the entry walker's), and may only shrink.
    const LISTED = Object.freeze({
      [join('src', 'data', 'faceHonorifics.js')]: 5,
      [join('src', 'data', 'holderTitleForms.js')]: 4,
      [join('src', 'data', 'people', 'personMention.js')]: 8,
      // the veil's key list, moved out of galleryVeil.js into its own leaf by b077d8c031 (2026-12-23)
      [join('src', 'domain', 'display', 'cardKinds.js')]: 1,
      // RULING 127-42 (the fourteenth chair, 2026-12-02; vetoable, on the owner's list; JOIN B, JB-9 (1b)): 124d's K12-S3
      // `withLaterMentions` hands the record's cards ({ name, gender, role }) to `personMention.js :: secondMentions` for the
      // PRONOUN of a later mention, the same use as personMention.js's own listed reads; no title or honorific is formed from
      // it. Found only at the join (this test is not on 124d's tree).
      [join('src', 'domain', 'factionRename.js')]: 2,
      [join('src', 'domain', 'npc', 'npcOps.js')]: 5,
      [join('src', 'domain', 'prose', 'entryGround.js')]: 1,
      [join('src', 'domain', 'prose', 'entryWalker.js')]: 13,
      [join('src', 'pdf', 'lib', 'viewModel.js')]: 2,
      [join('src', 'pdf', 'sections', 'NPCQuickRef.jsx')]: 3, // 3 -> 4, 2 -> 3, and 4 -> 3 on 2026-12-26 (one read left with the new print): the title in the culture's words (`titleShownIn`)
      [join('src', 'pdf', 'sections', 'NotableNPCs.jsx')]: 4, // RE-AIMED 2026-12-26: 3 -> 4, the new print asks whether a person has any fact to set (race, sex, temperament); it forms no title
      [join('src', 'pdf', 'sections', 'Relationships.jsx')]: 1, // RE-AIMED 2026-12-26: the title in the culture's words, handed to `titleShownIn` (the new print, 2026-12-26)
      // 2026-12-22, the program's builds since: each new reader with what it reads it for
      [join('src', 'components', 'new', 'npcComponents.jsx')]: 2, // the title in the culture's words, handed to `titleShownIn`
      [join('src', 'components', 'new', 'tabs', 'relationshipsView.js')]: 1, // the title in the culture's words, handed to `titleShownIn`
      [join('src', 'domain', 'display', 'churchLinesElsewhere.js')]: 2, // `titleShownIn` itself, the one door for a title in the culture's words
      [join('src', 'domain', 'people', 'linesThatFit.js')]: 2, // 2026-12-26: a woman is dealt no beard; and the title in the culture's words, handed to `titleShownIn`
      [join('src', 'domain', 'people', 'patronage.js')]: 1, // the title in the culture's words, handed to `titleShownIn`
      [join('src', 'domain', 'seat', 'changeOfRuler.js')]: 1, // the kin who follows a ruler, for the line's word (son, daughter)
      [join('src', 'domain', 'seat', 'seatRead.js')]: 1, // the seat's `sex`, for the ruler's own title
      [join('src', 'domain', 'seat', 'titleAsHeld.js')]: 1, // 2026-12-25: the seat's own title, as the one who sits in it bears it (625a1c4eb4)
      [join('src', 'domain', 'summary', 'tonightSheet.js')]: 1, // the title in the culture's words, handed to `titleShownIn`
      [join('src', 'domain', 'townEdit', 'addPerson.js')]: 1, // the mint of a person the maker adds, as a birth writes the holder's form
      [join('src', 'domain', 'townEdit', 'governmentChoose.js')]: 1, // the seat's `sex`, for the ruler's own title
      [join('src', 'domain', 'townEdit', 'typedWords.js')]: 2, // the name's maker: a given name of the person's list
      [join('src', 'domain', 'traditions', 'traditionDescription.js')]: 5, // the title in the culture's words, handed to `titleShownIn`
      [join('src', 'domain', 'voices', 'bonds.js')]: 8, // kin words (brother, sister) by the pair
      [join('src', 'domain', 'voices', 'voicePlan.js')]: 1, // the title in the culture's words, handed to `titleShownIn`
      [join('src', 'foundry', 'journalPages.js')]: 1, // the title in the culture's words, handed to `titleShownIn`
      [join('src', 'utils', 'generateCampaignPDF.js')]: 1, // the title in the culture's words, handed to `titleShownIn`
    });
/** a source file's code with its comments blanked (strings and regex literals kept) */
const codeOf = (/** @type {string} */ src) => { let out = ''; let i = 0; const n = src.length; while (i < n) { const c = src[i], d = src[i + 1];
  if (c === '/' && d === '/') { const j = src.indexOf('\n', i); i = j < 0 ? n : j; continue; }
  if (c === '/' && d === '*') { const j = src.indexOf('*/', i + 2); const k = j < 0 ? n : j + 2; out += src.slice(i, k).replace(/[^\n]/g, ' '); i = k; continue; }
  if (c === '"' || c === "'" || c === '`') { let j = i + 1; while (j < n && src[j] !== c) { if (src[j] === '\\') j++; j++; } out += src.slice(i, j + 1); i = j + 1; continue; }
  out += c; i++; } return out; };
    /** @param {string} dir @returns {string[]} */
    const files = (dir) => readdirSync(dir).flatMap((f) => { const q = join(dir, f); return statSync(q).isDirectory() ? files(q) : /\.(js|jsx)$/.test(f) ? [q] : []; });
    /** @type {Record<string, number>} */ const found = {};
    for (const f of files('src')) {
      if (f.startsWith(join('src', 'generators'))) continue; // the mint: a birth writes the holder's form by sex
      const n = (codeOf(readFileSync(f, 'utf8')).match(/\bgender\b/g) || []).length;
      if (n) found[f] = n;
    }
    expect(Object.keys(found).length, 'anti-vacuity: the line\'s readers are seen').toBeGreaterThanOrEqual(5);
    expect(Object.entries(found).filter(([f, n]) => n > (LISTED[f] ?? 0)).map(([f, n]) => `${f}: ${n} (listed ${LISTED[f] ?? 0})`), 'a NEW read of gender').toEqual([]);
    expect(Object.entries(LISTED).filter(([f, n]) => (found[f] ?? 0) !== n).map(([f, n]) => `${f}: listed ${n}, found ${found[f] ?? 0}`), 'a listed count the code no longer holds (shrink it)').toEqual([]);
  });
});

