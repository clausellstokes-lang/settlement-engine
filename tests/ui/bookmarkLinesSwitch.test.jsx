/** @vitest-environment jsdom */
/**
 * bookmarkLinesSwitch.test.jsx: THE BOOKMARK'S TWO SWITCHES (EDIT PAGE 6, unit (A); config/bookmarkLines.js; the owner's words of
 * about 04:49 UTC on 2026-12-19, ordered by the twenty-third chair at 04:58 UTC). One case a switch, each holding both branches:
 * CLOSED, the line is drawn nowhere in the bookmark's box nor in its docked row; OPENED, it is drawn as before, to the letter.
 * (A1) "Canonize for Campaign" (`detail.canonizeCta`). (A2) the paid editor's line "Full editor", for an account that may use the
 * paid editor and for one that may not, while "Stop Editing" is drawn whenever the paid editor's mode is on.
 */
import React from 'react';
import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
const BL = vi.hoisted(() => ({ canonize: false, fullEditor: false }));
vi.mock('../../src/config/bookmarkLines.js', () => ({
  get CANONIZE_LINE_SHOWN() { return BL.canonize; }, get FULL_EDITOR_LINE_SHOWN() { return BL.fullEditor; },
}));
import { useStore } from '../../src/store/index.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { editModeActs } from '../../src/components/organic/editModeVerbs.jsx';
import * as SWITCHES from '../../src/config/bookmarkLines.js';
import { t } from '../../src/copy/index.js';

beforeAll(() => {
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
  it('both are closed in the code as it ships', async () => {
    const real = await vi.importActual('../../src/config/bookmarkLines.js');
    expect({ ...real }).toEqual({ CANONIZE_LINE_SHOWN: false, FULL_EDITOR_LINE_SHOWN: false });
    expect(Object.keys(SWITCHES).sort()).toEqual(['CANONIZE_LINE_SHOWN', 'FULL_EDITOR_LINE_SHOWN']);
  });

  it('(A1) "Canonize for Campaign": closed, drawn in neither the box nor the docked row; opened, drawn first in both, as before', () => {
    for (const canEdit of [true]) {
      const closed = rail({ canEdit });
      for (const p of PLACES) {
        expect(closed[p].length, `${p}: anchored, the lines are read`).toBeGreaterThan(0);
        expect(closed[p], `${p}: closed`).not.toContain(CANONIZE);
        expect(closed[p], `${p}: "Edit" stands`).toContain('Edit');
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
        expect(closed[p], `${p}: "Edit" stands, may edit ${canEdit}`).toContain('Edit');
        expect(closed[p], `${p}: closed, may edit ${canEdit}, purchases ${purchases}`).not.toContain('Full editor');
      }
      cleanup();
      BL.fullEditor = true;
      const opened = rail({ canEdit });
      for (const p of PLACES) {
        const at = opened[p].indexOf('Edit');
        expect(opened[p][at + 1] === 'Full editor', `${p}: opened, after "Edit" as today, may edit ${canEdit}, purchases ${purchases}`).toBe(today);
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
      expect(words(editModeActs(v(), []))[0], `"Stop Editing" first, switch ${open}`).toBe('Stop Editing');
      const locked = words(editModeActs(v({ canEdit: false }), []));
      expect(locked.includes('Full editor'), `may not edit, switch ${open}`).toBe(open);
      expect(locked.filter((w) => w !== 'Full editor'), 'nothing else moves').toEqual(['edit-phase', 'Export dossier']);
    }
  });
});
