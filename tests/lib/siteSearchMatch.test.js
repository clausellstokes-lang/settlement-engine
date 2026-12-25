/** siteSearchMatch.test.js: how a typed word finds a part of the site (lib/siteSearch/siteMatch.js). */
import { describe, expect, test } from 'vitest';
import {
  LINE_LENGTH, answersInText, askedAs, askedWords, cutAtFound, lineFor, readAs, singular, slips, vocabularyOf, wordsOf,
} from '../../src/lib/siteSearch/siteMatch.js';
import { askSearchList, makeSearchList } from '../../src/domain/search/searchList.js';

const vocabulary = vocabularyOf(wordsOf('refund refunds public pub password settlement subscription counsel cancel forge'));
const as = (/** @type {string} */ typed) => askedWords(typed).map((w) => askedAs(w, vocabulary));

describe('both sides are read alike', () => {
  test('capitals, accents and either apostrophe', () => {
    expect(wordsOf('The Founders’ Hall, Kings\' Björn STRASSE straße')).toEqual(['the', 'founders', 'hall', 'kings', 'bjorn', 'strasse', 'strasse']);
    expect(wordsOf('king’s')).toEqual(wordsOf("king's"));
  });
  test('the singular of a word', () => {
    expect(['refunds', 'cookies', 'policies', 'boxes', 'churches', 'class', 'crisis', 'bus', 'gas'].map(singular))
      .toEqual(['refund', 'cooky', 'policy', 'box', 'church', 'class', 'crisis', 'bus', 'gas']);
  });
  test('the small words of a question decide nothing, unless they are all there is', () => {
    expect(askedWords('How do I delete my account?')).toEqual(['delete', 'account']);
    expect(askedWords('who are you')).toEqual(['who', 'are', 'you']);
  });
});

describe('a slip of the finger', () => {
  test('one letter wrong, missing, added or two out of turn', () => {
    expect([slips('refund', 'refund', 2), slips('refumd', 'refund', 2), slips('refnd', 'refund', 2), slips('refuund', 'refund', 2), slips('reufnd', 'refund', 2)])
      .toEqual([0, 1, 1, 1, 1]);
    expect(slips('abcdef', 'uvwxyz', 1)).toBe(2);
  });
  test('is forgiven only for a word the site does not have', () => {
    expect(readAs('refumd', vocabulary)).toEqual(['refund']);
    expect(readAs('refnd', vocabulary), 'under six letters a word is what it says').toEqual(['refnd']);
    expect(readAs('cancel', vocabulary)).toEqual(['cancel']); // never "counsel"
    expect(readAs('refu', vocabulary)).toEqual(['refu']); // still being typed
    expect(readAs('setlem', vocabulary)).toContain('settlement'); // a slip in a word still being typed
    expect(readAs('zzzzqq', vocabulary)).toEqual(['zzzzqq']);
    expect(readAs('pib', vocabulary)).toEqual(['pib']); // a short word is taken as it is
  });
});

describe('a whole word is no beginning of another', () => {
  test('"pub" is not found in "public", and "publ" is', () => {
    expect(answersInText(as('pub')[0], wordsOf('your public name'))).toBe(0);
    expect(answersInText(as('publ')[0], wordsOf('your public name'))).toBeGreaterThan(0);
  });
});

// Since 2026-12-25 (SEARCH IDEAS) the order is the one list search's; what this case held of it is held of that.
describe('the score', () => {
  const part = (/** @type {string} */ name, /** @type {string} */ text) => ({ names: [name], text: [text] });
  const found = (/** @type {any[]} */ parts, /** @type {string} */ typed) => askSearchList(makeSearchList(parts), typed).direct.map((h) => h.thing.names[0]);
  test('a name before a text, the bare name before a long one, every word before one', () => {
    expect(found([part('Money', 'a refund'), part('Refund and more besides', ''), part('Refund', '')], 'refund')).toEqual(['Refund', 'Refund and more besides', 'Money']);
    expect(found([part('Refund', ''), part('Password and refund', '')], 'refund password')).toEqual(['Password and refund']);
    expect(found([part('Refund', '')], 'refund zzzzqq')).toEqual(['Refund']);
  });
});

describe('the line and its marks', () => {
  test('the found words are marked where they stand, and nothing of the text is lost', () => {
    const text = 'If you ask for a refund, refunds are paid to your card.';
    const cut = cutAtFound(text, as('refund'));
    expect(cut.map((c) => c.text).join('')).toBe(text);
    expect(cut.filter((c) => c.found).map((c) => c.text)).toEqual(['refund', 'refunds']);
  });
  test('the sentence that holds the word, else the first; a long one is cut at a word’s end with the word in it', () => {
    expect(lineFor(['One. Two is here.', 'Then a refund. Four.'], as('refund'))).toBe('Then a refund.');
    expect(lineFor(['One. Two is here.'], as('refund'))).toBe('One.');
    expect(lineFor([], as('refund'))).toBe('');
    const two = ['A refund is paid to your card. Cancel the refund and it is not.'];
    expect(lineFor(two, as('refund cancel'))).toBe('Cancel the refund and it is not.');
    expect(lineFor(two, as('refund cancel'), true)).toBe('A refund is paid to your card.'); // where an everyday word leads there
    const long = lineFor([`${'word '.repeat(80)}refund ${'more '.repeat(80)}end.`], as('refund'));
    expect(long).toContain('refund');
    expect(long.length).toBeLessThanOrEqual(LINE_LENGTH + 2);
    expect(long).toMatch(/^…word .* more…$/);
  });
});

describe('the line a result shows', () => {
  test('is never cut at a.m. or p.m., and never a small heading: the sentence after it stands', () => {
    const asked = (/** @type {string} */ w) => [{ forms: [w], whole: true }];
    expect(lineFor(['Each day at 4:00 a.m. Eastern, a version is kept if the settlement has changed. More follows.'], asked('version'))).toMatch(/^Each day at 4:00 a\.m\. Eastern, a version/);
    expect(lineFor(['First words.', '# The horse trade', 'It is told here. And more.'], asked('horse'))).toBe('It is told here.');
  });
});
