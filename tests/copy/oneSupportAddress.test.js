/**
 * oneSupportAddress.test.js - THE SITE GIVES ONE SUPPORT ADDRESS (the owner's word of 2026-12-22): the one
 * `public/status.html` prints. Every page, every page of its own under `public`, and every mail text that writes to
 * support gives that one; `src/copy/support.js` holds it once for the pages.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SUPPORT_EMAIL, supportMailto } from '../../src/copy/support.js';

const ROOT = join(import.meta.dirname, '..', '..');
const read = (/** @type {string} */ p) => readFileSync(join(ROOT, p), 'utf8');
/** @param {string} dir @param {RegExp} ext @returns {string[]} */
const walk = (dir, ext) => readdirSync(join(ROOT, dir)).flatMap((name) => {
  const p = `${dir}/${name}`;
  return statSync(join(ROOT, p)).isDirectory() ? walk(p, ext) : (ext.test(name) ? [p] : []);
});
const ADDRESS = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const ONE = /mailto:([^"?]+)"/.exec(read('public/status.html'))?.[1];

/** The addresses that are no way to reach support: a field's example, and the name a mail is sent from. */
const NOT_SUPPORT = (/** @type {string} */ a) => /@example\.(com|org|test)$/.test(a) || a.startsWith('hello@');

describe('one support address', () => {
  it('is the one the status page prints', () => {
    expect(ONE).toMatch(/^support@/);
    expect(SUPPORT_EMAIL).toBe(ONE);
    expect(supportMailto()).toBe(`mailto:${ONE}`);
    expect(supportMailto('A word')).toBe(`mailto:${ONE}?subject=A%20word`);
  });

  it('no page and no mail text of the app gives another', () => {
    const found = walk('src', /\.(jsx?|tsx?|json|md|html)$/)
      .flatMap((p) => (read(p).match(ADDRESS) || []).filter((a) => !NOT_SUPPORT(a)).map((a) => [p, a]));
    expect(found).toEqual([['src/copy/support.js', ONE]]);
  });

  it('the pages under public that write to anyone write to it', () => {
    const mailed = readdirSync(join(ROOT, 'public')).filter((f) => f.endsWith('.html'))
      .flatMap((f) => [...read(`public/${f}`).matchAll(/mailto:([^"?]+)/g)].map((m) => [f, m[1]]));
    expect(mailed.map(([f]) => f)).toEqual(expect.arrayContaining(['status.html', 'third-party-notices.html']));
    for (const [, a] of mailed) expect(a).toBe(ONE);
  });
});
