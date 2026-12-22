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
import { townRumorWordsOf, rumorFrameOf } from '../../src/domain/rumors/rumorWords.js';
import { spokenNameOf } from '../../src/domain/voices/personGrounds.js';
import { townRumorsOf, rumorFactsOf } from '../../src/domain/rumors/townRumors.js';
import { liftedRumorIdsOf } from '../../src/domain/display/rumorLift.js';
import { OWN_RUMOUR_PREFIX, toldIdsOf } from '../../src/domain/rumors/rumourEdits.js';
import { RUMOR_LINES } from '../../src/data/rumors/rumorLines.js';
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

  // RE-AIMED at the joining: the quill looked for is the one on each rumour (it was one at the tab's head)
  test('no quill for a reader: a shared page and the player\'s view draw none, even with the maker\'s kit and door at hand', () => {
    atWidth(1440);
    for (const tab of [{ publicDossier: true }, { playerView: true }]) {
      const { container, unmount } = render(<Live tab={tab} />);
      expect(container.querySelector('[data-testid="rumors-tab"]')).not.toBeNull();
      expect(container.querySelector('[data-town-rumour-quill]'), JSON.stringify(tab)).toBeNull();
      unmount();
    }
    expect(render(<Live />).container.querySelector('[data-town-rumour-quill]')).not.toBeNull();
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
    // RE-AIMED at the joining: "Heard at" is read in its own part, since the NPCs beside the maker's own words are choices on the page too
    const part = () => /** @type {HTMLElement} */ (page.querySelector('#tp-rumour-heard'));
    const press = (/** @type {string} */ name) => fireEvent.click(/** @type {HTMLElement} */ (within(name === 'None' ? part() : page).getAllByRole('button', { name }).find((b) => b.hasAttribute('data-ek-name') || b.hasAttribute('data-town-choice'))));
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
    expect(words.value).not.toMatch(/\(\d/); // anchored: the same words are found to hold the house's name on the line above
    fireEvent.change(words, { target: { value: `They say ${other.name} is a thief.` } });
    // "Heard at": one name on the black blot, the house the rumour holds, else "None"; a press on another takes the blot
    const heard = () => [...part().querySelectorAll('[data-town-choice][aria-pressed="true"]')].map((b) => b.getAttribute('data-town-choice'));
    expect(heard()).toEqual([String(two?.place?.name || '')]);
    const house = /** @type {HTMLElement} */ ([...part().querySelectorAll('[data-town-choice]')].find((b) => ![...heard(), ''].includes(b.getAttribute('data-town-choice'))));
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

  // RE-AIMED at the joining: the people are read in the line's own words, and where it is heard in its part (they were drop-down lists)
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
    const line = /** @type {HTMLTextAreaElement} */ (within(added).getByRole('textbox', { name: 'Words' })).value;
    expect(line).not.toMatch(/\u2026|[{}]/); // anchored: the same line is found to name two people below
    // two of the town's people stand in it, and where it is heard is a choice
    expect([...rumorFactsOf(TOWN).people.values()].filter((n) => line.includes(String(spokenNameOf(n)))).length).toBeGreaterThanOrEqual(2);
    expect(within(added).getByRole('group', { name: 'Heard at' })).toBeTruthy();
    fireEvent.change(within(page).getByRole('searchbox', { name: 'Search the pool' }), { target: { value: 'debt' } });
    expect(within(/** @type {HTMLElement} */ (page.querySelector('[data-town-rumour-adding] ul.tp-roll'))).getAllByRole('button', { pressed: true })).toHaveLength(1);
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
    expect(net.saved[0].memberOverrides).toBeTruthy();
    expect(JSON.stringify(net.saved[0].memberOverrides)).not.toContain(id); // anchored: the write is found to carry its overrides on the line above
    expect(net.meta).toHaveLength(1);
    expect(net.meta[0].memberOverrides).toBeTruthy();
    expect(JSON.stringify(net.meta[0].memberOverrides)).not.toContain(id); // anchored: the write is found to carry its overrides on the line above
    expect(net.pressed).toEqual(['s1']);
    expect(useStore.getState().savedSettlements[0].gallery_member_overrides).toBeTruthy();
    expect(JSON.stringify(useStore.getState().savedSettlements[0].gallery_member_overrides)).not.toContain(id); // anchored: the row is found to carry its overrides on the line above
  });

  // RE-AIMED at the joining (REMOVING 1): "Delete", "Yes" on the rumour's own page (it was "Remove" on the page of all), and every case for a
  // rumour the town makes too, which the record lists in `removed`. A second rumour is met on its own page, from its quill
  describe.each([['added', true], ['made', false]])('a removed rumour\'s showing taken back (READER 4\'s F1 and F2): one %s', (_which, own) => {
    /** @type {string} */ let id;
    /** @type {string} */ let unseen;
    /** @type {string} */ let third;
    beforeAll(() => {
      const made = townRumorsOf(TOWN).map((r) => r.id);
      [id, unseen, third] = own ? [`${OWN_RUMOUR_PREFIX}zq2`, `${OWN_RUMOUR_PREFIX}zq3`, made[1]] : [made[0], made[2], made[1]];
    });
    const ADDED = () => (own ? [{ id, words: 'A wolf at the ford.' }] : []);
    /** What the record holds once these are removed. @param {string[]} ids */
    const expectOut = (...ids) => (own ? expect(stored().dmNotes.rumours.added.filter((/** @type {any} */ a) => ids.includes(a.id))).toEqual([])
      : expect(stored().dmNotes.rumours.removed).toEqual(ids));
    const MAY_STILL = 'The rumour is deleted, but readers may still see it. Try again.';
    const PRESS = 'The shared page was not updated. Try again.';
    const liftOf = (/** @type {string[]} */ ids) => writeShareVeil({}, ids.map((x) => ({ address: `card:rumor:${x}`, hidden: false })));
    /** @param {any} store the store's copy of the overrides @param {any} [over] */
    const held = (store, over = {}) => act(() => {
      const settlement = { ...JSON.parse(JSON.stringify(TOWN)), dmNotes: { rumours: { edits: {}, added: ADDED() } } };
      useStore.setState((st) => ({ savedSettlements: [{ ...st.savedSettlements[0], settlement, gallery_member_overrides: store, ...over }] }));
    });
    const openPage = (on = id) => { atWidth(1440); return render(<Live start={`rumour:${on}`} />).container; };
    const remove = (/** @type {HTMLElement} */ c, which = id) => fireEvent.click(within(/** @type {HTMLElement} */ (pageOf(c).querySelector(`[data-town-rumour="${which}"]`))).getByRole('button', { name: 'Yes' }));
    /** This page left by "Cancel", and another rumour's opened by its quill. @param {HTMLElement} c @param {string} which */
    const onTo = (c, which) => {
      fireEvent.click(act_(c, 'Cancel'));
      const telling = townRumorWordsOf(stored()).find((w) => w.id === which)?.telling;
      fireEvent.click(/** @type {HTMLElement} */ (quillsOf(c).find((q) => q.getAttribute('aria-label') === `Edit ${telling}`)));
    };
    const save = (/** @type {HTMLElement} */ c) => fireEvent.click(act_(c, 'Save'));
    const saveLive = (/** @type {HTMLElement} */ c) => { const b = /** @type {any} */ (act_(c, 'Save')); return !!b && !b.disabled && b.getAttribute('aria-disabled') !== 'true'; };
    /** Nothing owed: the page opens on its rumour, says nothing, and Save stands and waits. @param {HTMLElement} c */
    const expectClean = (c) => expect([!!pageOf(c).querySelector('[data-town-rumour]'), !!act_(c, 'Save'), said(c), saveLive(c)]).toEqual([true, true, undefined, false]);
    const said = (/** @type {HTMLElement} */ c) => pageOf(c)?.querySelector('[data-town-save-fault]')?.textContent;

    test('F1: opened on another device (the row lifts it, the store does not): the row is read first, and it is taken back, another device\'s hides and eyes kept', async () => {
      const other = third;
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
        expectOut(id);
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
      held(liftOf([id]));
      if (own) act(() => { useStore.setState((st) => ({ savedSettlements: st.savedSettlements.map((x) => ({ ...x, settlement: { ...x.settlement,
        dmNotes: { rumours: { edits: {}, added: [{ id, words: 'A wolf at the ford.' }, { id: unseen, words: 'A bear at the mill.' }] } } } })) })); });
      net.refuse.add('press');
      const c = openPage();
      remove(c); save(c);
      await waitFor(() => expect(said(c)).toBe(PRESS));
      onTo(c, unseen);
      expect(said(c), 'the other rumour\'s page says what is owed').toBe(PRESS);
      remove(c, unseen);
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
      expectOut(id, unseen);
      cleanup();
      expectClean(openPage(third));
    });

    test('F2: the same two removals with no refusal between them: the press is sent in the second save', async () => {
      held(liftOf([id]));
      if (own) act(() => { useStore.setState((st) => ({ savedSettlements: st.savedSettlements.map((x) => ({ ...x, settlement: { ...x.settlement,
        dmNotes: { rumours: { edits: {}, added: [{ id, words: 'A wolf at the ford.' }, { id: unseen, words: 'A bear at the mill.' }] } } } })) })); });
      net.refuse.add('press');
      const c = openPage();
      remove(c); save(c);
      await waitFor(() => expect(said(c)).toBe(PRESS));
      net.refuse.clear();
      onTo(c, unseen);
      remove(c, unseen);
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
      onTo(c, third);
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
        const again = openPage(third);
        expect(said(again)).toBe(words);
        expect(saveLive(again)).toBe(true);
        save(again);
        await waitFor(() => expect(pageOf(again)).toBeNull());
        expect([net.records, net.pressed]).toEqual([0, ['s1']]);
        expect(liftedRumorIdsOf(useStore.getState().savedSettlements[0].gallery_member_overrides).size).toBe(0);
        cleanup();
        expectClean(openPage(third));
        cleanup();
      }
    });

    test('F2: a showing left behind from another sitting (the store lifts a rumour the record no longer holds) is owed from the start', async () => {
      const lost = own ? `${OWN_RUMOUR_PREFIX}zq9` : id;
      act(() => { useStore.setState((st) => ({ savedSettlements: [{ ...st.savedSettlements[0], gallery_member_overrides: liftOf([lost]),
        ...(own ? {} : { settlement: { ...st.savedSettlements[0].settlement, dmNotes: { rumours: { edits: {}, added: [], removed: [lost] } } } }) }] })); });
      const c = openPage(third);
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

    // ADDED at the joining: a refused save is laid back, so the record still holds the rumour and nothing is owed
    test('the record\'s own save refused, then left, or "No" chosen: the rumour stays, nothing of a removal is said, and nothing is taken back', async () => {
      held(liftOf([id]));
      net.refuse.add('record');
      const c = openPage();
      remove(c); save(c);
      await waitFor(() => expect(said(c)).toBe('This was not saved. Try again.'));
      cleanup();
      const again = openPage();
      expectClean(again);
      remove(again); save(again);
      await waitFor(() => expect(said(again)).toBe('This was not saved. Try again.'));
      fireEvent.click(within(pageOf(again)).getByRole('button', { name: 'No' }));
      net.refuse.clear(); net.order.length = 0;
      save(again);
      await waitFor(() => expect(pageOf(again)).toBeNull());
      expect(net.order).toEqual(['record']);
      expect(townRumorWordsOf(stored()).some((w) => w.id === id)).toBe(true);
      expect([...liftedRumorIdsOf(useStore.getState().savedSettlements[0].gallery_member_overrides)]).toEqual([id]);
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
  // RE-AIMED at the joining: each rumour on its own page from its quill, the people as names to choose, "None" first (they were drop-down lists on
  // the page of all)
  test('"Named" stays beside the maker\'s own words, on an edited and on an added rumour: no word of the telling moves, the card line of the truth is theirs, and None leaves it out', async () => {
    const kept = TOWN; TOWN = NAMED_TOWN; onTestFinished(() => { TOWN = kept; }); seat();
    atWidth(1440);
    const { container } = render(<Live />);
    const made = townRumorsOf(TOWN);
    const debt = /** @type {any} */ (made.find((r) => r.matter === 'debt')).id;
    const small = /** @type {any} */ (made.find((r) => r.kind === 'false' && r.target && !['debt', 'cold-tie'].includes(String(r.matter)))).id;
    const openOf = (/** @type {string} */ rid) => fireEvent.click(quillsOf(container)[townRumorWordsOf(stored()).findIndex((w) => w.id === rid)]);
    const saved = async () => { fireEvent.click(act_(container, 'Save')); await waitFor(() => expect(pageOf(container)).toBeNull()); };
    const rowOf = (/** @type {string} */ rid) => /** @type {HTMLElement} */ (pageOf(container).querySelector(`[data-town-rumour="${rid}"]`));
    const wordsOf = (/** @type {string} */ rid) => /** @type {HTMLTextAreaElement} */ (within(rowOf(rid)).getByRole('textbox', { name: 'Words' }));
    const pick = (/** @type {string} */ rid, /** @type {string} */ label) => within(rowOf(rid)).queryByRole('group', { name: label });
    const write = (/** @type {string} */ rid, /** @type {string} */ v) => fireEvent.change(wordsOf(rid), { target: { value: v } });
    const nameAt = (/** @type {HTMLElement | null} */ g) => [...(g?.querySelectorAll('[aria-pressed="true"]') || [])].map((b) => b.textContent).join();
    const namesOf = (/** @type {HTMLElement | null} */ g) => [...(g?.querySelectorAll('[data-town-choice]') || [])].map((b) => ({ id: String(b.getAttribute('data-town-choice')), name: String(b.textContent), b }));
    const choose = (/** @type {HTMLElement | null} */ g, /** @type {string} */ key) => fireEvent.click(/** @type {Element} */ (namesOf(g).find((o) => o.id === key)?.b));
    const nameOf = (/** @type {string} */ pid) => String(TOWN.npcs.find((/** @type {any} */ x) => x.id === pid)?.name);
    openOf(debt);
    const was = Object.values(toldIdsOf(/** @type {any} */ (made.find((r) => r.id === debt)))).slice(0, 2).map(nameOf);
    write(debt, 'Somebody owes somebody.');
    expect([nameAt(pick(debt, 'Named')), nameAt(pick(debt, 'Also named'))]).toEqual(was);
    expect(namesOf(pick(debt, 'Named'))[0]).toMatchObject({ id: '', name: 'None' });
    // the second list leaves out the one the first names, and the first the second's
    expect(namesOf(pick(debt, 'Also named')).length).toBeGreaterThan(0);
    expect(namesOf(pick(debt, 'Also named')).map((o) => o.name)).not.toContain(was[0]); // anchored: the same list is found to hold names on the line above
    expect(namesOf(pick(debt, 'Named')).map((o) => o.name)).not.toContain(was[1]); // anchored: the same list is found to open on "None" above
    choose(pick(debt, 'Named'), ''); choose(pick(debt, 'Also named'), '');
    expect([nameAt(pick(debt, 'Named')), nameAt(pick(debt, 'Also named')), wordsOf(debt).value]).toEqual(['None', 'None', 'Somebody owes somebody.']);
    expect(pageOf(container).querySelector('select, [role="combobox"]')).toBeNull();
    await saved();
    openOf(small);
    write(small, 'Nobody weighs fair.');
    await saved();
    // an added rumour in the maker's words: "Named" from the first, "Also named" once a first is chosen
    fireEvent.click(act_(container, 'Add rumour'));
    const page = pageOf(container);
    fireEvent.change(within(page).getByRole('textbox', { name: 'Your own words' }), { target: { value: 'A wolf was seen at the ford.' } });
    fireEvent.click(within(page).getByRole('button', { name: 'Add' }));
    const own = String([...page.querySelectorAll('[data-town-rumour]')].map((x) => x.getAttribute('data-town-rumour')).find((x) => x?.startsWith(OWN_RUMOUR_PREFIX)));
    expect([!!pick(own, 'Named'), !!pick(own, 'Also named')]).toEqual([true, false]);
    const first = namesOf(pick(own, 'Named')).filter((o) => o.id)[2];
    choose(pick(own, 'Named'), first.id);
    expect(pick(own, 'Also named')).not.toBeNull();
    expect(wordsOf(own).value).toBe('A wolf was seen at the ford.');
    await saved();
    const card = (/** @type {string} */ telling) => [...container.querySelectorAll('[data-testid="town-rumor"]')].find((e) => e.textContent?.includes(telling))?.textContent || '';
    expect(card('A wolf was seen at the ford.')).toContain(`NPCs: ${first.name}`);
    expect(card('Somebody owes somebody.')).toContain('Somebody owes somebody.');
    expect(card('Somebody owes somebody.')).not.toMatch(/NPCs|: /); // anchored: the same card is found to hold its words on the line above
    const target = String(TOWN.npcs.find((/** @type {any} */ n) => n.id === /** @type {any} */ (made.find((r) => r.id === small)).target)?.name);
    expect(card('Nobody weighs fair.')).toContain(`NPCs: ${target}`);
  });

  // ADDED at the joining: the people emptied beside the maker's own words do not follow back into a line of the pool
  test('a place left empty beside the maker\'s own words, then a ready text used: the line names the settlement\'s own again, and Save takes it', async () => {
    atWidth(1440);
    const two = String(townRumorsOf(TOWN).find((r) => r.matter === 'cold-tie')?.id);
    const { container } = render(<Live start={`rumour:${two}`} />);
    const page = pageOf(container);
    const words = /** @type {HTMLTextAreaElement} */ (within(page).getByRole('textbox', { name: 'Words' }));
    fireEvent.change(words, { target: { value: 'Mine.' } });
    fireEvent.click(within(within(page).getByRole('group', { name: 'Named' })).getByRole('button', { name: 'None' }));
    const use = /** @type {HTMLElement} */ (within(/** @type {HTMLElement} */ (page.querySelector('#tp-rumour-ready'))).getAllByRole('button', { name: /Use this/ })[0]);
    fireEvent.click(use);
    expect(within(page).queryByRole('group', { name: 'Named' })).toBeNull();
    expect(words.value).toBe(use.closest('li')?.querySelector('p')?.textContent);
    fireEvent.click(act_(container, 'Save'));
    await waitFor(() => expect(pageOf(container)).toBeNull());
    expect(stored().dmNotes.rumours.edits[two]).toEqual({ line: expect.any(Number) });
  });

  // ADDED at the joining: the same on an added rumour of the pool, whose empty places no rumour of the settlement's fills
  test('an added line of the pool, its people emptied beside the maker\'s own words: its ready texts still read whole, and the one used is told with two people', async () => {
    const id = `${OWN_RUMOUR_PREFIX}zq4`;
    const ids = [...rumorFactsOf(TOWN).people.keys()].slice(0, 2);
    act(() => { useStore.setState((st) => ({ savedSettlements: [{ ...st.savedSettlements[0], settlement: { ...st.savedSettlements[0].settlement,
      dmNotes: { rumours: { edits: {}, added: [{ id, pool: 'tell.cold-tie', line: 0, words: 'Mine.', people: { person: ids[0], other: '' } }] } } } }] })); });
    atWidth(1440);
    const { container } = render(<Live start={`rumour:${id}`} />);
    const page = pageOf(container);
    const ready = () => [...page.querySelectorAll('#tp-rumour-ready li')];
    expect(ready().length).toBeGreaterThan(1);
    for (const li of ready()) expect(li.querySelector('p')?.textContent).toMatch(/\w+/);
    fireEvent.click(/** @type {HTMLElement} */ (ready()[1].querySelector('button')));
    expect(page.querySelector(`[data-town-rumour="${id}"]`), 'the rumour stays on its page').not.toBeNull();
    fireEvent.click(act_(container, 'Save'));
    await waitFor(() => expect(pageOf(container)).toBeNull());
    const { people } = stored().dmNotes.rumours.added[0];
    expect(people.person).toBe(ids[0]);
    expect(new Set([people.person, people.other]).size).toBe(2);
    expect(townRumorWordsOf(stored()).some((w) => w.id === id)).toBe(true);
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
    const { container } = render(<Live start={`rumour:${first_()}`} />);
    fireEvent.click(act_(container, 'Cancel'));
    expect(pageOf(container)).toBeNull();
    cleanup();
    const again = render(<Live start={`rumour:${first_()}`} />);
    const fields = within(pageOf(again.container)).getAllByRole('textbox', { name: 'Words' });
    fireEvent.change(fields[0], { target: { value: 'Other words.' } });
    fireEvent.click(act_(again.container, 'Cancel'));
    expect(within(/** @type {HTMLElement} */ (again.container.querySelector('.lk-dr__actions'))).getByText('Leave this page?')).toBeTruthy();
    expect(document.querySelector('[role="dialog"], [role="alertdialog"]')).toBeNull();
    expect(pageOf(again.container)).not.toBeNull();
  });
});
