/**
 * gallerySearchWords.test.js: THE GALLERY'S FIRST SEARCH DOES NOT WAIT FOR THE TABLE OF THEMES (lib/gallerySearchWords.js): past a moment the typed
 * words are asked by themselves, and `later` tells when the same question is worth asking again.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const table = vi.hoisted(() => ({ come: /** @type {(v: unknown) => void} */ (() => {}), fail: /** @type {(e: Error) => void} */ (() => {}) }));
vi.mock('../../src/domain/search/searchGalleryWords.js', () => ({ galleryWordsSoon: () => new Promise((ok, no) => { table.come = ok; table.fail = no; }) }));
import { galleryWordsWith } from '../../src/lib/gallerySearchWords.js';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });
const past = (/** @type {number} */ ms) => vi.advanceTimersByTimeAsync(ms);

describe('the words that go with a search', () => {
  test('go with it where the table is there in time', async () => {
    const got = galleryWordsWith('heist');
    await past(300);
    table.come({ words: ['robbery'], related: ['vault'] });
    expect(await got).toEqual({ more: { words: ['robbery'], related: ['vault'] } });
  });
  test('stay behind where it is not there within 400 ms, and `later` tells that it came', async () => {
    let answer = /** @type {any} */ (null);
    void galleryWordsWith('heist').then((v) => { answer = v; });
    await past(390);
    expect(answer).toBeNull();
    await past(20);
    expect(answer.more).toEqual({});
    table.come({ words: [], related: ['vault'] });
    expect(await answer.later).toBe(true);
  });
  test('a table that never comes, or has no word for it, asks nothing again', async () => {
    for (const end of [() => table.fail(new Error('offline')), () => table.come({ words: [], related: [] })]) {
      const got = galleryWordsWith('heist');
      await past(410);
      const { later } = await got;
      end();
      expect(await later).toBe(false);
    }
  });
  test('nothing typed asks for no table', async () => { expect(await galleryWordsWith('  ')).toEqual({ more: {} }); });
});
