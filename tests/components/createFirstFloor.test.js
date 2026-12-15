/**
 * createFirstFloor.test.js: THE FLOOR OF WRITING ON CREATE'S FIRST SCREEN (SITE-PAGE CREATE FIRST 8, unit (e); the
 * site roadmap's decided item 5: no writing a visitor reads stands under 14 px, at 1,440 or at 390).
 *
 * Every size this page's own two files set (`HomeHero.jsx`, `WizardEmptyState.jsx`) is an FS token of at least 14,
 * at every width: a size that steps by the width (the phone helpers) or any other expression is refused, so the
 * floor holds at 1,440 as at 390. Runs set by a shared part (the Button primitive, the tier teaser, the header and
 * the footer) are not these files' and are listed in the lane's STATE.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { FS } from '../../src/components/theme.js';

const FILES = ['src/components/HomeHero.jsx', 'src/components/generate/WizardEmptyState.jsx'];
const FLOOR = 14;

function sizesOf(src) {
  const out = [];
  const re = /fontSize:\s*([^,}\n]+)/g;
  for (let m = re.exec(src); m; m = re.exec(src)) {
    const expr = m[1].trim();
    const line = src.slice(0, m.index).split('\n').length;
    const tok = /^FS(?:\.(\w+)|\['([\w.]+)'\])$/.exec(expr);
    out.push({ line, expr, px: tok ? FS[tok[1] ?? tok[2]] : null });
  }
  return out;
}

describe('Create\'s first screen: no size under the floor of writing', () => {
  for (const f of FILES) {
    test(`${f}: every size is an FS token of at least ${FLOOR} px`, () => {
      const sizes = sizesOf(readFileSync(f, 'utf8'));
      expect(sizes.length, 'presence control: the file sets sizes').toBeGreaterThan(0);
      const under = sizes.filter((s) => !(typeof s.px === 'number' && s.px >= FLOOR));
      expect(under, 'sizes under the floor, or not a fixed token').toEqual([]);
    });
  }
});
