/** @vitest-environment jsdom */
/**
 * editKitSecretTrue.test.jsx (security, by guarantee; EDIT KIT 3, the chair's ruling of 22:04 UTC on 2026-12-18, (d)): THE PAGE
 * READS A SECRET'S EYE AS THE SERVER DOES, and one eye is one write. A person's entry holding the old switch's true reads as
 * that secret's eye written shown, where no writing at the secret's own address stands; and wherever the kit writes that eye,
 * the true goes in the same write, whatever state is written.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { cleanup, act, renderHook } from '@testing-library/react';
import { useEditKitState, secretEyeState, secretWritten } from '../../src/components/editKit/editKitState.js';
import { readShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';

afterEach(() => cleanup());
const SECRET = 'field:npc:mira:secret';
const withTrue = (o) => ({ ...(o || {}), mira: { ...((o || {}).mira || {}), revealDm: true } });
const marked = (...deltas) => writeShareVeil(null, deltas);

describe('the reader: writing, else the true, else not written', () => {
  it('no writing and the true: shown, whatever the switch', () => {
    for (const hideAll of [true, false, null]) {
      expect(secretEyeState({ overrides: withTrue(marked()), address: SECRET, hideAll, way: 'public' })).toEqual({ closed: false, inert: false, why: null });
      expect(secretEyeState({ overrides: withTrue(null), address: SECRET, hideAll, way: 'none' }).closed).toBe(false);
    }
  });
  it('a writing at the secret\'s own address wins over the true', () => {
    expect(secretEyeState({ overrides: withTrue(marked({ address: SECRET, hidden: true })), address: SECRET, hideAll: false, way: 'public' }).closed).toBe(true);
  });
  it('a private link still wins over the true (a closed card and a true cannot stand in one entry)', () => {
    expect(secretEyeState({ overrides: withTrue(marked()), address: SECRET, hideAll: false, way: 'private' })).toEqual({ closed: true, inert: true, why: 'private' });
  });
  it('a true on another person reads nothing here', () => {
    const o = { ...marked(), other: { revealDm: true } };
    expect(secretEyeState({ overrides: o, address: SECRET, hideAll: true, way: 'public' }).closed).toBe(true);
  });
});

describe('the writer: one eye, one write', () => {
  it('written hidden or shown, the person\'s true goes in the same write; its other flags stay', () => {
    for (const hidden of [true, false]) {
      const o = { ...marked(), mira: { revealDm: true, allowImport: false } };
      const out = secretWritten(o, SECRET, hidden);
      expect(out.mira).toEqual({ allowImport: false });
      expect(readShareVeil(out).deltas).toEqual([{ address: SECRET, hidden }]);
    }
    const out = secretWritten(withTrue(marked()), SECRET, false);
    expect(out.mira).toBeUndefined();
  });
  it('the writing taken away afterwards leaves the eye not written, never shown by the old true', () => {
    const out = secretWritten(withTrue(marked()), SECRET, true);
    const takenAway = writeShareVeil(out, readShareVeil(out).deltas.filter((d) => d.address !== SECRET));
    expect(secretEyeState({ overrides: takenAway, address: SECRET, hideAll: true, way: 'public' }).closed).toBe(true);
  });
  it('the eye\'s door: a true reads shown, so a press asks to hide, and the page holds no true while it waits', async () => {
    let finish;
    const setEye = vi.fn(() => new Promise((r) => { finish = r; }));
    const base = withTrue(marked());
    const { result } = renderHook(() => useEditKitState({ owner: true, saveId: 's1', overrides: base, edits: [], sharing: { way: 'public', hideAll: false }, setEye }));
    expect(result.current.secretEye(SECRET).closed).toBe(false);
    act(() => { result.current.toggleHide(SECRET); });
    expect(setEye).toHaveBeenCalledWith('s1', SECRET, true);
    expect(result.current.secretEye(SECRET).closed).toBe(true);
    await act(async () => { finish(secretWritten(base, SECRET, true)); });
  });
});
