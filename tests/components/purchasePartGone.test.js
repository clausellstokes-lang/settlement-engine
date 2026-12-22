/**
 * THE OWNER'S WORD on the "Buy credits" part (2026-12-21), letter for letter: "Remove this entirely" (POP-UPS 10,
 * unit (e)). The purchase part (`PurchaseModal.jsx`) and its mount are gone, nothing in their place, and NO OPENER EVER
 * DRAWS IT: no file under src imports the part, reads or writes its store flag, or names its setter. A press on a buy or
 * upgrade control goes to the pricing page; a refusal or a shortage opens nothing and keeps its own words.
 */
import { describe, expect, test } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = join(ROOT, 'src');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(jsx?|tsx?)$/.test(name)) out.push(p);
  }
  return out;
}

/** Comments are dropped, so a note that names the old part is not an opener. */
function code(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
}

const OPENER = /\bPurchaseModal\b|\bpurchaseModalOpen\b|\bsetPurchaseModalOpen\b/;

describe('the "Buy credits" part is removed entirely', () => {
  test('the part\'s file is gone', () => {
    expect(existsSync(join(SRC, 'components/PurchaseModal.jsx'))).toBe(false);
  });

  test('no opener ever draws the part: no file under src names it, its flag or its setter', () => {
    const files = walk(SRC);
    expect(files.length).toBeGreaterThan(100);
    const hits = files
      .filter((f) => OPENER.test(code(readFileSync(f, 'utf8'))))
      .map((f) => relative(ROOT, f));
    expect(hits).toEqual([]);
  });
});
