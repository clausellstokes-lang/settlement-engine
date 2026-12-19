/** @vitest-environment jsdom */
/**
 * editKitSwitch.test.jsx (security, by guarantee; EDIT KIT 3, THE SWITCH AS DRAWN, the chair's ruling of 01:13 UTC on
 * 2026-12-19): what "Hide all secrets" draws as chosen; the overrides after a press of the switch; the last close of a secret's
 * own eye; and a card the share holds back to start with.
 */
import { describe, it, expect, vi, beforeAll } from 'vitest';
import React from 'react';
import { act, renderHook, render, screen, fireEvent, cleanup } from '@testing-library/react';
import { EditKitContext } from '../../src/components/editKit/EditKitContext.jsx';
import PartMarks from '../../src/components/editKit/PartMarks.jsx';
import {
  switchDrawn, overridesAfterSwitch, cardEyeState, useEditKitState, secretWritten, overridesAfterEye,
} from '../../src/components/editKit/editKitState.js';
import { CARD_KINDS, DEFAULT_VEIL_RULES, readShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';

const person = (id, secret = `the secret of ${id}`) => ({ id, name: `P ${id}`, ...(secret == null ? {} : { secret }) });
const record = { npcs: [person('a'), person('b'), person('c', null)] };
const S = (k) => `field:npc:${k}:secret`;
const save = (dm) => (dm === undefined ? {} : { gallery_share_dm: dm }); // gallery_share_dm false is Yes
const marked = (...deltas) => writeShareVeil(null, deltas);

describe('1. the switch as drawn', () => {
  const draw = (stored, overrides, way = 'public', rec = record) => switchDrawn({ save: save(stored), overrides, record: rec, way });
  it('the table on the listed way', () => {
    // stored Yes
    expect(draw(false, null)).toBe(true);
    expect(draw(false, marked({ address: S('a'), hidden: false }))).toBe(false);
    expect(draw(false, { ...marked({ address: S('a'), hidden: false }), a: { revealDm: false } })).toBe(true); // shown under a closed card
    expect(draw(false, marked({ address: S('a'), hidden: true }, { address: S('b'), hidden: true }))).toBe(true);
    expect(draw(false, marked({ address: S('c'), hidden: false }))).toBe(true); // a person with no secret
    expect(draw(false, marked({ address: S('gone'), hidden: false }))).toBe(true); // a person the record no longer holds
    // stored No
    expect(draw(true, null)).toBe(false);
    expect(draw(true, marked({ address: S('a'), hidden: true }, { address: S('b'), hidden: true }))).toBe(false); // all hidden one by one: the stored switch stays No until the kit writes it
    // not known
    expect(draw(undefined, null)).toBe(null);
    expect(draw(undefined, marked({ address: S('a'), hidden: false }))).toBe(null);
  });
  it('each way of sharing', () => {
    for (const stored of [true, false, undefined]) expect(draw(stored, marked({ address: S('a'), hidden: false }), 'private')).toBe(true);
    expect(draw(false, marked({ address: S('a'), hidden: false }), 'none')).toBe(true);
    expect(draw(true, null, 'none')).toBe(false);
    expect(draw(undefined, null, 'none')).toBe(null);
  });
});

describe('2. the overrides after a press of the switch', () => {
  const rich = () => {
    const o = marked(
      { address: S('a'), hidden: false }, { address: S('b'), hidden: true }, { address: 'card:npc:c', hidden: true },
      { address: 'card:institution:house.x', hidden: true }, { address: 'field:npc:a:goals', hidden: true },
      { address: 'card:relationship:tie.y', hidden: false },
    );
    return { ...o, d: { revealDm: true, allowImport: false }, e: { revealDm: true } };
  };
  const untouched = (o) => ({ ...o, $veil: { ...o.$veil, deltas: o.$veil.deltas.filter((d) => !/^field:npc:[^:]+:secret$/.test(d.address)) } });
  it('Yes: every showing taken out with every old true; every hide stays; nothing else changes', () => {
    const o = rich();
    const out = overridesAfterSwitch(o, true);
    expect(readShareVeil(out).deltas.filter((d) => /:secret$/.test(d.address))).toEqual([{ address: S('b'), hidden: true }]);
    expect(out.d).toEqual({ allowImport: false });
    expect(out.e).toBeUndefined();
    expect({ ...untouched(out), d: undefined }).toEqual({ ...untouched(o), d: undefined, e: undefined });
    expect(overridesAfterSwitch(out, true)).toEqual(out);
  });
  it('No: only the secrets\' own writings that read hidden go; every shown writing and every old true stand; nothing else moves', () => {
    const o = rich();
    const out = overridesAfterSwitch(o, false);
    expect(readShareVeil(out).deltas.filter((d) => /:secret$/.test(d.address))).toEqual([{ address: S('a'), hidden: false }]);
    expect(out.d).toEqual(o.d);
    expect(out.e).toEqual(o.e);
    expect(untouched(out)).toEqual(untouched(o));
    expect(overridesAfterSwitch(out, false)).toEqual(out);
  });
  it('No then Yes: Yes takes the kept shown writings and old trues out', () => {
    const after = overridesAfterSwitch(overridesAfterSwitch(rich(), false), true);
    expect(readShareVeil(after).deltas.filter((d) => /:secret$/.test(d.address))).toEqual([]);
    expect(after.d).toEqual({ allowImport: false });
    expect(after.e).toBeUndefined();
  });
  it('a row the veil never marked, holding nothing to take out, comes back as it was, unmarked', () => {
    const o = { a: { revealDm: false } };
    expect(overridesAfterSwitch(o, true)).toBe(o);
    expect(overridesAfterSwitch(o, false)).toBe(o);
    expect(overridesAfterSwitch(null, true)).toBe(null);
    const t = { a: { revealDm: true }, b: { revealDm: false } };
    expect(overridesAfterSwitch(t, true)).toEqual({ b: { revealDm: false } });
  });
  it('Yes then the drawing reads Yes; No then it reads No', () => {
    const o = rich();
    expect(switchDrawn({ save: save(false), overrides: overridesAfterSwitch(o, true), record, way: 'public' })).toBe(true);
    expect(switchDrawn({ save: save(true), overrides: overridesAfterSwitch(o, false), record, way: 'public' })).toBe(false);
  });
});

describe('3. the last close writes the server\'s row, and the store only after it', () => {
  const setup = (stored, overrides, { way = 'public', setSwitch = vi.fn(async () => null) } = {}) => {
    const update = vi.fn();
    const setEye = vi.fn(async (_id, address, closed) => (address.endsWith(':secret') ? secretWritten(overrides, address, closed) : overridesAfterEye(overrides, address)));
    const sharing = { way, hideAll: stored === undefined ? null : !stored };
    const { result } = renderHook(() => useEditKitState({ owner: true, saveId: 's1', overrides, edits: [], record, sharing, setEye, setSwitch, updateSavedSettlement: update }));
    return { result, update, setEye, setSwitch };
  };
  const switchWrites = (update) => update.mock.calls.filter(([, p]) => 'gallery_share_dm' in p);
  it('the last close calls the writer once with the row and Yes, and lays the store only when it has resolved', async () => {
    let resolve;
    const setSwitch = vi.fn(() => new Promise((r) => { resolve = r; }));
    const { result, update } = setup(true, marked({ address: S('a'), hidden: true }), { setSwitch });
    await act(async () => { result.current.toggleHide(S('b')); await Promise.resolve(); await Promise.resolve(); });
    expect(setSwitch).toHaveBeenCalledTimes(1);
    expect(setSwitch).toHaveBeenCalledWith('s1', true);
    expect(switchWrites(update)).toEqual([]); // not before the server answers
    await act(async () => { resolve(null); await Promise.resolve(); });
    expect(switchWrites(update)).toEqual([['s1', { gallery_share_dm: false }]]);
  });
  it('a rejecting writer: the store stays at No, the eye stays closed, no failure drawn', async () => {
    const setSwitch = vi.fn(async () => { throw new Error('refused'); });
    const { result, update } = setup(true, marked({ address: S('a'), hidden: true }), { setSwitch });
    await act(async () => { await result.current.toggleHide(S('b')); });
    expect(setSwitch).toHaveBeenCalledTimes(1);
    expect(switchWrites(update)).toEqual([]);
    expect(result.current.secretEye(S('b')).closed).toBe(true);
    expect(result.current.failedEye(S('b'))).toBe(null);
  });
  it('no call from a card\'s eye, at a stored Yes, while a secret still reads open, or on a private link', async () => {
    const one = setup(true, null);
    await act(async () => { await one.result.current.toggleHide(S('a')); });
    const all = marked({ address: S('a'), hidden: true }, { address: S('b'), hidden: true });
    const card = setup(true, all);
    await act(async () => { await card.result.current.toggleHide('card:npc:a'); });
    const yes = setup(false, marked({ address: S('a'), hidden: true }, { address: S('b'), hidden: false }));
    await act(async () => { await yes.result.current.toggleHide(S('b')); });
    expect(yes.setEye).toHaveBeenCalledWith('s1', S('b'), true); // a close, while the stored switch is Yes
    const priv = setup(true, marked({ address: S('a'), hidden: true }), { way: 'private' });
    await act(async () => { await priv.result.current.toggleHide(S('b')); });
    for (const x of [one, card, yes, priv]) { expect(x.setSwitch).not.toHaveBeenCalled(); expect(switchWrites(x.update)).toEqual([]); }
  });
});

describe('4. a card the share holds back to start with', () => {
  let town; let picks;
  beforeAll(async () => {
    const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
    town = JSON.parse(JSON.stringify(generateSettlementPipeline({ settType: 'metropolis', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, null, { seed: 'ek-sw-metropolis-0', customContent: {} })));
    picks = Object.fromEntries(['covert-brokerage', 'clandestine-institution', 'criminal-institution', 'tie-debt-leverage']
      .map((cls) => [cls, DEFAULT_VEIL_RULES.find((r) => r.cls === cls).select(town).find((a) => a.startsWith('card:'))]));
  }, 120000);
  it('each default class (found by the veil\'s own rules) reads closed and inert, why default; a written hide too', () => {
    for (const [cls, address] of Object.entries(picks)) {
      expect(address, cls).toBeTruthy();
      expect(cardEyeState({ overrides: null, record: town, address }), cls).toEqual({ closed: true, inert: true, why: 'default' });
      expect(cardEyeState({ overrides: marked({ address, hidden: true }), record: town, address }), cls).toEqual({ closed: true, inert: true, why: 'default' });
    }
  });
  it('a card the defaults do not hide reads as today', () => {
    const held = new Set(Object.values(picks));
    const plain = town.institutions.map((i) => `card:institution:${CARD_KINDS.institution.idOf(i)}`).find((a) => !DEFAULT_VEIL_RULES.some((r) => r.select(town).includes(a)) && !held.has(a));
    expect(plain).toBeTruthy();
    expect(cardEyeState({ overrides: null, record: town, address: plain })).toEqual({ closed: false, inert: false, why: null });
    expect(cardEyeState({ overrides: marked({ address: plain, hidden: true }), record: town, address: plain })).toEqual({ closed: true, inert: false, why: null });
  });
  it('the kit draws it closed, asks nothing on a press, and keeps its count', async () => {
    const address = picks['criminal-institution'];
    const setEye = vi.fn(async () => null);
    const { result } = renderHook(() => useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], record: town, sharing: { way: 'public', hideAll: true }, setEye }));
    expect(result.current.cardEye(address)).toEqual({ closed: true, inert: true, why: 'default' });
    expect(result.current.isHidden(address)).toBe(true);
    await act(async () => { await result.current.toggleHide(address); });
    expect(setEye).not.toHaveBeenCalled();
  });
});

describe('4. the part draws the held-back card', () => {
  it('closed, inert, named "Hidden from readers to start with", and a press asks nothing', () => {
    const toggleHide = vi.fn();
    const kit = { owner: true, editing: true, hasPart: () => false, isHidden: () => true, isEdited: () => false, failedEye: () => null,
      cardEye: () => ({ closed: true, inert: true, why: 'default' }), toggleHide, openPart: () => {} };
    render(<EditKitContext.Provider value={kit}><PartMarks address="card:institution:x" label="The Den" eye /></EditKitContext.Provider>);
    const b = screen.getByRole('button', { name: 'Hidden from readers to start with' });
    expect(b.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(b);
    expect(toggleHide).not.toHaveBeenCalled();
    cleanup();
  });
});
