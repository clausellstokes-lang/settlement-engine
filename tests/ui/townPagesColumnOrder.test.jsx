/** @vitest-environment jsdom */
/**
 * THE ORDER OF THE ADDING PAGES' SIDE COLUMN (LISTS 1; the owner's word of 2026-12-22: "The institution / goods or trade descriptions
 * goes above the what changes").
 *
 * HELD, on the three pages: while the mouse or the keyboard is on a name the explanation stands first and "What changes" under it, drawn
 * and read in that order, each a quiet live part of its own. THE EXPLANATION STANDS ONLY SO LONG (the owner's word of 05:08 UTC on
 * 2026-12-22: "when not hovering over an option ... anything above what changed dissapears and shoots to the top"): a quarter of a
 * second after every name is left it goes, and "What changes" is the first thing of the column again. From one name to the next inside
 * that time nothing goes away between. On a tablet a tap shows it and a tap off the names takes it away. A column scrolled by hand goes
 * back to its top when the explanation changes or goes; a press moves nothing; the page's own scroll is never asked.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ store: null }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => true }));
vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const { immer } = await import('zustand/middleware/immer');
  const useStore = create(immer(() => ({})));
  watch.store = useStore;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';

const page = { moved: 0 };
beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  window.scrollTo = () => { page.moved += 1; };
  window.scrollBy = () => { page.moved += 1; };
  Element.prototype.scrollIntoView = () => { page.moved += 1; };
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); cleanup(); });

async function draw(kind) {
  const s = generateSettlementPipeline({ settType: 'village', tradeRouteAccess: 'river' }, null, { seed: 'town-pages-1', customContent: {} });
  watch.store.setState((d) => { d.savedSettlements = [{ id: 's1', name: s.name, timestamp: '2026-12-22T00:00:00.000Z', settlement: s }]; d.activeSaveId = 's1'; d.settlement = s; d.townEdit = null; d.updateSavedSettlement = () => ({ ok: true }); });
  const { container: c } = render(<DossierRail name="A page" settlement={s}><TownAddingPage kind={kind} saveId="s1" onClose={() => {}} /></DossierRail>);
  await waitFor(() => expect(c.querySelectorAll('[data-town-choice]').length).toBeGreaterThan(3));
  return c;
}
const WAIT = 250;
const wait = (ms) => act(() => { vi.advanceTimersByTime(ms); });
const told = (c) => c.querySelector('.tp-told h3')?.textContent ?? null;
const press = async (c, b) => { fireEvent.click(b); await waitFor(() => expect([...c.querySelectorAll('.lk-dr__actions button')].find((a) => a.textContent === 'Cancel').disabled).toBe(false), { timeout: 60_000 }); };

describe('the column', () => {
  test.each(['institution', 'trade', 'crisis'])('%s: "What changes" alone at first; on a name the explanation above it, two quiet live parts', async (kind) => {
    const c = await draw(kind);
    const column = c.querySelector('.tp-pick');
    expect(column.textContent).toBe('What changesNothing is chosen yet.');
    const name = c.querySelector('[data-town-choice]');
    fireEvent.pointerEnter(name);
    const parts = [...column.children];
    expect(parts.map((p) => p.className)).toEqual(['tp-told', 'tp-follows']);
    expect(parts.map((p) => p.getAttribute('aria-live'))).toEqual(['polite', 'polite']);
    expect(parts[0].querySelector('h3').textContent).toBe(name.textContent);
    expect(column.textContent.startsWith(name.textContent), 'the explanation is the first thing read').toBe(true);
    expect(parts[1].textContent).toBe('What changesNothing is chosen yet.');
  }, 120_000);

  test.each(['institution', 'trade', 'crisis'])('%s: the mouse gone from every name, the explanation goes after the wait and "What changes" stands first', async (kind) => {
    const c = await draw(kind);
    vi.useFakeTimers();
    const column = c.querySelector('.tp-pick');
    const [x, y] = c.querySelectorAll('[data-town-choice]');
    fireEvent.pointerEnter(x);
    wait(5000);
    expect(told(c), 'it stands as long as the mouse does').toBe(x.textContent);
    fireEvent.pointerLeave(x);
    wait(WAIT - 1);
    expect(told(c), 'inside the wait').toBe(x.textContent);
    // to the next inside the wait: changed at once, never gone
    fireEvent.pointerEnter(y);
    expect(told(c)).toBe(y.textContent);
    wait(5000);
    expect(told(c), 'the wait of the first is over: nothing goes').toBe(y.textContent);
    column.scrollTop = 90;
    fireEvent.pointerLeave(y);
    wait(WAIT);
    expect(c.querySelector('.tp-told').childElementCount, 'nothing of it is left, nor its hairline').toBe(0);
    expect(column.textContent).toBe('What changesNothing is chosen yet.');
    expect(column.scrollTop).toBe(0);
  }, 120_000);

  test('the keyboard as the mouse: it stands while the focus does, from name to name it never goes; the focus a mouse press leaves behind does not hold it', async () => {
    const c = await draw('crisis');
    vi.useFakeTimers();
    const [x, y] = c.querySelectorAll('[data-town-choice]');
    act(() => x.focus()); wait(5000);
    expect(told(c)).toBe(x.textContent);
    act(() => y.focus());
    expect(told(c)).toBe(y.textContent);
    wait(5000);
    expect(told(c)).toBe(y.textContent);
    // the mouse passes over another and leaves: the keyboard still stands on its own
    fireEvent.pointerEnter(x);
    expect(told(c)).toBe(x.textContent);
    fireEvent.pointerLeave(x); wait(WAIT);
    expect(told(c)).toBe(y.textContent);
    act(() => y.blur()); wait(WAIT);
    expect(told(c)).toBeNull();
    // a mouse press leaves the focus on the name; the mouse gone, the explanation goes
    fireEvent.pointerEnter(x, { pointerType: 'mouse' }); fireEvent.pointerDown(x, { pointerType: 'mouse' });
    act(() => x.focus());
    fireEvent.pointerUp(x, { pointerType: 'mouse' }); fireEvent.pointerLeave(x, { pointerType: 'mouse' }); wait(WAIT);
    expect(document.activeElement).toBe(x);
    expect(told(c)).toBeNull();
  }, 120_000);

  test('a tablet: a tap chooses and shows; it stays until a tap off the names; a swipe takes nothing away and shows nothing', async () => {
    const c = await draw('crisis');
    const [x, y] = c.querySelectorAll('[data-town-choice]');
    const at = (n) => ({ pointerType: 'touch', pointerId: n, clientX: 10, clientY: 10 });
    const down = (el, n) => { fireEvent.pointerEnter(el, at(n)); fireEvent.pointerDown(el, at(n)); };
    down(y, 1); fireEvent.pointerCancel(y, at(1)); fireEvent.pointerLeave(y, at(1));
    expect(told(c), 'a swipe over the names').toBeNull();
    down(x, 2); fireEvent.pointerUp(x, at(2)); fireEvent.pointerLeave(x, at(2)); act(() => x.focus());
    await press(c, x);
    expect(x.getAttribute('aria-pressed')).toBe('true');
    vi.useFakeTimers(); wait(5000);
    expect(told(c)).toBe(x.textContent);
    const head = c.querySelector('.tp-changes__head');
    fireEvent.pointerDown(head, at(3)); fireEvent.pointerCancel(head, at(3));
    expect(told(c), 'a swipe over the column').toBe(x.textContent);
    fireEvent.pointerDown(head, at(4)); fireEvent.pointerUp(head, at(4));
    expect(told(c), 'a tap off the names').toBeNull();
    expect(x.getAttribute('aria-pressed'), 'and nothing else').toBe('true');
  }, 120_000);

  test('a name that leaves the list under the mouse is left too; the page left, its wait is cleared', async () => {
    const c = await draw('trade');
    vi.useFakeTimers();
    fireEvent.pointerEnter(c.querySelector('[data-town-choice]'));
    fireEvent.change(c.querySelector('.tp-find input'), { target: { value: 'zzqx' } });
    wait(WAIT);
    expect(told(c)).toBeNull();
    fireEvent.change(c.querySelector('.tp-find input'), { target: { value: '' } });
    const x = c.querySelector('[data-town-choice]');
    const before = vi.getTimerCount();
    fireEvent.pointerEnter(x); fireEvent.pointerLeave(x);
    expect(vi.getTimerCount(), 'NOT VACUOUS: a wait runs').toBe(before + 1);
    const cleared = vi.spyOn(globalThis, 'clearTimeout');
    cleanup();
    expect(cleared).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBeLessThanOrEqual(before);
  }, 120_000);

  test('scrolled by hand, it goes back to its top for another name; a press moves nothing; the page stays', async () => {
    const c = await draw('crisis');
    const column = c.querySelector('.tp-pick');
    const [x, y] = c.querySelectorAll('[data-town-choice]');
    fireEvent.pointerEnter(x);
    page.moved = 0;
    column.scrollTop = 120;
    fireEvent.pointerEnter(x);
    expect(column.scrollTop, 'the same name').toBe(120);
    await press(c, x);
    expect(column.scrollTop, 'chosen').toBe(120);
    await press(c, x);
    expect(column.scrollTop, 'dropped').toBe(120);
    fireEvent.pointerEnter(y);
    expect(column.scrollTop, 'another name').toBe(0);
    column.scrollTop = 80;
    fireEvent.focus(x);
    expect(column.scrollTop, 'the keyboard as the mouse').toBe(0);
    expect(page.moved, 'the page itself never scrolls').toBe(0);
  }, 120_000);
});
