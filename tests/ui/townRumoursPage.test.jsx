/** @vitest-environment jsdom */
/**
 * THE RUMOURS TAB'S QUILL AND ITS PAGE (RUMOURS EDIT 1, unit (2); the owner's words of about 21:07 UTC on 2026-12-21; the chair's
 * design and its rulings Q2 and Q3 of 22:09 UTC). The quill at the tab's head on the maker's own saved page in Edit, wider than a
 * phone, and nowhere else; the page lists every rumour as written; its words, the die, the people named, where it is heard and the
 * maker's truth are written only at Save, through the one door, under `dmNotes.rumours`; "Add rumour" stands in the bookmark; an
 * added rumour removed has its showing taken out in the same save; Cancel with a change asks once.
 */
import React, { useState } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

const net = vi.hoisted(() => ({ saved: /** @type {any[]} */ ([]), meta: /** @type {any[]} */ ([]), pressed: /** @type {any[]} */ ([]) }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => true }));
vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(async (/** @type {any} */ id, /** @type {any} */ p) => { net.saved.push({ id, ...p }); return id; }), isConfigured: false },
  readRowOverrides: vi.fn(async () => undefined),
}));
vi.mock('../../src/lib/gallery.js', () => ({ updateGalleryMetadata: vi.fn(async (/** @type {any} */ id, /** @type {any} */ m) => { net.meta.push({ id, ...m }); return { gallery_member_overrides: m.memberOverrides }; }) }));
vi.mock('../../src/lib/sharedPage.js', () => ({ updateSharedPage: vi.fn(async (/** @type {any} */ id) => { net.pressed.push(id); }) }));

import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { addingActOf } from '../../src/components/townPages/AddMark.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { TownPagesOpen } from '../../src/components/townPages/townPagesOpen.js';
import { useStore } from '../../src/store/index.js';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { townRumorsOf } from '../../src/domain/rumors/townRumors.js';
import { OWN_RUMOUR_PREFIX } from '../../src/domain/rumors/rumourEdits.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';

/** @type {any} */ let TOWN;
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  TOWN = JSON.parse(JSON.stringify(pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} })));
}, 180_000);

const media = { width: 1440, lists: new Map() };
window.matchMedia = /** @type {any} */ ((/** @type {string} */ query) => {
  if (!media.lists.has(query)) {
    const max = /max-width:\s*(\d+)px/.exec(query);
    const listeners = new Set();
    media.lists.set(query, { media: query, listeners, get matches() { return max ? media.width <= Number(max[1]) : false; },
      addEventListener: (/** @type {any} */ _t, /** @type {any} */ f) => listeners.add(f), removeEventListener: (/** @type {any} */ _t, /** @type {any} */ f) => listeners.delete(f),
      addListener: (/** @type {any} */ f) => listeners.add(f), removeListener: (/** @type {any} */ f) => listeners.delete(f) });
  }
  return media.lists.get(query);
});
/** @param {number} width */
function atWidth(width) {
  act(() => { media.width = width; for (const list of media.lists.values()) for (const f of list.listeners) f({ matches: list.matches }); });
}

/** @param {{ door?: boolean, editing?: boolean, start?: string | null }} props */
function Live({ door = true, editing = true, start = null }) {
  const settlement = useStore((s) => s.savedSettlements?.[0]?.settlement || null);
  const [page, setPage] = useState(/** @type {string | null} */ (start));
  const open = React.useMemo(() => (door ? { saveId: 's1', open: setPage } : null), [door]);
  return (
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: door, editing }}><TownPagesOpen.Provider value={open}>
      <DossierRail name="Rumours" settlement={settlement} adding={page ? null : addingActOf('rumors', open)}>
        {page ? <TownAddingPage kind={page} saveId="s1" onClose={() => setPage(null)} /> : <RumorsTab settlement={settlement} saveId="s1" />}
      </DossierRail>
    </TownPagesOpen.Provider></EditKitContext.Provider>
  );
}

/** @param {any} [over] */
const seat = (over = {}) => act(() => {
  const settlement = JSON.parse(JSON.stringify(TOWN));
  useStore.setState({ settlement, activeSaveId: 's1', townEdit: null, campaigns: [],
    savedSettlements: [{ id: 's1', name: settlement.name, timestamp: '2026-12-21T00:00:00.000Z', settlement, gallery_member_overrides: null, visibility: 'public', is_public: true, public_slug: 'zq', ...over }],
    updateSavedSettlement: (/** @type {any} */ id, /** @type {any} */ partial) => {
      useStore.setState((st) => ({ savedSettlements: st.savedSettlements.map((r) => (String(r.id) === String(id) ? { ...r, ...partial } : r)) }));
      return { ok: true };
    } });
});
beforeEach(() => { net.saved.length = 0; net.meta.length = 0; net.pressed.length = 0; seat(); });
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, townEdit: null }); }); });

const quillOf = (/** @type {HTMLElement} */ c) => within(c).queryByRole('button', { name: 'Edit the rumours' });
const act_ = (/** @type {HTMLElement} */ c, /** @type {string} */ words) => /** @type {HTMLElement} */ ([...c.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === words));
const pageOf = (/** @type {HTMLElement} */ c) => /** @type {HTMLElement} */ (c.querySelector('[data-town-page="rumours"]'));
const stored = () => useStore.getState().savedSettlements[0].settlement;

describe('the Rumours tab\'s quill', () => {
  test('drawn on the maker\'s own saved page in Edit at a desk\'s and a tablet\'s width; not at a phone\'s, not out of Edit, not without the door', () => {
    for (const [width, drawn] of /** @type {const} */ ([[1440, true], [820, true], [600, false], [390, false]])) {
      atWidth(width);
      const { container, unmount } = render(<Live />);
      expect(!!quillOf(container), `at ${width} px`).toBe(drawn);
      unmount();
    }
    atWidth(1440);
    const out = render(<Live editing={false} />);
    expect(out.container.querySelector('[data-testid="town-rumors"]')).not.toBeNull();
    expect(quillOf(out.container)).toBeNull();
    out.unmount();
    const reader = render(<Live door={false} />);
    expect(quillOf(reader.container)).toBeNull();
  });
});

describe('the Rumours page', () => {
  test('every rumour as written, its words a field; the words written only at Save, under dmNotes.rumours, and the tab tells them', async () => {
    atWidth(1440);
    const { container } = render(<Live />);
    fireEvent.click(/** @type {HTMLElement} */ (quillOf(container)));
    const page = pageOf(container);
    const fields = within(page).getAllByRole('textbox', { name: 'Words' });
    expect(fields.map((f) => /** @type {HTMLTextAreaElement} */ (f).value)).toEqual(townRumorWordsOf(TOWN).map((w) => w.telling));
    fireEvent.change(fields[0], { target: { value: 'The well runs sweet again.' } });
    expect(stored().dmNotes).toBeUndefined();
    fireEvent.click(act_(container, 'Save'));
    await waitFor(() => expect(pageOf(container)).toBeNull());
    const id = townRumorsOf(TOWN)[0].id;
    expect(stored().dmNotes.rumours.edits[id].words).toBe('The well runs sweet again.');
    expect(container.querySelector('[data-testid="town-rumors"]')?.textContent).toContain('The well runs sweet again.');
  });

  test('the die draws another line of the rumour\'s own pool; the people named and where it is heard are picks', () => {
    atWidth(1440);
    const { container } = render(<Live start="rumours" />);
    const page = pageOf(container);
    const first = /** @type {HTMLElement} */ (page.querySelector('[data-town-rumour]'));
    const words = /** @type {HTMLTextAreaElement} */ (within(first).getByRole('textbox', { name: 'Words' }));
    const before = words.value;
    let moved = false;
    for (let i = 0; i < 12 && !moved; i += 1) { fireEvent.click(within(first).getByRole('button', { name: 'Another line' })); moved = words.value !== before; }
    expect(moved).toBe(true);
    const tied = /** @type {HTMLElement} */ ([...page.querySelectorAll('[data-town-rumour]')].find((s) => within(/** @type {HTMLElement} */ (s)).queryAllByRole('combobox').length >= 3));
    expect(tied).toBeTruthy();
    const [named] = within(tied).getAllByRole('combobox');
    const truth = () => String(tied.querySelector('[data-town-rumour-truth]')?.textContent);
    const told = /** @type {HTMLTextAreaElement} */ (within(tied).getByRole('textbox', { name: 'Words' })).value;
    const other = [...named.querySelectorAll('option')].map((o) => o.value).find((v) => v && v !== /** @type {HTMLSelectElement} */ (named).value);
    const truthBefore = truth();
    fireEvent.change(named, { target: { value: other } });
    expect(/** @type {HTMLTextAreaElement} */ (within(tied).getByRole('textbox', { name: 'Words' })).value).not.toBe(told);
    expect(truth()).not.toBe(truthBefore);
    expect(stored().dmNotes).toBeUndefined();
  });

  test('"Add rumour" stands in the bookmark; the maker\'s own words, with the maker\'s truth, saved as an added rumour', async () => {
    atWidth(1440);
    const { container } = render(<Live />);
    fireEvent.click(act_(container, 'Add rumour'));
    const page = pageOf(container);
    expect(page.querySelector('[data-town-rumour-adding]')).not.toBeNull();
    fireEvent.change(within(page).getByRole('textbox', { name: 'Your own words' }), { target: { value: 'A wolf was seen at the ford.' } });
    fireEvent.click(within(page).getByRole('button', { name: 'Add' }));
    const added = /** @type {HTMLElement} */ ([...page.querySelectorAll('[data-town-rumour]')].find((s) => String(s.getAttribute('data-town-rumour')).startsWith(OWN_RUMOUR_PREFIX)));
    fireEvent.change(within(added).getByRole('textbox', { name: 'DM truth' }), { target: { value: 'A dog, in truth.' } });
    fireEvent.click(act_(container, 'Save'));
    await waitFor(() => expect(pageOf(container)).toBeNull());
    const [a] = stored().dmNotes.rumours.added;
    expect(a).toMatchObject({ words: 'A wolf was seen at the ford.', truth: 'A dog, in truth.' });
    expect(a.id.startsWith(OWN_RUMOUR_PREFIX)).toBe(true);
    expect(townRumorsOf(TOWN).some((r) => r.id === a.id)).toBe(false);
  });

  test('a line of the pool, found by its search and pressed, is added with the town\'s people in it; the list is drawn as the person\'s page draws its options', () => {
    atWidth(1440);
    const { container } = render(<Live start="rumours:add" />);
    const page = pageOf(container);
    const before = page.querySelectorAll('[data-town-rumour]').length;
    fireEvent.change(within(page).getByRole('searchbox', { name: 'Search the pool' }), { target: { value: 'debt' } });
    const lines = within(/** @type {HTMLElement} */ (page.querySelector('[data-town-rumour-adding] ul.tp-roll'))).getAllByRole('button');
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) expect([line.textContent, line.getAttribute('aria-pressed')]).toEqual([expect.stringMatching(/debt/i), 'false']);
    fireEvent.click(lines[0]);
    expect(page.querySelectorAll('[data-town-rumour]')).toHaveLength(before + 1);
    const added = /** @type {HTMLElement} */ ([...page.querySelectorAll('[data-town-rumour]')].find((s) => String(s.getAttribute('data-town-rumour')).startsWith(OWN_RUMOUR_PREFIX)));
    expect(within(added).getAllByRole('combobox').length).toBeGreaterThanOrEqual(3);
    expect(/** @type {HTMLTextAreaElement} */ (within(added).getByRole('textbox', { name: 'Words' })).value).not.toMatch(/\u2026|[{}]/);
    fireEvent.change(within(page).getByRole('searchbox', { name: 'Search the pool' }), { target: { value: 'debt' } });
    expect(within(page).getAllByRole('button', { pressed: true })).toHaveLength(1);
  });

  test('an added rumour the share lifts, removed: its showing taken out in the same save (the save first, then the row, then the press)', async () => {
    const id = `${OWN_RUMOUR_PREFIX}zq1`;
    const settlement = { ...JSON.parse(JSON.stringify(TOWN)), dmNotes: { rumours: { edits: {}, added: [{ id, words: 'A wolf at the ford.' }] } } };
    const lifted = writeShareVeil({}, [{ address: `card:rumor:${id}`, hidden: false }]);
    act(() => { useStore.setState((st) => ({ savedSettlements: [{ ...st.savedSettlements[0], settlement, gallery_member_overrides: lifted }] })); });
    atWidth(1440);
    const { container } = render(<Live start="rumours" />);
    const page = pageOf(container);
    const row = /** @type {HTMLElement} */ (page.querySelector(`[data-town-rumour="${id}"]`));
    fireEvent.click(within(row).getByRole('button', { name: 'Remove' }));
    fireEvent.click(act_(container, 'Save'));
    await waitFor(() => expect(pageOf(container)).toBeNull());
    expect(stored().dmNotes.rumours.added).toEqual([]);
    expect(net.saved).toHaveLength(1);
    expect(JSON.stringify(net.saved[0].memberOverrides)).not.toContain(id);
    expect(net.meta).toHaveLength(1);
    expect(JSON.stringify(net.meta[0].memberOverrides)).not.toContain(id);
    expect(net.pressed).toEqual(['s1']);
    expect(JSON.stringify(useStore.getState().savedSettlements[0].gallery_member_overrides)).not.toContain(id);
  });

  test('Cancel with a change waiting asks once; Cancel with none closes', () => {
    atWidth(1440);
    const { container } = render(<Live start="rumours" />);
    fireEvent.click(act_(container, 'Cancel'));
    expect(pageOf(container)).toBeNull();
    cleanup();
    const again = render(<Live start="rumours" />);
    const fields = within(pageOf(again.container)).getAllByRole('textbox', { name: 'Words' });
    fireEvent.change(fields[0], { target: { value: 'Other words.' } });
    fireEvent.click(act_(again.container, 'Cancel'));
    expect(within(document.body).getByText('Leave this edit?')).toBeTruthy();
    expect(pageOf(again.container)).not.toBeNull();
  });
});
