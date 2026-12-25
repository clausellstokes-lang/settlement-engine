/** @vitest-environment jsdom */
/**
 * WHAT A SIGN-OUT AND A SIGN-IN DO WITH THE SETTLEMENT IN THE EDITOR (2026-12-25): a sign-out the person asked for leaves nothing of theirs to the next;
 * the eviction's road keeps the work; a sign-in with Google or Discord is no leaving, and the save promised before it is kept on the way back.
 */
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { auth as authService } from '../../src/lib/auth.js';
import { INTENTS, clearPending, setPending } from '../../src/lib/authIntents.js';
import { clearDraft, readDraft, writeDraft } from '../../src/lib/pendingSaveDraft.js';
import { saves } from '../../src/lib/saves.js';
import { useStore } from '../../src/store/index.js';
import { signInTripStands } from '../../src/store/tabDraft.js';

const INITIAL = useStore.getState();
const TOWN = { id: 'town-1', name: 'Amberfold', tier: 'town', mapEdits: {} };
const signedIn = (more = {}) => useStore.setState((s) => { s.auth = { ...s.auth, tier: 'free', role: 'user', user: { id: 'u-1' } }; Object.assign(s, { settlement: TOWN, activeSaveId: 's-1', draftOrigin: 'account' }, more); });
beforeEach(() => { sessionStorage.clear(); localStorage.clear(); clearPending(); useStore.setState(INITIAL, true); });
afterEach(() => { vi.restoreAllMocks(); clearPending(); clearDraft(); });

test('"Sign out": the settlement, its last change and the copy on the device go; an eviction keeps the settlement on screen', async () => {
  signedIn({ lastChange: { saveId: 's-1', halves: [] } });
  writeDraft({ name: 'Amberfold', settlement: TOWN }, 'u-1');
  useStore.getState().clearAuth();
  expect(useStore.getState().settlement?.name, 'the eviction\'s road').toBe('Amberfold');
  signedIn();
  expect(await useStore.getState().authSignOut()).toBe(true);
  expect(useStore.getState()).toMatchObject({ settlement: null, activeSaveId: null, lastChange: null });
  expect(readDraft('u-1')).toBeNull();
});

test('a sign-out that failed takes nothing', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(authService, 'signOut').mockRejectedValue(new Error('offline'));
  signedIn();
  expect(await useStore.getState().authSignOut()).toBe(false);
  expect(useStore.getState().settlement?.name).toBe('Amberfold');
});

test('the copy of a save that did not land is offered to its owner alone', () => {
  writeDraft({ name: 'Amberfold', settlement: TOWN }, null);
  expect(readDraft('u-1'), 'with no owner none is kept').toBeNull();
  writeDraft({ name: 'Amberfold', settlement: TOWN }, 'u-1');
  expect(readDraft('u-2')).toBeNull();
  expect(readDraft(null)).toBeNull();
  expect(readDraft('u-1')?.settlement).toEqual(TOWN);
});

test('a visitor\'s town waits for a sign-in that leaves the site; one that did not leave, and a town that is no visitor\'s, mark nothing', async () => {
  const goes = vi.spyOn(authService, 'signInWithOAuth').mockResolvedValue(/** @type {any} */ ({ url: 'x' }));
  useStore.setState({ settlement: TOWN, activeSaveId: null, draftOrigin: 'anon' });
  await useStore.getState().authOAuth('google');
  expect(signInTripStands()).toBe(true);
  goes.mockResolvedValue(/** @type {any} */ ({ mock: true }));
  await useStore.getState().authOAuth('google');
  expect(signInTripStands()).toBe(false);
  goes.mockRejectedValue(new Error('not enabled'));
  await expect(useStore.getState().authOAuth('google')).rejects.toThrow();
  expect(signInTripStands()).toBe(false);
  goes.mockResolvedValue(/** @type {any} */ ({ url: 'x' }));
  useStore.setState({ draftOrigin: 'account' });
  await useStore.getState().authOAuth('google');
  expect(signInTripStands()).toBe(false);
});

test('the save promised before it is made as the session is read, once', async () => {
  const save = vi.spyOn(saves, 'save').mockResolvedValue('s-9');
  vi.spyOn(authService, 'getSession').mockResolvedValue(/** @type {any} */ ({ user: { id: 'u-1' }, session: {}, tier: 'free', role: 'user' }));
  setPending(INTENTS.SAVE_SETTLEMENT, { name: 'Amberfold', tier: 'town', settlement: TOWN });
  useStore.setState({ settlement: TOWN, activeSaveId: null, draftOrigin: 'anon' });
  await useStore.getState().initAuth();
  await vi.waitFor(() => expect(useStore.getState().activeSaveId).toBe('s-9'));
  await useStore.getState().initAuth();
  await new Promise((r) => { setTimeout(r, 20); });
  expect(save).toHaveBeenCalledTimes(1);
});
