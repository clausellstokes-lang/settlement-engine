/**
 * LOOK 2, P7 and P8 (docs/chair/2026-12-21/twenty-fifth/look/STATE.md, rows F1 to F8): each failure line a settlement's
 * page prints in Edit, in the approved form ("Your reaction was not saved. Try again.": what was not saved, then
 * "Try again."), read where the page reads it.
 */
import { describe, it, expect } from 'vitest';
import { refusalLine } from '../../src/copy/townPages.js';
import { PAGE_WORDS } from '../../src/components/editKit/EditingPage.jsx';
import { toFriendlyAiError } from '../../src/components/dossier/DossierAiConfirms.jsx';
import { t } from '../../src/copy/index.js';
import { VERSION_REFUSALS } from '../../src/copy/versions.js';

describe('a settlement page\'s failure lines, in the approved form', () => {
  it('F1, F2: the town pages\' save and change', () => {
    expect(refusalLine('save_failed', 'Hollowmere')).toBe('This was not saved. Try again.');
    expect(refusalLine('save_refused', 'Hollowmere')).toBe('This was not saved. Try again.');
    expect(refusalLine('no_such_code', 'Hollowmere')).toBe('This was not changed. Try again.');
  });
  it('F3: the editing page\'s save', () => {
    expect(PAGE_WORDS.refused).toBe('This was not saved. Try again.');
  });
  it('F4: the narrative layer', () => {
    expect(toFriendlyAiError(new Error('engine said no'))).toBe('The narrative layer was not generated. Try again.');
  });
  it('F5: the notes', () => {
    expect(t('errors.notesSaveFail')).toBe('Those notes were not saved. Your text is still here. Try again.');
  });
  // RE-AIMED (VERSIONS, 2026-12-24): the same two failures, in the new page's words
  it('F6, F7: a version not restored, a snapshot not taken', () => {
    expect(VERSION_REFUSALS.not_restored).toBe('The settlement wasn\u2019t restored. Try again.');
    expect(VERSION_REFUSALS.not_taken).toBe('The snapshot wasn\u2019t taken. Try again.');
  });
  it('F8: a section\'s reroll', () => {
    expect(t('refusals.rerollFailed.body')).toBe('The settlement is unchanged. Try again.');
  });
});
