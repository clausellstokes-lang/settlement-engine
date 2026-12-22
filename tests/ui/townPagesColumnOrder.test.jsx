/** @vitest-environment jsdom */
/**
 * THE ORDER OF THE ADDING PAGES' SIDE COLUMN (LISTS 1; the owner's word of 2026-12-22: "The institution / goods or trade descriptions
 * goes above the what changes").
 *
 * HELD, on the three pages: until a name is come to the column holds "What changes" alone; from then on the explanation stands first
 * and "What changes" under it, drawn and read in that order, each a quiet live part of its own. A column scrolled by hand goes back to
 * its top when ANOTHER name is come to; a press moves nothing; the page's own scroll is never asked.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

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
afterEach(cleanup);

async function draw(kind) {
  const s = generateSettlementPipeline({ settType: 'village', tradeRouteAccess: 'river' }, null, { seed: 'town-pages-1', customContent: {} });
  watch.store.setState((d) => { d.savedSettlements = [{ id: 's1', name: s.name, timestamp: '2026-12-22T00:00:00.000Z', settlement: s }]; d.activeSaveId = 's1'; d.settlement = s; d.townEdit = null; d.updateSavedSettlement = () => ({ ok: true }); });
  const { container: c } = render(<DossierRail name="A page" settlement={s}><TownAddingPage kind={kind} saveId="s1" onClose={() => {}} /></DossierRail>);
  await waitFor(() => expect(c.querySelectorAll('[data-town-choice]').length).toBeGreaterThan(3));
  return c;
}
const press = async (c, b) => { fireEvent.click(b); await waitFor(() => expect([...c.querySelectorAll('.lk-dr__actions button')].find((a) => a.textContent === 'Cancel').disabled).toBe(false), { timeout: 60_000 }); };

describe('the column', () => {
  test.each(['institution', 'trade', 'crisis'])('%s: "What changes" alone at first; then the explanation above it, two quiet live parts', async (kind) => {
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
    fireEvent.pointerLeave(name);
    expect(column.textContent.startsWith(name.textContent), 'it stays').toBe(true);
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
