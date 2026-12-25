/** @vitest-environment jsdom */
/**
 * dossierActionsInTheFlow.test.jsx: THE DOSSIER'S "JUMP TO" AND "ACTIONS" ON A PHONE AND A TABLET UNFOLD IN THE PAGE (2026-12-24, by
 * the owner's "The problem with action is that it creates a box"). Where the bookmark is the row "Jump to", "Actions", the press opened a patch
 * of paper that lay over the text. It unfolds its lines beneath the row, between the row and the page's own words, and the page
 * gives them their room (organic/useRowActions.js, the lines' place `below` in organic/SectionList.jsx).
 *
 * Held here, on a settlement of one's own, a made draft and a visitor's page: the lines' place; one group for the ear, named by the
 * press; hidden while folded; nothing of the lines over the page (organic/dossierRail.css); Escape and where the focus goes; a line
 * pressed folds them; the reader's place kept; each press counted once; and no line that deletes the settlement: that is the
 * Library's (the owner: "no there should be no delete settlement in the action").
 * And of "Jump to" (the owner's words of 2026-12-25: "bring the jump to dropdown (on the same row as action) for each page in the
 * dossier"): it stands before "Actions" on each of these pages; it lists "Pages" and then the page's sections in page order; of the two
 * presses one is open at a time; a pick folds the list and leads where the desk's bookmark leads; Escape folds it; folded, no list is drawn.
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
  const press = c.querySelector('details.lk-dr-row__more[data-part="actions"] > summary');
  return { press, fold: press.parentElement, row: c.querySelector('.lk-sl-jump'), lines: c.querySelector('.lk-dr-row__menu[aria-label="Actions"]'), words: c.querySelector('.lk-sl-column') };
};
/** "Jump to" of the row, what it unfolds, and its entries as drawn now. */
const jumpOf = (c) => {
  const press = c.querySelector('details.lk-dr-row__more[data-part="sections"] > summary');
  const menu = c.querySelector('.lk-dr-row__menu[aria-label="Jump to"]');
  return { press, fold: press.parentElement, menu, links: () => [...menu.querySelectorAll('nav > ol.lk-dr-row__list > li > a')] };
};
const read = (links) => links.map((a) => [a.getAttribute('href'), a.textContent, a.getAttribute('aria-current')]);
const tap = (el) => act(async () => { fireEvent.click(el); });

for (const which of Object.keys(PAGES)) {
  describe(which, () => {
    test('the lines stand between the row and the page\'s words, in no layer of the row; hidden while folded', async () => {
      const c = await draw(which);
      const { press, fold, row, lines, words } = parts(c);
      expect(press.textContent.trim()).toBe('Actions');
      expect([row.contains(press), row.contains(lines), fold.contains(lines)]).toEqual([true, false, false]);
      expect(row.nextElementSibling, 'beneath the row, after what "Jump to" unfolds').toBe(jumpOf(c).menu);
      expect(jumpOf(c).menu.nextElementSibling).toBe(lines);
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

    test('"Jump to" stands before "Actions", and folded it draws no list', async () => {
      const c = await draw(which);
      const { press, fold, menu } = jumpOf(c);
      expect([...parts(c).row.children].map((el) => [el.getAttribute('data-part'), el.querySelector(':scope > summary').textContent])).toEqual([['sections', 'Jump to'], ['actions', 'Actions']]);
      expect([fold.open, menu.hidden, menu.childNodes.length, press.getAttribute('aria-controls')]).toEqual([false, true, 0, menu.id]);
      expect(c.querySelectorAll('.lk-dr-row__list')).toHaveLength(0);
    });

    test('"Jump to" lists "Pages" and then the page\'s sections in page order, as the desk\'s bookmark does; folded, the list is gone', async () => {
      const c = await draw(which);
      const { press, menu, links } = jumpOf(c);
      await tap(press);
      expect(screen.getByRole('group', { name: 'Jump to' })).toBe(menu);
      expect(read(links())).toEqual([['#top', 'Pages', null], ...['a', 'b', 'c', 'd', 'e'].map((k, i) => [`#flow-head-${k}`, `Head ${k}`, i === 0 ? 'location' : null])]);
      expect(read(links()), 'the desk\'s own entries').toEqual(read([...c.querySelectorAll('.lk-dr nav.lk-sl-list a')]));
      expect(menu.querySelector('.lk-sl-list'), 'and not the desk\'s list itself').toBeNull();
      await tap(press);
      expect([menu.hidden, links().length]).toEqual([true, 0]);
      expect(M.sent, 'each press counted once').toEqual([['bookmark', 'open', { part: 'sections' }], ['bookmark', 'close', { part: 'sections' }]]);
    });

    test('of the two presses one is open at a time: opening one folds the other', async () => {
      const c = await draw(which);
      const [acts, jump] = [parts(c), jumpOf(c)];
      const state = () => [jump.fold.open, !jump.menu.hidden, acts.fold.open, !acts.lines.hidden];
      await tap(jump.press);
      expect(state()).toEqual([true, true, false, false]);
      await tap(acts.press);
      expect(state()).toEqual([false, false, true, true]);
      await tap(jump.press);
      expect(state()).toEqual([true, true, false, false]);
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

describe('"Jump to": a pick, and Escape', () => {
  /** An entry pressed as the keyboard presses it: the focus on it first. */
  const pick = (a) => act(async () => { a.focus(); a.click(); await new Promise((r) => setTimeout(r, 5)); });
  afterEach(() => { window.location.hash = ''; });

  test('a press on a section folds the list, goes to that section and leaves the focus where the desk\'s bookmark leaves it', async () => {
    const c = await draw('one\'s own settlement');
    const { press, menu, links } = jumpOf(c);
    const head = c.querySelector('#flow-head-d');
    sheet.disabled = true; // the desk: its box stands
    await pick(c.querySelector('.lk-dr nav.lk-sl-list a[href="#flow-head-d"]'));
    expect([window.location.hash, document.activeElement], 'the desk\'s bookmark').toEqual(['#flow-head-d', head]);
    sheet.disabled = false;
    document.activeElement.blur(); window.location.hash = '';
    await tap(press);
    M.sent = [];
    await pick(links().find((a) => a.textContent === 'Head d'));
    expect([menu.hidden, links().length], 'the list folded').toEqual([true, 0]);
    expect([window.location.hash, document.activeElement], 'the row\'s').toEqual(['#flow-head-d', head]);
    expect(M.sent).toEqual([['bookmark', 'section']]);
    await tap(press);
    expect(read(links()).filter(([, , current]) => current), 'the section gone to is the current one').toEqual([['#flow-head-d', 'Head d', 'location']]);
  });

  test('from a row docked deep in the page the reader is brought back to their words before the pick is gone to', async () => {
    const c = await draw('one\'s own settlement');
    page.y = 1200; page.linesAt = 303;
    await tap(jumpOf(c).press);
    expect(page.y, 'the page went to the list').toBe(303);
    await pick(jumpOf(c).links().at(-1));
    expect(page.to).toEqual([1200]);
  });

  test('a visitor\'s page with a part below the page lists it last', async () => {
    let v;
    await act(async () => { v = render(<DossierRail name="Overview" names={null} settlement={TOWN} visit={{ acts: [], tail: { href: '#flow-tail', words: 'Comments' } }}><Heads /></DossierRail>); });
    expect([...v.container.querySelector('.lk-sl-jump').children].map((el) => el.textContent), 'with no action, "Jump to" alone').toEqual(['Jump to']);
    await tap(jumpOf(v.container).press);
    expect(jumpOf(v.container).links().map((a) => a.textContent)).toEqual(['Pages', 'Head a', 'Head b', 'Head c', 'Head d', 'Head e', 'Comments']);
  });

  test('Escape among the entries or on the press folds it, the focus on the press', async () => {
    const c = await draw('one\'s own settlement');
    const { press, menu, links } = jumpOf(c);
    for (const from of [() => links()[2], () => press]) {
      await tap(press);
      from().focus();
      await act(async () => { fireEvent.keyDown(from(), { key: 'Escape' }); });
      expect([menu.hidden, links().length]).toEqual([true, 0]);
      expect(document.activeElement).toBe(press);
    }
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

test('a question asked while "Jump to" stands open, deep in the page: the question stands in its place, and folded it brings the reader back to their words', async () => {
  const ask = { title: 'Leave this page?', body: 'Your changes are not saved and will be lost.', cancelLabel: 'Keep editing', confirmLabel: 'Discard', onCancel: vi.fn(), onConfirm: vi.fn() };
  const host = (asking) => <DossierRail name="Overview" names={null} settlement={TOWN} visit={{ acts: [{ id: 'gv_copy', words: 'Share', onAction: vi.fn(), ...(asking ? { ask } : null) }] }}><Heads /></DossierRail>;
  let v;
  await act(async () => { v = render(host(false)); });
  const c = v.container;
  page.y = 1200; page.linesAt = 303;
  await tap(jumpOf(c).press);
  expect(page.y, 'the page went to the list').toBe(303);
  await act(async () => { v.rerender(host(true)); });
  expect([jumpOf(c).menu.hidden, parts(c).lines.hidden]).toEqual([true, false]);
  expect(parts(c).lines.textContent, 'the question stands under the row').toContain('Leave this page?');
  expect(page.y, 'the page stands at the question').toBe(303);
  await tap(parts(c).press);
  expect(page.y, 'the reader\'s words, not the head of the page').toBe(1200);
});

test('both opened at once by a script, one stands: "Actions", the later of the two, its lines with it', async () => {
  const c = await draw('one\'s own settlement');
  const [acts, jump] = [parts(c), jumpOf(c)];
  await act(async () => { jump.fold.open = true; acts.fold.open = true; await new Promise((r) => setTimeout(r, 40)); });
  expect([jump.fold.open, jump.menu.hidden, acts.fold.open, acts.lines.hidden]).toEqual([false, true, true, false]);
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
