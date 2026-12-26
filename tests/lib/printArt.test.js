/**
 * printArt.test.js: the printed dossier's pictures. A picture that does not come never stops an export; one that came is
 * kept, one that did not is asked for again; plain paper asks for none.
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { TIER_ORDER } from '../../src/data/constants.js';

const JPEG = Uint8Array.from([0xFF, 0xD8, 0xFF, 0xE0, 1, 2, 3]);
const came = (bytes = JPEG, ok = true) => ({ ok, arrayBuffer: async () => bytes.slice().buffer });
let art;
let asked;
/** @param {(address: string, init: any) => any} answer */
const serve = (answer) => vi.stubGlobal('fetch', vi.fn((address, init) => { asked.push(address); return answer(address, init); }));

beforeEach(async () => { vi.resetModules(); asked = []; art = await import('../../src/lib/printArt.js'); });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('the pictures of an export', () => {
  test('the four leaves, the cover of the settlement\'s own size and the four title sheets, each a string the worker can be sent', async () => {
    serve(async () => came());
    const got = await art.printArtFor({ paper: 'vellum', tier: 'thorp', notes: true });
    expect(Object.keys(got.leaves)).toEqual(['hair1', 'hair2', 'flesh1', 'flesh2']);
    expect(Object.keys(got.titles)).toEqual(['Summary', 'Systems', 'World', 'Notes']);
    for (const picture of [...Object.values(got.leaves), got.cover, ...Object.values(got.titles)]) {
      expect(picture).toBe(`data:image/jpeg;base64,${Buffer.from(JPEG).toString('base64')}`);
    }
    expect(asked).toContain('/print/cover-thorp.jpg');
    expect(asked).toHaveLength(9);
    expect(structuredClone(got)).toEqual(got);
  });

  test('the title sheet "Notes" is asked for only where that part may print', async () => {
    serve(async () => came());
    const got = await art.printArtFor({ paper: 'vellum', tier: 'town' });
    expect(got.titles.Notes).toBeNull();
    expect(asked).toHaveLength(8);
    expect(asked.filter((a) => a.includes('notes'))).toEqual([]);
  });

  test('a picture larger than one call can take comes through whole', async () => {
    const large = new Uint8Array(200_000).map((_, i) => i % 251); large.set([0xFF, 0xD8]);
    serve(async () => came(large));
    const { cover } = await art.printArtFor({ paper: 'vellum', tier: 'town' });
    expect(Buffer.from(cover.split(',')[1], 'base64').equals(Buffer.from(large))).toBe(true);
  });

  test('a size without a painting of its own has no cover, and nothing is asked for it', async () => {
    serve(async () => came());
    for (const tier of [undefined, 'capital', 'toString']) {
      expect((await art.printArtFor({ paper: 'vellum', tier })).cover).toBeNull();
    }
    expect(asked.filter((a) => a.includes('cover'))).toEqual([]);
  });

  test('plain paper asks for none', async () => {
    serve(async () => came());
    expect(await art.printArtFor({ paper: 'plain', tier: 'town' })).toBeNull();
    expect(asked).toEqual([]);
  });
});

describe('a picture that does not come', () => {
  test('refused, missing, or no JPEG: null, and it is asked for again; the others stand and are kept', async () => {
    let well = false;
    serve(async (address) => {
      if (well) return came();
      if (address.includes('hair-1')) throw new Error('no line');
      if (address.includes('hair-2')) return came(JPEG, false);
      if (address.includes('flesh-1')) return came(new TextEncoder().encode('<!doctype html>'));
      return came();
    });
    const first = await art.printArtFor({ paper: 'vellum', tier: 'city' });
    expect(first.leaves).toMatchObject({ hair1: null, hair2: null, flesh1: null });
    expect(first.leaves.flesh2).not.toBeNull();
    expect(first.cover).not.toBeNull();
    asked = []; well = true;
    const second = await art.printArtFor({ paper: 'vellum', tier: 'city' });
    expect(asked.slice().sort()).toEqual(['/print/leaf-flesh-1.jpg', '/print/leaf-hair-1.jpg', '/print/leaf-hair-2.jpg']);
    expect(Object.values(second.leaves).every(Boolean)).toBe(true);
  });

  test('one that never answers is given up after its time', async () => {
    vi.useFakeTimers();
    serve((address, { signal }) => (address.includes('cover')
      ? new Promise((_, reject) => { signal.addEventListener('abort', () => reject(new Error('given up'))); }) : Promise.resolve(came())));
    const got = art.printArtFor({ paper: 'vellum', tier: 'town' });
    await vi.advanceTimersByTimeAsync(art.PRINT_ART_TIMEOUT_MS + 1);
    expect((await got).cover).toBeNull();
    expect((await got).leaves.hair1).not.toBeNull();
  });
});

test('every address is a file of the site, a cover for each size among them', async () => {
  serve(async () => came());
  for (const tier of TIER_ORDER) await art.printArtFor({ paper: 'vellum', tier, notes: true });
  expect(asked).toHaveLength(8 + TIER_ORDER.length);
  for (const address of asked) expect(existsSync(resolve('public', address.slice(1))), address).toBe(true);
});
