/**
 * tests/data/sampleWords.test.js: WHAT IS WRITTEN FOR A FINISHED EXAMPLE CHANGES ITS WORDS AND NO FACT.
 *
 * The three words files are held to the narration service's own fields, caps and scan (the guard,
 * tests/helpers/sampleWordsGuard.js), whatever they hold: empty as they ship, or written.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';
import { sampleSlug } from '../../src/lib/samplePages.js';
import { hasSampleWords, narratedSample, sampleDailyLife, textAt } from '../../src/lib/sampleWords.js';
import { capFor, dailyLifeKeys, faultsOf, figuresIn, noteKeys, rewrittenPaths } from '../helpers/sampleWordsGuard.js';
import { wordsOfMine } from '../helpers/sampleWordsOfMine.js';

const read = (/** @type {string} */ name) => JSON.parse(readFileSync(new URL(`../../src/data/samples/${name}.json`, import.meta.url), 'utf8'));
const cnocby = read('cnocby');
const EMPTY = { words: [], thesis: '', notes: {}, dailyLife: {} };
const one = (/** @type {string} */ path, /** @type {string} */ text, was = textAt(cnocby, path)?.text) => ({ ...EMPTY, words: [{ path, was, text }] });

describe('the words files that ship', () => {
  it.each(SAMPLE_SETTLEMENTS.map(sampleSlug))('%s: every word written stands in its place and invents nothing', (slug) => {
    const file = read(`${slug}.words`);
    expect(Object.keys(file)).toEqual(['words', 'thesis', 'notes', 'dailyLife']);
    expect(faultsOf(read(slug), file)).toEqual([]);
  });
});

describe('the guard reads the narration service\'s own fields', () => {
  it('knows the prose the service rewrites, and nothing else', () => {
    const paths = rewrittenPaths(cnocby);
    for (const path of ['arrivalScene', 'settlementReason.0', 'powerStructure.factions.0.desc', 'npcs.0.secret.what', 'institutions.0.desc', 'economicViability.summary']) {
      expect(paths.has(path), path).toBe(true);
    }
    for (const path of ['name', 'tier', 'npcs.0.name', 'npcs.0.role', 'institutions.0.name', 'powerStructure.factions.0.faction', 'history.historicalEvents.0.name']) {
      expect(typeof textAt(cnocby, path)?.text, path).toBe('string');
      expect(paths.has(path), path).toBe(false);
    }
  });

  it('knows the notes, the hours and the caps', () => {
    expect([...noteKeys()]).toEqual(expect.arrayContaining(['economics', 'npcs', 'viability']));
    expect([...dailyLifeKeys()]).toEqual(['dawn', 'morning', 'midday', 'evening', 'night']);
    expect(capFor(cnocby, 'npcs.0.goal.short')).toBe(280);
    expect(capFor(cnocby, `npcs.${cnocby.npcs.length - 1}.goal.short`)).toBe(280);
    expect(capFor(cnocby, 'arrivalScene')).toBe(900);
  });

  it.each(SAMPLE_SETTLEMENTS.map(sampleSlug))('%s: the forge\'s own texts laid on themselves have no fault', (slug) => {
    const record = read(slug);
    const words = [...rewrittenPaths(record)].map((path) => ({ path, was: textAt(record, path)?.text, text: textAt(record, path)?.text }));
    expect(words.length).toBeGreaterThan(40);
    expect(faultsOf(record, { ...EMPTY, words })).toEqual([]);
  });

  it('passes the words of my own', () => expect(faultsOf(cnocby, wordsOfMine(cnocby))).toEqual([]));
});

describe('the guard refuses', () => {
  const pressure = String(cnocby.pressureSentence);
  const [person] = cnocby.npcs;
  const naming = [...rewrittenPaths(cnocby)].find((p) => String(textAt(cnocby, p)?.text).includes(cnocby.name)) ?? '';

  it.each([
    ['a field the service leaves alone', one('name', cnocby.name), /not a field/],
    ['a place that is not there', one('npcs.99.goal.short', 'Rest.', 'Rest.'), /not a field/],
    ['a `was` one letter away from what stands', one('pressureSentence', pressure, `${pressure} `), /letter for letter/],
    ['a name nobody here bears', one('pressureSentence', `${pressure} Even so, old Ferrick sleeps.`), /"Ferrick"/],
    ['a name that opens a sentence by its possessive', one('pressureSentence', `${pressure} Ferrick's dogs bark.`), /"Ferrick's"/],
    ['an order nobody founded', one('pressureSentence', `${pressure} They pay the Order of the Iron Hand.`), /"Iron/],
    ['a figure of my own in numerals', one('pressureSentence', `${pressure} It cost 7,431 crowns.`), /figure 7431/],
    ['a figure of my own in words', one('pressureSentence', `${pressure} It cost seven thousand and thirty-one crowns.`), /figure 7031/],
    ['the settlement\'s name left out', one(naming, 'A place like any other.'), new RegExp(`"${cnocby.name.toLowerCase()}" of the forge's text is gone`)],
    ['a short field past its cap', one('npcs.0.goal.short', `${person.goal.short} ${'so '.repeat(100)}`), /holds 280/],
    ['a prose field past its cap', one('pressureSentence', `${pressure} ${'so '.repeat(300)}`), /holds 900/],
    ['an empty text', one('pressureSentence', ' '), /no text/],
    ['a field written twice', { ...EMPTY, words: [...one('pressureSentence', pressure).words, ...one('pressureSentence', pressure).words] }, /twice/],
    ['a name in the thesis', { ...EMPTY, thesis: 'All here fear old Ferrick.' }, /thesis: .*"Ferrick"/],
    ['a figure in a note', { ...EMPTY, notes: { npcs: 'There are 7,431 of them.' } }, /notes\.npcs: the figure 7431/],
    ['a note for a page that has none', { ...EMPTY, notes: { map: 'Look.' } }, /notes\.map: the narration service writes no such part/],
    ['a name in the daily life', { ...EMPTY, dailyLife: { dawn: 'By dawn old Ferrick is up.' } }, /dailyLife\.dawn: .*"Ferrick"/],
    ['an hour that is not one', { ...EMPTY, dailyLife: { noon: 'Bread.' } }, /dailyLife\.noon: the narration service writes no such part/],
  ])('%s', (_, file, fault) => expect(faultsOf(cnocby, file).join('\n')).toMatch(fault));

  it('a figure of the forge\'s text left out', () => {
    const path = [...rewrittenPaths(cnocby)].find((p) => figuresIn(String(textAt(cnocby, p)?.text)).size > 0) ?? '';
    expect(faultsOf(cnocby, one(path, 'It passed.')).join('\n')).toMatch(/the figure \d+ of the forge's text is gone/);
  });

  it('and takes a figure of the record in either form', () => {
    expect([...figuresIn('eighty-two people, 82 beds, one road, two hundred and six sheep')]).toEqual([82, 206]);
    expect(faultsOf(cnocby, { ...EMPTY, thesis: 'Eighty-two people live here.' })).toEqual([]);
  });
});

describe('the narrated copy', () => {
  it('is nothing at all while nothing is written', () => {
    expect(hasSampleWords(EMPTY)).toBe(false);
    expect(narratedSample(cnocby, EMPTY)).toBeNull();
    expect(sampleDailyLife(EMPTY)).toBeNull();
  });

  it('is the whole record with the texts laid on, and the record stays as it was', () => {
    const before = JSON.stringify(cnocby);
    const words = wordsOfMine(cnocby);
    const copy = narratedSample(cnocby, words);
    expect(JSON.stringify(cnocby)).toBe(before);
    for (const { path, text } of words.words) expect(textAt(copy, path)?.text).toBe(text);
    expect(copy.thesis).toBe(words.thesis);
    expect(copy.narrativeNotes).toEqual(words.notes);
    expect(sampleDailyLife(words)).toEqual(words.dailyLife);
    const { thesis: _t, narrativeNotes: _n, ...back } = copy;
    for (const { path, was } of words.words) { const at = textAt(back, path); if (at) at.holder[at.key] = was; }
    expect(back).toEqual(cnocby);
  });

  it('leaves out a text whose place no longer says what it was written over', () => {
    const file = one('pressureSentence', 'An old text.', 'What stood here once.');
    expect(narratedSample(cnocby, file).pressureSentence).toBe(cnocby.pressureSentence);
  });
});
