/** @vitest-environment jsdom */
/**
 * tests/ui/undoLine.test.jsx: THE BOOKMARK'S LAST LINE, "UNDO", THEN "REDO" (UNDO 1; the owner's words of 08:02 and 08:04 UTC on
 * 2026-12-22). On the maker's own saved settlement, wider than a phone, last of all lines, listed only where there is something to take
 * back: on a tab the last saved change, whichever page it was made on; never on a page that edits, adds or changes (the owner's words of
 * about 15:33 UTC on 2026-12-22); its words and its title; a failed press said in place.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ store: /** @type {any} */ (null), served: /** @type {any} */ (null), refuse: false }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()),
  persistSaveUpdate: async (/** @type {any} */ _id, /** @type {any} */ p) => { if (watch.refuse) return false; watch.served = { ...watch.served, ...JSON.parse(JSON.stringify(p)) }; return true; } }));
vi.mock('../../src/lib/saves.js', () => ({ saves: { isConfigured: false, read: async () => JSON.parse(JSON.stringify(watch.served)), update: async () => 's1' }, readRowOverrides: async () => undefined }));
vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const { immer } = await import('zustand/middleware/immer');
  watch.store = create(immer(() => ({})));
  return { useStore: watch.store };
});

import DossierRail, { useHandRailActions } from '../../src/components/organic/DossierRail.jsx';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import EditingPage from '../../src/components/editKit/EditingPage.jsx';
import NotesTab from '../../src/components/new/tabs/NotesTab.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { rememberChange } from '../../src/store/lastChange.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { townRumorsOf } from '../../src/domain/rumors/townRumors.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

/** @type {any} */ let town;
const media = { width: 1280, told: new Set() };
const atWidth = (/** @type {number} */ width) => act(() => { media.width = width; for (const f of media.told) f({ matches: width <= 600 }); });
beforeAll(async () => {
  window.matchMedia = /** @type {any} */ ((/** @type {string} */ q) => { const max = /max-width:\s*(\d+)px/.exec(q); return { get matches() { return max ? media.width <= Number(max[1]) : false; },
    addEventListener: (/** @type {any} */ _t, /** @type {any} */ f) => media.told.add(f), removeEventListener: (/** @type {any} */ _t, /** @type {any} */ f) => media.told.delete(f), addListener: (/** @type {any} */ f) => media.told.add(f), removeListener: (/** @type {any} */ f) => media.told.delete(f) }; });
  Element.prototype.scrollIntoView = () => {};
  await loadGenerationLawPayloads();
  town = JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType: 'town', culture: 'germanic' }), _seatLawVersion: 3 }, null, { seed: 'undo-line-1', customContent: {} })));
}, 120_000);
beforeEach(() => {
  const row = { id: 's1', name: town.name, timestamp: '2026-12-22T00:00:00.000Z', settlement: town, aiData: { dossierNotes: { dmNotes: 'old', aiGuidance: '' } } };
  watch.served = JSON.parse(JSON.stringify(row));
  watch.refuse = false;
  watch.store.setState(() => ({ savedSettlements: [row], activeSaveId: 's1', settlement: town, townEdit: null, lastChange: null, auth: { user: { id: 'me' } },
    updateSavedSettlement: (/** @type {any} */ id, /** @type {any} */ p) => { watch.store.setState((/** @type {any} */ d) => { Object.assign(d.savedSettlements.find((/** @type {any} */ r) => r.id === id), p); }); return { ok: true }; },
    updateDossierNotes: async (/** @type {any} */ id, /** @type {any} */ n) => { watch.store.getState().updateSavedSettlement(id, { aiData: { dossierNotes: n } }); watch.served = { ...watch.served, aiData: { dossierNotes: n } }; } }), true);
});
afterEach(() => { cleanup(); atWidth(1280); });

const get = () => watch.store.getState();
const set = (/** @type {any} */ fn) => watch.store.setState(fn);
const Rail = (/** @type {any} */ { name = 'Institutions', children, ...rest }) => (
  <DossierRail name={name} settlement={town} save={{ id: 's1', aiData: {} }} handlers={{}} {...rest}>{children ?? <p>the tab</p>}</DossierRail>
);
const lines = () => [...document.querySelectorAll('.lk-dr .lk-dr__verbs > li')].map((li) => li.querySelector('.lk-act__words')?.textContent ?? '');
const line = () => /** @type {any} */ ([...document.querySelectorAll('.lk-dr .lk-act__press')].find((b) => /^(Undo|Redo)$/.test(b.textContent || '')) ?? null);
const press = async () => { await act(async () => { fireEvent.click(line()); }); };
const open = async (/** @type {string} */ kind, /** @type {string} */ name = 'Institutions') => { const onClose = vi.fn(); const v = render(<Rail name={name}><TownAddingPage kind={kind} saveId="s1" onClose={onClose} /></Rail>); return { ...v, onClose }; };
const steps = () => get().townEdit.steps;
const FLOOD = { road: /** @type {'record'} */ ('record'), steps: [] };
const saveChange = () => { const after = { ...town, signs: ['Inn'] }; watch.served = { ...watch.served, settlement: after };
  act(() => { get().updateSavedSettlement('s1', { settlement: after }); rememberChange(get, set, 's1', { ...FLOOD, before: town, after }); }); };

describe('on a tab', () => {
  test('nothing to take back: no such line; a saved change: last of all lines, its title the page it was made on; pressed it reads "Redo", then "Undo"', async () => {
    const adding = { id: 'town-add', words: 'Change institutions', onAction: () => {}, apart: true };
    const { rerender } = render(<Rail adding={adding} />);
    expect(line()).toBeNull();
    saveChange();
    expect(lines().slice(-2)).toEqual(['Change institutions', 'Undo']);
    rerender(<Rail name="Power" />);
    expect([line().textContent, line().title]).toEqual(['Undo', 'Undo the last change on Institutions']);
    await press();
    await waitFor(() => expect([line().textContent, line().title, line().disabled]).toEqual(['Redo', 'Redo the last change on Institutions', false]));
    expect(watch.served.settlement.signs).toBeUndefined();
    await press();
    await waitFor(() => expect(line().textContent).toBe('Undo'));
    expect(watch.served.settlement.signs).toEqual(['Inn']);
  });
  test('while it writes it is not pressable; a press that fails says so in place, and the line stays as it was', async () => {
    render(<Rail />);
    saveChange();
    watch.refuse = true;
    act(() => { fireEvent.click(line()); });
    expect([line().textContent, line().disabled]).toEqual(['Undo', true]);
    await waitFor(() => expect(document.querySelector('.lk-dr .lk-act__reason')?.textContent).toBe('This was not undone. Try again.'));
    expect([line().textContent, line().disabled]).toEqual(['Undo', false]);
    watch.refuse = false;
    await press();
    await waitFor(() => expect(line().textContent).toBe('Redo'));
    watch.refuse = true;
    await press();
    await waitFor(() => expect(document.querySelector('.lk-dr .lk-act__reason')?.textContent).toBe('This was not redone. Try again.'));
  });
  test('gone once another road has changed the settlement, once it is in play, and for another account', () => {
    render(<Rail />);
    saveChange();
    act(() => { get().updateSavedSettlement('s1', { settlement: { ...town, forged: 'again' } }); });
    expect([line(), get().lastChange]).toEqual([null, null]);
    act(() => { get().updateSavedSettlement('s1', { settlement: town }); });
    saveChange();
    act(() => { get().updateSavedSettlement('s1', { campaignState: { phase: 'canon' } }); });
    expect([line(), get().lastChange]).toEqual([null, null]);
    act(() => { get().updateSavedSettlement('s1', { campaignState: null, settlement: town }); });
    saveChange();
    act(() => { set((/** @type {any} */ d) => { d.auth.user.id = 'other'; }); });
    expect([line(), get().lastChange]).toEqual([null, null]);
  });
  test('not on a phone, not on a visitor\'s page, not on another settlement', () => {
    saveChange();
    const first = render(<Rail name="Trade" />);
    expect(line().textContent).toBe('Undo');
    atWidth(390);
    expect(line()).toBeNull();
    first.unmount();
    atWidth(1280);
    const second = render(<Rail save={null} handlers={null} />);
    expect(line()).toBeNull();
    second.unmount();
    render(<Rail save={{ id: 's2', aiData: {} }} />);
    expect(line()).toBeNull();
  });
});

describe('a page that edits, adds or changes lists no "Undo" (the owner, 2026-12-22, about 15:33 UTC: "for the dossier pages after any add, remove, or edit")', () => {
  // RE-AIMED: these pages listed the last press on them that was not yet saved
  test('Institutions: Save and Cancel alone, though a saved change is held and names are pressed; the saved change is the dossier\'s to take back', async () => {
    saveChange();
    const { onClose } = await open('institution');
    await waitFor(() => expect(document.querySelectorAll('[data-town-choice]').length).toBeGreaterThan(3));
    expect(lines()).toEqual(['Save', 'Cancel']);
    const [a] = /** @type {any[]} */ ([...document.querySelectorAll('[data-town-choice][aria-pressed="false"]')].filter((b) => !b.hasAttribute('data-town-red')));
    fireEvent.click(a);
    await waitFor(() => expect(steps()).toHaveLength(1), { timeout: 30_000 });
    expect(lines()).toEqual(['Save', 'Cancel']);
    await waitFor(() => expect(/** @type {any} */ ([...document.querySelectorAll('.lk-act__press')].find((x) => x.textContent === 'Save')).disabled).toBe(false), { timeout: 30_000 });
    fireEvent.click(/** @type {any} */ ([...document.querySelectorAll('.lk-act__press')].find((x) => x.textContent === 'Save')));
    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 30_000 });
    expect(get().lastChange).toMatchObject({ saveId: 's1', page: 'Institutions', undone: false });
    cleanup();
    render(<Rail />);
    expect([line().textContent, line().title]).toEqual(['Undo', 'Undo the last change on Institutions']);
  }, 120_000);

  test('an NPC, the powers, a rumour, whom an institution backs: Save and Cancel alone, whatever is written or pressed', async () => {
    const written = async (/** @type {string} */ kind, /** @type {string} */ name, /** @type {() => any} */ part, /** @type {(el: any) => void} */ press) => {
      const page = await open(kind, name);
      await waitFor(() => expect(part()).toBeTruthy(), { timeout: 30_000 });
      press(part());
      await waitFor(() => expect(/** @type {any} */ ([...document.querySelectorAll('.lk-act__press')].find((x) => x.textContent === 'Save')).disabled).toBe(false), { timeout: 30_000 });
      const listed = lines();
      page.unmount();
      return listed;
    };
    const at = (/** @type {string} */ css) => () => /** @type {any} */ (document.querySelector(css));
    const type = (/** @type {any} */ el) => { fireEvent.change(el, { target: { value: 'Wants out.' } }); fireEvent.blur(el); };
    const house = town.institutions.find((/** @type {any} */ i) => i?.name)?.name;
    expect(await written(`person:${galleryMemberKey(town.npcs[0])}`, 'NPCs', at('#tp-person-hook textarea'), type)).toEqual(['Save', 'Cancel']);
    expect(await written('powers', 'Power', at('[data-town-power] textarea'), type)).toEqual(['Save', 'Cancel']);
    expect(await written(`rumour:${townRumorsOf(town)[0].id}`, 'Rumours', at('[data-town-delete] button'), (el) => fireEvent.click(el))).toEqual(['Save', 'Cancel']);
    expect(await written(`backs:${house}`, 'Institutions', at('.tp-sliders input'), (el) => fireEvent.change(el, { target: { value: '55' } }))).toEqual(['Save', 'Cancel']);
  }, 120_000);

  test('a text: its words, a look, "Put back": Save and Cancel alone', async () => {
    const record = { ...town, history: { ...town.history, founding: { ...(town.history?.founding || {}), reason: 'A ford.' } } };
    const { partFields } = await import('../../src/domain/editKit/partFields.js');
    const address = 'part:history.founding';
    const words = partFields(record, address)[0].field;
    const edits = [{ part: address, field: words, html: 'Mine.', font: 'lora', size: 'body', ink: 'ink' }];
    const kit = { ...INERT_KIT, owner: true, editing: true, record, openAddress: address, editOf: (/** @type {any} */ _p, /** @type {any} */ f) => edits.find((e) => e.field.join() === f.join()) || null };
    render(<EditKitContext.Provider value={kit}><Rail name="History"><EditingPage address={address} /></Rail></EditKitContext.Provider>);
    const area = () => screen.getAllByRole('textbox')[0];
    expect(area().textContent).toBe('Mine.');
    fireEvent.click(screen.getByLabelText('Put back the original'));
    expect(area().textContent).not.toBe('Mine.');
    fireEvent.click(screen.getByLabelText('Red'));
    expect(area().className).toContain('ek-ink-red');
    area().innerHTML = 'Typed words.'; fireEvent.input(area());
    expect(lines()).toEqual(['Save', 'Cancel']);
  });
});

describe('on a page that changes nothing itself and hands its actions (Versions)', () => {
  const ACTS = [{ id: 'version-preview', words: 'Preview', onAction: () => {} }];
  const Hands = (/** @type {{ keeps: boolean }} */ { keeps }) => { useHandRailActions(ACTS, null, { keepsUndo: keeps }); return <p>the page</p>; };
  test('the line stays under them where the page keeps it, and takes the last change back; a page that does not keep it has none', async () => {
    saveChange();
    const { unmount } = render(<Rail name="Versions"><Hands keeps /></Rail>);
    expect(lines()).toEqual(['Preview', 'Undo']);
    expect(line().title).toMatch(/^Undo the last change on /);
    await press();
    await waitFor(() => expect(lines()).toEqual(['Preview', 'Redo']));
    expect(watch.served.settlement.signs).toBeUndefined();
    unmount();
    render(<Rail name="Versions"><Hands keeps={false} /></Rail>);
    expect(lines()).toEqual(['Preview']);
  });
  test('nothing to take back: the page\'s own lines alone; at a phone\'s width no such line', () => {
    const { unmount } = render(<Rail name="Versions"><Hands keeps /></Rail>);
    expect(lines()).toEqual(['Preview']);
    unmount();
    saveChange();
    atWidth(390);
    render(<Rail name="Versions"><Hands keeps /></Rail>);
    expect(line()).toBeNull();
  });
});

describe('on the Notes page of the dossier', () => {
  test('the notes: words not saved are taken back first; saved, the change is held for the page it was made on', async () => {
    const Notes = () => <NotesTab saveId="s1" notes={watch.store((/** @type {any} */ s) => s.savedSettlements[0].aiData.dossierNotes)} section="dm" />;
    render(<Rail name="DM notes"><Notes /></Rail>);
    const field = () => /** @type {any} */ (screen.getByRole('textbox'));
    expect(line()).toBeNull();
    fireEvent.change(field(), { target: { value: 'new' } });
    await press();
    expect([field().value, line().textContent]).toEqual(['old', 'Redo']);
    await press();
    expect([field().value, line().textContent]).toEqual(['new', 'Undo']);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Save notes' })); });
    expect(line().title).toBe('Undo the last change on DM notes');
    await press();
    await waitFor(() => expect([field().value, line().textContent]).toEqual(['old', 'Redo']));
    expect(watch.served.aiData.dossierNotes.dmNotes).toBe('old');
  });
});
