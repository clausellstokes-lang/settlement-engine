/**
 * tests/copy/printedTextPin.js — the printed text of a rendered page as lines, and the pin files
 * that hold it (REBUILD-GUARD 1, part 3, 2026-12-08). Used by legalTextPin.test.jsx and
 * hallWordsPin.test.jsx.
 *
 * A LINE is the text of one block (a heading, a paragraph, a list item, a cell, a box), with its
 * whitespace collapsed as a browser collapses it when it prints. CSS is not applied: a heading
 * the stylesheet sets in capitals is pinned in the letters the source gives it.
 *
 * RE-PINNING. A builder that changes a pinned page by a ruled wording runs the pin's test file
 * with PIN_WRITE=1 (for example `PIN_WRITE=1 npx vitest run tests/copy/legalTextPin.test.jsx`):
 * the file is rewritten from the page AND the test fails, so a write can never pass for a check.
 * The rewritten pin is committed with the change, old beside new in the commit's diff.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BLOCKS = 'address,article,aside,blockquote,dd,details,div,dl,dt,figcaption,figure,footer,form,h1,h2,h3,h4,h5,h6,header,hr,li,main,nav,ol,p,pre,section,summary,table,tbody,td,tfoot,th,thead,tr,ul,br';

/**
 * @param {Element} root a rendered container
 * @returns {string[]} its printed text, one block a line, empty lines dropped
 */
export function printedLines(root) {
  const copy = /** @type {Element} */ (root.cloneNode(true));
  for (const el of Array.from(copy.querySelectorAll('script,style,template,noscript'))) el.remove();
  for (const el of Array.from(copy.querySelectorAll(BLOCKS))) {
    el.before('\n');
    el.after('\n');
  }
  return (copy.textContent || '')
    .split('\n')
    .map((l) => l.replace(/[ \t\r\f\v\u00a0]+/g, ' ').trim())
    .filter(Boolean);
}

/** The study's word (site-look-research/tools/anatomy.cjs; e2e/support/pageWords.js). */
export const WORD_RE = /[A-Za-z][A-Za-z'’-]*/g;

export const PIN_DIR = join(import.meta.dirname, 'pins');

/**
 * Read a pin, or write it under PIN_WRITE=1.
 * @param {string} name the pin's file name under tests/copy/pins/
 * @param {string} actual the text as it stands
 * @returns {{ pinned: string|null, wrote: boolean }}
 */
export function readOrWritePin(name, actual) {
  const file = join(PIN_DIR, name);
  if (process.env.PIN_WRITE === '1') {
    writeFileSync(file, actual);
    return { pinned: actual, wrote: true };
  }
  return { pinned: existsSync(file) ? readFileSync(file, 'utf8') : null, wrote: false };
}

/**
 * The first place two texts part, with a little of each side: a short failure message.
 * @param {string} pinned
 * @param {string} actual
 */
export function firstDifference(pinned, actual) {
  const a = pinned.split('\n');
  const b = actual.split('\n');
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    if (a[i] !== b[i]) {
      return `line ${i + 1}\n  pinned: ${JSON.stringify(a[i] ?? '(none)')}\n  now:    ${JSON.stringify(b[i] ?? '(none)')}`;
    }
  }
  return 'equal';
}
