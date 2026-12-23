/** @vitest-environment jsdom */
/** usePageCount.test.jsx - one page is open at a time, and its seconds are those it was in sight. */
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';

const told = vi.hoisted(() => /** @type {any[]} */ ([]));
vi.mock('../../src/lib/usage.js', () => ({
  viewedPage: (...a) => told.push(['viewed', ...a]), leftPage: (page, s, on) => told.push(['left', page, Math.round(s), on]), tookTime: () => {},
}));

let clock = 0;
let sight = 'visible';
/** @type {any} */ let mod;
// Each case loads the module anew, as a page load does; the listeners of its module leave the window and the document with it.
const LEAVING = ['visibilitychange', 'pagehide', 'pageshow'];
/** @type {[EventTarget, string, any, any][]} */ const heard = [];
function collect(/** @type {EventTarget} */ target) {
  const add = target.addEventListener.bind(target);
  vi.spyOn(target, 'addEventListener').mockImplementation((type, fn, options) => {
    if (LEAVING.includes(type)) heard.push([target, type, fn, options]);
    add(type, fn, options);
  });
}
const turn = () => act(async () => { await Promise.resolve(); });
const see = (state) => { sight = state; document.dispatchEvent(new Event('visibilitychange')); };

beforeEach(async () => {
  told.length = 0; clock = 0; sight = 'visible';
  vi.spyOn(performance, 'now').mockImplementation(() => clock);
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => /** @type {any} */ (sight));
  collect(window); collect(document);
  vi.resetModules();
  mod = await import('../../src/hooks/usePageCount.js');
});
afterEach(() => {
  cleanup(); vi.restoreAllMocks();
  for (const [target, type, fn, options] of heard.splice(0)) target.removeEventListener(type, fn, options);
});

function Site({ view, tab }) { mod.useRoutePage(view); return tab ? <Page tab={tab} /> : null; }
function Page({ tab }) { mod.useDossierPage(tab, false); return null; }

test('the address, then a page of a settlement, then the next one: each viewed once, each left with its seconds', async () => {
  const site = render(<Site view="settlements" />); await turn();
  clock = 4000; site.rerender(<Site view="settlements" tab="overview" />); await turn();
  clock = 9000; site.rerender(<Site view="settlements" tab="power" />); await turn();
  expect(told).toEqual([
    ['viewed', 'settlements', undefined], ['left', 'settlements', 4, undefined],
    ['viewed', 'dossier_overview', 'settlements'], ['left', 'dossier_overview', 5, 'own'],
    ['viewed', 'dossier_power', 'dossier_overview'],
  ]);
});

test('the time out of sight is not counted, and leaving sends the rest once', async () => {
  render(<Site view="home" />); await turn();
  clock = 3000; see('hidden');
  clock = 60000; see('visible');
  clock = 62000; window.dispatchEvent(new Event('pagehide')); see('hidden');
  expect(told).toEqual([['viewed', 'home', undefined], ['left', 'home', 3, undefined], ['left', 'home', 2, undefined]]);
});

test('the seconds are sent before a listener of the window hears of it', async () => {
  let atFlush = -1;
  const flush = () => { atFlush = told.length; };
  window.addEventListener('visibilitychange', flush);
  render(<Site view="home" />); await turn();
  document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); // still in sight
  expect(atFlush).toBe(1);
  sight = 'hidden'; document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
  expect(atFlush).toBe(2);
  window.removeEventListener('visibilitychange', flush);
});
