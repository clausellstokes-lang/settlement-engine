/** @vitest-environment jsdom */
/**
 * tests/components/emptyLibraryNoNote.test.jsx: THE NOTE LEAVES THE EMPTY LIBRARY (the
 * first screens' reader's row 28; the chair's N-136 point 2 (f)).
 *
 * THE GUARANTEE: the empty Library (SampleDashboard, the body the Library shows while it
 * holds no save) prints no note in a keeper's voice and no control that dismisses one: it
 * is its label, its one line and its samples, with no account and signed in with no save,
 * whatever a reader dismissed before (no stored key of a reader's dismissals is read or
 * written). By the plain surface (COMMON point 15): on a working surface the app does not
 * speak in a persona's voice, and a reassurance and ornament go.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));

const { SampleDashboard } = await import('../../src/components/settlements/SampleDashboard.jsx');
const { SAMPLE_SETTLEMENTS } = await import('../../src/data/sampleSettlements.js');

beforeEach(() => { try { window.localStorage.clear(); } catch { /* no storage: nothing dismissed */ } });
afterEach(() => cleanup());

describe('the empty Library prints no note', () => {
  for (const tier of ['anon', 'free']) {
    it(`${tier === 'anon' ? 'with no account' : 'signed in with no save'}: its label, its line and its samples, and no note`, () => {
      render(<SampleDashboard onFork={() => {}} tier={tier} />);
      // What stays: the label, the one line, the samples.
      // RE-AIMED BY STRICT F 1 (rows 22 to 25): the empty page's title, its one line and the samples' label.
      expect(screen.getByRole('heading', { name: 'No saved settlements' })).toBeTruthy();
      expect(screen.getByText('Samples')).toBeTruthy();
      // RE-AIMED 2026-12-25 (the owner, 2026-12-25: a sample is visited, the same one for everybody).
      expect(screen.getByText(tier === 'anon' ? 'Visit a sample, or forge your own.' : 'Save a settlement you forge, or visit a sample.')).toBeTruthy();
      expect(SAMPLE_SETTLEMENTS.length).toBeGreaterThan(0);
      // What goes: the note, its voice and the control that dismissed it.
      expect(screen.queryByText(/note from the surveyor/i)).toBeNull();
      expect(screen.queryByText('– S.')).toBeNull();
      expect(screen.queryByRole('button', { name: 'Dismiss the note' })).toBeNull();
      // Nothing of a reader's dismissals is written by showing the empty Library.
      expect(window.localStorage.length).toBe(0);
    });
  }
});
