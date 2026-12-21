/** @vitest-environment jsdom */
/**
 * editKitSignedOut.test.jsx (security, by guarantee): THE SIGNED-OUT PRESS (EDIT KIT 2; the chair's word of 20:22 UTC on
 * 2026-12-18). A Save or an eye pressed while the maker is signed out opens the site's own sign-in pop-up and makes no call; the
 * kit knows it from the account state before any call, never from a refusal's words. The editing page, once open, keeps its
 * words when the account signs out under it. Another account signed in is no maker: the kit is inert for it.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, act, screen } from '@testing-library/react';
import { EditKitContext } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import EditingPage from '../../src/components/editKit/EditingPage.jsx';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { editKitTown } from '../fixtures/editKitTown.js';
import { InRail, pressOf } from './editTabsInRail.jsx';
// RE-AIMED (EDIT TABS 6, unit (a); the chair's word of 11:44 UTC on 2026-12-19): the page's presses are the bookmark's lines
// now; the page is mounted inside the bookmark (InRail) and each press found by its words there first (pressOf); every
// assertion letter for letter but where a line below says otherwise.

afterEach(() => { cleanup(); window.history.replaceState(null, '', '/'); });
const record = editKitTown();

/** The maker's page as SettlementDetail.jsx computes it: owner from the account; signed in from the account. */
function Page({ owner, signedIn, onSignIn, saveEdits, setEye }) {
  const kit = useEditKitState({ owner, signedIn, onSignIn, saveId: 's1', overrides: null, edits: [], record, saveEdits, setEye });
  React.useEffect(() => { if (kit.owner && !kit.editing) kit.toggleEditing(); }, [kit]);
  return (
    <EditKitContext.Provider value={kit}>
      <InRail name="History" settlement={record}>{kit.openAddress ? <EditingPage address={kit.openAddress} /> : <HistoryTab settlement={record} narrativeNote={null} />}</InRail>
    </EditKitContext.Provider>
  );
}

describe('a press while signed out', () => {
  it('Save opens the sign-in pop-up, makes no call, and the typed words stand under it', async () => {
    const onSignIn = vi.fn();
    const saveEdits = vi.fn(async () => []);
    const props = { onSignIn, saveEdits, setEye: vi.fn() };
    const { rerender } = render(<Page owner signedIn {...props} />);
    await act(async () => { fireEvent.click(screen.getByLabelText('Edit The Long Flood')); });
    const desc = screen.getByRole('textbox', { name: 'Description' });
    desc.innerHTML = 'Typed before the sign-out.'; fireEvent.input(desc);
    // the account signs out under the open page (another window, a session that ends)
    rerender(<Page owner={false} signedIn={false} {...props} />);
    expect(screen.getByRole('textbox', { name: 'Description' }).textContent).toBe('Typed before the sign-out.');
    await act(async () => { fireEvent.click(pressOf('Save')); });
    expect(onSignIn).toHaveBeenCalledTimes(1);
    expect(saveEdits).not.toHaveBeenCalled();
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.getByRole('textbox', { name: 'Description' }).textContent).toBe('Typed before the sign-out.');
    expect(pressOf('Save').disabled).toBe(false);
  });
  it('an eye opens the sign-in pop-up, makes no call, and moves nothing', async () => {
    const onSignIn = vi.fn();
    const setEye = vi.fn(async () => null);
    const props = { onSignIn, setEye, saveEdits: vi.fn() };
    const { rerender } = render(<Page owner signedIn {...props} />);
    rerender(<Page owner={false} signedIn={false} {...props} />);
    await act(async () => { fireEvent.click(screen.getByLabelText('Hide The Long Flood')); });
    expect(onSignIn).toHaveBeenCalledTimes(1);
    expect(setEye).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Hide The Long Flood')).toBeTruthy();
    expect(document.querySelector('[data-edit-kit-failed]')).toBeNull();
  });
  it('another account signed in is no maker: nothing of the kit stands for it', () => {
    const props = { onSignIn: vi.fn(), setEye: vi.fn(), saveEdits: vi.fn() };
    const { rerender, container } = render(<Page owner signedIn {...props} />);
    rerender(<Page owner={false} signedIn {...props} />);
    expect(container.querySelector('[data-edit-kit-part], [data-mark]')).toBeNull();
  });
  it('NOT VACUOUS: never the maker on this page, signed out, nothing of the kit stands', () => {
    const { container } = render(<Page owner={false} signedIn={false} onSignIn={vi.fn()} setEye={vi.fn()} saveEdits={vi.fn()} />);
    expect(container.querySelector('[data-edit-kit-part], [data-mark]')).toBeNull();
  });
});
