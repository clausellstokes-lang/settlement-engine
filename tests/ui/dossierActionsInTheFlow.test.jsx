/** @vitest-environment jsdom */
/**
 * dossierActionsInTheFlow.test.jsx: THE DOSSIER'S "ACTIONS" ON A PHONE AND A TABLET UNFOLD IN THE PAGE (2026-12-24, by the owner's
 * "The problem with action is that it creates a box"). Where the bookmark is the row "Jump to ... Actions", the press opened a patch
 * of paper that lay over the text. It unfolds its lines beneath the row, between the row and the page's own words, and the page
 * gives them their room (organic/useRowActions.js, the lines' place `below` in organic/SectionList.jsx).
 *
 * Held here, on a settlement of one's own, a made draft and a visitor's page: the lines' place; one group for the ear, named by the
 * press; hidden while folded; nothing of the lines over the page (organic/dossierRail.css); Escape and where the focus goes; a line
 * pressed folds them; the reader's place kept; each press counted once; and no line that deletes the settlement: that is the
 * Library's (the owner: "no there should be no delete settlement in the action").
 * What jsdom cannot see, the room itself and the page's width, is e2e/dossier-no-sideways.spec.js's.
 */
import React, { act } from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

const M = vi.hoisted(() => ({ sent: [] }));
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
vi.mock('../../src/lib/usage.js', async (importOriginal) => ({ ...(await importOriginal()), usedTool: (...a) => { M.sent.push(a); } }));

import { useStore } from '../../src/store/index.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { SectionHead } from '../../src/components/organic/Devices.jsx';

const ROOT = join(import.meta.dirname, '../..');
const TOWN = { name: 'Dunham', tier: 'town', population: 2400, config: {} };
const SAVE = { id: 'flow-save', name: 'Dunham', aiData: {} };
const Heads = () => <div className="lk-page">{['a', 'b', 'c', 'd', 'e'].map((k) => <section key={k}><SectionHead id={`flow-head-${k}`}>{`Head ${k}`}</SectionHead></section>)}</div>;

/** The page's scroll as this file sees it: where it stands, and where it was sent. */
const page = { y: 0, linesAt: null, to: [] };
let sheet = null;
beforeAll(() => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Object.defineProperty(window, 'scrollY', { configurable: true, get: () => page.y });
  window.scrollTo = (at) => { page.y = typeof at === 'object' ? at.top : 0; page.to.push(page.y); };
  window.HTMLElement.prototype.scrollIntoView = function () { if (this.classList.contains('lk-dr-row__menu') && page.linesAt !== null) page.y = page.linesAt; };
});
beforeEach(() => {
  M.sent = []; page.y = 0; page.linesAt = null; page.to = [];
  vi.stubEnv('VITE_PURCHASES_OPEN', 'true'); // so that the owner's page hands its lines (what waits for launch is not drawn)
  sheet = document.createElement('style');
  sheet.textContent = '.lk-dr { display: none; }'; // the desk's box does not stand: the row is the page's actions (under 80rem)
  document.head.appendChild(sheet);
  useStore.setState({ phase: 'draft', eventLog: [], aiSettlement: null, aiDailyLife: null, aiLoading: false, aiRegenerating: false, settlement: TOWN, activeSaveId: null,
    auth: { ...(useStore.getState().auth || {}), tier: 'premium' }, isElevated: () => false, canExport: () => true, canSave: () => true,
    dossierEntitlements: {}, savedSettlements: [], maxSaves: () => Infinity, refreshDossierEntitlement: vi.fn(), setAuthModalOpen: vi.fn(), setActiveSaveId: vi.fn() });
});
afterEach(() => { cleanup(); sheet.remove(); vi.unstubAllEnvs(); });

const session = vi.fn();
const PAGES = {
  'one\'s own settlement': () => <DossierRail name="Overview" names={null} settlement={TOWN} save={SAVE} canEdit
    handlers={{ onExport: vi.fn(), onEdit: vi.fn(), onPolishAi: vi.fn(), onRegenerateAi: vi.fn(), onShare: vi.fn(), onSessionMode: session }}><Heads /></DossierRail>,
  'a made draft': () => <DossierRail name="Overview" names={null} settlement={TOWN}
    draft={{ settlement: TOWN, canSave: true, isMobile: true, saveId: null, onSignIn: vi.fn(), onNavigate: vi.fn() }}><Heads /></DossierRail>,
  'a visitor\'s page': () => <DossierRail name="Overview" names={null} settlement={TOWN}
    visit={{ acts: [{ id: 'gv_copy', words: 'Share', onAction: vi.fn() }] }}><Heads /></DossierRail>,
};
async function draw(which) { let v; await act(async () => { v = render(PAGES[which]()); }); return v.container; }
const parts = (c) => {
  const press = c.querySelector('details.lk-dr-row__more > summary');
  return { press, fold: press.parentElement, row: c.querySelector('.lk-sl-jump'), lines: c.querySelector('.lk-dr-row__menu'), words: c.querySelector('.lk-sl-column') };
};
const tap = (el) => act(async () => { fireEvent.click(el); });

for (const which of Object.keys(PAGES)) {
  describe(which, () => {
    test('the lines stand between the row and the page\'s words, in no layer of the row; hidden while folded', async () => {
      const c = await draw(which);
      const { press, fold, row, lines, words } = parts(c);
      expect(press.textContent.trim()).toBe('Actions');
      expect([row.contains(press), row.contains(lines), fold.contains(lines)]).toEqual([true, false, false]);
      expect(row.nextElementSibling, 'right beneath the row').toBe(lines);
      expect(lines.nextElementSibling, 'and before the words').toBe(words);
      expect([fold.open, lines.hidden, press.getAttribute('aria-controls')]).toEqual([false, true, lines.id]);
      await tap(press);
      expect([fold.open, lines.hidden]).toEqual([true, false]);
      expect(screen.getByRole('group', { name: 'Actions' })).toBe(lines);
      expect(within(lines).getAllByRole('button').length, 'it holds its lines').toBeGreaterThan(0);
      await tap(press);
      expect([fold.open, lines.hidden]).toEqual([false, true]);
      expect(M.sent, 'each press counted once').toEqual([['bookmark', 'open', { part: 'actions' }], ['bookmark', 'close', { part: 'actions' }]]);
    });

    test('no line of it deletes the settlement: that stands in the Library', async () => {
      const c = await draw(which);
      await tap(parts(c).press);
      const words = within(parts(c).lines).getAllByRole('button').map((b) => b.textContent.trim());
      expect(words.length, 'anchored: its lines are read').toBeGreaterThan(0);
      expect(words.filter((w) => /delete/i.test(w))).toEqual([]);
    });
  });
}

describe('folding', () => {
  test('Escape among the lines or on the press folds them, the focus on the press; an Escape elsewhere is not theirs', async () => {
    const c = await draw('one\'s own settlement');
    const { press, lines } = parts(c);
    for (const from of [() => within(lines).getAllByRole('button')[0], () => press]) {
      await tap(press);
      from().focus();
      await act(async () => { fireEvent.keyDown(from(), { key: 'Escape' }); });
      expect(lines.hidden).toBe(true);
      expect(document.activeElement).toBe(press);
    }
    const field = document.body.appendChild(document.createElement('input'));
    try {
      await tap(press);
      field.focus();
      await act(async () => { fireEvent.keyDown(field, { key: 'Escape' }); });
      expect(lines.hidden, 'they stand').toBe(false);
      expect(document.activeElement).toBe(field);
    } finally { field.remove(); }
  });

  test('a line pressed does its act and folds them, the focus on the press', async () => {
    session.mockClear();
    const c = await draw('one\'s own settlement');
    const { press, lines } = parts(c);
    await tap(press);
    const line = within(lines).getByRole('button', { name: 'Session mode' });
    line.focus();
    await tap(line);
    expect(session).toHaveBeenCalledTimes(1);
    expect(lines.hidden).toBe(true);
    expect(document.activeElement).toBe(press);
  });
});

test('opened and shut by another road than its press, the lines follow it, and nothing is counted', async () => {
  const c = await draw('one\'s own settlement');
  const { fold, lines } = parts(c);
  for (const open of [true, false]) {
    await act(async () => { fold.open = open; await new Promise((r) => setTimeout(r, 20)); });
    expect([fold.open, lines.hidden]).toEqual([open, !open]);
  }
  expect(M.sent).toEqual([]);
});

describe('the reader\'s place', () => {
  test('unfolded from a row docked deep in the page, the page goes to the lines, and back when they fold', async () => {
    const c = await draw('one\'s own settlement');
    const { press } = parts(c);
    page.y = 1200; page.linesAt = 303;
    await tap(press);
    expect(page.y).toBe(303);
    await tap(press);
    expect(page.to).toEqual([1200]);
  });

  test('at the head of the tab, where the lines are in view, nothing moves', async () => {
    const c = await draw('one\'s own settlement');
    const { press } = parts(c);
    page.y = 260;
    await tap(press);
    await tap(press);
    expect([page.y, page.to]).toEqual([260, []]);
  });

  test('a reader who has read on keeps the words in view though the lines above them go', async () => {
    const c = await draw('one\'s own settlement');
    const { press, lines, row } = parts(c);
    page.y = 1200; page.linesAt = 303;
    await tap(press);
    page.y = 900; // read on: the lines, 240 px of them, have gone under the docked row, whose foot stands at 90
    lines.getBoundingClientRect = () => ({ top: -400, bottom: -160, height: 240 });
    row.getBoundingClientRect = () => ({ top: 40, bottom: 90, height: 50 });
    await tap(press);
    expect(page.to).toEqual([660]);
  });
});

test('the sheet lays the lines on the page: no layer, no place of their own, no ground, no frame', () => {
  const css = readFileSync(join(ROOT, 'src/components/organic/dossierRail.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter(([, sel]) => /\.lk-dr-row__menu\s*$/.test(sel.trim()));
  expect(rules.length, 'anchored: the sheet has them').toBeGreaterThan(1);
  expect(rules.filter(([, , body]) => /(^|[;\s])(position|z-index|inset|top|right|bottom|left|background|background-color|border|box-shadow|width|max-height|overflow)\s*:/.test(body)).map(([, sel, body]) => `${sel.trim()} {${body}}`)).toEqual([]);
});
