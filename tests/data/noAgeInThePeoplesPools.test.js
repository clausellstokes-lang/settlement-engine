/**
 * noAgeInThePeoplesPools.test.js: NO POOL OF A PERSON'S LINES TELLS HOW OLD ANYONE IS (RANKS A, the owner's order of
 * 2026-12-24). A line must be true of any race, so none says or presumes an age, and none counts the years of a life.
 * Each pool is read from its own file, every string and every template of it.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PERSON_AGE_WORDS, PERSON_YEAR_COUNTS, ageWordsIn } from '../helpers/ageWords.js';
import { ROOTS_WORDINGS } from '../../src/domain/voices/roots.js';

const POOLS = [
  'src/data/npcData.js', 'src/data/rareSecrets.js', 'src/data/personHooksByTitle.js', 'src/data/troubleHooks.js',
  'src/data/people/titleSecretsPresentations.js', 'src/data/people/goalFamilies.js', 'src/data/people/handlerTieLines.js',
  'src/data/people/widenedTieLines.js', 'src/data/people/dealingLines.js', 'src/data/people/goalSecretRefusals.js',
  'src/data/voices/saidLines.js', 'src/data/voices/liarLines.js',
];
/** The words a pool holds that are the stored age itself, or a thing that is no person. */
const AGE_TABLE = /^(?:(?:early|mid|late)[- ](?:twenties|thirties|forties|fifties|sixties)|seventies)$/;
/** Left as they stand: a line the reader's face names (`src/domain/seat/readerFace.js :: MET_AS`, and its twin in the database); the years of a hill; a crowd. */
const LEFT = new Set(['Says little and sends you to someone younger.',
  'A trapper has brought in a pelt from an animal nobody has seen in these hills for fifty years.', 'Those too old to walk are pulled along in carts.']);

/** Every string and template of a source, its comments left out. @param {string} source @returns {string[]} */
function stringsOf(source) {
  const out = [];
  const token = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|'((?:\\.|[^'\\\n])*)'|"((?:\\.|[^"\\\n])*)"|`((?:\\.|[^`\\])*)`/g;
  for (let m = token.exec(source); m; m = token.exec(source)) {
    const text = m[1] ?? m[2] ?? m[3];
    if (text !== undefined) out.push(text.replace(/\\(.)/g, '$1'));
  }
  return out;
}

describe('no pool of a person\'s lines tells an age', () => {
  it.each(POOLS)('%s', (file) => {
    const lines = stringsOf(readFileSync(resolve(process.cwd(), file), 'utf8'));
    expect(lines.length, 'the pool is read').toBeGreaterThan(20);
    const told = lines.filter((l) => !AGE_TABLE.test(l) && !LEFT.has(l)).map((l) => [ageWordsIn(l, [...PERSON_AGE_WORDS, ...PERSON_YEAR_COUNTS]), l]).filter(([w]) => w.length);
    expect(told).toEqual([]);
  });

  it('a card\'s roots line counts no years', () => {
    for (const years of [1, 2, 3, 11, 42, 120]) {
      for (const [kind, forms] of Object.entries(ROOTS_WORDINGS)) for (const form of forms) {
        const line = form(/** @type {any} */ ({ kind, years, how: 'road', why: 'work' }));
        expect(line, `${kind} ${years}`).not.toMatch(/\d|young|youth|\b(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|forty)\b/i); // anchored: every kind of line is made two lines above
      }
    }
  });

  it('the guard sees each word it names', () => {
    for (const planted of ['Grey-haired, steady and kind.', 'Watchful under the wrinkles.', 'A young trader has come.', 'Has loved the same person for forty years.', 'Came here young.', 'I was too young to see it.', 'in their mid-forties']) {
      expect(ageWordsIn(planted, [...PERSON_AGE_WORDS, ...PERSON_YEAR_COUNTS]).length, planted).toBeGreaterThan(0);
    }
    for (const fine of ['The young ones want things to change.', 'Their eldest child has left.', 'the eldest', 'An old bridge.', 'since childhood', 'for half a lifetime']) {
      expect(ageWordsIn(fine, [...PERSON_AGE_WORDS, ...PERSON_YEAR_COUNTS]), fine).toEqual([]);
    }
  });
});
