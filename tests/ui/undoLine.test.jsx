/** @vitest-environment jsdom */
/**
 * tests/ui/undoLine.test.jsx: THE BOOKMARK'S LAST LINE, "UNDO", THEN "REDO" (UNDO 1; the owner's words of 08:02 and 08:04 UTC on
 * 2026-12-22). On the maker's own saved settlement, wider than a phone, last of all lines, listed only where there is something to take
 * back; on a tab the last saved change, whichever page it was made on; on an open page the last press not yet saved, and no saved change
 * while that page stands; its words and its title; a failed press said in place.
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

import DossierRail from '../../src/components/organic/DossierRail.jsx';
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
    await waitFor(() => expect(document.querySelector('.lk-dr .lk-act__reason')?.textContent).toBe('This was not brought back. Try again.'));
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

describe('on an open page: the last press not yet saved, one step', () => {
  test('Institutions: no line at first, though a saved change is held; a press is taken back and brought back, the very step; Save and Cancel stand as they were', async () => {
    saveChange();
    const { onClose } = await open('institution');
    await waitFor(() => expect(document.querySelectorAll('[data-town-choice]').length).toBeGreaterThan(3));
    expect(lines()).toEqual(['Save', 'Cancel']);
    const names = () => /** @type {any[]} */ ([...document.querySelectorAll('[data-town-choice][aria-pressed="false"]')].filter((b) => !b.hasAttribute('data-town-red')));
    const [a, b] = names().slice(0, 2);
    fireEvent.click(a);
    await waitFor(() => expect(line()?.disabled).toBe(false), { timeout: 30_000 });
    fireEvent.click(b);
    await waitFor(() => { expect(steps()).toHaveLength(2); expect(line().disabled).toBe(false); }, { timeout: 30_000 });
    const stood = steps();
    // the FIRST is taken out again: the second is laid anew, and "Undo" gives back the very steps
    fireEvent.click(a);
    await waitFor(() => { expect(steps()).toHaveLength(1); expect(line().disabled).toBe(false); }, { timeout: 30_000 });
    expect([lines().at(-1), line().title]).toEqual(['Undo', 'Undo the last change on Institutions']);
    await press();
    expect(steps()).toBe(stood);
    expect([a, b].map((x) => x.getAttribute('aria-pressed'))).toEqual(['true', 'true']);
    expect(line().textContent).toBe('Redo');
    await press();
    expect(steps()).toHaveLength(1);
    expect([a, b].map((x) => x.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
    fireEvent.click(/** @type {any} */ ([...document.querySelectorAll('.lk-act__press')].find((x) => x.textContent === 'Save')));
    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 30_000 });
    expect(get().lastChange).toMatchObject({ saveId: 's1', page: 'Institutions', undone: false });
  }, 120_000);

  test('a person: a pick, then words written on a line, each one press', async () => {
    const who = town.npcs[0];
    await open(`person:${galleryMemberKey(who)}`, 'NPCs');
    await waitFor(() => expect(document.querySelector('#tp-person-temperament button[data-town-choice][aria-pressed="false"]')).toBeTruthy(), { timeout: 30_000 });
    expect(line()).toBeNull();
    fireEvent.click(/** @type {any} */ (document.querySelector('#tp-person-temperament button[data-town-choice][aria-pressed="false"]')));
    await waitFor(() => { expect(steps()).toHaveLength(1); expect(line()?.disabled).toBe(false); }, { timeout: 30_000 });
    const picked = steps();
    const hook = /** @type {any} */ (document.querySelector('#tp-person-hook textarea'));
    const was = hook.value;
    fireEvent.change(hook, { target: { value: 'W' } });
    fireEvent.change(hook, { target: { value: 'Wants out.' } });
    fireEvent.blur(hook);
    await waitFor(() => { expect(steps()).toHaveLength(2); expect(line().disabled).toBe(false); }, { timeout: 30_000 });
    await press();
    expect(steps()).toBe(picked);
    expect(/** @type {any} */ (document.querySelector('#tp-person-hook textarea')).value).toBe(was);
    await press();
    expect(steps()).toHaveLength(2);
    expect(/** @type {any} */ (document.querySelector('#tp-person-hook textarea')).value).toBe('Wants out.');
  }, 120_000);

  test('the powers and a rumour: a name\'s letters are one press; "Delete" at "Yes" is another', async () => {
    const page = await open('powers', 'Power');
    const field = () => /** @type {any} */ (document.querySelector('[data-town-power] textarea'));
    await waitFor(() => expect(field()).toBeTruthy());
    const name = field().value;
    fireEvent.change(field(), { target: { value: `${name}s` } });
    fireEvent.change(field(), { target: { value: `${name}s of old` } });
    expect(line().textContent).toBe('Undo');
    await press();
    expect([field().value, line().textContent]).toEqual([name, 'Redo']);
    await press();
    expect(field().value).toBe(`${name}s of old`);
    page.unmount();
    await open(`rumour:${townRumorsOf(town)[0].id}`, 'Rumours');
    await waitFor(() => expect(document.querySelector('[data-town-delete] button')).toBeTruthy());
    const yes = () => /** @type {any} */ (document.querySelector('[data-town-delete] button'));
    expect(line()).toBeNull();
    fireEvent.click(yes());
    expect(yes().getAttribute('aria-pressed')).toBe('true');
    await press();
    expect([yes().getAttribute('aria-pressed'), line().textContent]).toEqual(['false', 'Redo']);
  }, 60_000);

  test('whom an institution backs: one slider\'s drag is one press', async () => {
    const house = town.institutions.find((/** @type {any} */ i) => i?.name)?.name;
    await open(`backs:${house}`);
    const slider = () => /** @type {any} */ (document.querySelectorAll('.tp-sliders input')[0]);
    await waitFor(() => expect(slider()).toBeTruthy());
    const at = slider().value;
    fireEvent.change(slider(), { target: { value: '40' } });
    fireEvent.change(slider(), { target: { value: '55' } });
    fireEvent.pointerUp(slider());
    await press();
    expect([slider().value, line().textContent]).toEqual([at, 'Redo']);
    await press();
    expect(slider().value).toBe('55');
  });

  test('a text: its words by the field\'s own undo; a look, and "Put back", each one press', async () => {
    const record = { ...town, history: { ...town.history, founding: { ...(town.history?.founding || {}), reason: 'A ford.' } } };
    const { partFields } = await import('../../src/domain/editKit/partFields.js');
    const address = 'part:history.founding';
    const words = partFields(record, address)[0].field;
    const edits = [{ part: address, field: words, html: 'Mine.', font: 'lora', size: 'body', ink: 'ink' }];
    const kit = { ...INERT_KIT, owner: true, editing: true, record, openAddress: address, editOf: (/** @type {any} */ _p, /** @type {any} */ f) => edits.find((e) => e.field.join() === f.join()) || null };
    render(<EditKitContext.Provider value={kit}><Rail name="History"><EditingPage address={address} /></Rail></EditKitContext.Provider>);
    const area = () => screen.getAllByRole('textbox')[0];
    expect([area().textContent, line()]).toEqual(['Mine.', null]);
    fireEvent.click(screen.getByLabelText('Put back the original'));
    const generated = area().textContent;
    expect(generated).not.toBe('Mine.');
    await press();
    expect([area().textContent, line().textContent]).toEqual(['Mine.', 'Redo']);
    await press();
    expect(area().textContent).toBe(generated);
    fireEvent.click(screen.getByLabelText('Red'));
    expect(area().className).toContain('ek-ink-red');
    await press();
    expect(area().className).toContain('ek-ink-ink');
    // the words: the browser's own command is asked, and what it gives stands
    const asked = /** @type {string[]} */ ([]);
    document.execCommand = /** @type {any} */ ((/** @type {string} */ c) => { asked.push(c); if (c === 'undo') area().innerHTML = 'Its own step.'; return true; });
    area().innerHTML = 'Typed words.'; fireEvent.input(area());
    await press();
    expect([asked, area().textContent, line().textContent]).toEqual([['undo'], 'Its own step.', 'Redo']);
    delete (/** @type {any} */ (document)).execCommand;
  });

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
