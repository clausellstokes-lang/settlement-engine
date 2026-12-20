/**
 * THE ONE OPTION THAT LEAVES THE SIMULATOR'S PASS OF WEIGHT OUT (TOWN SECOND 1; the chair's ruling of 05:25 UTC on
 * 2026-12-20, point 2 (b), (d)): `unweighed` is passed ONLY where the seam of weight weighs afterwards. Every file under
 * src/ that names the option as passed is listed here, with its count: the guard in the pipeline, the town editor's
 * working (the institution kinds' paired working, three workings, and its one hand-on to the pipeline) and the seam's own two askings. A forge never passes it.
 */
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** @param {string} dir @returns {string[]} */
const walk = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : /\.(js|jsx|mjs)$/.test(n) ? [p] : []; });

describe('the option unweighed: its callers, by name', () => {
  it('only the institution kinds\' paired working and the seam pass it; only the pipeline reads it', () => {
    const passes = {};
    let reads = [];
    for (const file of walk('src')) {
      const text = readFileSync(file, 'utf8');
      const n = (text.match(/\{ unweighed: true \}/g) || []).length;
      if (n) passes[file] = n;
      if (/\.unweighed !== true\) weighFinalRecord\(/.test(text)) reads.push(file);
    }
    // houseWorking: the three of the paired working and the one hand-on of workTown to the pipeline
    expect(passes).toEqual({ 'src/domain/townEdit/houseWorking.js': 4, 'src/domain/townEdit/weightSeam.js': 2 });
    expect(reads).toEqual(['src/generators/generateSettlementPipeline.js']);
    const working = readFileSync('src/domain/townEdit/houseWorking.js', 'utf8');
    const paired = working.slice(working.indexOf('export function pairedWorking'));
    expect((paired.slice(0, paired.indexOf('\n}\n')).match(/\{ unweighed: true \}/g) || []).length).toBe(3);
  });
});
