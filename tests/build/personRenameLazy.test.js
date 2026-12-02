/**
 * tests/build/personRenameLazy.test.js — POINT 124d, K12-SIZE (the thirteenth chair's ruling of 14:10 UTC on 2026-11-30): THE
 * PERSON's RENAME RULES RIDE THE LAZY SIDE. A person's rename reaches its rules only through lazy seams (`factionRename.js`, itself
 * fetched at the store's call seam; the AI copy's `aiSlice.js` person branch, which awaits the module), so the person-only rules
 * (`personNameRewrite`, `personBareNameRewrite`, `personStepsOf`, `personShieldsOf`) live in `src/domain/personRename.js`, off the
 * first-paint graph. The eager `townRename.js` keeps what the TOWN's own (eager) rename needs: the one-pass `rewrite`, `stepOver`
 * / `ruleOf`, `printedFormsOf`. The eager graph is read from vite.config.js's OWN derivation (EAGER_FIRST_PAINT_MODULES), never a
 * replica. The byte guard is the first-paint closure ratchet (`tests/build/vendorPdfLazy.test.js`).
 */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EAGER_FIRST_PAINT_MODULES } from '../../vite.config.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const PERSON_RULES = ['personNameRewrite', 'personBareNameRewrite', 'personStepsOf', 'personShieldsOf'];
const HOME = 'src/domain/personRename.js';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const eager = [...EAGER_FIRST_PAINT_MODULES].map((abs) => relative(ROOT, abs).replace(/\\/g, '/')).filter((f) => /\.(?:m?js|jsx)$/.test(f));
/** @param {string} src @param {string} name */
const defines = (src, name) => new RegExp(`(?:function\\s+|(?:const|let)\\s+)${name}\\b`).test(src);

describe('K12-SIZE: the person\'s rename rules ride the lazy side', () => {
  it('the eager graph is read (anti-vacuity: the town\'s eager rename module is in it)', () => {
    expect(eager).toContain('src/domain/townRename.js');
  });
  it('NO eager first-paint module defines a person-only rule', () => {
    const hits = eager.flatMap((f) => { const src = readFileSync(resolve(ROOT, f), 'utf8'); return PERSON_RULES.filter((n) => defines(src, n)).map((n) => `${f} :: ${n}`); });
    expect(hits, 'a person-only rule rides first paint').toEqual([]);
  });
  it(`${HOME} is no eager module, and it defines every person-only rule (the one home)`, () => {
    expectAbsentWithAnchor(eager, HOME, 'src/domain/townRename.js', 'the person rules\' module is eager');
    expect(existsSync(resolve(ROOT, HOME)), 'the module exists').toBe(true);
    const src = readFileSync(resolve(ROOT, HOME), 'utf8');
    expect(PERSON_RULES.filter((n) => !defines(src, n)), 'rules defined elsewhere').toEqual([]);
  });
});
