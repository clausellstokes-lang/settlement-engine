/** @vitest-environment jsdom */
/**
 * tests/ui/draftForgeAgainSignedOut.test.jsx: THE DRAFT'S "FORGE AGAIN" FOR A SIGNED-OUT VISITOR (CURES LOOK 3, unit (27) a4; the
 * owner's word of about 11:15 UTC on 2026-12-16, "One roll per anonymous per day ... If they want more they need to make an
 * account", ruled by the chair at 11:19 UTC). After the day's forge, the draft's Actions line reads "Sign in to forge again", its
 * note "One forge a day without an account.", and a press opens the house's sign-in pop-up (the draft's onSignIn), never a forge.
 * Before the day is spent, and for a signed-in visitor, "Forge again" stands as it was.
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
  it('after the day\'s forge: "Sign in to forge again", its note, and a press opens sign-in, never a forge', () => {
    const draft = draftOf();
    const { container } = render(<DraftActions draft={draft} reveal={() => {}} />);
    const line = screen.getByRole('button', { name: /^Sign in to forge again/ });
    expect(container.textContent).toContain('One forge a day without an account.');
    expect(screen.queryByRole('button', { name: /^Forge again/ })).toBeNull();
    fireEvent.click(line);
    expect(draft.onSignIn).toHaveBeenCalledTimes(1);
    expect(draft.handleGenerate).not.toHaveBeenCalled();
  });

  it('before the day is spent: "Forge again" as it was', () => {
    state.atCap = false;
    render(<DraftActions draft={draftOf()} reveal={() => {}} />);
    expect(screen.getByRole('button', { name: /^Forge again/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Sign in to forge again/ })).toBeNull();
  });

  it('signed in: "Forge again" as it was, whatever the visitor counter reads', () => {
    state.store.auth = { tier: 'free' };
    render(<DraftActions draft={draftOf()} reveal={() => {}} />);
    expect(screen.getByRole('button', { name: /^Forge again/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Sign in to forge again/ })).toBeNull();
  });
});
