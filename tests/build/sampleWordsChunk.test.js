/** @vitest-environment node */
/**
 * tests/build/sampleWordsChunk.test.js: WHAT IS WRITTEN FOR A SAMPLE IS A CHUNK OF ITS OWN, ONE PER SAMPLE (SAMPLE WORDS, 2026-12-25), and so is
 * its record; neither is on the first load: vite.config.js files each under its own name, and one module of the site reaches each kind, by a dynamic import alone.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import config from '../../vite.config.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const NAMES = ['black-crag', 'cnocby', 'falkenbrook', 'mossgate'];
/** @param {string} dir @returns {string[]} */
const sources = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? sources(p) : /\.(jsx?|tsx?)$/.test(n) ? [p] : []; });

describe('the written words in the build', () => {
  const file = /** @type {(id: string) => string | undefined} */ (/** @type {any} */ (config).build.rollupOptions.output.manualChunks);
  it('each sample\'s file has a chunk of its own, and the list of them rides with its reader', () => {
    expect(readdirSync(join(ROOT, 'src', 'data', 'samples')).sort()).toEqual([...NAMES.flatMap((n) => [`${n}.words.json`, `${n}.record.json`]), 'names.js', 'written.js', 'listing.js'].sort());
    for (const name of NAMES) for (const kind of ['words', 'record']) expect(file(join(ROOT, 'src/data/samples', `${name}.${kind}.json`))).toBe(`sample-${kind}-${name}`);
    expect(file(join(ROOT, 'src/data/samples/written.js'))).toBeUndefined();
    // what the Gallery lists them with rides with whoever asks for it, never with the great table of the site's words
    expect(file(join(ROOT, 'src/data/samples/listing.js'))).toBeUndefined();
    expect(file(join(ROOT, 'src/data/sampleSettlements.js')), 'the rule for every other table stands').toMatch(/^data/);
  });

  // the readers name no file any more: each takes every file of its kind that stands there, so that a sample is added by its row and its files alone
  it.each([['words', 'src/lib/sampleWordsLoad.js'], ['record', 'src/lib/sampleRecord.js']])('one module reaches the %s files, and only by a fetch of their own', (kind, reader) => {
    const readers = sources(join(ROOT, 'src')).filter((p) => readFileSync(p, 'utf8').includes(`${kind}.json'`));
    expect(readers.map((p) => relative(ROOT, p))).toEqual([reader]);
    const code = readFileSync(readers[0], 'utf8');
    expect(code).toContain(`import.meta.glob('../data/samples/*.${kind}.json')`);
    expect(code).not.toMatch(/eager/);
    expect(code).not.toMatch(/from '[^']*\.json'/);
  });

  it('the home page asks for the samples\' names alone, never for their table', () => {
    expect(file(join(ROOT, 'src/data/samples/names.js'))).toBeUndefined();
    expect(readFileSync(join(ROOT, 'src/data/samples/names.js'), 'utf8')).not.toMatch(/^import /m);
  });
});
