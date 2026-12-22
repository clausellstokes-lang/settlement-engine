/**
 * LOOK 2, row H2 (docs/chair/2026-12-21/twenty-fifth/look/STATE.md): the buy box's Save first failure line, in the
 * approved form: what was not saved, then "Try again.". A HELD line (money): a commit of its own.
 */
import { describe, it, expect } from 'vitest';
import { t } from '../../src/copy/index.js';

describe('the buy box\'s save failure line, in the approved form', () => {
  it('reads what was not saved, then Try again.', () => {
    expect(t('dossierExport.saveFirst.error')).toBe('This settlement was not saved. Try again.');
  });
});
