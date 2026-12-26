/**
 * tests/build/blotRecipe.test.js: EVERY BLOT ITS OWN OUTLINE, ONE RECIPE (BLOT EACH 1, (B2); the owner's words of 2026-12-19:
 * "every single one is unique to each other").
 *
 * `src/lib/blotRecipe.js` holds the recipe for the generator and the page. This file holds: (1) its image is the paper's own
 * `svg(p)` (scripts/generate-wash-outlines.mjs) character for character, for the generated set and for every number dealt
 * here; (2) the generator draws the set from it and the set is the one on disk; (3) every dealt outline keeps the small
 * button's words on full ink, for every key tried, by the fixed rule of dealing again; (4) the same key always gets the same
 * outline, and on one page no two blots wear the same noise; (5) the faint blot of a choice not chosen (the owner, 2026-12-23) is
 * the same outline, dried: the strengths of the picture the owner approved, in the chosen blot's black, and nothing that moves.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { FAMILIES, paramsOf, coversWords, svg, urlOf, deal, fnv, faintSvg, FAINT, PASSED } from '../../src/lib/blotRecipe.js';
import { svg as paperSvg, ease as paperEase } from '../../scripts/generate-wash-outlines.mjs';
import { seedsOf, sheet, OUT_FILE } from '../../scripts/generate-blot-outlines.mjs';
import { ease } from '../../src/lib/blotRecipe.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const FAMS = /** @type {const} */ (['calm', 'tight']);
const keys = (n) => Array.from({ length: n }, (_, i) => `/page-${i % 7}|Words ${i}|${i % 3}`);

describe('(1) the recipe is the paper\'s own', () => {
  it('the ease is the paper\'s table', () => {
    expect(ease(0.7)).toBe(paperEase(0.7));
  });
  for (const f of FAMS) {
    it(`${f}: the set's images and 300 dealt images are the paper's svg(p), character for character`, () => {
      expectNoSeedFailures(collectSeedFailures(seedsOf(f), (p) => { expect(svg(p)).toBe(paperSvg(p)); }), 'each chosen seed draws the paper\u0027s image');
      for (const k of keys(300)) { const d = deal(f, k); expect(svg(d.p)).toBe(paperSvg(d.p)); expect(d.url).toBe(urlOf(paperSvg(d.p))); }
    });
  }
});

describe('(2) the generator draws the set from the recipe', () => {
  it('the sheet on disk is the generator\'s, and each seed is the recipe\'s number for "<family>:<k>:blot"', () => {
    expect(readFileSync(OUT_FILE, 'utf8')).toBe(sheet());
    expectNoSeedFailures(collectSeedFailures(FAMS.flatMap((f) => seedsOf(f).map((p) => ({ f, p }))), ({ f, p }) => { expect({ k: p.k, ...paramsOf(f, fnv(`${f}:${p.k}:blot`)) }).toEqual(p); }), 'each seed on the sheet is the recipe\'s number');
  });
});

describe('(3) every dealt outline keeps its words on full ink', () => {
  for (const f of FAMS) {
    it(`${f}: 3,000 keys, every outline covers the words, every band inside its range`, () => {
      const c = FAMILIES[f];
      let again = 0;
      for (const k of keys(3000)) {
        const d = deal(f, k);
        expect(coversWords(f, d.p), k).toBe(true);
        for (const v of [d.p.dl, d.p.dr]) expect(v >= c.side[0] && v <= c.side[1]).toBe(true);
        if (d.n !== fnv(k)) again++;
      }
      // the guard bites: some first numbers fail the cover and are dealt again
      expect(again, 'presence control: the fixed rule of dealing again is used').toBeGreaterThan(0);
    });
  }
});

describe('(3b) a number whose noise cuts a button\'s end off is never dealt', () => {
  it('a key whose first number is passed over takes the next, by the same fixed rule', () => {
    // one key for each number of the list, found by trying: its first number wears that noise and covers the words
    const met = { 1238: '/|Words 470491|0', 7228: '/|Words 1143846|0', 6158: '/|Words 477209|0', 88450: '/|Words 468353|0' };
    expect(Object.keys(met).map(Number).sort((a, b) => a - b), 'every number of the list has its key here').toEqual([...PASSED.calm, ...PASSED.tight].sort((a, b) => a - b));
    for (const [seed, key] of Object.entries(met)) {
      const first = paramsOf('calm', fnv(key));
      expect(first.seed, 'presence control: the key would deal it').toBe(Number(seed));
      expect(coversWords('calm', first), 'and nothing else stands against it').toBe(true);
      expect(PASSED.calm, key).not.toContain(deal('calm', key).p.seed);
      expect(deal('calm', key).url).toBe(deal('calm', key).url);
    }
  });
});

describe('(4) the same key, the same outline; one page, no noise twice', () => {
  it('deal is a function of its key', () => {
    for (const k of keys(50)) for (const f of FAMS) expect(deal(f, k).url).toBe(deal(f, k).url);
  });
  it('N keys give N different outlines; with a page\'s set of taken seeds no two share a noise', () => {
    for (const f of FAMS) {
      const taken = new Set();
      const ds = keys(200).map((k) => deal(f, k, taken));
      expect(new Set(ds.map((d) => d.url)).size).toBe(200);
      expect(new Set(ds.map((d) => d.p.seed)).size).toBe(200);
    }
  });
});

describe('(5) the faint blot: the same outline as a wash that has dried', () => {
  const p = deal('tight', 'Hamlet|tight').p;
  const [before] = svg(p).split('<feFlood');
  it('it is the outline\'s own image up to its last step, for every number dealt', () => {
    for (const k of keys(100)) {
      const q = deal('tight', k).p;
      expect(faintSvg(q).startsWith(svg(q).split('<feFlood')[0]), k).toBe(true);
    }
    expect(before.length, 'presence control: the outline is most of the image').toBeGreaterThan(1500);
  });
  it('the strengths of the approved picture, the rim stronger for more contrast alone, in the chosen black', () => {
    expect([FAINT.fill, FAINT.rim, FAINT.rimMore]).toEqual([0.008, 0.028, 0.056]);
    expect(readFileSync('src/styles/organicVars.css', 'utf8')).toMatch(new RegExp(`--oc-btn-blotchosen: ${FAINT.ink};`, 'i'));
    const amounts = (s) => [...s.matchAll(/0 0 0 ([0-9.]+) 0" result/g)].map((m) => Number(m[1]));
    expect(amounts(faintSvg(p))).toEqual([FAINT.fill, FAINT.rim]);
    expect(amounts(faintSvg(p, FAINT.rimMore))).toEqual([FAINT.fill, FAINT.rimMore]);
  });
  it('it is a still image: nothing in it moves', () => {
    expect(faintSvg(p)).toContain('<feTurbulence');
    expect(faintSvg(p)).not.toMatch(/<animate|<set |<script|@keyframes/); // anchored: the image is found to hold its noise on the line above
  });
});
