/** @vitest-environment jsdom */
/**
 * editKitSecretEye.test.jsx (security, by guarantee): A SECRET'S OWN EYE, THE KIT'S PART (EDIT KIT 2; the chair's ruling of 20:48
 * UTC on 2026-12-18, point 3). Three states: written shown is open; written hidden is closed; not written follows "Hide all
 * secrets" (closed where it says Yes, open where it says No, closed where it is not known). A private link shows no secret: there
 * the eye is closed and inert and its written state untouched. A closed card closes its secret's eye too. A press asks the state
 * it wants and writes exactly one address.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, act, renderHook, screen } from '@testing-library/react';
import { EditKitContext } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState, secretEyeState, sharingWayOf, secretsSwitchOf, overridesAfterEye } from '../../src/components/editKit/editKitState.js';
import { SecretEye } from '../../src/components/editKit/PartMarks.jsx';
import { readShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';

afterEach(() => cleanup());
const SECRET = 'field:npc:mira:secret';
const CARD = 'card:npc:mira';
const written = (hidden) => (hidden === undefined ? null : writeShareVeil(null, [{ address: SECRET, hidden }]));

describe('what a secret\'s eye draws', () => {
  it('the table: its own writing first, else the switch, else closed', () => {
    const rows = [];
    for (const w of [true, false, undefined]) for (const hideAll of [true, false, null]) {
      rows.push([w, hideAll, secretEyeState({ overrides: written(w), address: SECRET, hideAll, way: 'public' }).closed]);
    }
    expect(rows).toEqual([
      [true, true, true], [true, false, true], [true, null, true],
      [false, true, false], [false, false, false], [false, null, false],
      [undefined, true, true], [undefined, false, false], [undefined, null, true],
    ]);
  });
  it('on each way: not shared and the Gallery work; a private link draws it closed and inert, its writing untouched', () => {
    for (const way of ['none', 'public']) expect(secretEyeState({ overrides: written(false), address: SECRET, hideAll: true, way })).toEqual({ closed: false, inert: false, why: null });
    expect(secretEyeState({ overrides: written(false), address: SECRET, hideAll: false, way: 'private' })).toEqual({ closed: true, inert: true, why: 'private' });
  });
  it('the card\'s eye wins: a closed card draws its secret\'s eye closed and inert', () => {
    const ov = overridesAfterEye(written(false), CARD);
    expect(secretEyeState({ overrides: ov, address: SECRET, hideAll: false, way: 'public' })).toEqual({ closed: true, inert: true, why: 'card' });
  });
  it('the way from the row\'s own fields', () => {
    expect(sharingWayOf({ is_public: true, public_slug: 'a' })).toBe('public');
    expect(sharingWayOf({ is_public: true, public_slug: null, unlisted_slug: 'b' })).toBe('private');
    expect(sharingWayOf({ is_public: false, unlisted_slug: 'b' })).toBe('private');
    expect(sharingWayOf({ is_public: false })).toBe('none');
    expect(sharingWayOf(null)).toBe('none');
    expect([secretsSwitchOf({ gallery_share_dm: false }), secretsSwitchOf({ gallery_share_dm: true }), secretsSwitchOf({})]).toEqual([true, false, null]);
  });
});

/** The maker's page with the kit's own state, Edit mode on. */
function Page({ overrides = null, way = 'public', hideAll = true, setEye }) {
  const kit = useEditKitState({ owner: true, saveId: 's1', overrides, edits: [], sharing: { way, hideAll }, setEye });
  return <EditKitContext.Provider value={{ ...kit, editing: true }}><p>Mira<SecretEye address={SECRET} name="Mira" /></p></EditKitContext.Provider>;
}

describe('a press on a secret\'s eye', () => {
  it('asks the state it wants and writes exactly that one address', async () => {
    const setEye = vi.fn(async (_id, address, closed) => writeShareVeil(written(true), [{ address, hidden: closed }]));
    render(<Page overrides={written(true)} setEye={setEye} />);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Show Mira\u2019s secret' })); });
    expect(setEye).toHaveBeenCalledTimes(1);
    expect(setEye).toHaveBeenCalledWith('s1', SECRET, false);
    expect(screen.getByRole('button', { name: 'Hide Mira\u2019s secret' })).toBeTruthy();
  });
  it('the switch\'s Yes draws it closed; pressed, it asks open', async () => {
    const setEye = vi.fn(async () => written(false));
    render(<Page hideAll setEye={setEye} />);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Show Mira\u2019s secret' })); });
    expect(setEye).toHaveBeenCalledWith('s1', SECRET, false);
  });
  it('on a private link it is inert: drawn closed, its name says why, a press makes no call', async () => {
    const setEye = vi.fn(async () => null);
    render(<Page way="private" overrides={written(false)} setEye={setEye} />);
    const eye = screen.getByRole('button', { name: 'Secrets stay hidden on a private link' });
    expect(eye.getAttribute('title')).toBe('Secrets stay hidden on a private link');
    expect(eye.querySelector('[data-mark="closed-lid"]')).not.toBeNull();
    await act(async () => { fireEvent.click(eye); });
    expect(setEye).not.toHaveBeenCalled();
  });
  it('a closed card: inert, with the card\'s own words for why', async () => {
    const setEye = vi.fn(async () => null);
    render(<Page overrides={overridesAfterEye(null, CARD)} setEye={setEye} />);
    const eye = screen.getByRole('button', { name: 'Hidden from readers' });
    await act(async () => { fireEvent.click(eye); });
    expect(setEye).not.toHaveBeenCalled();
  });
  it('the optimistic state changes that one address alone', async () => {
    let finish;
    const setEye = vi.fn(() => new Promise((r) => { finish = r; }));
    const base = overridesAfterEye(null, 'card:event:event.x');
    const { result } = renderHook(() => useEditKitState({ owner: true, saveId: 's1', overrides: base, edits: [], sharing: { way: 'public', hideAll: true }, setEye }));
    act(() => { result.current.toggleHide(SECRET); });
    expect(result.current.secretEye(SECRET).closed).toBe(false);
    expect(result.current.isHidden('card:event:event.x')).toBe(true);
    await act(async () => { finish(writeShareVeil(base, [...readShareVeil(base).deltas, { address: SECRET, hidden: false }])); });
  });
});

describe('an inert secret\'s eye asks nothing, at the door and at the part alike', () => {
  it('the door: a private link, or a closed card, makes no call', async () => {
    const setEye = vi.fn(async () => null);
    for (const [overrides, way] of [[written(false), 'private'], [overridesAfterEye(null, CARD), 'public']]) {
      const { result, unmount } = renderHook(() => useEditKitState({ owner: true, saveId: 's1', overrides, edits: [], sharing: { way, hideAll: false }, setEye }));
      await act(async () => { await result.current.toggleHide(SECRET); });
      unmount();
    }
    expect(setEye).not.toHaveBeenCalled();
  });
  it('the part: an inert eye never presses the door', () => {
    const toggleHide = vi.fn();
    const kit = { owner: true, editing: true, secretEye: () => ({ closed: true, inert: true, why: 'private' }), failedEye: () => null, toggleHide };
    render(<EditKitContext.Provider value={kit}><SecretEye address={SECRET} name="Mira" /></EditKitContext.Provider>);
    fireEvent.click(screen.getByRole('button', { name: 'Secrets stay hidden on a private link' }));
    expect(toggleHide).not.toHaveBeenCalled();
  });
  it('nothing on any page but the maker\'s own, and nothing out of Edit mode', () => {
    const { container, rerender } = render(<SecretEye address={SECRET} name="Mira" />);
    expect(container.innerHTML).toBe('');
    rerender(<EditKitContext.Provider value={{ owner: true, editing: false, secretEye: () => ({ closed: false, inert: false, why: null }), failedEye: () => null }}><SecretEye address={SECRET} name="Mira" /></EditKitContext.Provider>);
    expect(container.innerHTML).toBe('');
  });
});
