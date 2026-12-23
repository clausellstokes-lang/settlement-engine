/** usage.test.js - the five helpers send one event each, of codes and whole numbers alone. */
import { beforeEach, describe, expect, test, vi } from 'vitest';

const h = vi.hoisted(() => ({ calls: /** @type {any[]} */ ([]), fail: false }));
vi.mock('../../src/lib/analytics.js', async () => ({
  EVENTS: (await vi.importActual('../../src/lib/analyticsEvents.js')).EVENTS,
  track: (event, props) => { if (h.fail) throw new Error('no road'); h.calls.push([event, props]); },
}));

import { endedAction, leftPage, tookTime, usedTool, viewedPage } from '../../src/lib/usage.js';

beforeEach(() => { h.calls = []; h.fail = false; });

describe('usage helpers', () => {
  test('each sends its event with its props', () => {
    usedTool('bookmark', 'open', { part: 'section_list', surface: 'phone' });
    endedAction('save', 'refused', { reason: 'limit', ms: 12.6 });
    viewedPage('library', 'forge');
    leftPage('library', 41.2, 'phone');
    tookTime('first_paint', 0);
    expect(h.calls).toEqual([
      ['tool_used', { tool: 'bookmark', act: 'open', part: 'section_list', surface: 'phone' }],
      ['action_ended', { action: 'save', outcome: 'refused', reason: 'limit', ms: 13 }],
      ['page_viewed', { page: 'library', from: 'forge' }],
      ['page_left', { page: 'library', s: 41, surface: 'phone' }],
      ['speed', { what: 'first_paint', ms: 0 }],
    ]);
  });

  test('a prop that is not a code is left out', () => {
    usedTool('bookmark', 'open', { part: 'The Old Mill', surface: 'x'.repeat(41) });
    expect(h.calls).toEqual([['tool_used', { tool: 'bookmark', act: 'open' }]]);
  });

  test('an event without its required code or number is not sent', () => {
    usedTool('Bookmark', 'open');
    usedTool('bookmark', /** @type {any} */ (undefined));
    endedAction('save', /** @type {any} */ ('maybe'));
    viewedPage('/settlements/42');
    leftPage('library', NaN);
    tookTime('first_paint', -1);
    usedTool('bookmark', 'close');
    expect(h.calls).toEqual([['tool_used', { tool: 'bookmark', act: 'close' }]]);
  });

  test('none throws', () => {
    h.fail = true;
    expect(() => { usedTool('a', 'b', /** @type {any} */ (null)); endedAction('a', 'done'); viewedPage('a'); leftPage('a', 1); tookTime('a', 1); }).not.toThrow();
  });
});
