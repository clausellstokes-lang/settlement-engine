/** @vitest-environment jsdom */
/**
 * WHO A HOUSE BACKS, ITS QUILL AND ITS PAGE (TOWN SECOND 4, STEP 6; the chair's ruling of 11:01 UTC on 2026-12-20, point 2):
 * the page offers no power stamped hidden (guard (a), the page's half; the door's half is tests/domain/townEdit/houseBacks.test.js);
 * at a phone's width the quill is not drawn (a town is read, not changed); where the town's door does not stand (a reader's page)
 * there is none; and the press reaches the one door as a `set-backs` change.
 */
import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

const watch = vi.hoisted(() => ({ calls: [] }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => true }));
vi.mock('../../src/domain/townEdit/door.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, applyTownChange: (save, change) => { const result = real.applyTownChange(save, change); watch.calls.push(change); return result; } };
});

import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { TownPagesOpen } from '../../src/components/townPages/townPagesOpen.js';
import { useStore } from '../../src/store/index.js';

const TOWN = () => ({
  id: 'settlement.backs', name: 'Orderby', tier: 'village', population: 300,
  institutions: [{ name: 'Granary', category: 'Economy', desc: 'Grain in, grain out.', factionSource: 'Merchant Council' }],
  powerStructure: { factions: [
    { faction: 'Merchant Council', category: 'merchant', power: 60 },
    { faction: 'Town Council', category: 'government', power: 40, isGoverning: true },
    { faction: 'The Quiet Hand', category: 'other', power: 15, hidden: true },
  ] },
});

/** The width the page is drawn at: one list per query, as the browser keeps them (useIsMobile holds its list for good), each told
 * when the width moves; at 600 px and under the phone's query answers. */
const media = { width: 1440, lists: new Map() };
window.matchMedia = (query) => {
  if (!media.lists.has(query)) {
    const max = /max-width:\s*(\d+)px/.exec(query);
    const listeners = new Set();
    media.lists.set(query, { media: query, listeners, get matches() { return max ? media.width <= Number(max[1]) : false; },
      addEventListener: (_t, f) => listeners.add(f), removeEventListener: (_t, f) => listeners.delete(f), addListener: (f) => listeners.add(f), removeListener: (f) => listeners.delete(f) });
  }
  return media.lists.get(query);
};
/** @param {number} width */
function atWidth(width) {
  act(() => { media.width = width; for (const list of media.lists.values()) for (const f of list.listeners) f({ matches: list.matches }); });
}

function Live({ door = true }) {
  const settlement = useStore((s) => s.savedSettlements?.[0]?.settlement || null);
  const [page, setPage] = useState(null);
  const open = React.useMemo(() => (door ? { saveId: 's1', open: setPage } : null), [door]);
  return (
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: door, editing: door }}><TownPagesOpen.Provider value={open}>
      <DossierRail name="Institutions" settlement={settlement}>
        {page ? <TownAddingPage kind={page} saveId="s1" onClose={() => setPage(null)} /> : <InstitutionsTab settlement={settlement} canAuthor />}
      </DossierRail>
    </TownPagesOpen.Provider></EditKitContext.Provider>
  );
}

beforeEach(() => {
  watch.calls.length = 0;
  act(() => {
    const settlement = TOWN();
    useStore.setState({ settlement, activeSaveId: 's1', townEdit: null,
      savedSettlements: [{ id: 's1', name: settlement.name, timestamp: '2026-12-20T00:00:00.000Z', settlement }],
      updateSavedSettlement: (id, partial) => {
        useStore.setState((st) => ({ savedSettlements: st.savedSettlements.map((r) => (String(r.id) === String(id) ? { ...r, ...partial } : r)) }));
        return { ok: true };
      } });
  });
});
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, townEdit: null }); }); });

const quillOf = (container) => within(container).queryByRole('button', { name: 'Edit who is backed by Granary' });

describe('the Backs line\'s quill and the house\'s page', () => {
  test('guard (a), the page: the roster is offered A to Z, the power stamped hidden is not; a move is one set-backs step at Save', async () => {
    atWidth(1440);
    const { container } = render(<Live />);
    fireEvent.click(quillOf(container));
    const page = container.querySelector('[data-town-page="backs"]');
    expect(page).not.toBeNull();
    // RE-AIMED (TOWN SECOND 5, unit 3; the owner's words of 13:14 UTC on 2026-12-20): the blots became sliders, one per power the page
    // lists, and the press became a move that is one `set-backs` step at Save, carrying the split the maker set
    const offered = [...page.querySelectorAll('[data-town-choice] input[type="range"]')].map((s) => s.getAttribute('aria-label'));
    // RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R126: every major power for every settlement on this page): was the two powers of the list
    expect(offered).toEqual(['Arcane', 'Artisans', 'Manor', 'Merchant Council', 'Military', 'Organized Crime', 'Religion', 'Town Council']);
    expect(page.textContent).not.toContain('The Quiet Hand'); // anchored: the open powers are asserted offered on the line above
    const savedBefore = JSON.stringify(useStore.getState().savedSettlements[0].settlement);
    fireEvent.change(within(page).getByRole('slider', { name: 'Town Council' }), { target: { value: '40' } });
    // nothing is written until Save
    // RE-AIMED (TOWN SECOND 6, signed by the chair at 17:52 UTC): the projection asks the pure door for its answer, so calls are no
    // longer counted, writes are: no call carries `at`, the saved row is untouched, and every call is this page's preview alone
    expect(watch.calls.filter((c) => 'at' in c)).toEqual([]);
    expect(JSON.stringify(useStore.getState().savedSettlements[0].settlement)).toBe(savedBefore);
    expect(useStore.getState().savedSettlements[0].settlement.institutions.find((i) => i.name === 'Granary')._userEdits).toBeUndefined();
    for (const c of watch.calls) {
      expect(c.kind).toBe('set-backs');
      expect(c.house).toBe('Granary');
      expect(c.split.map(([n]) => n)).toEqual(offered); // RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R126): the split names every power the page offers
    }
    fireEvent.click([...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === 'Save'));
    await waitFor(() => expect(container.querySelector('[data-town-page="backs"]')).toBeNull());
    expect(watch.calls.filter((c) => 'at' in c)).toEqual([{ kind: 'set-backs', house: 'Granary', split: offered.map((n) => [n, { 'Merchant Council': 60, 'Town Council': 40 }[n] ?? 0]), at: expect.any(String) }]);
  });

  test('at a desk and a tablet the quill stands; at a phone\'s width it is not drawn', () => {
    for (const [width, drawn] of [[1440, true], [820, true], [601, true], [600, false], [390, false]]) {
      atWidth(width);
      const { container, unmount } = render(<Live />);
      expect(!!quillOf(container), `at ${width} px`).toBe(drawn);
      unmount();
    }
  });

  test('the quill stands in the entry\'s own marks, last, right after the eye; none in the Backs line (the owner, 2026-12-22)', () => {
    atWidth(1440);
    const { container } = render(<Live />);
    const quill = quillOf(container);
    const marks = quill.closest('.ek-marks--edit');
    expect([marks.lastElementChild === quill, quill.previousElementSibling?.classList.contains('ek-mark--eye')]).toEqual([true, true]);
    const backs = [...container.querySelectorAll('.lk-houses-fold, .lk-entry p')].filter((p) => /^Backs:/.test(p.textContent.trim()));
    expect(backs.length).toBeGreaterThan(0);
    expect(backs.some((p) => p.querySelector('.ek-mark')), 'anchored: the line above found the Backs line').toBe(false);
  });

  test('where the town\'s door does not stand (a reader\'s page) no quill is drawn', () => {
    atWidth(1440);
    const { container } = render(<Live door={false} />);
    expect(container.querySelector('[data-testid="institution-backs"]')?.textContent).toContain('Merchant Council');
    expect(quillOf(container)).toBeNull(); // anchored: the line itself is asserted drawn on the line above
  });
});
