/**
 * @vitest-environment jsdom
 *
 * questionsInPlace.test.jsx: A QUESTION BEFORE AN ACT IS ASKED IN PLACE (POP-UPS 1, unit (2); the owner's order of 13:01 UTC
 * on 2026-12-20, "the only pop up in the whole site is now just the sign in", and the plan's line (2), AA-16 point 4 (c) of the
 * chair's file: the line pressed becomes the question in its place, with its two answers). For each question: no layer stands
 * above the page (no dialog, nothing modal), the question stands where the pressed line stood, its words and its two answers
 * are the ones it had, letter for letter, each answer does what it did, and the keyboard reaches it as before (the writing mark
 * on its first answer, Escape answers as its first answer does, the mark back on the line after).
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

describe('the bookmark\'s "Regenerate the narrative?" (organic/DossierRail.jsx) is asked in the line\'s place', () => {
  const TOWN = { name: 'Dunham', tier: 'town', population: 2400, config: {} };
  const SAVE = { id: 'q-save', name: 'Dunham', aiData: {} };
  const handlers = () => ({ onRegenerateAi: vi.fn(), onPolishAi: vi.fn(), onExport: vi.fn(), onShare: vi.fn() });
  async function open() {
    useStore.setState({ phase: 'draft', eventLog: [], aiSettlement: { narrated: true }, aiDailyLife: null, aiLoading: false,
      aiRegenerating: false, isElevated: () => false, canExport: () => true, dossierEntitlements: {} });
    const h = handlers();
    await mount(<DossierRail name="Hand" settlement={TOWN} save={SAVE} handlers={h} canEdit><div className="lk-page" /></DossierRail>);
    const line = within(rail()).getAllByRole('button').find((b) => /^Narrate again/.test(b.textContent));
    expect(line, 'the Regenerate line').toBeTruthy();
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
    expect(words(q)).toBe('Regenerate the narrative? The current narrative and daily-life prose will be replaced by a fresh pass, and this spends credits. Chronicle history is preserved. Cancel Regenerate');
    expect(within(li).queryByRole('button', { name: /^Narrate again/ }), 'the line gives its place').toBeNull();
  });
  test('"Regenerate" regenerates; "Cancel" does not, and the line returns', async () => {
    let { h, li } = await open();
    await act(async () => { fireEvent.click(within(li).getByRole('button', { name: 'Regenerate' })); });
    expect(h.onRegenerateAi).toHaveBeenCalledTimes(1);
    expect(rail().querySelector('[data-question]')).toBeNull();
    cleanup();
    ({ h, li } = await open());
    await act(async () => { fireEvent.click(within(li).getByRole('button', { name: 'Cancel' })); });
    expect(h.onRegenerateAi).not.toHaveBeenCalled();
    expect(rail().querySelector('[data-question]')).toBeNull();
    expect(within(rail()).getAllByRole('button').some((b) => /^Narrate again/.test(b.textContent))).toBe(true);
  });
  test('the keyboard: the mark on the first answer; Escape cancels; the mark back on the line', async () => {
    const { h, li } = await open();
    expect(document.activeElement).toBe(within(li).getByRole('button', { name: 'Cancel' }));
    await act(async () => { fireEvent.keyDown(document.activeElement, { key: 'Escape' }); });
    expect(h.onRegenerateAi).not.toHaveBeenCalled();
    expect(rail().querySelector('[data-question]')).toBeNull();
    expect(/^Narrate again/.test(document.activeElement?.textContent || '')).toBe(true);
  });
});

describe('a page\'s handed line asks in its place (useHandRailActions with `ask`)', () => {
  function Page({ onDiscard }) {
    const [asking, setAsking] = React.useState(false);
    const acts = React.useMemo(() => [
      { id: 'p-save', words: 'Save', onAction: () => {} },
      { id: 'p-cancel', words: 'Cancel', onAction: () => setAsking(true),
        ask: asking ? { title: 'Leave this edit?', body: 'This edit is not saved and will be lost.', cancelLabel: 'Keep editing',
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
    expect(words(li.querySelector('[data-question]'))).toBe('Leave this edit? This edit is not saved and will be lost. Keep editing Discard and go back');
    await act(async () => { fireEvent.click(within(li).getByRole('button', { name: 'Keep editing' })); });
    expect(onDiscard).not.toHaveBeenCalled();
    await act(async () => { fireEvent.click(within(rail()).getByRole('button', { name: 'Cancel' })); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Discard and go back' })); });
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });
});
