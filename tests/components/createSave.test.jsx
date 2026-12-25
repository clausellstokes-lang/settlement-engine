/** @vitest-environment jsdom */
/**
 * SAVED ON CREATE (2026-12-25), the two memories of the switch. `createSave.js`: which saved settlement stands on Create, by its id alone; what
 * forgets it and what does not. `carriedOver.js`: what a reader had open goes over in the one turn of the switch, and at no other time.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { flushSync } from 'react-dom';
import { useState } from 'react';

import { useStore } from '../../src/store/index.js';
import { forgetCreateSave, keepCreateSave, useCreateSave } from '../../src/components/generate/createSave.js';
import { beginCarry, carried, carry, endCarry, useCarriedState } from '../../src/components/dossier/carriedOver.js';

const INITIAL = useStore.getState();
const A = { id: 'town-a', name: 'Amberfold', tier: 'town' };
const held = () => useCreateSave.getState().id;

beforeEach(() => {
  forgetCreateSave();
  useStore.setState({ ...INITIAL, auth: { ...INITIAL.auth, tier: 'free', user: { id: 'u-1' } }, settlement: A, activeSaveId: 'save-a', generatedAt: '2026-12-25T01:00:00Z' }, true);
  keepCreateSave('save-a');
});
afterEach(() => { cleanup(); endCarry(); forgetCreateSave(); useStore.setState(INITIAL, true); });

describe('the saved settlement that stands on Create', () => {
  test('is kept while the Library empties the store\'s id, and while the settlement itself is changed', () => {
    useStore.getState().clearSavedSettlements('u-1');
    expect(useStore.getState().activeSaveId, 'positive control: the Library emptied it').toBeNull();
    expect(held()).toBe('save-a');
    useStore.setState((s) => { s.settlement = { ...A, population: 900 }; });
    expect(held(), 'an edit of the same settlement').toBe('save-a');
  });

  test('is kept while another settlement is read in the Library', () => {
    useStore.getState().hydrateFromSave({ id: 'save-x', settlement: { id: 'town-x', name: 'Xanthe', tier: 'town' } });
    expect(useStore.getState().activeSaveId).toBe('save-x');
    expect(held()).toBe('save-a');
  });

  test.each([
    ['the way back to the form', () => useStore.getState().clearSettlement()],
    ['a draft restored', () => useStore.getState().setSettlement({ id: 'town-b', name: 'Briar', tier: 'town' })],
    ['a sample visited whose settlement is the very one saved', () => useStore.setState((s) => { s.settlement = { ...A }; s.activeSaveId = null; s.generatedAt = '2026-12-25T02:00:00Z'; })],
    ['a sign-out', () => useStore.setState((s) => { s.auth = { ...s.auth, user: null, tier: 'anon' }; })],
    ['another account', () => useStore.setState((s) => { s.auth = { ...s.auth, user: { id: 'u-2' } }; })],
  ])('is forgotten by %s', (_name, door) => {
    expect(held()).toBe('save-a');
    act(() => { door(); });
    expect(held()).toBeNull();
  });

  test('is forgotten by a forge after the Library emptied the store\'s id', () => {
    useStore.getState().clearSavedSettlements('u-1');
    useStore.setState((s) => { s.settlement = { ...A }; s.generatedAt = '2026-12-25T03:00:00Z'; });
    expect(held()).toBeNull();
  });
});

describe('what the reader had open', () => {
  function Filter({ who }) {
    const [value, setValue] = useCarriedState('test.filter', 'all');
    return <button type="button" onClick={() => setValue('guards')}>{`${who}: ${value}`}</button>;
  }
  /** @type {(saved: boolean) => void} */ let change;
  function Page() {
    const [saved, setSaved] = useState(false);
    change = setSaved;
    return saved ? <Filter key="s" who="saved" /> : <Filter key="d" who="draft" />;
  }

  test('goes over in the turn of the switch', () => {
    render(<Page />);
    fireEvent.click(screen.getByRole('button'));
    act(() => { beginCarry(); flushSync(() => change(true)); endCarry(); });
    expect(screen.getByRole('button').textContent).toBe('saved: guards');
  });

  test('begins as it always did at any other time', () => {
    render(<Page />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button').textContent, 'positive control: the filter was pressed').toBe('draft: guards');
    act(() => { change(true); });
    expect(screen.getByRole('button').textContent).toBe('saved: all');
    act(() => { change(false); });
    expect(screen.getByRole('button').textContent).toBe('draft: all');
  });

  test('is handed on inside the switch alone', () => {
    carry('test.word', 'lost');
    expect(carried('test.word')).toBeUndefined();
    beginCarry();
    carry('test.word', 'kept');
    expect(carried('test.word')).toBe('kept');
    endCarry();
    expect(carried('test.word')).toBeUndefined();
  });
});
