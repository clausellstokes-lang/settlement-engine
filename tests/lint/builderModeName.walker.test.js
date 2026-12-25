/**
 * tests/lint/builderModeName.walker.test.js: THE FORGE PAGE'S FORM IS "BUILDER MODE" (the owner, 2026-12-25).
 *
 * It was "Designer mode" until that day. No page, search word, title or help note says the old name any more: every source file
 * under src is read with its comments blanked, and the old name stands in none. A comment may keep it as history, and the files
 * whose comments do are listed here by name: a new one reds, and so does one that no longer holds it.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { commentsOnly } from '../helpers/codeOnlySource.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
/** The old name in any case, its two words parted by a space, a hyphen, a line's end or a comment's star. */
const OLD = /designer(?:[\s*_-]|&nbsp;)*mode/i;

/** Comments that keep the old name as history: the owner's own words of 2026-12-09, and the record of the name's coming. */
const HISTORY = [
  'src/components/HomeHero.jsx',
  'src/components/generate/ChangeModeBar.jsx',
  'src/components/generate/WizardEmptyState.jsx',
];

const files = readdirSync(join(ROOT, 'src'), { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && /\.(?:jsx?|mjs|tsx?|css|json|html)$/.test(e.name))
  .map((e) => relative(ROOT, join(e.parentPath, e.name)).replaceAll('\\', '/'))
  .sort();
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
/** A file's text without its comments; a data file has none. */
const shown = (f) => {
  if (f.endsWith('.css')) return read(f).replace(/\/\*[\s\S]*?\*\//g, ' ');
  return /\.(?:json|html)$/.test(f) ? read(f) : commentsOnly(read(f));
};

describe('the form is named Builder mode', () => {
  test('no source file says "Designer mode" outside a comment', () => {
    expect(files.length, 'presence control: src was read').toBeGreaterThan(1000);
    const said = files.filter((f) => OLD.test(read(f)));
    expect(said.filter((f) => OLD.test(shown(f)))).toEqual([]);
    // the reading keeps what a reader sees: the new name is found in the button, the form's line and the Guide
    for (const f of ['generate/WizardEmptyState.jsx', 'generate/ChangeModeBar.jsx', 'HowToUse.jsx']) {
      expect(shown(`src/components/${f}`), f).toContain('Builder mode');
    }
  });
  test('the comments that keep the old name are the listed ones', () => {
    expect(files.filter((f) => OLD.test(read(f)))).toEqual(HISTORY);
  });
  test('the reading bites: the old name in words, a title or a key is caught, and in a comment it is not', () => {
    for (const s of ['<p>Press Designer mode</p>', "const t = 'designer-mode';", 'title="DESIGNER\n  MODE"']) expect(OLD.test(commentsOnly(s)), s).toBe(true);
    for (const s of ['// Designer mode', '/* DESIGNER\n * MODE */']) {
      expect(OLD.test(s), s).toBe(true);
      expect(OLD.test(commentsOnly(s)), s).toBe(false);
    }
  });
});
