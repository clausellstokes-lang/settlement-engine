/** @vitest-environment jsdom */
/**
 * sessionEvictedBannerOneSentence.test.jsx: the eviction banner says ONE sentence in every state
 * and reads nothing of the settlement on screen (ENGINE-CURE 8, unit B3-1, the chair's ruling).
 *
 * Two predecessors measured that, once the eviction's sign-out has run, the store cannot tell a
 * made, unsaved settlement from a saved one (the sign-out clears the save id and the library), so
 * a banner that chose its words by the settlement would say something untrue over a saved town.
 * The ruling: one sentence, true of a draft, of a saved town with an edit staged and of a saved
 * town with nothing staged, and no test of state at all. The sentence's clauses were re-run by
 * execution before it was written (STATE, ENGINE-CURE 8).
 *
 * Arm 1 renders the banner over the three states and asserts the same whole sentence each time.
 * Arm 2 reads the component's source: its one store read is the eviction flag.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { useStore } from '../../src/store/index.js';
import SessionEvictedBanner from '../../src/components/SessionEvictedBanner.jsx';

const SOURCE = join(import.meta.dirname, '..', '..', 'src', 'components', 'SessionEvictedBanner.jsx');

// STRICT J 1, row 53, by the chair's ruling of 04:17 UTC on 2026-12-16.
export const BANNER_SENTENCE = 'You were signed out: your account signed in on another device. '
  + 'What is not saved yet is kept only while this page is open. '
  + 'To keep it, sign in again here with your password, or open an emailed sign-in link in another tab. '
  + 'Any other way of signing in reloads this page and loses it.';

const TOWN = { name: 'Banner-Town', npcs: [] };
const STATES = {
  'a draft (made, not saved)': (s) => { s.settlement = TOWN; s.activeSaveId = null; s.pendingEditsQueue = []; },
  'a saved town, nothing staged': (s) => { s.settlement = TOWN; s.activeSaveId = 'save-1'; s.pendingEditsQueue = []; },
  'a saved town with an edit staged': (s) => {
    s.settlement = TOWN; s.activeSaveId = 'save-1';
    s.pendingEditsQueue = [{ id: 'e1', kind: 'rename-npc', ownerRef: { id: 'save:save-1' } }];
  },
  'no settlement at all': (s) => { s.settlement = null; s.activeSaveId = null; s.pendingEditsQueue = []; },
};

afterEach(() => { cleanup(); useStore.setState((s) => { s.sessionEvicted = false; }); });

const spoken = (el) => (el?.textContent || '').replace(/\s+/g, ' ').replace(/\s*Dismiss\s*$/, '').trim();

describe('B3-1: the eviction banner, one sentence in every state', () => {
  for (const [label, prepare] of Object.entries(STATES)) {
    it(`prints the ruled sentence whole over ${label}`, () => {
      useStore.setState((s) => { prepare(s); s.sessionEvicted = true; });
      const { getByRole } = render(<SessionEvictedBanner />);
      expect(spoken(getByRole('alert'))).toBe(BANNER_SENTENCE);
    });
  }

  it('reads nothing from the store but the eviction flag', () => {
    const src = readFileSync(SOURCE, 'utf8');
    const reads = [...src.matchAll(/useStore\s*\(([^;]*?)\);/g)].map((m) => m[1].replace(/\s+/g, ''));
    expect(reads).toEqual(['(s)=>s.sessionEvicted']);
    expect(src.match(/useStore/g)?.length, 'useStore is imported once and called once').toBe(2);
    expect(src).not.toMatch(/getState\s*\(/); // anchored: `src` holds the one read pinned above
    expect(src).not.toMatch(/\b(settlement|activeSaveId|pendingEditsQueue|savedSettlements|draftOrigin)\b/); // anchored: `src` holds the one read pinned above
  });
});
