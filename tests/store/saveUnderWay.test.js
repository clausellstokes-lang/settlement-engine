/**
 * SAVED ON CREATE (2026-12-25), store/saveUnderWay.js: the mark of the settlement in the editor, one settlement by its id, and what is out. With them the
 * save promised before a sign-in, whose handler stands in store/index.js: its id is bound only while its settlement still stands.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { isOut, onOut, outWhile, sameSettlement, standingMark } from '../../src/store/saveUnderWay.js';

vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/store/saveMoments.js', () => ({ recordSaveMomentForActiveSave: vi.fn() }));

const A = { id: 'town-1', name: 'Amberfold', tier: 'town', mapEdits: {} };
const B = { id: 'town-2', name: 'Briar', tier: 'town', mapEdits: {} };
const state = (more) => ({ auth: { user: { id: 'u-1' } }, settlement: A, generatedAt: '1', ...more });

describe('the mark', () => {
  test('stands through a change of the settlement, its name included', () => {
    expect(standingMark(state())).toBe(standingMark(state({ settlement: { ...A, name: 'Harrowmere', population: 9 } })));
  });
  test.each([['another settlement', { settlement: B }], ['another forging of the same sample', { generatedAt: '2' }], ['another account', { auth: { user: { id: 'u-2' } } }], ['none', { settlement: null }]])('differs for %s', (_n, more) => {
    expect(standingMark(state())).toBeTruthy();
    expect(standingMark(state(more))).not.toBe(standingMark(state())); // anchored: the mark above is a word, so this is no comparison of two nothings
  });
  test('one settlement is one by its id, then its seed, then its name', () => {
    expect(sameSettlement(A, { ...A, name: 'Harrowmere' })).toBe(true);
    expect(sameSettlement(A, { ...B, name: A.name })).toBe(false);
    expect(sameSettlement({ _seed: 's' }, { _seed: 's', name: 'x' })).toBe(true);
    expect(sameSettlement({ name: 'x' }, { name: 'x' })).toBe(true);
    expect(sameSettlement(A, null)).toBe(false);
  });
});

test('what is out rests the other until it ends, whether it lands or fails', async () => {
  const heard = vi.fn();
  const off = onOut(heard);
  /** @type {() => void} */ let land = () => {};
  const save = outWhile('save', new Promise((r) => { land = () => r('id'); }));
  expect([isOut('save'), isOut('roll')]).toEqual([true, false]);
  land();
  expect(await save).toBe('id');
  expect(isOut('save')).toBe(false);
  await expect(outWhile('roll', Promise.reject(new Error('offline')))).rejects.toThrow('offline');
  expect(isOut('roll')).toBe(false);
  expect(heard).toHaveBeenCalledTimes(4);
  off();
});

describe('the save promised before a sign-in', () => {
  /** @type {any} */ let useStore; /** @type {any} */ let saves; /** @type {any} */ let intents; /** @type {any} */ let INITIAL;
  beforeEach(async () => {
    ({ useStore } = await import('../../src/store/index.js'));
    ({ saves } = await import('../../src/lib/saves.js'));
    intents = await import('../../src/lib/authIntents.js');
    INITIAL ??= useStore.getState();
    useStore.setState({ ...INITIAL, auth: { ...INITIAL.auth, tier: 'free', user: { id: 'u-1' } }, settlement: A, activeSaveId: null, generatedAt: '1' }, true);
  });
  afterEach(() => { vi.restoreAllMocks(); useStore.setState(INITIAL, true); });

  async function promised(meanwhile) {
    /** @type {(id: string) => void} */ let answer = () => {};
    vi.spyOn(saves, 'save').mockReturnValue(new Promise((r) => { answer = r; }));
    intents.setPending(intents.INTENTS.SAVE_SETTLEMENT, { name: A.name, tier: A.tier, settlement: A, config: null });
    const done = intents.consume({ user: { id: 'u-1' } });
    await vi.waitFor(() => expect(saves.save).toHaveBeenCalledTimes(1));
    meanwhile();
    answer('save-1');
    await done;
    return useStore.getState();
  }
  test('is bound to its settlement', async () => {
    expect((await promised(() => {})).activeSaveId).toBe('save-1');
  });
  test('is bound to nothing where that settlement was discarded or forged over meanwhile', async () => {
    expect((await promised(() => useStore.getState().clearSettlement())).activeSaveId).toBeNull();
    useStore.setState({ settlement: A, generatedAt: '1' });
    vi.restoreAllMocks();
    const now = await promised(() => useStore.setState({ settlement: B, generatedAt: '2' }));
    expect(now.activeSaveId).toBeNull();
    expect(now.settlement.name).toBe('Briar');
  });
});
