/**
 * The second pass, sheet 8, rows 811 to 827: the import's notes say what happened to the reader's file, and carry none of
 * the program's own words. Pinned in the source, beside the slice's cases that read the rows they print.
 */
import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { everyRow } from '../helpers/everyRow.js';

const body = readFileSync(join(__dirname, '..', '..', 'src/store/accountImportBody.js'), 'utf8');

describe('the import\'s words', () => {
  test('every row: %s', () => everyRow([
    'Custom content was left out: it comes with Cartographer.',
    'This file’s custom content could not be imported, so nothing was. Try again.',
    'The import stopped before it finished, so nothing was imported. Try again.',
    'It may not have been saved. Look for it in your Library.',
    'Only its name and its settlements were imported. Its map and its events were left out.',
    'The file’s custom content was imported, but its settlements and campaigns were not. Import the file again.',
    'Its own set of custom content could not be kept, so it uses your account’s.',
    'Its earlier sets of custom content could not be kept.',
    'It keeps its own copy of the custom content it used.',
    'Your account changed before the import could start. Import the file again.',
    'It could not be imported.',
    'It could not be read, so it was left out.',
    'of its items cannot be used here, so none of it was imported.',
    'of its settlements may still be in your Library. Delete them before you import it again.',
  ], (line) => { expect(body).toContain(line); }));

  test('no note ends in the program\'s own error', () => {
    for (const gone of ['partially imported settlement', 'No dependent settlements or campaigns were imported', 'could not be remapped', 'needs premium', 'remappedProvenance.error} ']) {
      // anchored: this file reads words that stand in this same rendering or source, so an empty one reds there.
      expect(body, gone).not.toContain(gone);
    }
  });
});
