/**
 * LOOK 1, the one pass, row P3 (ONE-PASS.md; HELD: the share box): every word the share box reads from its copy
 * (`SHARE_SETTINGS as W`) is a word the copy defines; `W.descriptionNote` was read and never defined (nothing printed).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SHARE_SETTINGS } from '../../src/copy/shareSettings.js';

const src = readFileSync(resolve(process.cwd(), 'src/components/ShareToGallery.jsx'), 'utf8');

describe('the share box reads defined words alone (P3)', () => {
  it('every W.<key> it reads is defined', () => {
    expect(src, 'anchored: the copy is read as W').toMatch(/SHARE_SETTINGS as W/);
    const read = [...new Set([...src.matchAll(/\bW\.([A-Za-z0-9_]+)/g)].map((m) => m[1]))];
    expect(read.length, 'anchored: words are read').toBeGreaterThan(3);
    expect(read.filter((k) => !Object.hasOwn(SHARE_SETTINGS, k))).toEqual([]);
  });
});
