/**
 * @vitest-environment jsdom
 *
 * EDIT MODE'S VERBS IN THE BOX (the twentieth chair's T-51 point 1 (i); DRAFT ACTIONS 6, unit 2b). The head strip is drawn in neither
 * mode; the verbs it carried in edit mode stand in the bookmarks' box's actions (organic/editModeVerbs.jsx, mounted by
 * organic/DossierRail.jsx from what SettlementDetail hands as `editVerbs`), in the ruled order, each with the strip's own words,
 * condition, gate and handler, its title the kit's hint. The browser case (e2e/edit-mode-verbs-in-the-box.spec.js) walks a paid
 * maker's unnarrated town at 1,440 and 390; this file holds the arms a mock town cannot reach there: a narrated page (Revert to Raw),
 * export not allowed (the one-time purchase by its own component), the locked edit toggle before launch, Session mode off, and the
 * busy export.
 */
import React, { act } from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/react';
// THE BOOKMARK'S TWO SWITCHES (EDIT PAGE 6, (A); config/bookmarkLines.js, closed for release): OPENED here, so that every case
// below holds the lines as before; both branches of each switch are held in tests/ui/bookmarkLinesSwitch.test.jsx.
const BL = vi.hoisted(() => ({ canonize: true, fullEditor: true }));
vi.mock('../../src/config/bookmarkLines.js', async (original) => ({
  exportLineShown: (await original()).exportLineShown, // the export's line keeps its own rule: launch alone brings it
  get CANONIZE_LINE_SHOWN() { return BL.canonize; }, get FULL_EDITOR_LINE_SHOWN() { return BL.fullEditor; },
}));
// THE SWITCH (CURES LOOK B 3, unit (64); config/buyThisDossier.js is OFF for release): ON by default here, so every case
// below holds the control's behaviour as before; the case marked "SWITCH OFF" turns it off and asserts no line is left.
const SW = vi.hoisted(() => ({ on: true }));
vi.mock('../../src/config/buyThisDossier.js', () => ({ get BUY_THIS_DOSSIER_ON() { return SW.on; } }));
import { editModeActs } from '../../src/components/organic/editModeVerbs.jsx';

const ROOT = process.cwd();
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const read = (p) => strip(readFileSync(resolve(ROOT, p), 'utf-8'));

const base = (o = {}) => ({
  settlement: { name: 'Dunham' }, saveId: 'save-1', canEdit: true, purchasesAreOpen: false, toggleEditMode: vi.fn(),
  setPurchaseModalOpen: vi.fn(), narrated: false, removeWords: 'Remove enhancement', onRemoveNarration: vi.fn(), sessionModeEnabled: true, onOpenSession: vi.fn(),
  exportAllowed: true, exporting: false, onOpenExportSheet: vi.fn(), shareOpen: false, onToggleShare: vi.fn(), galleryPublished: false, ...o,
});
// the box's own narrative verb: since S3 its price stands on its line, not in its words (DRAFT ACTIONS 7, unit (c))
const NARRATIVE = [{ id: 'edit-regenerate', words: 'Enhance again', hint: '3 credits', onAction: () => {} }];
const words = (acts) => acts.map((a) => a.words ?? a.id);

let Rail = null;
beforeAll(async () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Rail = (await import('../../src/components/organic/DossierRail.jsx')).default;
});
afterEach(() => cleanup());

describe('edit mode\'s verbs: the ruled order and each arm, in the strip\'s own words', () => {
  test('THE RULED ORDER: Stop Editing first and heaviest; the narrative\'s verb; "Remove enhancement" on a narrated page; the phase badge\'s verb; Session mode; Export dossier (RE-AIMED, EDIT PAGE 1 U2: no Gallery verb, the owner\'s design point (7))', () => {
    // the phase badge's verbs (Mark Canon or Reset) after "Remove enhancement", by the badge's own prop of form (X-2 point 3 (d); unit (c))
    expect(words(editModeActs(base({ narrated: true }), NARRATIVE))).toEqual(
      ['Stop editing', 'Enhance again', 'Remove enhancement', 'edit-phase', 'Session mode', 'Export dossier']);
    const phase = editModeActs(base(), []).find((a) => a.id === 'edit-phase');
    expect(phase.node.type.name).toBe('PhaseBadge');
    expect(phase.node.props.verbs?.name).toBe('BoxVerb');
    const acts = editModeActs(base({ narrated: true }), NARRATIVE);
    expect(acts[0].main, 'Stop Editing is the heaviest').toBe(true);
    expect(acts.filter((a) => a.main).length).toBe(1);
    // the hints are the strip's titles, word for word, but the two the chair ruled (FRAME WORDS 1, W4 and W11)
    expect(acts.map((a) => a.hint)).toEqual([
      undefined, '3 credits', undefined, undefined,
      'Shows this dossier for play at the table.', undefined]);
  });
  test('EACH ARM BY ITS OWN CONDITION: no Revert unnarrated; no Session mode with its flag off; no Gallery verb without a save; Export Image never', () => {
    expect(words(editModeActs(base({ sessionModeEnabled: false, saveId: null }), []))).toEqual(['Stop editing', 'edit-phase', 'Export dossier']);
    expect(words(editModeActs(base(), [])).some((w) => /Export Image/.test(w))).toBe(false);
  });
  test('NO GALLERY VERB IN ANY STATE (RE-AIMED, EDIT PAGE 1 U2: sharing is the Community tab\'s); THE EXPORT busy with its own words; the launch teaser\'s gate kept', () => {
    // was: the one word "Share" in every state, pressed while open. The owner's design, point (7): no "Share" line in the bookmark.
    for (const o of [{}, { galleryPublished: true }, { shareOpen: true, galleryPublished: true }]) {
      const acts = editModeActs(base(o), []);
      expect(acts.length, 'anchored: the verbs are read').toBeGreaterThan(3);
      expect(acts.some((a) => a.id === 'edit-share' || a.words === 'Share')).toBe(false);
    }
    const exp = editModeActs(base({ exporting: true }), []).find((a) => a.id === 'edit-export');
    expect(exp).toMatchObject({ words: 'Making the PDF…', busy: true, gate: true });
  });
  test('EXPORT NOT ALLOWED: the one-time purchase by its own component (BuyThisDossier), drawn as the kit\'s verb', () => {
    const buy = editModeActs(base({ exportAllowed: false }), []).find((a) => a.id === 'edit-buy');
    expect(buy?.node?.type?.name).toBe('BuyThisDossier');
    expect(buy.node.props).toMatchObject({ saveId: 'save-1', settlement: { name: 'Dunham' } });
    expect(buy.node.props.as?.name).toBe('BoxVerb');
  });
  test('SWITCH OFF (unit (64), hidden for release): export not allowed, no "edit-buy" line is pushed and no export line in its place', () => {
    SW.on = false;
    try {
      const acts = editModeActs(base({ exportAllowed: false }), []);
      expect(acts.length, 'the strip\'s other verbs stand').toBeGreaterThan(0);
      expect(acts.find((a) => a.id === 'edit-buy')).toBeUndefined();
      expect(acts.find((a) => a.id === 'edit-export')).toBeUndefined();
    } finally { SW.on = true; }
  });
  test('THE EDIT TOGGLE\'S OWN GATE: no right to edit before launch, "Edit dossier" locked with the launch note; after launch it opens the pricing', () => {
    const locked = editModeActs(base({ canEdit: false }), [])[0];
    // RE-AIMED (2026-12-21, POP-UPS 5; the chair's ruling on the five held marks): OLD the word "Cartographer" the line's hint (behind its "?"); NEW the line's quiet word (`state`), letter for letter, and no hint.
    expect(locked).toMatchObject({ words: 'Full editor', disabled: true, launch: true, state: 'Cartographer' });
    expect(locked.hint).toBeUndefined();
    const v = base({ canEdit: false, purchasesAreOpen: true });
    const open = editModeActs(v, [])[0];
    expect(open).toMatchObject({ disabled: false, launch: false });
    // RE-AIMED (2026-12-21, POP-UPS 10, unit (e)): THE OWNER'S WORD on the "Buy credits" part, "Remove this entirely".
    // OLD the press opened the purchase modal; NEW it goes to the pricing page, its words kept.
    window.history.replaceState(null, '', '/');
    open.onAction();
    expect(window.location.pathname).toBe('/pricing');
    expect(v.toggleEditMode).not.toHaveBeenCalled();
  });
});

describe('mounted in the box: each verb pressed reaches its own handler', () => {
  test('in edit mode the box\'s actions are the strip\'s verbs; each press calls the handler the strip called', async () => {
    const v = base({ narrated: true, galleryPublished: true }); const removed = vi.fn();
    // the phase badge's line reads the campaign clock as the live page does once its view is loaded (unit (c))
    const { useStore } = await import('../../src/store/index.js');
    useStore.setState({ phase: 'draft', isSettlementClockBound: () => false });
    let view;
    await act(async () => {
      view = render(<Rail name="Hand" settlement={{ name: 'Dunham' }} save={{ id: 'save-1', aiData: { aiSettlement: {} } }} handlers={{}} editMode editVerbs={v} onRemoveNarration={removed}>
        <div className="lk-page"><section><h2>Head</h2></section></div></Rail>);
    });
    const group = view.container.querySelector('.lk-dr__actions') || view.container.querySelector('.lk-dr-row__menu');
    // the box's actions are lines since S3 (organic/ActionLine.jsx): each line's own press, its words (a help mark is no action)
    const buttons = [...group.querySelectorAll('.lk-dr__act .lk-act__press')];
    // RE-AIMED (CURES LOOK 4, unit (k)): "Export dossier" is hidden while it would say "At launch" (purchases closed, not staff);
    // was ['Stop Editing', 'Revert to Raw', 'Mark Canon', 'Session mode', 'Export dossier', 'Share']. It is back with purchases on (below).
    // RE-AIMED (EDIT PAGE 1, U2): no "Share" line (the owner's design, point (7)).
    expect(buttons.map((b) => b.querySelector('.lk-act__words')?.textContent)).toEqual(
      ['Stop editing', 'Remove enhancement', 'Mark Canon', 'Session mode']);
    const press = (w) => fireEvent.click(buttons.find((b) => b.textContent.startsWith(w)));
    press('Stop editing'); expect(v.toggleEditMode).toHaveBeenCalledTimes(1);
    // RE-AIMED (row 463): the press asks in the line's place, and its second answer does the act
    press('Remove enhancement'); expect(removed).not.toHaveBeenCalled();
    const ask = view.container.querySelector('[data-question]');
    expect(ask?.textContent).toContain('Remove the enhancement?');
    fireEvent.click([...ask.querySelectorAll('button')].find((b) => b.textContent === 'Remove enhancement')); expect(removed).toHaveBeenCalledTimes(1);
    press('Session mode'); expect(v.onOpenSession).toHaveBeenCalledTimes(1);
    expect(buttons.some((b) => b.textContent.startsWith('Share'))).toBe(false);
    expect(v.onToggleShare).not.toHaveBeenCalled();
  });
  test('(unit (k)) with purchases switched on, "Export dossier" is back in its place, unchanged', async () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
    try {
      const v = base({ narrated: true, galleryPublished: true });
      const { useStore } = await import('../../src/store/index.js');
      useStore.setState({ phase: 'draft', isSettlementClockBound: () => false });
      let view;
      await act(async () => {
        view = render(<Rail name="Hand" settlement={{ name: 'Dunham' }} save={{ id: 'save-1', aiData: { aiSettlement: {} } }} handlers={{}} editMode editVerbs={v} onRemoveNarration={() => {}}>
          <div className="lk-page"><section><h2>Head</h2></section></div></Rail>);
      });
      const group = view.container.querySelector('.lk-dr__actions') || view.container.querySelector('.lk-dr-row__menu');
      expect([...group.querySelectorAll('.lk-dr__act .lk-act__press')].map((b) => b.querySelector('.lk-act__words')?.textContent)).toEqual(
        ['Stop editing', 'Remove enhancement', 'Mark Canon', 'Session mode', 'Export dossier']);
    } finally { vi.unstubAllEnvs(); }
  });
});

describe('MARK CANON AND RESET IN THE BOX: each confirm still asks before it acts (the grant of X-2 point 3 (d); unit (c))', () => {
  const mountPhase = async (phase, clockBound = false) => {
    const { useStore } = await import('../../src/store/index.js');
    const canonize = vi.fn(); const uncanonize = vi.fn();
    useStore.setState({ phase, canonize, uncanonize, eventLog: phase === 'canon' ? [{ id: 'e1' }, { id: 'e2' }] : [],
      isSettlementClockBound: () => clockBound, activeSaveId: 'save-1', auth: { ...(useStore.getState().auth || {}), tier: 'premium' } });
    let view;
    await act(async () => {
      view = render(<Rail name="Hand" settlement={{ name: 'Dunham' }} save={{ id: 'save-1', aiData: {} }} handlers={{}} editMode editVerbs={base()}>
        <div className="lk-page"><section><h2>Head</h2></section></div></Rail>);
    });
    const group = view.container.querySelector('.lk-dr__actions') || view.container.querySelector('.lk-dr-row__menu');
    return { view, group, canonize, uncanonize, lines: () => [...group.querySelectorAll('.lk-dr__act .lk-act__press')].map((b) => b.textContent) };
  };
  test('a draft: "Mark Canon" in the box after Revert to Raw\'s place; pressed, its confirm asks; only the confirm canonizes', async () => {
    const { view, group, canonize, lines } = await mountPhase('draft');
    expect(lines()).toContain('Mark Canon');
    expect(lines()).not.toContain('Reset to draft'); // anchored: the same lines are found to hold "Mark Canon" on the line above
    const line = [...group.querySelectorAll('.lk-act')].find((l) => l.textContent.startsWith('Mark Canon'));
    // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): the line draws no "?", no "About" button, no tooltip, and its explanation's words are nowhere in the box. Was: the explanation, word for word, behind the line's "?".
    expect(line.querySelector('.lk-act__words').textContent, 'anchored: the line is read').toBe('Mark Canon');
    expect(line.querySelector('.lk-pill, .lk-act__help, .lk-pill__tip, [role="tooltip"]')).toBeNull();
    expect(view.queryByRole('button', { name: 'About Mark Canon' })).toBeNull();
    expect(group.textContent).not.toContain('Mark as canon. Start tracking in-world events on a timeline'); // anchored: the same group is found to hold the "Mark Canon" line above
    await act(async () => { fireEvent.click(line.querySelector('.lk-act__press')); });
    expect(canonize).not.toHaveBeenCalled();
    const dialog = view.getByRole('dialog', { name: 'Mark settlement as canon?' });
    await act(async () => { fireEvent.click([...dialog.querySelectorAll('button')].find((b) => b.textContent === 'Mark Canon')); });
    expect(canonize).toHaveBeenCalledTimes(1);
  });
  test('canon, not clock-bound: "Reset" in the box; pressed, its confirm asks with the timeline\'s count; only the confirm resets', async () => {
    const { view, group, uncanonize, lines } = await mountPhase('canon');
    expect(lines()).toContain('Reset to draft');
    expect(lines()).not.toContain('Mark Canon'); // anchored: the same lines are found to hold "Reset to draft" on the line above
    await act(async () => { fireEvent.click([...group.querySelectorAll('.lk-act__press')].find((b) => b.textContent === 'Reset to draft')); });
    expect(uncanonize).not.toHaveBeenCalled();
    const dialog = view.getByRole('dialog', { name: 'Reset to draft?' });
    expect(dialog.textContent).toContain('2 timeline entries are discarded. This cannot be undone.');
    await act(async () => { fireEvent.click([...dialog.querySelectorAll('button')].find((b) => b.textContent === 'Reset to draft')); });
    expect(uncanonize).toHaveBeenCalledTimes(1);
  });
  test('canon and clock-bound: no Reset in the box (the badge\'s own gate)', async () => {
    const { lines } = await mountPhase('canon', true);
    expect(lines().length).toBeGreaterThan(0);
    expect(lines()).not.toContain('Reset to draft'); // anchored: the same lines are found read on the line above
    expect(lines()).not.toContain('Mark Canon'); // anchored: the same lines are found read above
  });
});

describe('the host: the strip is drawn in neither mode; the phase chip in the bar in both modes, once', () => {
  test('SettlementDetail draws no "Back to list" and mounts no SettlementDetailActions; it hands the strip\'s verbs to the hero as `editVerbs`', () => {
    const host = read('src/components/SettlementDetail.jsx');
    expect(host).not.toMatch(/Back to list/); // anchored: the same source is matched by the hero's hand-offs below
    expect(host).not.toMatch(/<SettlementDetailActions\b/); // anchored: the same source is matched by the hero's hand-offs below
    // REPLACED BY unit (c): the badge's whole line in edit mode leaves; the chip is handed to the bar in both modes
    expect(host).not.toMatch(/<PhaseBadge \/>/); // anchored: the same source is matched by the hero's hand-offs below
    // RE-AIMED (FIX 1): the chip carries its desk size (FIXES 6, (BB) (e): 14 px at a desk and a tablet). Was: no size.
    expect(host).toMatch(/chip=\{<PhaseBadge chipOnly deskSize=\{14\} \/>\}/);
    expect(host).toMatch(/onRemoveNarration=\{removeNarration\}/); // RE-AIMED (row 463): the act is handed beside them
    expect(host).toMatch(/editVerbs=\{\{/);
    expect(host).not.toMatch(/ConfirmDialog/); // anchored: the same source is matched above; the question stands in the line's place
    expect(read('src/components/settlementDetail/SettlementDossierHero.jsx')).toMatch(/editVerbs: editMode \? editVerbs : null/);
  });
});
