/** @vitest-environment jsdom */
/**
 * libraryLinePresses.test.jsx: THE PRESSES OF A SETTLEMENT'S LINE IN THE LIBRARY (the owner, 2026-12-24: "The problem with action is
 * that it creates a box. Also delete should be a button"; "change action to visit and that should be the link to visit that
 * settlements dossier"; "actually both delete buttons should be red").
 *
 * RE-AIMED: this file held that a line's "Actions" control was drawn only where its menu held a line (libraryCardEmptyMenu). The
 * menu is gone, whole, and what it held stands on the line. Held here, for every kind of settlement and at both faces: which presses
 * the line draws and in which order, so that none is drawn for an act that is not there; that "Visit" opens the dossier exactly as
 * the name does; that "Delete" is the red blot, says whether its question is open, and gets the focus back after "Keep"; that a
 * line draws no menu and no "Actions". What each switch closes is held in tests/ui/bookmarkLinesSwitch.test.jsx.
 */
import React, { useState } from 'react';
import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest';
import { render, cleanup, screen, fireEvent, within } from '@testing-library/react';

const M = vi.hoisted(() => ({ canonize: false, width: 1440 }));
vi.mock('../../src/config/bookmarkLines.js', () => ({
  get CANONIZE_LINE_SHOWN() { return M.canonize; }, FULL_EDITOR_LINE_SHOWN: false, NEW_CAMPAIGN_SHOWN: false,
}));
// as the hook reads it: is the window narrower than the width asked for (640 where none is named)
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: (at = 640) => M.width < at, getIsMobile: () => M.width < 640 }));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), launchControlsShown: () => true })); // the frozen line's "Export PDF" drawn
import { useStore } from '../../src/store/index.js';
import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import Button from '../../src/components/primitives/Button.jsx';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';

beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
afterEach(() => { cleanup(); M.canonize = false; M.width = 1440; });

const DESK = 1440;
const TABLET = 820;
const PHONE = 390;
const save = (over = {}) => ({ id: 's-1', name: 'Greenhollow', tier: 'town', timestamp: Date.now(), campaignState: { phase: 'draft' },
  settlement: { economicState: { prosperity: 'Comfortable' }, config: { monsterThreat: 'safe', tradeRouteAccess: 'road' },
    powerStructure: { factions: [{ faction: 'Council', power: 100 }] } }, ...over });
const DRAFT = save();
const CANON = save({ campaignState: { phase: 'canon' } });
const FROZEN = save({ access_state: 'inactive_plan' });
const base = () => ({ allModifiers: new Map(), onView: vi.fn(), deleteId: null, setDeleteId: vi.fn(), deleteConfirmed: vi.fn(),
  removeFromCampaign: vi.fn(), currentCampaignId: null, onCanonize: vi.fn(), onReactivate: vi.fn(), canReactivate: true });
const line = (s, props = {}) => {
  const all = { ...base(), ...props };
  render(<table><tbody><SettlementCard s={s} {...all} /></tbody></table>);
  return all;
};
/** The ink a press is blotted with, and the ink the site's own press of a kind has: what tells the red one from the sepia ones. */
const inkOf = (b) => b.style.getPropertyValue('--blot-ink');
const kindInk = (variant) => {
  const { container, unmount } = render(<Button variant={variant}>word</Button>);
  const ink = inkOf(container.querySelector('button'));
  unmount();
  return ink;
};
const presses = () => [...document.querySelectorAll('[data-card-actions] button')].map((b) => b.textContent.replace('Available at launch', '').trim());

describe('which presses a line draws', () => {
  const KINDS = [
    ['a settlement in no campaign', DRAFT, {}, { desk: ['Visit', 'Delete'], phone: ['Visit', 'Delete'] }],
    ['one that is canon', CANON, {}, { desk: ['Visit', 'Delete'], phone: ['Visit', 'Delete'] }],
    ['one in a campaign\'s folder', DRAFT, { currentCampaignId: 'c1' }, { desk: ['Remove from campaign', 'Visit', 'Delete'], phone: ['Visit', 'Delete'] }],
    ['a frozen one', FROZEN, {}, { desk: ['Reactivate', 'Export PDF', 'Delete'], phone: ['Reactivate', 'Export PDF', 'Delete'] }],
    ['a frozen one in a campaign\'s folder', FROZEN, { currentCampaignId: 'c1' }, { desk: ['Reactivate', 'Export PDF', 'Delete'], phone: ['Reactivate', 'Export PDF', 'Delete'] }],
  ];
  for (const [name, s, props, drawn] of KINDS) {
    for (const [face, width] of [['desk', DESK], ['desk', TABLET], ['phone', PHONE]]) {
      it(`${name}, at ${width}`, () => {
        M.width = width;
        line(s, props);
        expect(presses()).toEqual(drawn[face]);
        expect(screen.queryByRole('menu')).toBeNull();
        expect(screen.queryByRole('button', { name: /^Actions/ })).toBeNull();
      });
    }
  }

  it('with the canon\'s switch open, a canon town\'s fourth press stands with the others and none at a phone\'s width', () => {
    M.canonize = true;
    line(CANON, { currentCampaignId: 'c1' });
    expect(presses()).toEqual(['Record its destruction', 'Remove from campaign', 'Visit', 'Delete']);
    cleanup(); M.width = PHONE;
    line(CANON, { currentCampaignId: 'c1' });
    expect(presses()).toEqual(['Visit', 'Delete']);
  });

  it('"Remove from campaign" takes this settlement out of this campaign, and names it to the ear', () => {
    const p = line(DRAFT, { currentCampaignId: 'c1' });
    fireEvent.click(screen.getByRole('button', { name: 'Remove from campaign: Greenhollow' }));
    expect(p.removeFromCampaign.mock.calls).toEqual([['c1', 's-1']]);
  });
});

describe('"Visit" opens the dossier exactly as the name does', () => {
  for (const width of [DESK, PHONE]) {
    it(`at ${width}: the same act with the same settlement, from "Visit", from the name and from the line itself; once a press`, () => {
      M.width = width;
      const p = line(DRAFT);
      const visit = screen.getAllByRole('button', { name: 'Visit Greenhollow' })[1];
      expect(visit.textContent.trim()).toBe('Visit');
      expect(inkOf(visit), 'the sepia press').toBe(kindInk('secondary'));
      fireEvent.click(visit);
      fireEvent.click(screen.getAllByRole('button', { name: 'Visit Greenhollow' })[0]);
      fireEvent.click(screen.getByTestId('settlement-card'));
      expect(p.onView.mock.calls).toEqual([[DRAFT], [DRAFT], [DRAFT]]);
    });
  }

  it('a frozen settlement does not open: no "Visit", its name is no link, and the line itself opens nothing', () => {
    const p = line(FROZEN);
    expect(screen.queryByRole('button', { name: /^(Visit|Open) / })).toBeNull();
    fireEvent.click(screen.getByTestId('settlement-card'));
    fireEvent.click(screen.getByText('Greenhollow'));
    expect(p.onView).toHaveBeenCalledTimes(0);
  });
});

describe('"Delete" is the red press of the line, and its question unfolds beneath it', () => {
  /** The line with the Library's own state of whose question is open. */
  function Line({ s, onDeleted }) {
    const [deleteId, setDeleteId] = useState(null);
    return <table><tbody><SettlementCard s={s} {...base()} deleteId={deleteId} setDeleteId={setDeleteId} deleteConfirmed={onDeleted} /></tbody></table>;
  }
  for (const [name, s] of [['a settlement', DRAFT], ['a frozen one', FROZEN]]) {
    it(`${name}: red on the line and in the question; "Keep" folds it and gives the focus back; "Delete" deletes`, () => {
      const onDeleted = vi.fn();
      const [red, sepia] = [kindInk('danger'), kindInk('secondary')];
      expect(red === sepia || !red, 'anchored: the two kinds are told apart').toBe(false);
      render(<Line s={s} onDeleted={onDeleted} />);
      const press = screen.getByRole('button', { name: 'Delete Greenhollow' });
      expect(inkOf(press)).toBe(red);
      expect(press.getAttribute('aria-expanded')).toBe('false');
      expect(press.hasAttribute('aria-pressed'), 'no choice of a set').toBe(false);
      expect(press.hasAttribute('data-asked')).toBe(false);
      fireEvent.click(press);
      expect(onDeleted, 'the press only asks').toHaveBeenCalledTimes(0);
      expect(press.getAttribute('aria-expanded')).toBe('true');
      expect(press.hasAttribute('data-asked'), 'a deeper step of its red while it asks').toBe(true);
      const question = document.getElementById(press.getAttribute('aria-controls'));
      expect(question.textContent).toContain('Delete “Greenhollow”?');
      expect(press.closest('tr').nextElementSibling.contains(question), 'right under the line, in the page\'s flow').toBe(true);
      const yes = within(question).getByRole('button', { name: 'Delete' });
      const keep = within(question).getByRole('button', { name: 'Keep' });
      expect([inkOf(yes), inkOf(keep)]).toEqual([red, sepia]);
      keep.focus();
      fireEvent.click(keep);
      expect(press.getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(press);
      fireEvent.click(press);
      fireEvent.click(press);
      expect(press.getAttribute('aria-expanded'), 'a second press folds it').toBe('false');
      fireEvent.click(press);
      fireEvent.click(within(document.getElementById(press.getAttribute('aria-controls'))).getByRole('button', { name: 'Delete' }));
      expect(onDeleted).toHaveBeenCalledTimes(1);
    });
  }
});
