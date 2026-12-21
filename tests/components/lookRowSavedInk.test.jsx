/**
 * @vitest-environment jsdom
 *
 * LOOK 1, row L5 (the census's owner sheet, i-13: the phase's chip "Saved" at #6a511f on the dark bar's #1b1408, 2.44 to
 * 1; "no house ink reaches 4.5 on this ground"): on the dark bar the chip takes the bar's own ink for a state word
 * (`--lk-db-gold`, as the bar's other words, `.lk-db .lk-word`): the bar names the entry ink so; off the bar it is as before.
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const storeState = { phase: 'draft', canonize: vi.fn(), uncanonize: vi.fn(), eventLog: [], activeSaveId: 'save-1', isSettlementClockBound: () => false };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

afterEach(cleanup);

const sheet = readFileSync(resolve(process.cwd(), 'src/components/organic/dossierBar.css'), 'utf8');

describe('the ink of "Saved" (L5)', () => {
  it('the chip reads the entry ink, as before', async () => {
    const PhaseBadge = (await import('../../src/components/settlement/PhaseBadge.jsx')).default;
    const { getByText } = render(<PhaseBadge chipOnly deskSize={14} />);
    expect(getByText('Saved').style.color).toBe('var(--oc-entry)');
  });
  it('the dark bar names its state word\'s ink as the entry ink', () => {
    expect(sheet).toMatch(/\.lk-db\s*\{[^}]*--oc-entry:\s*var\(--lk-db-gold\)/);
  });
});
