/** @vitest-environment jsdom */
/**
 * bookmarkLinesSwitch.test.jsx: THE BOOKMARK'S TWO SWITCHES (EDIT PAGE 6, unit (A); config/bookmarkLines.js; the owner's words of
 * about 04:49 UTC on 2026-12-19, ordered by the twenty-third chair at 04:58 UTC). One case a switch, each holding both branches:
 * CLOSED, the line is drawn nowhere in the bookmark's box nor in its docked row; OPENED, it is drawn as before, to the letter.
 * (A1) "Canonize for Campaign" (`detail.canonizeCta`). (A2) the paid editor's line "Full editor", for an account that may use the
 * paid editor and for one that may not, while "Stop Editing" is drawn whenever the paid editor's mode is on.
 * The file's third switch, the Library's "New campaign", and every sentence that follows it: tests/ui/newCampaignSwitch.test.jsx.
 */
import React from 'react';
import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
const BL = vi.hoisted(() => ({ canonize: false, fullEditor: false }));
vi.mock('../../src/config/bookmarkLines.js', async (original) => ({
  exportLineShown: (await original()).exportLineShown, // the export's line keeps its own rule: launch alone brings it
  get CANONIZE_LINE_SHOWN() { return BL.canonize; }, get FULL_EDITOR_LINE_SHOWN() { return BL.fullEditor; }, NEW_CAMPAIGN_SHOWN: false,
}));
import { useStore } from '../../src/store/index.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { editModeActs } from '../../src/components/organic/editModeVerbs.jsx';
import * as SWITCHES from '../../src/config/bookmarkLines.js';
import { t } from '../../src/copy/index.js';
import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import BulkActionBar from '../../src/components/settlements/BulkActionBar.jsx';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';

beforeAll(async () => {
  await preloadCampaignRuntimeForStore(useStore); // the card reads the campaign runtime while it renders, as behind its route's gate
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); BL.canonize = false; BL.fullEditor = false; });

const PLACES = ['.lk-dr__actions', '.lk-dr-row__menu'];
const CANONIZE = t('detail.canonizeCta');

/** The maker's own saved draft, a town that is not canon: the handlers the hero hands, the kit's owner. */
function rail({ canEdit }) {
  useStore.setState({ phase: 'draft' });
  const handlers = { onCanonize: vi.fn(), onEdit: vi.fn() };
  const { container } = render(
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: true }}>
      <DossierRail name="History" settlement={{ name: 'Quillmere' }} save={{ id: 's1' }} handlers={handlers} canEdit={canEdit}>
        <p>page</p>
      </DossierRail>
    </EditKitContext.Provider>);
  return Object.fromEntries(PLACES.map((p) => [p, [...container.querySelectorAll(`${p} .lk-act__words`)].map((w) => w.textContent)]));
}

describe('the bookmark\'s two switches', () => {
  it('both are closed in the code as it ships, and so is the Library\'s', async () => {
    const real = await vi.importActual('../../src/config/bookmarkLines.js');
    const { exportLineShown, ...switches } = real;
    expect(switches).toEqual({ CANONIZE_LINE_SHOWN: false, FULL_EDITOR_LINE_SHOWN: false, NEW_CAMPAIGN_SHOWN: false });
    // the export's line is no switch of its own: launch alone brings it (the owner's order of 2026-12-25)
    expect(exportLineShown()).toBe(false);
    vi.stubEnv('VITE_PURCHASES_OPEN', 'true'); expect(exportLineShown()).toBe(true); vi.unstubAllEnvs();
    expect(Object.keys(SWITCHES).sort()).toEqual(['CANONIZE_LINE_SHOWN', 'FULL_EDITOR_LINE_SHOWN', 'NEW_CAMPAIGN_SHOWN', 'exportLineShown']);
  });

  it('(A1) "Canonize for Campaign": closed, drawn in neither the box nor the docked row; opened, drawn first in both, as before', () => {
    for (const canEdit of [true]) {
      // RE-AIMED (EDIT TABS 6, unit (b); the chair's word of 11:44 UTC on 2026-12-19, (vii)): "Edit" left the bookmark everywhere; the paid editor's line is opened in this
      // case so that the bookmark holds a line to read (it stood beside "Edit" before)
      BL.fullEditor = true;
      const closed = rail({ canEdit });
      for (const p of PLACES) {
        expect(closed[p].length, `${p}: anchored, the lines are read`).toBeGreaterThan(0);
        expect(closed[p], `${p}: closed`).not.toContain(CANONIZE); // anchored: the same lines are found read on the line above
        expect(closed[p], `${p}: "Edit" gone (RE-AIMED, unit (b))`).not.toContain('Edit'); // anchored: the same lines are found read above
      }
      cleanup();
      BL.canonize = true;
      const opened = rail({ canEdit });
      for (const p of PLACES) {
        expect(opened[p][0], `${p}: opened, the first line`).toBe(CANONIZE);
        expect(opened[p].slice(1), `${p}: nothing else moves`).toEqual(closed[p]);
      }
    }
  });

  it('(A2) "Full editor": closed, drawn for no one in the box, the docked row or edit mode\'s lines; opened, drawn after "Edit", as before; "Stop Editing" always', () => {
    // an account that may use the paid editor; one that may not, before launch (where unit (k) hides the locked line already) and after
    for (const [canEdit, purchases] of [[true, false], [false, false], [false, true]]) {
      vi.stubEnv('VITE_PURCHASES_OPEN', purchases ? 'true' : 'false');
      const today = canEdit || purchases;
      BL.fullEditor = false;
      const closed = rail({ canEdit });
      for (const p of PLACES) {
        // RE-AIMED (EDIT TABS 6, unit (b); the chair's word of 11:44 UTC on 2026-12-19, (vii)): "Edit" left the bookmark everywhere
        expect(closed[p], `${p}: "Edit" gone, may edit ${canEdit}`).not.toContain('Edit'); // anchored: the same rail() reads "Full editor" opened below; a closed rail with no line at all is a pass
        expect(closed[p], `${p}: closed, may edit ${canEdit}, purchases ${purchases}`).not.toContain('Full editor'); // anchored: the same rail() reads "Full editor" opened below; a closed rail with no line at all is a pass
      }
      cleanup();
      BL.fullEditor = true;
      const opened = rail({ canEdit });
      for (const p of PLACES) {
        // RE-AIMED (EDIT TABS 6, unit (b); the chair's word of 11:44 UTC on 2026-12-19, (vii)): "Edit" left the bookmark everywhere: "Full editor" drawn where it is drawn, as before
        expect(opened[p].includes('Full editor'), `${p}: opened, as today, may edit ${canEdit}, purchases ${purchases}`).toBe(today);
        expect(opened[p].filter((w) => w !== 'Full editor'), `${p}: nothing else moves`).toEqual(closed[p]);
      }
      cleanup();
      vi.unstubAllEnvs();
    }
    // EDIT MODE'S OWN LINES (organic/editModeVerbs.jsx): the paid editor's mode on
    const v = (o) => ({ settlement: { name: 'Dunham' }, saveId: 's1', canEdit: true, purchasesAreOpen: false, toggleEditMode: vi.fn(),
      setPurchaseModalOpen: vi.fn(), narrated: false, sessionModeEnabled: false, exportAllowed: true, ...o });
    const words = (acts) => acts.map((a) => a.words ?? a.id);
    for (const open of [false, true]) {
      BL.fullEditor = open;
      expect(words(editModeActs(v(), []))[0], `"Stop Editing" first, switch ${open}`).toBe('Stop editing');
      const locked = words(editModeActs(v({ canEdit: false }), []));
      expect(locked.includes('Full editor'), `may not edit, switch ${open}`).toBe(open);
      expect(locked.filter((w) => w !== 'Full editor'), 'nothing else moves').toEqual(['edit-phase', 'Export dossier']);
    }
  });

  it('"Export dossier" (the owner\'s order of 2026-12-25): on no bookmark before launch, the staff\'s included, reading or in Edit mode; at launch it is back', () => {
    const was = useStore.getState();
    const edit = { settlement: { name: 'Dunham' }, saveId: 's1', canEdit: true, purchasesAreOpen: true, toggleEditMode: vi.fn(), setPurchaseModalOpen: vi.fn(), narrated: false, sessionModeEnabled: false, exportAllowed: true, exportStaff: true };
    const lines = (editMode, handlers = { onEdit: vi.fn(), onExport: vi.fn(), onOpenExportSheet: vi.fn() }) => {
      const { container } = render(
        <EditKitContext.Provider value={{ ...INERT_KIT, owner: true }}>
          <DossierRail name="History" settlement={{ name: 'Quillmere' }} save={{ id: 's1' }} handlers={handlers} canEdit editMode={editMode} editVerbs={editMode ? edit : undefined}><p>page</p></DossierRail>
        </EditKitContext.Provider>);
      const out = Object.fromEntries(PLACES.map((p) => [p, [...container.querySelectorAll(`${p} .lk-act__words`)].map((w) => w.textContent)]));
      cleanup();
      return out;
    };
    try {
      for (const staff of [false, true]) for (const editMode of [false, true]) for (const open of [false, true]) {
        useStore.setState({ phase: 'draft', isElevated: () => staff, canExport: () => true, isSettlementClockBound: () => false });
        vi.stubEnv('VITE_PURCHASES_OPEN', open ? 'true' : 'false');
        BL.fullEditor = true; // so that every page holds a line to read
        for (const [place, words] of Object.entries(lines(editMode))) {
          const what = `${place}, staff ${staff}, edit mode ${editMode}, purchases ${open}`;
          expect(words.length, `${what}: anchored, the lines are read`).toBeGreaterThan(0);
          expect(words.includes('Export dossier'), what).toBe(open);
        }
      }
    } finally { useStore.setState({ isElevated: was.isElevated, canExport: was.canExport, isSettlementClockBound: was.isSettlementClockBound }); }
  });

  // RE-AIMED (the owner, 2026-12-24: "The problem with action is that it creates a box", "change action to visit"): the line's menu
  // is gone and what it held of a settlement's standing are presses of the line itself. "Canonize" follows this switch as it did; so
  // does "Record its destruction", its sister; the canon mark the menu repeated is the Status column's own word.
  it('(A1b) the Library line\'s "Canonize" and "Record its destruction": closed, not drawn; opened, drawn before "Visit" and pressed; the canon mark either way', async () => {
    const props = { allModifiers: new Map(), onView: vi.fn(), deleteId: null, setDeleteId: vi.fn(), deleteConfirmed: vi.fn(),
      removeFromCampaign: vi.fn(), currentCampaignId: null };
    const save = (phase) => ({ id: `s-${phase}`, name: 'Greenhollow', tier: 'town', timestamp: Date.now(), campaignState: { phase },
      settlement: { economicState: { prosperity: 'Comfortable' }, config: { monsterThreat: 'safe', tradeRouteAccess: 'road' },
        powerStructure: { factions: [{ faction: 'Council', power: 100 }] } } });
    const presses = (s, onCanonize) => {
      const { container } = render(<table><tbody><SettlementCard s={s} {...props} onCanonize={onCanonize} /></tbody></table>);
      expect(container.querySelector('[role="menu"]'), 'no menu on a line').toBeNull();
      return [...container.querySelectorAll('[data-card-actions] button')].map((b) => b.textContent.trim());
    };
    for (const open of [false, true]) {
      BL.canonize = open;
      const onCanonize = vi.fn();
      expect(presses(save('draft'), onCanonize), `a draft, switch ${open}`).toEqual([...(open ? ['Canonize'] : []), 'Visit', 'Delete']);
      if (open) { fireEvent.click(screen.getByRole('button', { name: 'Canonize Greenhollow' })); expect(onCanonize).toHaveBeenCalledTimes(1); }
      cleanup();
      expect(presses(save('canon'), vi.fn()), `a canon town, switch ${open}`).toEqual([...(open ? ['Record its destruction'] : []), 'Visit', 'Delete']);
      expect(document.querySelector('.lib-status').textContent, `a canon town keeps its mark, switch ${open}`).toBe('Canon');
      if (open) {
        fireEvent.click(screen.getByRole('button', { name: 'Record its destruction: Greenhollow' }));
        expect(await screen.findByRole('button', { name: 'Record the destruction' }), 'it opens the name to type, and records nothing yet').toBeTruthy();
      }
      cleanup();
    }
  });

  it('(A1), in the Library\'s Select bar (MEND 2 (H)): closed, no "Canonize"; opened, drawn after "Add to campaign", as before', () => {
    const bulk = { selectedIds: new Set(['a', 'b']), addToCampaignBulk: vi.fn(), canonizeBulk: vi.fn(), exportBulk: vi.fn(),
      setDeleteConfirm: vi.fn(), clear: vi.fn(), confirmDelete: vi.fn(), deleteConfirm: false, exportError: null };
    const words = () => { render(<BulkActionBar bulk={bulk} campaigns={[{ id: 'c1', name: 'Ravens' }]} canManageCampaigns />);
      const out = screen.getAllByRole('button').map((b) => (b.textContent || '').replace(/[▴▾]/, '').trim()); cleanup(); return out; };
    const closed = words();
    expect(closed, 'anchored: the bar\'s own acts are read').toEqual(expect.arrayContaining(['Add to campaign', 'Delete', 'Done']));
    expect(closed).not.toContain('Canonize'); // anchored: the same words are found to hold the bar's own acts on the line above
    BL.canonize = true;
    const opened = words();
    expect(opened.indexOf('Canonize')).toBe(opened.indexOf('Add to campaign') + 1);
    expect(opened.filter((w) => w !== 'Canonize'), 'nothing else moves').toEqual(closed);
  });
});
