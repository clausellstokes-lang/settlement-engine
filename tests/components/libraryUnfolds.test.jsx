/** @vitest-environment jsdom */
/**
 * libraryUnfolds.test.jsx: WHAT A PRESS OF THE LIBRARY UNFOLDS LIES ON THE PAPER (the owner, 2026-12-24: "The problem with action
 * is that it creates a box"). "Add to campaign" in the Select bar and "Books and export" at the head of a campaign's folder opened a
 * framed menu over the page; each unfolds a row of the site's own presses right beneath it, in the page's flow.
 *
 * Held here, for both: no menu and no layer; the press says whether its row stands and names it; a second press or Escape folds it,
 * and Escape gives the focus back to the press; an Escape pressed elsewhere on the page is not theirs; the row has no ground, no
 * frame and no place of its own over the page (styles/librarySheet.css); no file of the Library draws a menu.
 */
import React from 'react';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

const M = vi.hoisted(() => ({ narrow: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => M.narrow, getIsMobile: () => M.narrow }));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true, launchControlsShown: () => true })); // the exports as they stand from launch on
const made = vi.hoisted(() => ({ world: vi.fn(), pdf: vi.fn() }));
vi.mock('../../src/utils/generateWorldBook.js', () => ({ generateWorldBook: made.world, default: made.world }));
vi.mock('../../src/utils/generateCampaignPDF.js', () => ({ generateCampaignPDF: made.pdf, default: made.pdf }));

import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import BulkActionBar from '../../src/components/settlements/BulkActionBar.jsx';
import { CampaignFolder } from '../../src/components/settlements/CampaignFolder.jsx';

const ROOT = join(import.meta.dirname, '../..');
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');
beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
afterEach(() => { cleanup(); M.narrow = false; vi.clearAllMocks(); });

const REALMS = [{ id: 'c1', name: 'Zq Reach' }, { id: 'c2', name: 'Zq Marches' }];
const bulk = () => ({ selectedIds: new Set(['a', 'b']), addToCampaignBulk: vi.fn(), canonizeBulk: vi.fn(), exportBulk: vi.fn(),
  setDeleteConfirm: vi.fn(), clear: vi.fn(), confirmDelete: vi.fn(), deleteConfirm: false, exportError: null });
const town = (id, name) => ({ id, name, tier: 'town', settlement: { id, name, tier: 'town', npcs: [], factions: [], neighbourNetwork: [] } });
const folder = (settlements) => render(<CampaignFolder campaign={{ id: 'c1', name: 'Zq Realm', accessState: 'active', collapsed: true, settlementIds: [] }} settlements={settlements}
  allModifiers={new Map()} canManageCampaigns removeFromCampaign={() => {}} onViewSettlement={() => {}} toggleCollapsed={() => {}} />);

/** The two of them: how each is drawn, its press, and the words of what it unfolds. */
const UNFOLDS = {
  '"Add to campaign" in the Select bar': {
    draw: () => render(<BulkActionBar bulk={bulk()} campaigns={REALMS} canManageCampaigns />),
    press: () => screen.getByRole('button', { name: /^Add to campaign/ }),
    row: () => screen.queryByRole('group', { name: 'Campaigns' }),
    holds: ['Zq Marches', 'Zq Reach'],
  },
  '"Books and export" in a campaign\'s folder': {
    draw: () => folder([town('a', 'Zq Ash')]),
    press: () => screen.getByRole('button', { name: /^Books and export/ }),
    row: () => screen.queryByRole('group', { name: 'Books and export' }),
    holds: ['Campaign PDF', 'Player book', 'World book'],
  },
};

for (const [name, u] of Object.entries(UNFOLDS)) {
  describe(name, () => {
    test('unfolds a row of presses A to Z in the page\'s flow, right beneath; no menu, no layer; a second press folds it', () => {
      const { container } = u.draw();
      const press = u.press();
      expect(u.row()).toBeNull();
      expect([press.getAttribute('aria-expanded'), press.hasAttribute('aria-controls'), press.hasAttribute('aria-haspopup'), press.hasAttribute('aria-pressed')]).toEqual(['false', false, false, false]);
      expect(press.textContent).toContain('▴');
      fireEvent.click(press);
      expect(press.getAttribute('aria-expanded')).toBe('true');
      expect(press.textContent).toContain('▾');
      const row = u.row();
      expect(document.getElementById(press.getAttribute('aria-controls'))).toBe(row);
      expect(within(row).getAllByRole('button').map((b) => b.textContent.trim())).toEqual(u.holds);
      expect(container.contains(row), 'in the page, not in a layer of the document').toBe(true);
      expect(press.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING, 'after the press').toBeTruthy();
      expect(container.querySelector('[role="menu"], [role="menuitem"], [role="dialog"]')).toBeNull();
      for (const p of ['position', 'zIndex', 'border', 'background', 'boxShadow']) expect(row.style[p], p).toBe('');
      fireEvent.click(press);
      expect(u.row()).toBeNull();
      expect(press.getAttribute('aria-expanded')).toBe('false');
    });

    test('Escape on the press or in the row folds it and the focus goes to the press; an Escape elsewhere is not its own', () => {
      u.draw();
      const press = u.press();
      for (const from of [() => press, () => within(u.row()).getAllByRole('button')[0]]) {
        fireEvent.click(press);
        from().focus();
        fireEvent.keyDown(from(), { key: 'Escape' });
        expect(u.row()).toBeNull();
        expect(document.activeElement).toBe(press);
      }
      const outside = document.body.appendChild(document.createElement('input'));
      try {
        fireEvent.click(press);
        outside.focus();
        fireEvent.keyDown(outside, { key: 'Escape' });
        expect(u.row(), 'still stands').toBeTruthy();
        expect(document.activeElement).toBe(outside);
      } finally { outside.remove(); }
    });
  });
}

describe('what the rows do', () => {
  test('a campaign pressed takes the chosen settlements, and the row folds', () => {
    const b = bulk();
    render(<BulkActionBar bulk={b} campaigns={REALMS} canManageCampaigns />);
    fireEvent.click(screen.getByRole('button', { name: /^Add to campaign/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Zq Marches' }));
    expect(b.addToCampaignBulk.mock.calls).toEqual([['c2']]);
    expect(screen.queryByRole('group', { name: 'Campaigns' })).toBeNull();
  });

  test('with none chosen the press is inert, and a row that stood goes', () => {
    const { rerender } = render(<BulkActionBar bulk={bulk()} campaigns={REALMS} canManageCampaigns />);
    fireEvent.click(screen.getByRole('button', { name: /^Add to campaign/ }));
    rerender(<BulkActionBar bulk={{ ...bulk(), selectedIds: new Set() }} campaigns={REALMS} canManageCampaigns />);
    expect(screen.queryByRole('group', { name: 'Campaigns' })).toBeNull();
    const press = screen.getByRole('button', { name: /^Add to campaign/ });
    expect([press.disabled, press.getAttribute('aria-expanded')]).toEqual([true, 'false']);
  });

  test('each book says beneath itself what it is, and is described by it; on a campaign with no settlement none can be made', () => {
    folder([town('a', 'Zq Ash')]);
    fireEvent.click(screen.getByRole('button', { name: /^Books and export/ }));
    const said = (name) => document.getElementById(screen.getByRole('button', { name }).getAttribute('aria-describedby')).textContent;
    expect(['Campaign PDF', 'Player book', 'World book'].map(said)).toEqual(['a short overview, for the DM', 'for the players', 'a page for each settlement, for the DM']);
    cleanup();
    folder([]);
    fireEvent.click(screen.getByRole('button', { name: /^Books and export/ }));
    expect(['Campaign PDF', 'Player book', 'World book'].map((name) => screen.getByRole('button', { name }).disabled)).toEqual([true, true, true]);
  });
});

describe('the paper', () => {
  test('the sheet gives what unfolds no ground, no frame, no shadow and no place over the page', () => {
    const css = read('src/styles/librarySheet.css').replace(/\/\*[\s\S]*?\*\//g, '');
    const rules = [...css.matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter(([, sel]) => sel.includes('.lib-unfold') || sel.includes('.lib-bulk'));
    expect(rules.length, 'anchored: the sheet has them').toBeGreaterThan(5);
    expect(rules.filter(([, , body]) => /(^|[;\s])(background|border|box-shadow|position|z-index)\s*:/.test(body)).map(([, sel]) => sel.trim())).toEqual([]);
  });

  test('no file of the Library draws a menu', () => {
    const files = ['src/components/SettlementsPanel.jsx', 'src/components/library/LibraryToolbar.jsx',
      ...readdirSync(join(ROOT, 'src/components/settlements')).filter((f) => f.endsWith('.jsx')).map((f) => `src/components/settlements/${f}`)];
    expect(files.length).toBeGreaterThan(15);
    const code = (f) => read(f).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
    expect(files.filter((f) => /role=["'{]+menu|aria-haspopup/.test(code(f)))).toEqual([]);
  });
});
