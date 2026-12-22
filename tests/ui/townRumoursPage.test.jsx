/** @vitest-environment jsdom */
/**
 * THE RUMOURS TAB'S QUILL AND ITS PAGE (RUMOURS EDIT 1, unit (2); the owner's words of about 21:07 UTC on 2026-12-21; the chair's
 * design and its rulings Q2 and Q3 of 22:09 UTC). The quill at the tab's head on the maker's own saved page in Edit, wider than a
 * phone, and nowhere else; the page lists every rumour as written; its words, the die, the people named, where it is heard and the
 * maker's truth are written only at Save, through the one door, under `dmNotes.rumours`; "Add rumour" stands in the bookmark; an
 * added rumour removed has its showing taken out in the same save; Cancel with a change asks once.
 */
import React, { useState } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi, onTestFinished } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

const net = vi.hoisted(() => ({ saved: /** @type {any[]} */ ([]), meta: /** @type {any[]} */ ([]), pressed: /** @type {any[]} */ ([]), records: 0, order: /** @type {string[]} */ ([]),
  row: /** @type {any} */ (undefined), refuse: /** @type {Set<string>} */ (new Set()), shared: /** @type {any} */ (null) }));
/** A step of the network the case refuses. @param {string} step */
const stepOf = (step) => { net.order.push(step); if (net.refuse.has(step)) throw new Error(`refused: ${step}`); };
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => { net.order.push('record'); net.records += 1; return !net.refuse.has('record'); } }));
vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(async (/** @type {any} */ id, /** @type {any} */ p) => { stepOf('save'); net.saved.push({ id, ...p }); return id; }), isConfigured: false },
  readRowOverrides: vi.fn(async () => { stepOf('read'); return net.row; }),
}));
vi.mock('../../src/lib/gallery.js', () => ({ updateGalleryMetadata: vi.fn(async (/** @type {any} */ id, /** @type {any} */ m) => { stepOf('row'); net.meta.push({ id, ...m }); if (net.row !== undefined) net.row = m.memberOverrides; return { gallery_member_overrides: m.memberOverrides }; }) }));
vi.mock('../../src/lib/sharedPage.js', () => ({ updateSharedPage: vi.fn(async (/** @type {any} */ id) => { stepOf('press'); net.pressed.push(id); }), fetchSharedPageStatus: vi.fn(async () => net.shared) }));

import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { addingActOf } from '../../src/components/townPages/AddMark.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { TownPagesOpen } from '../../src/components/townPages/townPagesOpen.js';
import { useStore } from '../../src/store/index.js';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { townRumorsOf } from '../../src/domain/rumors/townRumors.js';
import { liftedRumorIdsOf } from '../../src/domain/display/rumorLift.js';
import { OWN_RUMOUR_PREFIX } from '../../src/domain/rumors/rumourEdits.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';

/** @type {any} */ let TOWN;
/** @type {any} */ let NAMED_TOWN; // RE-AIMED at the merge: the town that carries the "Named" case's premise (a debt, and a false rumour of another matter)
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  const bear = (/** @type {string} */ seed) => JSON.parse(JSON.stringify(pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed, customContent: {} })));
  TOWN = bear('rr-germanic-town-5');
  NAMED_TOWN = bear('rr-germanic-town-9');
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

/** @param {{ door?: boolean, editing?: boolean, start?: string | null, tab?: Record<string, unknown> }} props */
function Live({ door = true, editing = true, start = null, tab = {} }) {
  const settlement = useStore((s) => s.savedSettlements?.[0]?.settlement || null);
  const [page, setPage] = useState(/** @type {string | null} */ (start));
  const open = React.useMemo(() => (door ? { saveId: 's1', open: setPage } : null), [door]);
  return (
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: door, editing }}><TownPagesOpen.Provider value={open}>
      <DossierRail name="Rumours" settlement={settlement} adding={page ? null : addingActOf('rumors', open)}>
        {page ? <TownAddingPage kind={page} saveId="s1" onClose={() => setPage(null)} /> : <RumorsTab settlement={settlement} saveId="s1" {...tab} />}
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
beforeEach(() => { net.saved.length = 0; net.meta.length = 0; net.pressed.length = 0; net.order.length = 0; net.records = 0; net.row = undefined; net.refuse.clear(); net.shared = null; seat(); });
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

  test('no quill for a reader: a shared page and the player\'s view draw none, even with the maker\'s kit and door at hand', () => {
    atWidth(1440);
    for (const tab of [{ publicDossier: true }, { playerView: true }]) {
      const { container, unmount } = render(<Live tab={tab} />);
      expect(container.querySelector('[data-testid="rumors-tab"]')).not.toBeNull();
      expect(container.querySelector('[data-town-rumours-quill]'), JSON.stringify(tab)).toBeNull();
      unmount();
    }
    expect(quillOf(render(<Live />).container)).not.toBeNull();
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

  describe('a removed rumour\'s showing taken back (READER 4\'s F1 and F2)', () => {
    const id = `${OWN_RUMOUR_PREFIX}zq2`;
    const MAY_STILL = 'The rumour is removed, but readers may still see it. Try again.';
    const PRESS = 'The shared page was not updated. Try again.';
    const liftOf = (/** @type {string[]} */ ids) => writeShareVeil({}, ids.map((x) => ({ address: `card:rumor:${x}`, hidden: false })));
    /** @param {any} store the store's copy of the overrides @param {any} [over] */
    const held = (store, over = {}) => act(() => {
      const settlement = { ...JSON.parse(JSON.stringify(TOWN)), dmNotes: { rumours: { edits: {}, added: [{ id, words: 'A wolf at the ford.' }] } } };
      useStore.setState((st) => ({ savedSettlements: [{ ...st.savedSettlements[0], settlement, gallery_member_overrides: store, ...over }] }));
    });
    const openPage = () => { atWidth(1440); return render(<Live start="rumours" />).container; };
    const remove = (/** @type {HTMLElement} */ c) => fireEvent.click(within(/** @type {HTMLElement} */ (pageOf(c).querySelector(`[data-town-rumour="${id}"]`))).getByRole('button', { name: 'Remove' }));
    const save = (/** @type {HTMLElement} */ c) => fireEvent.click(act_(c, 'Save'));
    const saveLive = (/** @type {HTMLElement} */ c) => { const b = /** @type {any} */ (act_(c, 'Save')); return !!b && !b.disabled && b.getAttribute('aria-disabled') !== 'true'; };
    const said = (/** @type {HTMLElement} */ c) => pageOf(c)?.querySelector('[data-town-save-fault]')?.textContent;

    test('F1: opened on another device (the row lifts it, the store does not): the row is read first, and it is taken back, another device\'s hides and eyes kept', async () => {
      const other = townRumorsOf(TOWN)[1].id;
      held(null);
      net.row = writeShareVeil({}, [{ address: `card:rumor:${id}`, hidden: false }, { address: `card:rumor:${other}`, hidden: false }, { address: 'card:npc:zq', hidden: true }]);
      const c = openPage();
      remove(c); save(c);
      await waitFor(() => expect(pageOf(c)).toBeNull());
      expect(net.order).toEqual(['record', 'read', 'save', 'row', 'press']);
      for (const o of [net.saved[0].memberOverrides, net.meta[0].memberOverrides]) {
        expect([...liftedRumorIdsOf(o)]).toEqual([other]);
        expect(o.zq, 'the hide set on the other device').toEqual({ revealDm: false });
      }
    });

    test('F1: opened and shared on another device: the shared page is pressed, though the store holds the town as not shared', async () => {
      held(null, { visibility: 'private', is_public: false, public_slug: null });
      net.row = liftOf([id]); net.shared = { shared: true, up_to_date: false, pressed: true };
      const c = openPage();
      remove(c); save(c);
      await waitFor(() => expect(pageOf(c)).toBeNull());
      expect(net.pressed).toEqual(['s1']);
    });

    for (const step of ['read', 'save', 'row']) {
      test(`F2: the ${step} refused: the page stays, says so truly, Save is live, and the next press runs the take-back alone`, async () => {
        held(liftOf([id]));
        net.refuse.add(step);
        const c = openPage();
        remove(c); save(c);
        await waitFor(() => expect(said(c)).toBe(MAY_STILL));
        expect([net.records, net.meta.length, net.pressed.length]).toEqual([1, 0, 0]);
        expect(stored().dmNotes.rumours.added).toEqual([]);
        expect(saveLive(c)).toBe(true);
        save(c); // refused again: the ids are still owed
        await waitFor(() => expect(net.order.filter((x) => x === step)).toHaveLength(2));
        await waitFor(() => expect(saveLive(c)).toBe(true));
        expect(said(c)).toBe(MAY_STILL);
        net.refuse.clear();
        save(c);
        await waitFor(() => expect(pageOf(c)).toBeNull());
        expect(net.records).toBe(1);
        expect(liftedRumorIdsOf(net.meta[0].memberOverrides).size).toBe(0);
        expect(net.pressed).toEqual(['s1']);
      });
    }

    test('F2: the press refused: its own line, and the next press of Save runs the press alone', async () => {
      held(liftOf([id]));
      net.refuse.add('press');
      const c = openPage();
      remove(c); save(c);
      await waitFor(() => expect(said(c)).toBe(PRESS));
      expect(saveLive(c)).toBe(true);
      net.refuse.clear();
      save(c);
      await waitFor(() => expect(pageOf(c)).toBeNull());
      expect([net.records, net.meta.length, net.pressed]).toEqual([1, 1, ['s1']]);
    });

    test('F2: a press owed is not forgotten: with it owed, another rumour nobody was shown is removed and saved, and the press is still sent', async () => {
      const unseen = `${OWN_RUMOUR_PREFIX}zq3`;
      held(liftOf([id]));
      act(() => { useStore.setState((st) => ({ savedSettlements: st.savedSettlements.map((x) => ({ ...x, settlement: { ...x.settlement,
        dmNotes: { rumours: { edits: {}, added: [{ id, words: 'A wolf at the ford.' }, { id: unseen, words: 'A bear at the mill.' }] } } } })) })); });
      net.refuse.add('press');
      const c = openPage();
      remove(c); save(c);
      await waitFor(() => expect(said(c)).toBe(PRESS));
      const removeUnseen = () => fireEvent.click(within(/** @type {HTMLElement} */ (pageOf(c).querySelector(`[data-town-rumour="${unseen}"]`))).getByRole('button', { name: 'Remove' }));
      removeUnseen();
      net.refuse.add('read'); // both debts at once: the take-back refused does not write over the press owed
      save(c);
      await waitFor(() => expect(said(c)).toBe(MAY_STILL));
      net.refuse.delete('read');
      save(c); // the press refused again: still owed
      await waitFor(() => expect(said(c)).toBe(PRESS));
      expect([saveLive(c), net.pressed]).toEqual([true, []]);
      net.refuse.clear();
      save(c);
      await waitFor(() => expect(pageOf(c)).toBeNull());
      expect([net.records, net.meta.length, net.pressed]).toEqual([2, 1, ['s1']]);
      cleanup();
      const clean = openPage();
      expect([said(clean), saveLive(clean)]).toEqual([undefined, false]);
    });

    test('F2: the same two removals with no refusal between them: the press is sent in the second save', async () => {
      const unseen = `${OWN_RUMOUR_PREFIX}zq3`;
      held(liftOf([id]));
      act(() => { useStore.setState((st) => ({ savedSettlements: st.savedSettlements.map((x) => ({ ...x, settlement: { ...x.settlement,
        dmNotes: { rumours: { edits: {}, added: [{ id, words: 'A wolf at the ford.' }, { id: unseen, words: 'A bear at the mill.' }] } } } })) })); });
      net.refuse.add('press');
      const c = openPage();
      remove(c); save(c);
      await waitFor(() => expect(said(c)).toBe(PRESS));
      net.refuse.clear();
      fireEvent.click(within(/** @type {HTMLElement} */ (pageOf(c).querySelector(`[data-town-rumour="${unseen}"]`))).getByRole('button', { name: 'Remove' }));
      save(c);
      await waitFor(() => expect(pageOf(c)).toBeNull());
      expect([net.records, net.pressed]).toEqual([2, ['s1']]);
    });

    test('F2: a further change made while something is owed: the record saved for it, and the take-back tried in the same save', async () => {
      held(liftOf([id]));
      net.refuse.add('row');
      const c = openPage();
      remove(c); save(c);
      await waitFor(() => expect(said(c)).toBe(MAY_STILL));
      net.refuse.clear();
      fireEvent.change(within(pageOf(c)).getAllByRole('textbox', { name: 'Words' })[0], { target: { value: 'The well runs sweet again.' } });
      save(c);
      await waitFor(() => expect(pageOf(c)).toBeNull());
      expect(net.records).toBe(2);
      expect(Object.values(stored().dmNotes.rumours.edits)[0]).toMatchObject({ words: 'The well runs sweet again.' });
      expect(liftedRumorIdsOf(net.meta[0].memberOverrides).size).toBe(0);
    });

    test('F2: the page left with something owed: opened again it says so, Save is live, and the ids are tried again', async () => {
      for (const [step, words] of [['read', MAY_STILL], ['press', PRESS]]) {
        seat(); held(liftOf([id]));
        net.refuse.add(step);
        const c = openPage();
        remove(c); save(c);
        await waitFor(() => expect(said(c)).toBe(words));
        fireEvent.click(act_(c, 'Cancel'));
        expect(pageOf(c)).toBeNull();
        cleanup();
        net.refuse.clear(); net.pressed.length = 0; net.records = 0;
        const again = openPage();
        expect(said(again)).toBe(words);
        expect(saveLive(again)).toBe(true);
        save(again);
        await waitFor(() => expect(pageOf(again)).toBeNull());
        expect([net.records, net.pressed]).toEqual([0, ['s1']]);
        expect(liftedRumorIdsOf(useStore.getState().savedSettlements[0].gallery_member_overrides).size).toBe(0);
        cleanup();
        const clean = openPage();
        expect([said(clean), saveLive(clean)]).toEqual([undefined, false]);
        cleanup();
      }
    });

    test('F2: a showing left behind from another sitting (the store lifts a rumour the record no longer holds) is owed from the start', async () => {
      const lost = `${OWN_RUMOUR_PREFIX}zq9`;
      act(() => { useStore.setState((st) => ({ savedSettlements: [{ ...st.savedSettlements[0], gallery_member_overrides: liftOf([lost]) }] })); });
      const c = openPage();
      expect([said(c), saveLive(c)]).toEqual([MAY_STILL, true]);
      save(c);
      await waitFor(() => expect(pageOf(c)).toBeNull());
      expect([net.records, liftedRumorIdsOf(net.meta[0].memberOverrides).size]).toEqual([0, 0]);
    });

    test('the record\'s own save refused: the page says so and Save is live; nothing is taken back before the record is saved', async () => {
      held(liftOf([id]));
      net.refuse.add('record');
      const c = openPage();
      remove(c); save(c);
      await waitFor(() => expect(said(c)).toBe('This was not saved. Try again.'));
      expect([net.order, saveLive(c)]).toEqual([['record'], true]);
      net.refuse.clear();
      save(c);
      await waitFor(() => expect(pageOf(c)).toBeNull());
      expect(net.order).toEqual(['record', 'record', 'read', 'save', 'row', 'press']);
    });

    test('a rumour removed that nobody was shown: nothing is written to the share', async () => {
      held(null);
      const c = openPage();
      remove(c); save(c);
      await waitFor(() => expect(pageOf(c)).toBeNull());
      expect(net.order).toEqual(['record', 'read']);
    });
  });

  // THE CHAIR'S ORDER of 2026-12-21 (the owner's 21:07: "which NPCs are included"): "Named" stays beside the maker's own words
  test('"Named" stays beside the maker\'s own words, on an edited and on an added rumour: no word of the telling moves, the card line of the truth is theirs, and None leaves it out', async () => {
    const kept = TOWN; TOWN = NAMED_TOWN; onTestFinished(() => { TOWN = kept; }); seat();
    atWidth(1440);
    const { container } = render(<Live start="rumours" />);
    const page = pageOf(container);
    const rowOf = (/** @type {string} */ rid) => /** @type {HTMLElement} */ (page.querySelector(`[data-town-rumour="${rid}"]`));
    const made = townRumorsOf(TOWN);
    const debt = /** @type {any} */ (made.find((r) => r.matter === 'debt')).id;
    const small = /** @type {any} */ (made.find((r) => r.kind === 'false' && r.target && !['debt', 'cold-tie'].includes(String(r.matter)))).id;
    const pick = (/** @type {string} */ rid, /** @type {string} */ label) => /** @type {HTMLSelectElement | null} */ (within(rowOf(rid)).queryByRole('combobox', { name: label }));
    const write = (/** @type {string} */ rid, /** @type {string} */ v) => fireEvent.change(within(rowOf(rid)).getByRole('textbox', { name: 'Words' }), { target: { value: v } });
    const nameAt = (/** @type {HTMLSelectElement | null} */ sel) => sel?.selectedOptions[0]?.textContent;
    const was = [nameAt(pick(debt, 'Named')), nameAt(pick(debt, 'Also named'))];
    write(debt, 'Somebody owes somebody.'); write(small, 'Nobody weighs fair.');
    expect([nameAt(pick(debt, 'Named')), nameAt(pick(debt, 'Also named'))]).toEqual(was);
    // the second list leaves out the one the first names, and the first the second's
    expect([...(pick(debt, 'Also named')?.options || [])].map((o) => o.textContent)).not.toContain(was[0]);
    expect([...(pick(debt, 'Named')?.options || [])].map((o) => o.textContent)).not.toContain(was[1]);
    fireEvent.change(/** @type {any} */ (pick(debt, 'Named')), { target: { value: '' } });
    fireEvent.change(/** @type {any} */ (pick(debt, 'Also named')), { target: { value: '' } });
    // an added rumour in the maker's words: "Named" from the first, "Also named" once a first is chosen
    fireEvent.click(act_(container, 'Add rumour'));
    fireEvent.change(within(page).getByRole('textbox', { name: 'Your own words' }), { target: { value: 'A wolf was seen at the ford.' } });
    fireEvent.click(within(page).getByRole('button', { name: 'Add' }));
    const own = String([...page.querySelectorAll('[data-town-rumour]')].map((x) => x.getAttribute('data-town-rumour')).find((x) => x?.startsWith(OWN_RUMOUR_PREFIX)));
    expect([!!pick(own, 'Named'), !!pick(own, 'Also named')]).toEqual([true, false]);
    const first = [.../** @type {any} */ (pick(own, 'Named')).options].map((/** @type {any} */ o) => ({ id: o.value, name: o.textContent })).filter((o) => o.id)[2];
    fireEvent.change(/** @type {any} */ (pick(own, 'Named')), { target: { value: first.id } });
    expect(pick(own, 'Also named')).not.toBeNull();
    expect(/** @type {HTMLTextAreaElement} */ (within(rowOf(own)).getByRole('textbox', { name: 'Words' })).value).toBe('A wolf was seen at the ford.');
    fireEvent.click(act_(container, 'Save'));
    await waitFor(() => expect(pageOf(container)).toBeNull());
    const card = (/** @type {string} */ telling) => [...container.querySelectorAll('[data-testid="town-rumor"]')].find((e) => e.textContent?.includes(telling))?.textContent || '';
    expect(card('A wolf was seen at the ford.')).toContain(`NPCs: ${first.name}`);
    expect(card('Somebody owes somebody.')).not.toMatch(/NPCs|: /);
    const target = String(TOWN.npcs.find((/** @type {any} */ n) => n.id === /** @type {any} */ (made.find((r) => r.id === small)).target)?.name);
    expect(card('Nobody weighs fair.')).toContain(`NPCs: ${target}`);
  });

  test('the maker\'s own rumour stays on the page while its words are empty, and Save waits for them', () => {
    atWidth(1440);
    const { container } = render(<Live start="rumours:add" />);
    const page = pageOf(container);
    fireEvent.change(within(page).getByRole('textbox', { name: 'Your own words' }), { target: { value: 'A wolf.' } });
    fireEvent.click(within(page).getByRole('button', { name: 'Add' }));
    const row = () => /** @type {HTMLElement} */ (page.querySelector(`[data-town-rumour^="${OWN_RUMOUR_PREFIX}"]`));
    fireEvent.change(within(row()).getByRole('textbox', { name: 'Words' }), { target: { value: '' } });
    expect(row()).not.toBeNull();
    expect(/** @type {any} */ (act_(container, 'Save')).disabled || act_(container, 'Save').getAttribute('aria-disabled') === 'true').toBe(true);
    fireEvent.change(within(row()).getByRole('textbox', { name: 'Words' }), { target: { value: 'A bear.' } });
    expect(/** @type {any} */ (act_(container, 'Save')).disabled).toBeFalsy();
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
