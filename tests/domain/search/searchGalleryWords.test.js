/** searchGalleryWords.test.js: what the Gallery's search sends beside the words typed, and what of its answer is only related. */
import { beforeAll, describe, expect, test } from 'vitest';
import { GALLERY_WORDS_MOST, GALLERY_WORD_LENGTH, galleryWordsFor, onlyRelated } from '../../../src/domain/search/searchGalleryWords.js';
import { loadThemes } from '../../../src/domain/search/searchIdeas.js';
import { SEARCH_WORD_GROUPS } from '../../../src/domain/dossier/dossierSearchWords.js';

beforeAll(loadThemes);

describe('the words', () => {
  test('another word for the same thing, then the words of the idea', () => {
    expect(galleryWordsFor('pub').words).toContain('tavern');
    expect(galleryWordsFor('heist').related).toContain('vault');
    expect(galleryWordsFor('tavren').words[0]).toBe('tavern');
    // a size beside another word is not sent: a row that is only a village is no answer to "cosy winter village"
    expect(galleryWordsFor('cosy winter village').words).toEqual(expect.arrayContaining(['cosy', 'winter']));
    expect(galleryWordsFor('cosy winter village')).not.toEqual(expect.objectContaining({ words: expect.arrayContaining(['village']) }));
  });
  test('twelve together at most, forty letters each, small plain letters, none twice, none held', () => {
    const asked = [...SEARCH_WORD_GROUPS.flatMap((g) => g.common), 'slave', 'kidnapped', 'a town where everybody knows a dark secret and nobody talks', 'x'.repeat(300), "'; drop table", '<b>inn</b>'];
    for (const q of asked) {
      const { words, related } = galleryWordsFor(q);
      const all = [...words, ...related];
      expect(all.length, q).toBeLessThanOrEqual(GALLERY_WORDS_MOST);
      expect(new Set(all).size, q).toBe(all.length);
      expect(all.filter((w) => w.length > GALLERY_WORD_LENGTH || !/^[\p{Ll}\p{N}' ]+$/u.test(w) || /slave|traffick|kidnapping ring/.test(w)), q).toEqual([]);
    }
  });
  test('a held row\u2019s name leads nowhere', () => {
    for (const q of ['kidnapping ring', 'slave market', 'enslaved persons', 'slaver', 'human trafficking network']) expect(galleryWordsFor(q), q).toEqual({ words: [], related: [] });
  });
  test('nothing for nothing', () => {
    for (const q of ['', ' ', 'a', '?!', null]) expect(galleryWordsFor(q)).toEqual({ words: [], related: [] });
  });
});

describe('what is only related', () => {
  const item = { name: 'Quill Ford', description: '<p>An <b>alehouse</b>, and a ferry.</p>', tags: ['trade'], tier: 'town', terrain: 'riverside' };
  test('is what holds neither the typed words nor another word for them', () => {
    expect(onlyRelated(item, 'tavern', ['alehouse'])).toBe(false);
    expect(onlyRelated(item, 'ferry')).toBe(false);
    expect(onlyRelated(item, 'heist', ['robbery'])).toBe(true);
    expect(onlyRelated(item, 'x', ['river'])).toBe(false); // a terrain counts like a tag
    expect(onlyRelated({ ...item, tier: 'city', description: 'A town once.' }, 'x', ['town'])).toBe(true); // a size is looked for in no text
  });
});
