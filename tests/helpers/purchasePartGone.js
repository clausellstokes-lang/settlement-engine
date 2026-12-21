/**
 * tests/helpers/purchasePartGone.js - THE PURCHASE PART'S ABSENCE, the aim of every case re-aimed by the chair's
 * ruling of 17:12 UTC on 2026-12-21 whose behaviour left with the part. The owner's word on the "Buy credits" part,
 * letter for letter: "Remove this entirely". A plain helper (no describe or test here), so an importer registers no
 * suite it does not own; the same reading as tests/components/purchasePartGone.test.js.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = join(ROOT, 'src');

/** The part's own file, as it stood before the removal. */
export const PURCHASE_PART_FILE = 'src/components/PurchaseModal.jsx';

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(jsx?|tsx?)$/.test(name)) out.push(p);
  }
  return out;
}

/** Comments are dropped, so a note that names the old part is not a use; strings are kept, so an import path is. */
function code(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
}

/** True while the part's file stands. */
export function purchasePartFileExists() {
  return existsSync(join(ROOT, PURCHASE_PART_FILE));
}

/** Every file under src that imports or mounts the part (comments aside), relative to the root. */
export function purchasePartUsers() {
  const files = walk(SRC);
  if (files.length <= 100) throw new Error('the walk of src reached too few files: the scan broke');
  return files
    .filter((f) => /\bPurchaseModal\b/.test(code(readFileSync(f, 'utf8'))))
    .map((f) => relative(ROOT, f));
}
