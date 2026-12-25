/** @vitest-environment node */
/**
 * tests/build/sampleWordsChunk.test.js: WHAT IS WRITTEN FOR A SAMPLE IS A CHUNK OF ITS OWN, ONE PER SAMPLE (SAMPLE WORDS, 2026-12-25), and never on the
 * first load: vite.config.js files each words file under its own name, and one module of the site reaches them, by a dynamic import alone.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import config from '../../vite.config.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const NAMES = ['black-crag', 'cnocby', 'mossgate'];
/** @param {string} dir @returns {string[]} */
const sources = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? sources(p) : /\.(jsx?|tsx?)$/.test(n) ? [p] : []; });

describe('the written words in the build', () => {
  it('each sample\'s file has a chunk of its own, and the list of them rides with its reader', () => {
    const file = /** @type {(id: string) => string | undefined} */ (/** @type {any} */ (config).build.rollupOptions.output.manualChunks);
    expect(readdirSync(join(ROOT, 'src', 'data', 'samples')).sort()).toEqual([...NAMES.map((n) => `${n}.words.json`), 'written.js']);
    for (const name of NAMES) expect(file(join(ROOT, 'src/data/samples', `${name}.words.json`))).toBe(`sample-words-${name}`);
    expect(file(join(ROOT, 'src/data/samples/written.js'))).toBeUndefined();
    expect(file(join(ROOT, 'src/data/sampleSettlements.js')), 'the rule for every other table stands').toMatch(/^data/);
  });

  it('one module reaches them, and only by a dynamic import', () => {
    const readers = sources(join(ROOT, 'src')).filter((p) => readFileSync(p, 'utf8').includes('words.json\''));
    expect(readers.map((p) => relative(ROOT, p))).toEqual(['src/lib/sampleWordsLoad.js']);
    const code = readFileSync(readers[0], 'utf8');
    expect([...code.matchAll(/import\('\.\.\/data\/samples\/([\w-]+)\.words\.json'\)/g)].map((m) => m[1]).sort()).toEqual(NAMES);
    expect(code).not.toMatch(/from '[^']*words\.json'/);
  });
});
