/**
 * faceHonorificsGender.test.js — POWERS-9 (ROUND-3-CUT-INCREMENT pf#250 "Alewife" on Lorcan Hayes, a man; pf#288; the
 * chair's row of 2026-11-13: "Madam" and "Goodwife" printed for MALE cards on the NPC card): A TITLE THAT IS A GENDERED
 * TRADE WORD FOLLOWS THE PERSON. data/faceHonorifics.js :: FACE_HONORIFICS held "Alewife" and "Madam" as plain words, read
 * for every card whatever its gender (honorificOfTitle, through domain/people/cardDoor.js and seatKeeper.js). They are
 * gendered forms now ({ male, female }); a man reads "Brewster", "Goodman", "Master".
 */
import { describe, expect, it } from 'vitest';
import { FACE_HONORIFICS, FACE_HONORIFICS_BY_CULTURE, FACE_HONORIFICS_INLAND, honorificOfTitle } from '../../src/data/faceHonorifics.js';
import { cardHonorificOf } from '../../src/domain/people/cardDoor.js';
import { SEX_NOT_IN_HAND } from '../../src/data/holderTitleForms.js';

const WOMANS = /^(Alewife|Midwife|Goodwife|Madam|Mistress|Dame|Lady)$/;

describe('POWERS-9 · a gendered trade word follows the person', () => {
  it('no man is styled with a woman\'s word, on any seed', () => {
    const bad = [];
    for (const title of Object.keys(FACE_HONORIFICS)) {
      for (let i = 0; i < 40; i += 1) {
        const h = honorificOfTitle(title, 'male', `seed-${i}::${title}`);
        if (WOMANS.test(String(h || ''))) bad.push(`${title} -> ${h}`);
      }
    }
    expect([...new Set(bad)]).toEqual([]);
  });
  it('THE GUARD: a woman keeps her word (the alewife, the midwife, the madam)', () => {
    const seen = (title) => new Set(Array.from({ length: 40 }, (_, i) => honorificOfTitle(title, 'female', `seed-${i}::${title}`)));
    expect(seen('the alewife').has('Alewife')).toBe(true);
    expect(seen('the midwife').has('Midwife')).toBe(true);
    expect(seen('the madam')).toEqual(new Set(['Madam']));
    expect(seen('the district madam')).toEqual(new Set(['Madam']));
  });
});

/**
 * AR-17 (the fifteenth chair's ruling of 2026-12-04; it ends 127-15 (3)'s deferral for the PLAYERS' PRINT): where the card in
 * hand carries no sex (a players' card: the projection gives it none; `holderTitleForms.js :: SEX_NOT_IN_HAND`), the print never defaults to the man's half (nor
 * to the woman's). It prints the title's sex-neutral form where the pool holds one, else nothing; the owner's print, which
 * always holds the sex, is as before.
 */
describe('AR-17 · no sex in hand: never a gendered half', () => {
  const pools = [['registry', FACE_HONORIFICS, {}], ['inland', FACE_HONORIFICS_INLAND || {}, { coastal: false }],
    ...Object.entries(FACE_HONORIFICS_BY_CULTURE).map(([culture, pool]) => [culture, pool, { culture }])];
  it('every gendered pool, 40 seeds: the sexless print is one of the pool\'s neutral forms, or nothing', () => {
    const bad = [];
    let gendered = 0;
    for (const [where, pool, place] of pools) {
      for (const [title, forms] of Object.entries(pool)) {
        const halves = new Set(forms.flatMap((h) => (typeof h === 'string' || h.male === h.female ? [] : [h.male, h.female])));
        const neutral = new Set(forms.flatMap((h) => (typeof h === 'string' ? [h] : h.male === h.female ? [h.male] : [])));
        for (let i = 0; i < 40; i += 1) {
          const seed = `seed-${i}::${title}`;
          const sexless = honorificOfTitle(title, SEX_NOT_IN_HAND, seed, place);
          if (halves.has(honorificOfTitle(title, 'male', seed, place)) && halves.has(honorificOfTitle(title, 'female', seed, place))) gendered += 1;
          // a neutral form of the pool, or nothing where the pool holds none
          if (!(neutral.has(sexless) || (sexless === '' && neutral.size === 0))) bad.push(`${where} ${title} -> ${JSON.stringify(sexless)}`);
        }
      }
    }
    expect(gendered, 'anchored: seeds that pick a gendered pair').toBeGreaterThan(100);
    expect([...new Set(bad)]).toEqual([]);
  });
  it('the forms named: the monarch, the innkeeper, the luxury merchant, a pool with no neutral form', () => {
    const at = (title, seedOf, place = {}) => new Set(Array.from({ length: 40 }, (_, i) => honorificOfTitle(title, SEX_NOT_IN_HAND, `${seedOf}-${i}`, place)));
    expect(at('the monarch', 'm')).toEqual(new Set(['Sovereign']));
    expect([...at('the innkeeper', 'i')].every((h) => h === 'Innkeeper' || h === 'Host')).toBe(true);
    expect(at('the luxury merchant', 'l')).toEqual(new Set(['Merchant']));
    expect(at('the monarch', 's', { culture: 'south_asian' })).toEqual(new Set(['']));
  });
  it('the owner\'s print, with the sex in hand, is as before: a woman her form, a man his', () => {
    expect(honorificOfTitle('the monarch', 'female', 'any')).toMatch(/^(Queen|Sovereign)$/);
    expect(honorificOfTitle('the monarch', 'male', 'any')).toMatch(/^(King|Sovereign)$/);
    expect(honorificOfTitle('the monarch', 'female', 'm', { culture: 'south_asian' })).toBe('Maharani');
    expect(honorificOfTitle('the monarch', null, 'm', { culture: 'south_asian' })).toBe('Maharaja');
  });
  it('a players\' card with no gender, the house of a monarch: never "King"', () => {
    const card = { id: 'npc.x', name: 'Fatima al-Umayyad', title: 'the monarch', role: 'the monarch', institution: { kind: 'house', key: 'Royal Court', title: 'the monarch', veiled: false } };
    const forms = new Set(Array.from({ length: 40 }, (_, i) => cardHonorificOf({ ...card, id: `npc.${i}` })));
    expect(forms.has('King')).toBe(false);
    expect(forms.has('Queen')).toBe(false);
    expect([...forms]).toEqual(['Sovereign']);
    expect(cardHonorificOf({ ...card, gender: 'female' })).not.toBe('King');
  });
});
