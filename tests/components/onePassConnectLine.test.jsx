/** LOOK 2 (the chair's ruling of 14:24 UTC on 2026-12-21): the narrative layer's connection line. */
import { describe, it, expect } from 'vitest';
import { toFriendlyAiError } from '../../src/components/dossier/DossierAiConfirms.jsx';

describe('the connection line', () => {
  it('reads the chair\'s words', () => {
    expect(toFriendlyAiError(new Error('Failed to fetch'))).toBe('Not connected. Check your connection, then try again.');
  });
});
