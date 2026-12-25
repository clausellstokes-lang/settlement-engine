/** @vitest-environment jsdom */
/**
 * THE RUMOURS TAB'S QUILL AND ITS PAGE (RUMOURS EDIT 1, unit (2); the owner's words of about 21:07 UTC on 2026-12-21; the chair's
 * design and its rulings Q2 and Q3 of 22:09 UTC). The quill at the tab's head on the maker's own saved page in Edit, wider than a
 * phone, and nowhere else; the page holds one rumour as written; its words, where it is heard and the maker's truth are written only at
 * Save, through the one door, under `dmNotes.rumours`; "Add rumour" stands in the bookmark; an added rumour removed has its showing taken
 * out in the same save; Cancel with a change asks once.
 *
 * RE-AIMED WHOLE at the page's rebuilding (the owner's words of 2026-12-22: about 13:56 and 14:20 UTC, "#" in place of every long list of names;
 * about 15:35 and 16:00, at most five under the words, a die for others; about 19:49, a name is chosen from the list, never left half typed; about
 * 23:10, the last wording pass): each case says below what it held before.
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
import { spokenNameOf } from '../../src/domain/voices/personGrounds.js';
import { townRumorsOf, rumorFactsOf } from '../../src/domain/rumors/townRumors.js';
import { liftedRumorIdsOf } from '../../src/domain/display/rumorLift.js';
import { OWN_RUMOUR_PREFIX, toldIdsOf } from '../../src/domain/rumors/rumourEdits.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { curly } from '../../src/domain/display/townText.js';
import { foundIn } from '../helpers/personSheet.js';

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
// now a quill on each rumour, beside its eye, opening that one; and (23:10 UTC) it says what it does, as the eye does, not the whole rumour over again
const quillsOf = (/** @type {HTMLElement} */ c) => within(c).queryAllByRole('button', { name: 'Edit this rumour' });
// RE-AIMED 2026-12-23 (RUN 25, 3d53e4737e: other houses stand, so the first rumour told has an apostrophe today): the tests' set-up draws the page's
// words as stored (tests/setup/storedWords.js), so the two are compared in the one printed form
/** The quill beside one telling. @param {HTMLElement} c @param {string | undefined} telling */
const quillOf = (c, telling) => /** @type {HTMLElement} */ (quillsOf(c).find((q) => telling && curly(String(q.closest('[data-testid="town-rumor"]')?.textContent)).includes(curly(telling))));
/** The page's lines, and a press on "Yes" under "Delete". @param {HTMLElement} page */
const wordsLine = (page) => /** @type {HTMLTextAreaElement} */ (within(page).getByRole('textbox', { name: 'What people say' }));
const truthLine = (/** @type {HTMLElement} */ page) => /** @type {HTMLTextAreaElement} */ (within(page).getByRole('textbox', { name: 'Off the record' })); // was 'DM truth' (the owner's words of 2026-12-25: "replace anything that says DM secret only or such immersion breaking language")
const heardLine = (/** @type {HTMLElement} */ page) => /** @type {HTMLInputElement} */ (within(page).getByRole('textbox', { name: 'Heard at' }));
const readyOn = (/** @type {HTMLElement} */ page) => [...page.querySelectorAll('.tp-list #tp-rumour-ready .ek-ready__item')].map((li) => {
  const press = /** @type {HTMLElement} */ (li.querySelector('button'));
  return { press, words: String(press.textContent), truth: String(li.querySelector('.ek-ready__note')?.textContent || ''), inUse: press.getAttribute('aria-pressed') === 'true' };
});
/** Letters written into a line at its end, the writing mark behind them. @param {HTMLTextAreaElement} line @param {string} value */
const writeIn = (line, value) => { fireEvent.change(line, { target: { value } }); line.setSelectionRange(value.length, value.length); fireEvent.select(line); };
const first_ = () => townRumorsOf(TOWN)[0].id;
const act_ = (/** @type {HTMLElement} */ c, /** @type {string} */ words) => /** @type {HTMLElement} */ ([...c.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === words));
const pageOf = (/** @type {HTMLElement} */ c) => /** @type {HTMLElement} */ (c.querySelector('[data-town-page="rumours"]'));
const stored = () => useStore.getState().savedSettlements[0].settlement;

describe('the Rumours tab\'s quills', () => {
  test('one on every rumour, after its eye, drawn on the maker\'s own saved page in Edit at a desk\'s and a tablet\'s width; not at a phone\'s, not out of Edit, not without the door', () => {
    for (const [width, drawn] of /** @type {const} */ ([[1440, true], [820, true], [600, false], [390, false]])) {
      atWidth(width);
      const { container, unmount } = render(<Live />);
      expect(quillsOf(container).length, `at ${width} px`).toBe(drawn ? townRumorWordsOf(TOWN).length : 0);
      if (drawn) for (const w of townRumorWordsOf(TOWN)) expect(quillOf(container, curly(w.telling)), w.telling).toBeTruthy();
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
    const told = townRumorWordsOf(TOWN)[0];
    expect([wordsLine(page).value, truthLine(page).value]).toEqual([curly(told.telling), curly(`${told.kind}. ${told.so}`)]);
    expect([page.querySelector('.ek-page__state')?.textContent, page.querySelector('h2')?.textContent, page.getAttribute('aria-label')]).toEqual(['Editing', 'Rumour', 'Editing rumour']);
    const parts = [...page.querySelectorAll('[data-lk-mark]')].map((e) => e.getAttribute('data-lk-mark'));
    expect(parts, 'no list of names on the page; the suggestions under the lines').toEqual(['What people say', 'Heard at', 'Off the record', 'Suggestions', 'Delete']);
    expect([...page.querySelectorAll('.tp-list [data-lk-mark]')].at(-1)?.getAttribute('data-lk-mark')).toBe('Delete');
    fireEvent.change(wordsLine(page), { target: { value: 'The well runs sweet again.' } });
    expect(truthLine(page).value, 'the truth that stands goes on standing beside the maker\'s words').toBe(curly(`${told.kind}. ${told.so}`));
    expect(stored().dmNotes).toBeUndefined();
    fireEvent.click(act_(container, 'Save'));
    await waitFor(() => expect(pageOf(container)).toBeNull());
    expect(stored().dmNotes.rumours.edits[first_()].words).toBe('The well runs sweet again.');
    expect(container.querySelector('[data-testid="town-rumors"]')?.textContent).toContain('The well runs sweet again.');
  });

  // RE-AIMED: was "Ready texts" at the right, other lines of the rumour's own pool, each with "Use this"; now whole rumours under the lines
  test('suggestions stand under the lines, at most five, whole rumours that no other one says, each with its truth; a press lays both, the die shows others; no drop-down list', () => {
    atWidth(1440);
    const { container } = render(<Live start={`rumour:${first_()}`} />);
    const page = pageOf(container);
    const said = new Set(townRumorWordsOf(TOWN).map((w) => curly(w.telling)));
    const five = readyOn(page);
    expect(five).toHaveLength(5);
    expect(five.map((x) => [said.has(x.words), !!x.truth, x.inUse])).toEqual(five.map(() => [false, true, false]));
    fireEvent.click(five[4].press);
    expect([wordsLine(page).value, truthLine(page).value]).toEqual([five[4].words, five[4].truth]);
    expect(readyOn(page).map((x) => [x.words, x.inUse]), 'the five go on standing, the one in use marked').toEqual(five.map((x, i) => [x.words, i === 4]));
    fireEvent.click(within(page).getByRole('button', { name: 'Show other suggestions' }));
    const others = readyOn(page).map((x) => x.words);
    expect([others.length, others.filter((w) => five.some((x) => x.words === w))]).toEqual([5, []]);
    expect([page.querySelectorAll('select, [role="combobox"]').length, page.querySelectorAll('.tp-pick #tp-rumour-ready').length]).toEqual([0, 0]);
    expect(stored().dmNotes).toBeUndefined();
  });

  // RE-AIMED: was "Names" to press beside the words and every house listed under "Heard at"; now "#" finds a name in the words, a house is found by typing
  test('"#" and a letter find a name, and it goes in where the "#" stood, a house as it is printed; "Heard at" is chosen from what typing finds, one half typed keeps the page open, an emptied one is heard nowhere', async () => {
    atWidth(1440);
    const two = townRumorsOf(TOWN).find((r) => ['person', 'other'].every((k) => toldIdsOf(r)[k]) && r.place?.name);
    const { container } = render(<Live start={`rumour:${two?.id}`} />);
    const page = pageOf(container);
    const ids = Object.values(toldIdsOf(/** @type {any} */ (two)));
    const other = TOWN.npcs.find((/** @type {any} */ p) => !ids.includes(p.id));
    writeIn(wordsLine(page), `They say #${other.name.slice(0, 5)}`);
    expect(foundIn(page).map((b) => b.textContent)).toContain(other.name);
    fireEvent.click(/** @type {HTMLElement} */ (foundIn(page).find((b) => b.textContent === other.name)));
    expect(wordsLine(page).value).toBe(`They say ${other.name}`);
    const counted = TOWN.institutions.map((/** @type {any} */ h) => String(h.name)).filter((/** @type {string} */ n) => /\(\d/.test(n));
    writeIn(wordsLine(page), `They say ${other.name} was at the #${counted[0].slice(0, 4)}`);
    const printed = foundIn(page).map((b) => String(b.textContent));
    expect([printed.length > 0, printed.filter((n) => /\(\d/.test(n))], 'no name carries the catalogue\'s count').toEqual([true, []]);
    const house = /** @type {HTMLElement} */ (foundIn(page).find((b) => counted[0].toLowerCase().startsWith(String(b.textContent).toLowerCase())));
    const atHouse = String(house.textContent);
    fireEvent.click(house);
    expect(wordsLine(page).value.toLowerCase()).toBe(`they say ${other.name} was at the ${atHouse}`.toLowerCase());
    expect(foundIn(page), 'nothing listed once it is in').toEqual([]);
    // "Heard at": the house that stands; a few letters find others; half typed, the line says so and Save writes nothing; emptied, heard nowhere
    const stood = heardLine(page).value;
    expect([!!stood, heardLine(page).placeholder]).toEqual([true, 'Nowhere in particular']);
    fireEvent.focus(heardLine(page));
    fireEvent.change(heardLine(page), { target: { value: atHouse.slice(0, 3) } });
    expect(foundIn(page).map((b) => b.textContent)).toContain(atHouse);
    fireEvent.blur(heardLine(page));
    expect(page.querySelector('.tp-half')?.textContent).toBe('Choose a name from the list.');
    fireEvent.click(act_(container, 'Save'));
    expect([net.records, stored().dmNotes, document.activeElement === heardLine(page)]).toEqual([0, undefined, true]);
    fireEvent.change(heardLine(page), { target: { value: atHouse.slice(0, 3) } });
    fireEvent.click(/** @type {HTMLElement} */ (foundIn(page).find((b) => b.textContent === atHouse)));
    expect([heardLine(page).value, page.querySelector('.tp-half')]).toEqual([atHouse, null]);
    fireEvent.change(heardLine(page), { target: { value: '' } });
    fireEvent.blur(heardLine(page));
    fireEvent.click(act_(container, 'Save'));
    await waitFor(() => expect(pageOf(container)).toBeNull());
    expect(stored().dmNotes.rumours.edits[String(two?.id)]).toMatchObject({ place: '' });
    expect(stored().dmNotes.rumours.edits[String(two?.id)].words).toContain(`They say ${other.name}`);
    // whom the words name is on the card, read from the words
    expect(townRumorWordsOf(stored()).find((w) => w.id === two?.id)?.card).toEqual({ tab: 'NPCs', name: other.name });
  });

  test('"Add rumour" stands in the bookmark; the maker\'s own words, with the maker\'s truth, saved as an added rumour', async () => {
    atWidth(1440);
    const { container } = render(<Live />);
    fireEvent.click(act_(container, 'Add rumour'));
    const page = pageOf(container);
    // RE-AIMED: was a field "Your own words" with an "Add" under it; now the same sheet as an edited one's, empty, with no "Delete"
    expect([page.querySelector('h2')?.textContent, page.querySelectorAll('[data-town-rumour]').length, page.querySelector('[data-town-delete]')]).toEqual(['Add rumour', 1, null]);
    expect([wordsLine(page).value, truthLine(page).value, heardLine(page).value]).toEqual(['', '', '']);
    fireEvent.change(wordsLine(page), { target: { value: 'A wolf was seen at the ford.' } });
    fireEvent.change(truthLine(page), { target: { value: 'A dog, in truth.' } });
    fireEvent.click(act_(container, 'Save'));
    await waitFor(() => expect(pageOf(container)).toBeNull());
    const [a] = stored().dmNotes.rumours.added;
    expect(a).toMatchObject({ words: 'A wolf was seen at the ford.', truth: 'A dog, in truth.' });
    expect(a.id.startsWith(OWN_RUMOUR_PREFIX)).toBe(true);
    expect(townRumorsOf(TOWN).some((r) => r.id === a.id)).toBe(false);
  });

  // RE-AIMED: was a line of a pool found by a search of every line; now one of the suggestions, a whole rumour about the settlement's own people
  test('a suggestion pressed on "Add rumour" is added whole: its words, its truth and the settlement\'s people in it; none of them reads as a frame with a gap', async () => {
    atWidth(1440);
    const { container } = render(<Live start="rumours:add" />);
    const page = pageOf(container);
    const people = [...rumorFactsOf(TOWN).people.values()].map((n) => String(spokenNameOf(n)));
    const named = (/** @type {string} */ words) => people.filter((n) => words.includes(n));
    const five = readyOn(page);
    expect(five).toHaveLength(5);
    for (const x of five) expect([x.words, x.truth].join(' ')).not.toMatch(/\u2026|[{}]/); // anchored: the five are counted on the line above, and one of them is found to name people below
    const one = /** @type {any} */ (five.find((x) => named(x.words).length > 0));
    fireEvent.click(one.press);
    expect([wordsLine(page).value, truthLine(page).value]).toEqual([one.words, one.truth]);
    expect(readyOn(page).filter((x) => x.inUse).map((x) => x.words)).toEqual([one.words]);
    fireEvent.click(act_(container, 'Save'));
    await waitFor(() => expect(pageOf(container)).toBeNull());
    const [added] = stored().dmNotes.rumours.added;
    expect(added).toMatchObject({ words: one.words, truth: one.truth });
    const w = /** @type {any} */ (townRumorWordsOf(stored()).find((x) => x.id === added.id));
    expect([w.telling, w.card.tab]).toEqual([one.words, 'NPCs']);
    for (const n of named(one.words)) expect(w.card.name).toContain(n);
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
    // RE-AIMED: "Delete" stands under the lines, no more among them; at "Yes" the page says when it is done, and the lines rest
    expect(page.querySelector(`[data-town-rumour="${id}"]`)).not.toBeNull();
    fireEvent.click(within(page).getByRole('button', { name: 'Yes' }));
    expect([page.querySelector('#tp-rumour-delete .ek-page__note')?.textContent, wordsLine(page).disabled]).toEqual(['This rumour is deleted when you save.', true]);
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
    const remove = (/** @type {HTMLElement} */ c, which = id) => { expect(pageOf(c).querySelector(`[data-town-rumour="${which}"]`)).not.toBeNull(); fireEvent.click(within(pageOf(c)).getByRole('button', { name: 'Yes' })); };
    /** This page left by "Cancel", and another rumour's opened by its quill. @param {HTMLElement} c @param {string} which */
    const onTo = (c, which) => {
      fireEvent.click(act_(c, 'Cancel'));
      const telling = townRumorWordsOf(stored()).find((w) => w.id === which)?.telling;
      fireEvent.click(quillOf(c, curly(String(telling))));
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

    test('F2: something throws once the record has landed: the page never says that it was not saved, but what is owed, and the next press does that alone', async () => {
      held(null, { visibility: 'private', is_public: false, public_slug: null });
      net.row = liftOf([id]);
      const { fetchSharedPageStatus } = /** @type {any} */ (await import('../../src/lib/sharedPage.js'));
      fetchSharedPageStatus.mockRejectedValueOnce(new Error('x is broken'));
      const log = vi.spyOn(console, 'error').mockImplementation(() => {});
      const c = openPage();
      remove(c); save(c);
      await waitFor(() => expect(said(c)).toBe(PRESS));
      net.shared = { shared: true, up_to_date: false, pressed: true };
      save(c);
      await waitFor(() => expect(pageOf(c)).toBeNull());
      expect([net.records, net.pressed]).toEqual([1, ['s1']]);
      log.mockRestore();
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
      fireEvent.change(wordsLine(pageOf(c)), { target: { value: 'The well runs sweet again.' } });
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

  // THE CHAIR'S ORDER of 2026-12-21 (the owner's 21:07: "which NPCs are included")
  // RE-AIMED: was "Named" and "Also named", two lists of every NPC beside the maker's own words; now whom the words name is read from the words
  test('whom the maker\'s own words name is read from them, on an edited and on an added rumour: the card line is theirs in their order, words that name nobody leave it out, and the truth that stood goes on standing', async () => {
    const kept = TOWN; TOWN = NAMED_TOWN; onTestFinished(() => { TOWN = kept; }); seat();
    atWidth(1440);
    const { container } = render(<Live />);
    const made = townRumorsOf(TOWN);
    const debt = /** @type {any} */ (made.find((r) => r.matter === 'debt')).id;
    const small = /** @type {any} */ (made.find((r) => r.kind === 'false' && r.target && !['debt', 'cold-tie'].includes(String(r.matter)))).id;
    const openOf = (/** @type {string} */ rid) => fireEvent.click(quillsOf(container)[townRumorWordsOf(stored()).findIndex((w) => w.id === rid)]);
    const saved = async () => { fireEvent.click(act_(container, 'Save')); await waitFor(() => expect(pageOf(container)).toBeNull()); };
    const names = [...rumorFactsOf(TOWN).people.values()].map((n) => String(n.name));
    const truthOf = (/** @type {string} */ rid) => { const w = /** @type {any} */ (townRumorWordsOf(TOWN).find((x) => x.id === rid)); return curly(`${w.kind}. ${w.so}`); };
    openOf(debt);
    fireEvent.change(wordsLine(pageOf(container)), { target: { value: 'Somebody owes somebody.' } });
    expect(truthLine(pageOf(container)).value).toBe(truthOf(debt));
    expect(pageOf(container).querySelector('select, [role="combobox"], [role="group"][aria-label="Named"]')).toBeNull();
    await saved();
    openOf(small);
    fireEvent.change(wordsLine(pageOf(container)), { target: { value: `${names[3]} weighs fair, whatever ${names[1]} says.` } });
    fireEvent.change(truthLine(pageOf(container)), { target: { value: 'Mine to know.' } });
    await saved();
    fireEvent.click(act_(container, 'Add rumour'));
    fireEvent.change(wordsLine(pageOf(container)), { target: { value: `A wolf was seen at the ford by ${names[2]}.` } });
    await saved();
    const card = (/** @type {string} */ telling) => [...container.querySelectorAll('[data-testid="town-rumor"]')].find((e) => e.textContent?.includes(telling))?.textContent || '';
    expect(card(`A wolf was seen at the ford by ${names[2]}.`)).toContain(`NPCs: ${names[2]}`);
    expect(card('Somebody owes somebody.')).toContain(truthOf(debt));
    expect(card('Somebody owes somebody.')).not.toContain('NPCs:'); // anchored: the same card is found to hold its truth on the line above
    expect(card(`${names[3]} weighs fair`)).toContain(`NPCs: ${names[3]}, ${names[1]}`);
    expect(card(`${names[3]} weighs fair`)).toContain('Mine to know.');
  });

  // RE-AIMED: was a place left empty beside the maker's own words, then a ready line that filled it again; now the line itself, left empty
  test('a line of a rumour the settlement tells, left empty: the settlement\'s own words and truth come back, and there is nothing to save', () => {
    atWidth(1440);
    const one = townRumorWordsOf(TOWN)[0];
    const { container } = render(<Live start={`rumour:${one.id}`} />);
    const page = pageOf(container);
    const stood = [wordsLine(page).value, truthLine(page).value];
    expect(stood[0]).toBe(curly(one.telling));
    const live = () => { const b = /** @type {any} */ (act_(container, 'Save')); return !b.disabled && b.getAttribute('aria-disabled') !== 'true'; };
    fireEvent.change(wordsLine(page), { target: { value: 'Mine.' } });
    expect(live()).toBe(true);
    fireEvent.change(wordsLine(page), { target: { value: '' } });
    expect(live(), 'a rumour with no words is no rumour').toBe(false);
    fireEvent.blur(wordsLine(page));
    expect([[wordsLine(page).value, truthLine(page).value], live()]).toEqual([stood, false]);
    fireEvent.change(truthLine(page), { target: { value: '' } });
    fireEvent.blur(truthLine(page));
    expect([truthLine(page).value, live()]).toEqual([stood[1], false]);
  });

  // ADDED at the joining: the same on an added rumour of the pool, whose empty places no rumour of the settlement's fills
  // RE-AIMED: its suggestions are whole rumours now, so the one used stands in the maker's words, with its people read from them
  test('an added line of the pool, stored with a place left empty beside the maker\'s own words: its suggestions read whole, and the one used is told with its people', async () => {
    const id = `${OWN_RUMOUR_PREFIX}zq4`;
    const ids = [...rumorFactsOf(TOWN).people.keys()].slice(0, 2);
    act(() => { useStore.setState((st) => ({ savedSettlements: [{ ...st.savedSettlements[0], settlement: { ...st.savedSettlements[0].settlement,
      dmNotes: { rumours: { edits: {}, added: [{ id, pool: 'tell.cold-tie', line: 0, words: 'Mine.', people: { person: ids[0], other: '' } }] } } } }] })); });
    atWidth(1440);
    const { container } = render(<Live start={`rumour:${id}`} />);
    const page = pageOf(container);
    expect(wordsLine(page).value).toBe('Mine.');
    const five = readyOn(page);
    expect(five.length).toBeGreaterThan(1);
    for (const x of five) expect([x.words, /\w+/.test(x.words), /[{}\u2026]/.test(x.words)]).toEqual([x.words, true, false]);
    for (const x of five) {
      fireEvent.click(/** @type {any} */ (readyOn(page).find((y) => y.words === x.words)).press);
      expect(wordsLine(page).value).toBe(x.words);
    }
    expect(page.querySelector(`[data-town-rumour="${id}"]`), 'the rumour stays on its page').not.toBeNull();
    fireEvent.click(act_(container, 'Save'));
    await waitFor(() => expect(pageOf(container)).toBeNull());
    const told = /** @type {any} */ (townRumorWordsOf(stored()).find((w) => w.id === id));
    expect(curly(told.telling)).toBe(five[five.length - 1].words);
    for (const n of [...rumorFactsOf(TOWN).people.values()].map((x) => String(x.name)).filter((x) => told.telling.includes(x))) expect(told.card.name).toContain(n);
  });

  test('the maker\'s own rumour stays on the page while its words are empty, and Save waits for them', () => {
    atWidth(1440);
    const { container } = render(<Live start="rumours:add" />);
    const page = pageOf(container);
    const live = () => { const b = /** @type {any} */ (act_(container, 'Save')); return !b.disabled && b.getAttribute('aria-disabled') !== 'true'; };
    const row = () => /** @type {HTMLElement} */ (page.querySelector(`[data-town-rumour^="${OWN_RUMOUR_PREFIX}"]`));
    fireEvent.change(wordsLine(page), { target: { value: 'A wolf.' } });
    expect(live()).toBe(true);
    fireEvent.change(wordsLine(page), { target: { value: '' } });
    fireEvent.blur(wordsLine(page));
    expect([!!row(), live()]).toEqual([true, false]);
    fireEvent.change(wordsLine(page), { target: { value: 'A bear.' } });
    expect(live()).toBe(true);
  });

  // ADDED (the owner's words of 2026-12-22, about 23:10 UTC): a page never stands empty
  test('the page of a rumour the settlement no longer has says so, and lists "Cancel" to leave it', () => {
    atWidth(1440);
    const { container } = render(<Live start={`rumour:${OWN_RUMOUR_PREFIX}zq9`} />);
    expect(pageOf(container).querySelector('.tp-list')?.textContent).toBe(`This rumour is no longer in ${TOWN.name}.`);
    expect(act_(container, 'Cancel')).toBeTruthy();
  });

  test('Cancel with a change waiting asks once; Cancel with none closes', () => {
    atWidth(1440);
    const { container } = render(<Live start={`rumour:${first_()}`} />);
    fireEvent.click(act_(container, 'Cancel'));
    expect(pageOf(container)).toBeNull();
    cleanup();
    const again = render(<Live start={`rumour:${first_()}`} />);
    fireEvent.change(wordsLine(pageOf(again.container)), { target: { value: 'Other words.' } });
    fireEvent.click(act_(again.container, 'Cancel'));
    expect(within(/** @type {HTMLElement} */ (again.container.querySelector('.lk-dr__actions'))).getByText('Leave this page?')).toBeTruthy();
    expect(document.querySelector('[role="dialog"], [role="alertdialog"]')).toBeNull();
    expect(pageOf(again.container)).not.toBeNull();
  });
});
