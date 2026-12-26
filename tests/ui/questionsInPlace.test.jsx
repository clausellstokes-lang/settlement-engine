/**
 * @vitest-environment jsdom
 *
 * questionsInPlace.test.jsx: A QUESTION BEFORE AN ACT IS ASKED IN PLACE (POP-UPS 1, unit (2); the owner's order of 13:01 UTC
 * on 2026-12-20, "the only pop up in the whole site is now just the sign in", and the plan's line (2), AA-16 point 4 (c) of the
 * chair's file: the line pressed becomes the question in its place, with its two answers). For each question: no layer stands
 * above the page (no dialog, nothing modal), the question stands where the pressed line stood, its words and its two answers
 * are the ones it had, letter for letter, each answer does what it did, and the keyboard reaches it as before (the writing mark
 * on its first answer, Escape answers as its first answer does; after that answer the mark goes back to where the person was if
 * that still stands, else to the line that raised it, the chair's ruling R1).
 */
import React, { act } from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen, within } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { useStore } from '../../src/store/index.js';
import DossierRail, { useHandRailActions } from '../../src/components/organic/DossierRail.jsx';

beforeAll(() => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  if (!window.requestAnimationFrame) window.requestAnimationFrame = (f) => setTimeout(() => f(Date.now()), 0);
  if (!window.cancelAnimationFrame) window.cancelAnimationFrame = (id) => clearTimeout(id);
  window.HTMLElement.prototype.scrollIntoView = function () {};
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

async function mount(el) { let v; await act(async () => { v = render(el); }); return v; }
/** No layer above the page: nothing a dialog, nothing modal. */
const noLayer = () => {
  expect(document.querySelector('[role="dialog"], [role="alertdialog"]'), 'no dialog').toBeNull();
  expect(document.querySelector('[aria-modal]'), 'nothing modal').toBeNull();
};
const rail = () => document.querySelector('.lk-dr');
/** What a person reads, each text run its own word run. */
const words = (el) => { const out = []; const w = el.ownerDocument.createTreeWalker(el, 4); for (let n = w.nextNode(); n; n = w.nextNode()) out.push(n.nodeValue); return out.join(' ').replace(/\s+/g, ' ').trim(); };

describe('the bookmark\'s "Remove the enhancement?" (organic/DossierRail.jsx) is asked in the line\'s place', () => {
  const TOWN = { name: 'Dunham', tier: 'town', population: 2400, config: {} };
  const SAVE = { id: 'q-save', name: 'Dunham', aiData: {} };
  const handlers = () => ({ onRemove: vi.fn(), onRegenerateAi: vi.fn(), onPolishAi: vi.fn(), onExport: vi.fn(), onShare: vi.fn() });
  async function open() {
    useStore.setState({ phase: 'draft', eventLog: [], aiSettlement: { narrated: true }, aiDailyLife: null, aiLoading: false,
      aiRegenerating: false, isElevated: () => false, canExport: () => true, dossierEntitlements: {} });
    const h = handlers();
    await mount(<DossierRail name="Hand" settlement={TOWN} save={SAVE} handlers={h} canEdit onRemoveNarration={h.onRemove}><div className="lk-page" /></DossierRail>);
    const line = within(rail()).getAllByRole('button').find((b) => /^Remove enhancement/.test(b.textContent));
    expect(line, 'the line that asks').toBeTruthy();
    const li = line.closest('li');
    line.focus();
    await act(async () => { fireEvent.click(line); });
    return { h, li };
  }
  test('pressed: no layer; the question stands in the line\'s own place in the bookmark, in its words, with its two answers', async () => {
    const { li } = await open();
    noLayer();
    const q = li.querySelector('[data-question]');
    expect(q, 'the question in the line\'s place').toBeTruthy();
    expect(words(q)).toBe('Remove the enhancement? The enhanced text and the Guidance page are deleted; the simulated text stays. This cannot be undone. Cancel Remove enhancement'); // RE-AIMED (2026-12-26, the owner's order): "Enhance again" asks nothing here any more, it opens the page "Enhancement"
    // RE-AIMED (WORDS 2, group A row 88): the answer now shares the line's words, so the line is sought outside the question
    expect(within(li).queryAllByRole('button', { name: /^Remove enhancement/ }).filter((x) => !x.closest('[data-question]')), 'the line gives its place').toEqual([]);
  });
  test('"Remove enhancement" removes it; "Cancel" does not, and the line returns', async () => {
    let { h, li } = await open();
    await act(async () => { fireEvent.click(within(li).getByRole('button', { name: 'Remove enhancement' })); });
    expect(h.onRemove).toHaveBeenCalledTimes(1);
    expect(rail().querySelector('[data-question]')).toBeNull();
    cleanup();
    ({ h, li } = await open());
    await act(async () => { fireEvent.click(within(li).getByRole('button', { name: 'Cancel' })); });
    expect(h.onRemove).not.toHaveBeenCalled();
    expect(rail().querySelector('[data-question]')).toBeNull();
    expect(within(rail()).getAllByRole('button').some((b) => /^Remove enhancement/.test(b.textContent))).toBe(true);
  });
  test('the keyboard: the mark on the first answer; Escape cancels; the mark back on the line', async () => {
    const { h, li } = await open();
    expect(document.activeElement).toBe(within(li).getByRole('button', { name: 'Cancel' }));
    await act(async () => { fireEvent.keyDown(document.activeElement, { key: 'Escape' }); });
    expect(h.onRemove).not.toHaveBeenCalled();
    expect(rail().querySelector('[data-question]')).toBeNull();
    expect(/^Remove enhancement/.test(document.activeElement?.textContent || '')).toBe(true);
  });
});

describe('a page\'s handed line asks in its place (useHandRailActions with `ask`)', () => {
  function Page({ onDiscard }) {
    const [asking, setAsking] = React.useState(false);
    const acts = React.useMemo(() => [
      { id: 'p-save', words: 'Save', onAction: () => {} },
      { id: 'p-cancel', words: 'Cancel', onAction: () => setAsking(true),
        ask: asking ? { title: 'Leave this page?', body: 'Your changes are not saved and will be lost.', cancelLabel: 'Keep editing',
          confirmLabel: 'Discard and go back', tone: 'warning', onCancel: () => setAsking(false), onConfirm: () => { setAsking(false); onDiscard(); } } : null },
    ], [asking, onDiscard]);
    useHandRailActions(acts);
    return <div className="lk-page" />;
  }
  test('the line becomes the question; the answers keep their words and their acts', async () => {
    const onDiscard = vi.fn();
    await mount(<DossierRail name="Hand" settlement={{}} visit={{ acts: [], few: true }}><Page onDiscard={onDiscard} /></DossierRail>);
    const line = within(rail()).getByRole('button', { name: 'Cancel' });
    const li = line.closest('li');
    await act(async () => { fireEvent.click(line); });
    noLayer();
    expect(words(li.querySelector('[data-question]'))).toBe('Leave this page? Your changes are not saved and will be lost. Keep editing Discard and go back');
    await act(async () => { fireEvent.click(within(li).getByRole('button', { name: 'Keep editing' })); });
    expect(onDiscard).not.toHaveBeenCalled();
    await act(async () => { fireEvent.click(within(rail()).getByRole('button', { name: 'Cancel' })); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Discard and go back' })); });
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });
});

/**
 * THE CHAIR'S SECOND READ OF 5125390a (21:17 UTC on 2026-12-20), cures 1 to 4: the reader's probes A1, A2, M and C turned into
 * cases on the real editing page (editKit/EditingPage.jsx) inside the real bookmark, and on the real rail.
 *   A1 / A2: every Back and every site move while the question stands opens "Actions" again and puts the mark on its first answer
 *            again, though the question was already standing (the part folded between, the mark moved away);
 *   M:       a save in flight closes the page only if the page still stands on its own part; while it is in flight the leave
 *            question cannot be answered "Discard and go back";
 *   C:       a "Remove the enhancement?" raised on one town is gone when the bookmark is handed another town.
 */
describe('the cures of the chair\'s second read (1 to 4)', () => {
  const FLOOD = 'card:event:event.the-long-flood';
  const QUARREL = 'card:event:event.the-toll-quarrel';
  let hold = { kit: null };
  async function loadKit() {
    const { EditKitContext } = await import('../../src/components/editKit/EditKitContext.jsx');
    const { useEditKitState } = await import('../../src/components/editKit/editKitState.js');
    const { default: EditingPage } = await import('../../src/components/editKit/EditingPage.jsx');
    const { HistoryTab } = await import('../../src/components/new/tabs/HistoryTab.jsx');
    const { editKitTown } = await import('../fixtures/editKitTown.js');
    return { EditKitContext, useEditKitState, EditingPage, HistoryTab, editKitTown };
  }
  async function openFlood(saveEdits) {
    const { EditKitContext, useEditKitState, EditingPage, HistoryTab, editKitTown } = await loadKit();
    function Harness() {
      const record = React.useMemo(() => editKitTown(), []);
      const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], record,
        saveEdits: saveEdits || vi.fn(async (_id, part, entries) => entries.map((e) => ({ part, ...e }))), updateSavedSettlement: vi.fn() });
      React.useEffect(() => { if (!kit.editing) kit.toggleEditing(); }, [kit]);
      hold.kit = kit;
      return (
        <EditKitContext.Provider value={kit}>
          <DossierRail name="History" settlement={record} visit={{ acts: [], few: true }}>
            {kit.openAddress ? <EditingPage address={kit.openAddress} /> : <HistoryTab settlement={record} narrativeNote={null} />}
          </DossierRail>
        </EditKitContext.Provider>
      );
    }
    const utils = await mount(<Harness />);
    await act(async () => { fireEvent.click(screen.getByLabelText('Edit The Long Flood')); });
    const field = (name) => screen.getByRole('textbox', { name });
    await act(async () => { const el = field('Description'); el.innerHTML = 'A month of water.'; fireEvent.input(el); });
    return { ...utils, field };
  }
  const question = () => rail().querySelector('[data-question]');
  const actionsOpen = () => rail().querySelector('details[data-part="actions"]').open;
  const foldActions = async () => { await act(async () => { fireEvent.click(rail().querySelector('details[data-part="actions"] > summary')); }); };
  const back = async () => { await act(async () => { window.dispatchEvent(new PopStateEvent('popstate', { state: null })); await new Promise((r) => setTimeout(r, 30)); }); };
  afterEach(() => { window.history.replaceState(null, '', '/'); hold = { kit: null }; });

  test('A1: Back while the question stands opens "Actions" again and puts the mark on "Keep editing" again', async () => {
    const { field } = await openFlood();
    await back();
    expect(question(), 'Back with a change asks').toBeTruthy();
    expect(document.activeElement?.textContent).toBe('Keep editing');
    await foldActions();
    expect(actionsOpen(), 'the part folded').toBe(false);
    field('Name').focus();
    await back();
    expect(question(), 'still asked').toBeTruthy();
    expect(actionsOpen(), 'Back opened "Actions" again').toBe(true);
    expect(document.activeElement?.textContent, 'the mark on the first answer again').toBe('Keep editing');
  });

  test('A2: a site move while the question stands does the same', async () => {
    const { navigate } = await import('../../src/hooks/useRoute.js');
    const { field } = await openFlood();
    await act(async () => { navigate('settlements'); await new Promise((r) => setTimeout(r, 30)); });
    expect(question(), 'a site move with a change asks').toBeTruthy();
    await foldActions();
    field('Name').focus();
    await act(async () => { navigate('compendium'); await new Promise((r) => setTimeout(r, 30)); });
    expect(actionsOpen(), 'the move opened "Actions" again').toBe(true);
    expect(document.activeElement?.textContent, 'the mark on the first answer again').toBe('Keep editing');
  });

  test('M: a save in flight cannot be discarded under it, and does not close a page standing on another part', async () => {
    let finish;
    const saveEdits = vi.fn(() => new Promise((r) => { finish = r; }));
    await openFlood(saveEdits);
    await back();
    expect(question()).toBeTruthy();
    await act(async () => { fireEvent.click(within(rail()).getByRole('button', { name: 'Save' })); });
    const discard = within(rail()).queryByRole('button', { name: 'Discard changes' });
    expect(!discard || discard.disabled, '"Discard changes" cannot be pressed while the save runs').toBe(true);
    await act(async () => { hold.kit.openPart(QUARREL); });
    expect(hold.kit.openAddress).toBe(QUARREL);
    await act(async () => { finish([{ part: FLOOD, field: ['description'], html: 'A month of water.', font: 'lora', size: 'body', ink: 'ink' }]); await new Promise((r) => setTimeout(r, 30)); });
    expect(hold.kit.openAddress, 'the save of the first part leaves the second part\'s page standing').toBe(QUARREL);
  });

  test('C: "Remove the enhancement?" raised on one town is gone when the bookmark is handed another', async () => {
    useStore.setState({ phase: 'draft', eventLog: [], aiSettlement: { narrated: true }, aiDailyLife: null, aiLoading: false,
      aiRegenerating: false, isElevated: () => false, canExport: () => true, dossierEntitlements: {} });
    const h = { onRemove: vi.fn(), onRegenerateAi: vi.fn(), onPolishAi: vi.fn(), onExport: vi.fn(), onShare: vi.fn() };
    const TOWN = { name: 'Dunham', tier: 'town', population: 2400, config: {} };
    const draw = (save) => <DossierRail name="Hand" settlement={TOWN} save={save} handlers={h} canEdit onRemoveNarration={h.onRemove}><div className="lk-page" /></DossierRail>;
    const { rerender } = await mount(draw({ id: 'town-a', name: 'Dunham', aiData: {} }));
    const line = within(rail()).getAllByRole('button').find((b) => /^Remove enhancement/.test(b.textContent));
    await act(async () => { fireEvent.click(line); });
    expect(question(), 'asked on the first town').toBeTruthy();
    await act(async () => { rerender(draw({ id: 'town-b', name: 'Ashford', aiData: {} })); });
    expect(question(), 'not asked on the second town').toBeNull();
    expect(h.onRemove).not.toHaveBeenCalled();
  });
});

/**
 * THE PINS OWED FROM THE SECOND READING OF THE PUSHED CURES (the twenty-fifth chair's seating of POP-UPS 3, unit (a)), on the
 * real editing page inside the real bookmark:
 *   ROW:    cure 1's row half: the docked row with its "Actions" menu shut, then a held move: the menu opens and the question
 *           takes the mark;
 *   MOUNT:  cure 2's mounted check on the app's own road: a save in flight, "Discard and go back" closes the page, a fresh page
 *           opens for the next part, the first save settles late: nothing closes the new page;
 *   KEEP:   cure 8: "Keep editing" gives the mark back to the field that held it;
 *   TWICE:  two Backs in a row, then "Keep editing": the mark back in the field, not on the Cancel line.
 */
describe('the pins owed from the second reading (cures 1, 2 and 8)', () => {
  const QUARREL = 'card:event:event.the-toll-quarrel';
  let hold = { kit: null };
  async function openFlood(saveEdits) {
    const { EditKitContext } = await import('../../src/components/editKit/EditKitContext.jsx');
    const { useEditKitState } = await import('../../src/components/editKit/editKitState.js');
    const { default: EditingPage } = await import('../../src/components/editKit/EditingPage.jsx');
    const { HistoryTab } = await import('../../src/components/new/tabs/HistoryTab.jsx');
    const { editKitTown } = await import('../fixtures/editKitTown.js');
    function Harness() {
      const record = React.useMemo(() => editKitTown(), []);
      const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], record,
        saveEdits: saveEdits || vi.fn(async (_id, part, entries) => entries.map((e) => ({ part, ...e }))), updateSavedSettlement: vi.fn() });
      React.useEffect(() => { if (!kit.editing) kit.toggleEditing(); }, [kit]);
      hold.kit = kit;
      return (
        <EditKitContext.Provider value={kit}>
          <DossierRail name="History" settlement={record} visit={{ acts: [], few: true }}>
            {kit.openAddress ? <EditingPage address={kit.openAddress} /> : <HistoryTab settlement={record} narrativeNote={null} />}
          </DossierRail>
        </EditKitContext.Provider>
      );
    }
    await mount(<Harness />);
    await act(async () => { fireEvent.click(screen.getByLabelText('Edit The Long Flood')); });
    const field = (name) => screen.getByRole('textbox', { name });
    await act(async () => { const el = field('Description'); el.innerHTML = 'A month of water.'; fireEvent.input(el); });
    return { field };
  }
  const back = async () => { await act(async () => { window.dispatchEvent(new PopStateEvent('popstate', { state: null })); await new Promise((r) => setTimeout(r, 30)); }); };
  const press = async (el) => { await act(async () => { fireEvent.click(el); await new Promise((r) => setTimeout(r, 30)); }); };
  let sheet = null;
  afterEach(() => { sheet?.remove(); sheet = null; window.history.replaceState(null, '', '/'); hold = { kit: null }; });

  test('ROW: the docked row\'s menu shut, a held move opens it and the question takes the mark', async () => {
    sheet = document.createElement('style');
    sheet.textContent = '.lk-dr { display: none; }'; // the box does not stand: the docked row is the page's actions (below 80rem)
    document.head.appendChild(sheet);
    const { field } = await openFlood();
    const menu = document.querySelector('details.lk-dr-row__more[data-part="actions"]');
    expect(menu, 'the docked row\'s "Actions"').toBeTruthy();
    expect(menu.open, 'the menu shut').toBe(false);
    field('Description').focus();
    await back();
    expect(menu.open, 'the held move opened the menu').toBe(true);
    const q = document.querySelector('.lk-dr-row__menu[aria-label="Actions"] [data-question]');
    expect(q, 'the question in the row\'s menu').toBeTruthy();
    expect(document.activeElement, 'the mark on its first answer').toBe(within(q).getByRole('button', { name: 'Keep editing' }));
  });

  test('12: in the docked row, "Keep editing" answered: the mark back in the field and the row\'s menu shut', async () => {
    sheet = document.createElement('style');
    sheet.textContent = '.lk-dr { display: none; }'; // the box does not stand: the docked row is the page's actions (below 80rem)
    document.head.appendChild(sheet);
    const { field } = await openFlood();
    const menu = document.querySelector('details.lk-dr-row__more[data-part="actions"]');
    field('Description').focus();
    await back();
    expect(menu.open, 'the held move opened the menu').toBe(true);
    await press(document.activeElement);
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
    expect(document.activeElement, 'the mark back in the field').toBe(field('Description'));
    expect(menu.open, 'the row\'s menu shut after the answer').toBe(false);
  });

  test('MOUNT: a page discarded while its save runs, a fresh page for the next part: the late save closes nothing', async () => {
    let finish;
    await openFlood(vi.fn(() => new Promise((r) => { finish = r; })));
    await act(async () => { fireEvent.click(within(rail()).getByRole('button', { name: 'Save' })); });
    await back();
    await press(within(rail()).getByRole('button', { name: 'Discard changes' }));
    expect(hold.kit.openAddress, 'the page closed').toBeFalsy();
    await act(async () => { hold.kit.openPart(QUARREL); });
    expect(document.querySelector(`[data-edit-kit-page="${QUARREL}"]`), 'a fresh page on the next part').toBeTruthy();
    await act(async () => { finish([]); await new Promise((r) => setTimeout(r, 30)); });
    expect(hold.kit.openAddress, 'the first save, settling late, leaves the new page standing').toBe(QUARREL);
    expect(document.querySelector(`[data-edit-kit-page="${QUARREL}"]`)).toBeTruthy();
  });

  test('KEEP: "Keep editing" gives the mark back to the field that held it', async () => {
    const { field } = await openFlood();
    field('Description').focus();
    await back();
    expect(document.activeElement?.textContent).toBe('Keep editing');
    await press(document.activeElement);
    expect(rail().querySelector('[data-question]'), 'the question answered').toBeNull();
    expect(document.activeElement, 'the mark back in the field').toBe(field('Description'));
  });

  test('11: Back with a change asks "Leave this page?" in place; Escape answers "Keep editing"; the mark back in the field', async () => {
    const { field } = await openFlood();
    field('Description').focus();
    await back();
    noLayer();
    const q = rail().querySelector('[data-question]');
    expect(q, 'Back asks in the Cancel line\'s place').toBeTruthy();
    expect(q.closest('li')?.querySelector('#ek-page-cancel'), 'the Cancel line gave its place').toBeNull();
    expect(words(q)).toBe('Leave this page? Your changes are not saved and will be lost. Keep editing Discard changes'); // RE-AIMED (WORDS 2, group C)
    expect(document.activeElement?.textContent).toBe('Keep editing');
    await act(async () => { fireEvent.keyDown(document.activeElement, { key: 'Escape' }); await new Promise((r) => setTimeout(r, 30)); });
    expect(rail().querySelector('[data-question]'), 'Escape answered it').toBeNull();
    expect(document.querySelector('[data-edit-kit-page]'), 'the page stands: Escape kept editing').toBeTruthy();
    expect(within(rail()).getByRole('button', { name: 'Cancel' }), 'the Cancel line back').toBeTruthy();
    expect(document.activeElement, 'the mark back in the field').toBe(field('Description'));
  });

  test('TWICE: two Backs in a row, then "Keep editing": the mark back in the field, not on the line', async () => {
    const { field } = await openFlood();
    field('Description').focus();
    await back();
    await back();
    expect(document.activeElement?.textContent).toBe('Keep editing');
    await press(document.activeElement);
    expect(document.activeElement, 'the mark back in the field').toBe(field('Description'));
  });
});

/** THE CHAIR'S CURES 6 AND 15 (R5, R6): the question's title is a heading inside its group, as the dialog's title was (an h2);
 *  the question is set in the bookmark's own sans, title and body both, and names no token that does not exist. */
describe('the question\'s title and type (cures 6 and 15)', () => {
  test('R6: the title is a heading of the group, in its words', async () => {
    const { default: InPlaceQuestion } = await import('../../src/components/primitives/InPlaceQuestion.jsx');
    await mount(<InPlaceQuestion title="Leave this draft?" body="This draft is not saved and will be lost." onCancel={() => {}} onConfirm={() => {}} />);
    const group = document.querySelector('[data-question]');
    const h = within(group).getByRole('heading', { level: 2, name: 'Leave this draft?' });
    expect(group.getAttribute('aria-labelledby')).toBe(h.id);
  });
  test('R5: the sheet sets the bookmark\'s sans on the question itself and names no --oc-type-ui', async () => {
    const { readFileSync } = await import('node:fs');
    const css = readFileSync('src/styles/inPlaceQuestion.css', 'utf8');
    expect(css).not.toMatch(/--oc-type-ui\b/); // anchored: the same sheet is found to set the question's sans on the line below
    expect(css).toMatch(/\.lk-question \{[^}]*font-family: var\(--_sans\b/);
  });
});

/** THE CHAIR'S CURES 9 AND 10 (money): "Remove the enhancement?" does not come back unasked when a page that handed its own
 *  actions closes, and is put away when the narration turns busy (its progress words show; no press into a no-op). */
describe('the question with one answer (the owner\'s order of 2026-12-25, a town left without saving)', () => {
  const open = async (over = {}) => {
    const { default: InPlaceQuestion } = await import('../../src/components/primitives/InPlaceQuestion.jsx');
    const Host = ({ asks }) => (<>
      <button type="button" id="before">before</button><button type="button" id="other">other</button>
      {asks && <InPlaceQuestion title="Leave without saving?" body="Ashford is lost if you leave now." cancelLabel={null} confirmLabel="Discard" {...over} />}
    </>);
    const view = render(<Host asks={false} />);
    document.getElementById('before').focus();
    view.rerender(<Host asks />);
    return { ...view, away: () => { view.rerender(<Host asks={false} />); } };
  };
  const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 10)); });

  test('draws the one answer, in red, and the mark goes to it; it answers, Escape does not', async () => {
    const onConfirm = vi.fn(); const onCancel = vi.fn();
    await open({ onConfirm, onCancel });
    const group = screen.getByRole('group', { name: 'Leave without saving?' });
    const only = within(group).getAllByRole('button');
    expect(only.map((b) => b.textContent)).toEqual(['Discard']);
    expect(document.activeElement).toBe(only[0]);
    fireEvent.keyDown(only[0], { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.click(only[0]);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  test('its sentence is told with the group and with the answer; a key held from the press before does nothing until it is let go', async () => {
    const onConfirm = vi.fn();
    await open({ onConfirm });
    const only = screen.getByRole('button', { name: 'Discard' });
    for (const el of [only, screen.getByRole('group')]) expect(document.getElementById(el.getAttribute('aria-describedby') ?? '')?.textContent).toBe('Ashford is lost if you leave now.');
    // false: the browser is kept from pressing the button
    expect(fireEvent.keyDown(only, { key: 'Enter', repeat: true })).toBe(false);
    expect(fireEvent.keyDown(only, { key: ' ', repeat: true })).toBe(false);
    expect(fireEvent.keyDown(only, { key: 'Enter' })).toBe(true);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  test('going, it hands the mark back to what held it, and leaves it alone where the person has set it elsewhere', async () => {
    const first = await open();
    first.away();
    await settle();
    expect(document.activeElement?.id).toBe('before');
    cleanup();
    const second = await open();
    document.getElementById('other').focus();
    second.away();
    await settle();
    expect(document.activeElement?.id).toBe('other');
  });
});

describe('the regenerate question is put away (cures 9 and 10)', () => {
  const TOWN = { name: 'Dunham', tier: 'town', population: 2400, config: {} };
  const SAVE = { id: 'q-save', name: 'Dunham', aiData: {} };
  const settle = () => useStore.setState({ phase: 'draft', eventLog: [], aiSettlement: { narrated: true }, aiDailyLife: null, aiLoading: false,
    aiRegenerating: false, isElevated: () => false, canExport: () => true, dossierEntitlements: {} });
  function Handing({ on }) {
    const acts = React.useMemo(() => (on ? [{ id: 'p-save', words: 'Save', onAction: () => {} }] : null), [on]);
    useHandRailActions(acts);
    return <div className="lk-page" />;
  }
  const draw = (h, on, busy = false) => <DossierRail name="Hand" settlement={TOWN} save={SAVE} handlers={h} canEdit onRemoveNarration={h.onRemove} aiLoading={busy} aiRegenerating={busy}><Handing on={on} /></DossierRail>;
  const ask = async () => {
    const line = within(rail()).getAllByRole('button').find((b) => /^Remove enhancement/.test(b.textContent));
    await act(async () => { fireEvent.click(line); });
    expect(rail().querySelector('[data-question]'), 'asked').toBeTruthy();
  };
  test('9: a page hands its actions and closes: the question does not come back', async () => {
    settle();
    const h = { onRemove: vi.fn(), onRegenerateAi: vi.fn(), onPolishAi: vi.fn(), onExport: vi.fn(), onShare: vi.fn() };
    const { rerender } = await mount(draw(h, false));
    await ask();
    await act(async () => { rerender(draw(h, true)); });
    expect(within(rail()).getByRole('button', { name: 'Save' }), 'the handed actions stand').toBeTruthy();
    await act(async () => { rerender(draw(h, false)); });
    expect(rail().querySelector('[data-question]'), 'not asked again unasked').toBeNull();
    expect(h.onRemove).not.toHaveBeenCalled();
  });
  test('10: the narration turns busy: the question is put away', async () => {
    settle();
    const h = { onRemove: vi.fn(), onRegenerateAi: vi.fn(), onPolishAi: vi.fn(), onExport: vi.fn(), onShare: vi.fn() };
    const { rerender } = await mount(draw(h, false));
    await ask();
    await act(async () => { rerender(draw(h, false, true)); });
    expect(rail().querySelector('[data-question]'), 'put away while busy').toBeNull();
    await act(async () => { rerender(draw(h, false, false)); });
    expect(rail().querySelector('[data-question]'), 'not back after').toBeNull();
    expect(h.onRemove).not.toHaveBeenCalled();
  });
});

describe('the ink of the act a question asks about (docs/BRAND_AND_STYLE.md, 6)', () => {
  const inkOf = (name) => screen.getByRole('button', { name }).style.getPropertyValue('--blot-ink');
  test('red is for what is lost for good; an act that can be taken back is brown, as "Cancel" beside it', async () => {
    const { default: InPlaceQuestion } = await import('../../src/components/primitives/InPlaceQuestion.jsx');
    await mount(<InPlaceQuestion title="Delete it?" confirmLabel="Delete" />);
    expect(inkOf('Delete')).toBe('var(--oc-btn-blotred)');
    cleanup();
    await mount(<InPlaceQuestion title="Block Wren?" tone="plain" confirmLabel="Block" />);
    expect(inkOf('Block')).toBe('var(--oc-btn-blotsepia)');
    expect(inkOf('Block')).toBe(inkOf('Cancel'));
  });
  test('"Block" in a conversation asks without red', async () => {
    const { readFileSync } = await import('node:fs');
    expect(readFileSync('src/components/account/mail/MailConversation.jsx', 'utf8')).toMatch(/<InPlaceQuestion [^>]*tone="plain" \{\.\.\.blockWords/);
  });
});
