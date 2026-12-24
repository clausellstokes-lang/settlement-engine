/** @vitest-environment jsdom */
/**
 * tests/lib/changesWaiting.test.js: WHAT OF THE CHRONICLE WAITS IN THIS BROWSER (CHRONICLE 2): each list under its account's own key, so that one
 * account's changes are never another's to read or send; an empty list leaves nothing behind; and a browser with no room holds it in memory.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { changeWaiting, forgetHeld, waitingIn } from '../../src/lib/changesWaiting.js';

beforeEach(() => { localStorage.clear(); forgetHeld(); });
afterEach(() => vi.restoreAllMocks());

it('holds each list for one account alone, and leaves no key where nothing waits', () => {
  changeWaiting('sending', 'ada', () => [{ saveId: 's' }]);
  changeWaiting('sending', null, () => [{ saveId: 'local' }]);
  expect([waitingIn('sending', 'ada'), waitingIn('sending', 'bo'), waitingIn('sending', null), waitingIn('reading', 'ada')]).toEqual([[{ saveId: 's' }], [], [{ saveId: 'local' }], []]);
  changeWaiting('sending', 'ada', () => []);
  changeWaiting('sending', null, () => []);
  expect(localStorage.length).toBe(0);
});
it('what is broken in the storage is an empty list', () => {
  for (const v of ['{', '7', '{"a":1}', '[1, null]']) { localStorage.setItem('sf_chronicle_sending_v1:ada', v); expect(waitingIn('sending', 'ada')).toEqual([]); }
});
it('a browser that has no room holds the list for as long as the site stands open, and lays it down once there is room', () => {
  const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('QuotaExceeded'); });
  changeWaiting('sending', 'ada', (list) => [...list, { saveId: 'a' }]);
  expect(waitingIn('sending', 'ada')).toEqual([{ saveId: 'a' }]);
  full.mockRestore();
  changeWaiting('sending', 'ada', (list) => [...list, { saveId: 'b' }]);
  forgetHeld();
  expect(waitingIn('sending', 'ada')).toEqual([{ saveId: 'a' }, { saveId: 'b' }]);
});
