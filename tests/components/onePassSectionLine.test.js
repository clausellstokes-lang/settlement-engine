/** LOOK 2 (the chair's ruling of 14:24 UTC on 2026-12-21): the dossier section's failure line. */
import { describe, it, expect } from 'vitest';
import { t } from '../../src/copy/index.js';

describe('the dossier section\'s failure line', () => {
  it('reads the chair\'s words', () => {
    expect(t('errors.dossierSection')).toBe('This section of the dossier did not load.');
  });
});
