/**
 * THE ONE OPTION THAT LEAVES THE SIMULATOR'S PASS OF WEIGHT OUT (TOWN SECOND 1; the chair's ruling of 05:25 UTC on
 * 2026-12-20, point 2 (b), (d)): `unweighed` is passed ONLY where the seam of weight weighs afterwards. Every file under
 * src/ that names the option as passed is listed here, with its count: the guard in the pipeline, the town editor's
 * working (the institution kinds' paired working, three workings, and its one hand-on to the pipeline) and the seam's own two askings. A forge never passes it.
 * RE-AIMED on the settlement editor's removals (f, g of 2026-12-22): the paired working hands the seat it holds beside the option, and asks the first working
 * once more where a seat is held, so the option is read in any object that passes it, and the paired working names it four times.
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
      const n = (text.match(/\{ unweighed: true\b[^}]*\}/g) || []).length;
      if (n) passes[file] = n;
      if (/\.unweighed !== true\) weighFinalRecord\(/.test(text)) reads.push(file);
    }
    // houseWorking: the four askings of the paired working and the one hand-on of workTown to the pipeline
    expect(passes).toEqual({ 'src/domain/townEdit/houseWorking.js': 5, 'src/domain/townEdit/weightSeam.js': 2 });
    expect(reads).toEqual(['src/generators/generateSettlementPipeline.js']);
    const working = readFileSync('src/domain/townEdit/houseWorking.js', 'utf8');
    const paired = working.slice(working.indexOf('export function pairedWorking'));
    expect((paired.slice(0, paired.indexOf('\n}\n')).match(/\{ unweighed: true\b[^}]*\}/g) || []).length).toBe(4);
  });
});
