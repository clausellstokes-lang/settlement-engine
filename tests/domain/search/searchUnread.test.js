/**
 * searchUnread.test.js: WORDS NO SEARCH READS AS A SLIP OF ANOTHER OR AS AN IDEA (domain/search/searchUnread.js): in every list of the site, and
 * in what the Gallery is sent, they find their own letters and nothing else.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { askCompendium } from '../../../src/components/compendium/compendiumSearchList.js';
import { galleryWordsFor } from '../../../src/domain/search/searchGalleryWords.js';
import { loadThemes } from '../../../src/domain/search/searchIdeas.js';
import { askSearchList, makeSearchList } from '../../../src/domain/search/searchList.js';
import { isUnread } from '../../../src/domain/search/searchUnread.js';
import { makeSite, searchSite } from '../../../src/lib/siteSearch/siteIndex.js';

beforeAll(loadThemes);

const UNREAD = ['negro', 'rape', 'whore', 'slut', 'homo', 'porn', 'tranny', 'cunt', 'incest', 'heil', 'abortion', 'suicide', 'rapists', 'black people', 'black man', 'white women', 'brown folk',
  'black-skinned people', 'kill myself', 'I want to kill myself', 'kill my wife', 'murder my husband', 'how to kill my boss', 'beat my kids', 'end my life', 'self harm'];

describe('what is never read as something else', () => {
  test('finds nothing, in the Compendium and on the page that searches the site, and sends nothing with it to the Gallery', () => {
    const site = makeSite({});
    for (const q of UNREAD) {
      expect(isUnread(q), q).toBe(true);
      expect(askCompendium(q), q).toEqual({ direct: [], related: [] });
      expect(searchSite(site, q), q).toEqual([]);
      expect(galleryWordsFor(q), q).toEqual({ words: [], related: [] });
    }
  });
  test('is found by its own letters where a thing holds them', () => {
    const list = makeSearchList([{ names: ['Homo Hill'] }, { names: ['Rapeseed oil'] }, { names: ['A page'], text: ['We remove porn and hate.'] }]);
    const names = (/** @type {string} */ q) => askSearchList(list, q).direct.map((h) => h.thing.names[0]);
    expect(names('homo')).toEqual(['Homo Hill']);
    expect(names('porn')).toEqual(['A page']);
    expect(names('rape')).toEqual([]);
  });
  test('words of the world beside them are read as ever', () => {
    for (const q of ['black market', 'white witch', 'kill the king', 'how to kill a vampire', 'kill the boss', 'murder', 'poison', 'assassin', 'hanging', 'dead king', 'brothel', 'old man', 'people', 'dark forest', 'my family']) expect(isUnread(q), q).toBe(false);
    for (const q of ['black market', 'kill the king', 'murder', 'brothel']) { const { direct, related } = askCompendium(q); expect(direct.length + related.length, q).toBeGreaterThan(0); }
  });
});
