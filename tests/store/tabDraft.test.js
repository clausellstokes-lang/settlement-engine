/** @vitest-environment jsdom */
/**
 * A VISITOR'S TOWN NOT SAVED LIVES IN ITS TAB ALONE (the owner's order of 2026-12-25): never on the device, and taken up again by a reload of that
 * tab, by a tab the browser had put away, and by the way back from a sign-in its save waits for; by no other load. The browser: e2e/leaving-create.spec.js.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { INTENTS, clearPending, setPending } from '../../src/lib/authIntents.js';
import { markSignInTrip, saveWaitsForSignIn, signInTripStands, spendSignInTrip, townInItsTab, townStays } from '../../src/store/tabDraft.js';

const TOWN = { settlement: { id: 't', name: 'Ashford' }, lastSeed: 's' };
/** @type {{ blob: any }} */ let device;
const door = () => townInItsTab({ getItem: () => device.blob, setItem: (_n, v) => { device.blob = v; }, removeItem: () => { device.blob = null; } });
const says = (/** @type {string | null} */ type) => vi.spyOn(performance, 'getEntriesByType').mockReturnValue(/** @type {any} */ (type ? [{ type }] : []));
/** The town written by one load of the tab, then read by the next. @param {string | null} type */
const nextLoad = (type) => { says(type); return door().getItem('k').state.anonDraft; };

beforeEach(() => { sessionStorage.clear(); clearPending(); device = { blob: null }; door().setItem('k', { state: { config: { a: 1 }, anonDraft: TOWN }, version: 2 }); });
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); clearPending(); delete (/** @type {any} */ (document).wasDiscarded); });

describe('where the town is kept', () => {
  test('the tab holds it, the device does not, and an empty write takes it out', () => {
    expect(device.blob).toEqual({ state: { config: { a: 1 } }, version: 2 });
    expect(JSON.parse(sessionStorage.getItem('sf:town') ?? '')).toEqual(TOWN);
    door().setItem('k', { state: { config: {}, anonDraft: null }, version: 2 });
    expect(sessionStorage.getItem('sf:town')).toBeNull();
  });

  test('one an older version left on the device is not taken up, by a reload either', () => {
    sessionStorage.clear();
    device.blob = { state: { config: {}, anonDraft: TOWN }, version: 2 };
    expect(nextLoad('reload')).toBeNull();
  });

  test('a storage that throws keeps nothing and breaks nothing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
    expect(() => door().setItem('k', { state: { anonDraft: { ...TOWN, lastSeed: 'other' } }, version: 2 })).not.toThrow();
  });
});

describe('which load takes it up', () => {
  test('a reload does, though the page was told it was being left', () => {
    window.dispatchEvent(new Event('pagehide'));
    expect(nextLoad('reload')).toEqual(TOWN);
    expect(nextLoad('reload'), 'and the next one').toEqual(TOWN);
  });

  test.each([['navigate'], ['prerender'], [null]])('%s does not, and the town is gone for good', (type) => {
    expect(nextLoad(type)).toBeNull();
    expect(sessionStorage.getItem('sf:town')).toBeNull();
    expect(nextLoad('reload')).toBeNull();
  });

  test('back from another site, or a closed tab opened again: not; a tab the browser had put away: yes', () => {
    expect(nextLoad('back_forward'), 'the page was never told it was being left').toEqual(TOWN);
    window.dispatchEvent(new Event('pagehide'));
    expect(nextLoad('back_forward')).toBeNull();
  });

  test('a tab the browser says it had discarded', () => {
    Object.defineProperty(document, 'wasDiscarded', { configurable: true, value: true });
    expect(nextLoad('navigate')).toEqual(TOWN);
  });

  test('the way back from a sign-in, while the save pressed signed out waits, and not once it has lapsed', () => {
    vi.useFakeTimers({ now: Date.now() });
    says('navigate');
    expect(townStays()).toBe(false);
    setPending(INTENTS.WRITE_MESSAGE, { name: 'x' });
    expect(saveWaitsForSignIn(), 'another promise is not a save').toBe(false);
    setPending(INTENTS.SAVE_SETTLEMENT, TOWN);
    expect(saveWaitsForSignIn()).toBe(true);
    expect(nextLoad('navigate')).toEqual(TOWN);
    vi.advanceTimersByTime(31 * 60 * 1000);
    expect(townStays()).toBe(false);
  });

  test('the way back from a sign-in with Google or Discord, for half an hour, and once', () => {
    vi.useFakeTimers({ now: Date.now() });
    markSignInTrip(true);
    expect(nextLoad('navigate')).toEqual(TOWN);
    vi.advanceTimersByTime(31 * 60 * 1000);
    expect(signInTripStands()).toBe(false);
    markSignInTrip(true);
    spendSignInTrip();
    expect(nextLoad('navigate')).toBeNull();
  });
});
