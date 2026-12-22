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
import { townRumorWordsOf, rumorFrameOf } from '../../src/domain/rumors/rumorWords.js';
import { townRumorsOf } from '../../src/domain/rumors/townRumors.js';
import { OWN_RUMOUR_PREFIX, toldIdsOf } from '../../src/domain/rumors/rumourEdits.js';
import { RUMOR_LINES } from '../../src/data/rumors/rumorLines.js';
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

// RE-AIMED (REMOVING 1, (m), the owner's words of 2026-12-22): was the one quill at the tab's head, "Edit the rumours", opening every rumour;
// now a quill on each rumour, beside its eye, opening that one
const quillsOf = (/** @type {HTMLElement} */ c) => within(c).queryAllByRole('button', { name: /^Edit / });
const first_ = () => townRumorsOf(TOWN)[0].id;
const act_ = (/** @type {HTMLElement} */ c, /** @type {string} */ words) => /** @type {HTMLElement} */ ([...c.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === words));
const pageOf = (/** @type {HTMLElement} */ c) => /** @type {HTMLElement} */ (c.querySelector('[data-town-page="rumours"]'));
const stored = () => useStore.getState().savedSettlements[0].settlement;

describe('the Rumours tab\'s quills', () => {
  test('one on every rumour, after its eye, drawn on the maker\'s own saved page in Edit at a desk\'s and a tablet\'s width; not at a phone\'s, not out of Edit, not without the door', () => {
    for (const [width, drawn] of /** @type {const} */ ([[1440, true], [820, true], [600, false], [390, false]])) {
      atWidth(width);
      const { container, unmount } = render(<Live />);
      expect(quillsOf(container).map((q) => q.getAttribute('aria-label')), `at ${width} px`).toEqual(drawn ? townRumorWordsOf(TOWN).map((w) => `Edit ${w.telling}`) : []);
      unmount();
    }
    atWidth(1440);
    const out = render(<Live editing={false} />);
    expect(out.container.querySelector('[data-testid="town-rumors"]')).not.toBeNull();
    expect(quillsOf(out.container)).toEqual([]);
    out.unmount();
    const reader = render(<Live door={false} />);
    expect(quillsOf(reader.container)).toEqual([]);
  });
});

describe('the Rumours page', () => {
  test('a rumour\'s quill opens that one, as written, its parts in the bookmark and "Delete" last; its words a field, written only at Save, under dmNotes.rumours, and the tab tells them', async () => {
    atWidth(1440);
    const { container } = render(<Live />);
    fireEvent.click(quillsOf(container)[0]);
    const page = pageOf(container);
    const fields = within(page).getAllByRole('textbox', { name: 'Words' });
    expect(fields.map((f) => /** @type {HTMLTextAreaElement} */ (f).value)).toEqual([townRumorWordsOf(TOWN)[0].telling]);
    const parts = [...page.querySelectorAll('[data-lk-mark]')].map((e) => e.getAttribute('data-lk-mark'));
    expect(parts).toEqual(['Words', 'Names', 'Heard at', 'DM truth', 'Delete', 'Ready texts']);
    expect([...page.querySelectorAll('.tp-list [data-lk-mark]')].at(-1)?.getAttribute('data-lk-mark')).toBe('Delete');
    fireEvent.change(fields[0], { target: { value: 'The well runs sweet again.' } });
    expect(stored().dmNotes).toBeUndefined();
    fireEvent.click(act_(container, 'Save'));
    await waitFor(() => expect(pageOf(container)).toBeNull());
    expect(stored().dmNotes.rumours.edits[first_()].words).toBe('The well runs sweet again.');
    expect(container.querySelector('[data-testid="town-rumors"]')?.textContent).toContain('The well runs sweet again.');
  });

  // RE-AIMED (QUILLS 2, the chair's word of 2026-12-22): was the die at the field, the ready lines under it and drop-down lists of people and
  // houses; now the form of the page of a text: "Ready texts" at the right, "Names" to press, "Heard at" as names, no drop-down list
  test('ready texts stand at the right, one in use, and a press lays another; no drop-down list and no die at the field', () => {
    atWidth(1440);
    const { container } = render(<Live start={`rumour:${first_()}`} />);
    const page = pageOf(container);
    const words = /** @type {HTMLTextAreaElement} */ (within(page).getByRole('textbox', { name: 'Words' }));
    const column = /** @type {HTMLElement} */ (page.querySelector('.tp-pick #tp-rumour-ready'));
    const lines = () => /** @type {HTMLElement[]} */ ([...column.querySelectorAll('li')]);
    const inUse = () => lines().filter((l) => l.querySelector('button')?.textContent === 'In use').map((l) => l.querySelector('p')?.textContent);
    expect([lines().length > 1, lines().length <= 6]).toEqual([true, true]);
    expect(inUse()).toEqual([words.value]);
    const next = /** @type {HTMLElement} */ (lines().find((l) => l.querySelector('button')?.textContent === 'Use this'));
    fireEvent.click(/** @type {HTMLElement} */ (next.querySelector('button')));
    expect(words.value).toBe(next.querySelector('p')?.textContent);
    expect(inUse()).toEqual([words.value]);
    expect([page.querySelectorAll('select').length, page.querySelectorAll('.tp-list .ek-mark--die').length]).toEqual([0, 0]);
    expect(stored().dmNotes).toBeUndefined();
  });

  test('a name pressed takes the place of the NPC the rumour names, and its truth follows; at the mark in the maker\'s own words it goes in; a house is where it is heard', async () => {
    atWidth(1440);
    const two = townRumorsOf(TOWN).find((r) => ['person', 'other'].every((k) => toldIdsOf(r)[k]) && (RUMOR_LINES[rumorFrameOf(TOWN, r)?.pool || ''] || []).some((l) => l.text.includes('{other}')));
    const { container } = render(<Live start={`rumour:${two?.id}`} />);
    const page = pageOf(container);
    const words = /** @type {HTMLTextAreaElement} */ (within(page).getByRole('textbox', { name: 'Words' }));
    const truth = () => String(page.querySelector('[data-town-rumour-truth]')?.textContent);
    const [told, so] = [words.value, truth()];
    const ids = Object.values(toldIdsOf(/** @type {any} */ (two)));
    const other = TOWN.npcs.find((/** @type {any} */ p) => !ids.includes(p.id) && !told.includes(p.name));
    const press = (/** @type {string} */ name) => fireEvent.click(/** @type {HTMLElement} */ (within(page).getAllByRole('button', { name }).find((b) => b.hasAttribute('data-ek-name') || b.hasAttribute('data-town-choice'))));
    press(other.name);
    expect([words.value !== told, truth() !== so]).toEqual([true, true]);
    fireEvent.change(words, { target: { value: 'They say  is a thief.' } });
    words.setSelectionRange(9, 9);
    fireEvent.select(words);
    press(other.name);
    expect(words.value).toContain(`They say ${other.name} is a thief.`);
    const printed = [...page.querySelectorAll('[data-town-choice], [data-ek-name]')].map((b) => String(b.textContent));
    expect(printed.filter((n) => /\(\d/.test(n)), 'no name carries the catalogue\'s count').toEqual([]);
    const counted = TOWN.institutions.map((/** @type {any} */ h) => String(h.name)).filter((/** @type {string} */ n) => /\(\d/.test(n));
    const house_ = /** @type {HTMLElement} */ ([...page.querySelectorAll('[data-ek-name]')].find((b) => counted.some((/** @type {string} */ n) => n.startsWith(`${b.textContent} (`))));
    fireEvent.click(house_);
    expect(words.value, 'a house goes in as it is printed').toContain(String(house_.textContent));
    expect(words.value).not.toMatch(/\(\d/);
    fireEvent.change(words, { target: { value: `They say ${other.name} is a thief.` } });
    // "Heard at": one name on the black blot, the house the rumour holds, else "None"; a press on another takes the blot
    const heard = () => [...page.querySelectorAll('[data-town-choice][aria-pressed="true"]')].map((b) => b.getAttribute('data-town-choice'));
    expect(heard()).toEqual([String(two?.place?.name || '')]);
    const house = /** @type {HTMLElement} */ ([...page.querySelectorAll('[data-town-choice]')].find((b) => ![...heard(), ''].includes(b.getAttribute('data-town-choice'))));
    fireEvent.click(house);
    expect(heard()).toEqual([house.getAttribute('data-town-choice')]);
    press('None');
    expect(heard()).toEqual(['']);
    fireEvent.click(act_(container, 'Save'));
    await waitFor(() => expect(pageOf(container)).toBeNull());
    expect(stored().dmNotes.rumours.edits[String(two?.id)]).toMatchObject({ words: `They say ${other.name} is a thief.`, place: '' });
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

  // RE-AIMED (REMOVING 1, (m)): was "Remove" on an added rumour alone; now "Delete", "Yes" on every rumour, one the town made too
  test.each([['an added', true], ['a made']])('%s rumour the share lifts, deleted: its showing taken out in the same save (the save first, then the row, then the press)', async (_which, added = false) => {
    const id = added ? `${OWN_RUMOUR_PREFIX}zq1` : townRumorsOf(TOWN)[0].id;
    const settlement = { ...JSON.parse(JSON.stringify(TOWN)), dmNotes: { rumours: { edits: {}, added: added ? [{ id, words: 'A wolf at the ford.' }] : [] } } };
    const lifted = writeShareVeil({}, [{ address: `card:rumor:${id}`, hidden: false }]);
    act(() => { useStore.setState((st) => ({ savedSettlements: [{ ...st.savedSettlements[0], settlement, gallery_member_overrides: lifted }] })); });
    atWidth(1440);
    const { container } = render(<Live start={`rumour:${id}`} />);
    const page = pageOf(container);
    const row = /** @type {HTMLElement} */ (page.querySelector(`[data-town-rumour="${id}"]`));
    fireEvent.click(within(row).getByRole('button', { name: 'Yes' }));
    fireEvent.click(act_(container, 'Save'));
    await waitFor(() => expect(pageOf(container)).toBeNull());
    expect(stored().dmNotes.rumours).toEqual({ edits: {}, added: [], ...(added ? {} : { removed: [id] }) });
    expect(net.saved).toHaveLength(1);
    expect(JSON.stringify(net.saved[0].memberOverrides)).not.toContain(id);
    expect(net.meta).toHaveLength(1);
    expect(JSON.stringify(net.meta[0].memberOverrides)).not.toContain(id);
    expect(net.pressed).toEqual(['s1']);
    expect(JSON.stringify(useStore.getState().savedSettlements[0].gallery_member_overrides)).not.toContain(id);
  });

  test('Cancel with a change waiting asks once; Cancel with none closes', () => {
    atWidth(1440);
    const { container } = render(<Live start={`rumour:${first_()}`} />);
    fireEvent.click(act_(container, 'Cancel'));
    expect(pageOf(container)).toBeNull();
    cleanup();
    const again = render(<Live start={`rumour:${first_()}`} />);
    const fields = within(pageOf(again.container)).getAllByRole('textbox', { name: 'Words' });
    fireEvent.change(fields[0], { target: { value: 'Other words.' } });
    fireEvent.click(act_(again.container, 'Cancel'));
    expect(within(/** @type {HTMLElement} */ (again.container.querySelector('.lk-dr__actions'))).getByText('Leave this edit?')).toBeTruthy();
    expect(document.querySelector('[role="dialog"], [role="alertdialog"]')).toBeNull();
    expect(pageOf(again.container)).not.toBeNull();
  });
});
