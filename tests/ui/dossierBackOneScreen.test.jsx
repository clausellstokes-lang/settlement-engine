/** @vitest-environment jsdom */
/**
 * BACK GOES BACK ONE SCREEN IN THE DOSSIER (the owner's order of 2026-12-23: "the back button ... goes back one screen not to
 * the whole previous url"): a tab pressed is a screen of its own, Back and Forward put the tabs back, coming back to the page
 * shows the tab it was left on, notes not saved are asked for only where Back leaves the settlement, and a tab opened by Back is
 * counted as a tab opened by a press.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
const tracked = vi.hoisted(() => ({ list: /** @type {any[]} */ ([]) }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: (name, props) => tracked.list.push([name, props]) }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
import OutputContainer from '../../src/components/OutputContainer.jsx';
import { useStore } from '../../src/store/index.js';
import { useNotesDraft, keepNote, saveKeyOf } from '../../src/store/notesDraft.js';
import { WALK_TOWNS, walkTown } from '../helpers/bareNamesWalk.jsx';

/** @type {any} */ (Element.prototype).scrollIntoView = () => {};
/** @type {any} */ let town;
beforeAll(async () => { town = await walkTown(WALK_TOWNS[0]); }, 120000);

let visit = 0;
beforeEach(() => { visit += 1; tracked.list = []; window.history.pushState(null, '', '/before'); window.history.pushState(null, '', `/settlements/back-${visit}`); });
afterEach(() => { cleanup(); useNotesDraft.setState({ drafts: {}, asking: null }); useStore.getState().clearFocusedEntity(); });

/** @type {any} */ let page;
const open = async (props = {}) => {
  page = render(<OutputContainer settlement={town} saveId={`back-${visit}`} readOnly {...props} />).container;
  await waitFor(() => { if (!page.querySelector('#sf-tab-overview, #sf-tab-npcs, #sf-tab-institutions')) throw new Error('no tabs yet'); }, { timeout: 20000 });
};
const on = () => page.querySelector('[id^="sf-tab-"][aria-selected="true"]').id.replace('sf-tab-', '');
const group = (name) => fireEvent.click([...page.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')].find((t) => t.textContent.trim() === name));
const tab = (id) => fireEvent.click(page.querySelector(`#sf-tab-${id}`));
const walk = (n) => act(async () => {
  const came = new Promise((done) => { window.addEventListener('popstate', done, { once: true }); });
  window.history.go(n);
  await came;
  await new Promise((done) => { setTimeout(done, 40); });
});

describe('the dossier\'s tabs', () => {
  test('Summary, World, Power, then Back, Back, Forward; a tab opened by Back is counted as a press', async () => {
    await open();
    expect(on()).toBe('overview');
    group('World');
    const world = on();
    group('Systems');
    const systems = on();
    tab('power');
    expect(on()).toBe('power');
    tab('power');
    tracked.list = [];
    await walk(-1); expect(on()).toBe(systems);
    await walk(-1); expect(on()).toBe(world);
    await walk(1); expect(on()).toBe(systems);
    await walk(-2); expect(on()).toBe('overview');
    expect(window.location.pathname).toBe(`/settlements/back-${visit}`);
    const views = tracked.list.filter(([name]) => name === 'DOSSIER_TAB_VIEWED').map(([, p]) => [p.tab_id, p.via]);
    expect(views).toEqual([[systems, 'tab_click'], [world, 'tab_click'], [systems, 'tab_click'], ['overview', 'tab_click']]);
    await walk(-1);
    expect(window.location.pathname).toBe('/before');
  }, 60000);

  test('the page opened again on its entry stands on the tab it was left on, though a link\'s target is still held', async () => {
    await open();
    group('Systems'); tab('power');
    act(() => { useStore.getState().focusEntity(`npc.${town.npcs[0].id}`); });
    cleanup();
    await open();
    expect(on()).toBe('power');
    cleanup();
    window.history.pushState(null, '', `/settlements/back-${visit}-b`);
    useStore.getState().clearFocusedEntity();
    await open();
    expect(on()).toBe('overview');
  }, 60000);

  test('a tab that is no longer there falls back to the first', async () => {
    window.history.replaceState({ screens: { dossier: { of: `save:back-${visit}`, at: 'gone', n: 0 } } }, '');
    await open();
    expect(on()).toBe('overview');
    const push = vi.spyOn(window.history, 'pushState');
    tab('overview');
    expect(push).not.toHaveBeenCalled();
    push.mockRestore();
  }, 60000);
});

describe('notes not saved', () => {
  test('Back walks the tabs and asks nothing, then asks once where it would leave the settlement; nothing is lost', async () => {
    const key = saveKeyOf(`back-${visit}`);
    await open();
    group('Systems'); tab('power');
    act(() => { keepNote(key, 'dmNotes', 'the reeve owes money'); });
    await walk(-1); expect(on()).not.toBe('overview');
    await walk(-1); expect(on()).toBe('overview');
    expect(useNotesDraft.getState().asking).toBeNull();
    await walk(-1);
    expect(useNotesDraft.getState().asking?.key).toBe(key);
    expect(window.location.pathname).toBe(`/settlements/back-${visit}`);
    expect(useNotesDraft.getState().drafts[key]).toEqual({ dmNotes: 'the reeve owes money' });
    // "Discard changes"
    const { go } = /** @type {any} */ (useNotesDraft.getState().asking);
    await act(async () => { useNotesDraft.setState({ drafts: {}, asking: null }); go(); await new Promise((done) => { setTimeout(done, 80); }); });
    expect(window.location.pathname).toBe('/before');
  }, 60000);
});
