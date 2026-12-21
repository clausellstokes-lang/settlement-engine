/** @vitest-environment jsdom */
/**
 * tests/ui/draftForgeAgainSignedOut.test.jsx: THE DRAFT'S "FORGE AGAIN" FOR A SIGNED-OUT VISITOR (CURES LOOK 3, unit (27) a4; the
 * owner's word of about 11:15 UTC on 2026-12-16, "One roll per anonymous per day ... If they want more they need to make an
 * account", ruled by the chair at 11:19 UTC). After the day's forge, the draft's Actions line reads "Sign in to forge again", its
 * note "One forge a day without an account.", and a press opens the house's sign-in pop-up (the draft's onSignIn), never a forge.
 * Before the day is spent, and for a signed-in visitor, "Forge again" stands as it was.
 * RE-AIMED BY POP-UPS 2 (the owner's words of 19:43 UTC on 2026-12-20; the chair's M-ACT (1)): neither line is drawn in a made
 * town's Actions any more, for any visitor, and nothing stands in their place.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const state = vi.hoisted(() => ({ store: { auth: { tier: 'anon' }, activeSaveId: null, savedSettlements: [] }, atCap: true }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(state.store);
  useStore.getState = () => state.store;
  return { useStore };
});
vi.mock('../../src/lib/anonGenCounter.js', () => ({ anonAtCap: () => state.atCap }));
vi.mock('../../src/components/generate/SaveToLibraryButton.jsx', () => ({ SaveToLibraryButton: () => null }));
vi.mock('../../src/components/BuyThisDossier.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/generate/ExportDraftButton.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/dossier/SimulationDrawer.jsx', () => ({ default: () => null }));

const { default: DraftActions } = await import('../../src/components/organic/DraftActions.jsx');

afterEach(() => { cleanup(); state.store.auth = { tier: 'anon' }; state.atCap = true; });

const draftOf = (over = {}) => ({ settlement: { name: 'Lyssoka', tier: 'town' }, canSave: false, handleGenerate: vi.fn(),
  handleNewSettlement: vi.fn(), onSignIn: vi.fn(), generating: false, ...over });

describe('the draft\'s forge again, signed out', () => {
  it('after the day\'s forge: no "Sign in to forge again", no note, and nothing in the Actions forges', () => {
    const draft = draftOf();
    const { container } = render(<DraftActions draft={draft} reveal={() => {}} />);
    expect(screen.queryByRole('button', { name: /^Sign in to forge again/ })).toBeNull();
    expect(container.textContent).not.toContain('One forge a day without an account.');
    expect(screen.queryByRole('button', { name: /^Forge again/ })).toBeNull();
    for (const b of screen.queryAllByRole('button')) fireEvent.click(b);
    expect(draft.handleGenerate).not.toHaveBeenCalled();
  });

  it('before the day is spent: no "Forge again"', () => {
    state.atCap = false;
    render(<DraftActions draft={draftOf()} reveal={() => {}} />);
    expect(screen.queryByRole('button', { name: /^Forge again/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Sign in to forge again/ })).toBeNull();
  });

  it('signed in: no "Forge again", whatever the visitor counter reads', () => {
    state.store.auth = { tier: 'free' };
    render(<DraftActions draft={draftOf()} reveal={() => {}} />);
    expect(screen.queryByRole('button', { name: /^Forge again/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Sign in to forge again/ })).toBeNull();
  });
});
