/** @vitest-environment jsdom */
/**
 * editKitPage.test.jsx (security, by guarantee): EDIT KIT 2's unit K5.
 *   G-P1 FOR THE EDITING PAGE: unless the maker's own page has turned the kit on, no editing page is drawn and no part opens.
 *   G-P11, THE DOOR: a part's Save goes through the kit's one door to the server's function alone, with that part's entries;
 *     no other path in the product writes the edits, and only the kit's state calls the door's writer or the eye's writer.
 *   THE LEAVE GUARD (granted in `src/hooks/useRoute.js` for one change): with no guard set, navigation is as before.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, renderHook, act } from '@testing-library/react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import EditingPage from '../../src/components/editKit/EditingPage.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import { navigate, setLeaveGuard } from '../../src/hooks/useRoute.js';
import { editKitTown } from '../fixtures/editKitTown.js';

afterEach(() => { cleanup(); window.history.replaceState(null, '', '/'); });
const FLOOD = 'card:event:event.the-long-flood';

describe('G-P1: no editing page unless the maker\'s own page turned the kit on', () => {
  it('with no provider, or a provider that is not the maker\'s, the page draws nothing for any address', () => {
    const a = render(<EditingPage address={FLOOD} />);
    expect(a.container.innerHTML).toBe('');
    a.unmount();
    const b = render(<EditKitContext.Provider value={{ ...INERT_KIT, owner: false, editing: true, record: editKitTown(), openAddress: FLOOD }}><EditingPage address={FLOOD} /></EditKitContext.Provider>);
    expect(b.container.innerHTML).toBe('');
  });
  it('for anyone but the maker no part opens and Save writes nothing', async () => {
    const saveEdits = vi.fn(async () => []);
    const { result } = renderHook(() => useEditKitState({ owner: false, saveId: 's1', overrides: null, edits: [], record: editKitTown(), saveEdits }));
    act(() => { result.current.toggleEditing(); result.current.openPart(FLOOD); });
    expect(result.current.openAddress).toBeNull();
    expect(result.current.record).toBeNull();
    await expect(result.current.savePart(FLOOD, [])).rejects.toBeTruthy();
    expect(saveEdits).not.toHaveBeenCalled();
  });
  it('NOT VACUOUS: the maker in Edit mode opens a part held by the record, and no part the record does not hold', () => {
    const { result } = renderHook(() => useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], record: editKitTown() }));
    act(() => { result.current.toggleEditing(); });
    act(() => { result.current.openPart('card:event:event.not-there'); });
    expect(result.current.openAddress).toBeNull();
    act(() => { result.current.openPart(FLOOD); });
    expect(result.current.openAddress).toBe(FLOOD);
  });
});

describe('G-P11: one door for a part\'s Save', () => {
  it('the door hands the server\'s function that part and its entries alone, and lays the row\'s whole answer into the store', async () => {
    const answer = [{ part: FLOOD, field: ['name'], html: 'X', font: 'lora', size: 'body', ink: 'ink' }, { part: 'part:history.founding', field: ['reason'], html: 'Y' }];
    const saveEdits = vi.fn(async () => answer);
    const updateSavedSettlement = vi.fn();
    const { result } = renderHook(() => useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], record: editKitTown(), saveEdits, updateSavedSettlement }));
    const entries = [{ field: ['name'], html: 'X', font: 'lora', size: 'body', ink: 'ink' }];
    await act(async () => { await result.current.savePart(FLOOD, entries); });
    expect(saveEdits).toHaveBeenCalledTimes(1);
    expect(saveEdits).toHaveBeenCalledWith('s1', FLOOD, entries);
    expect(updateSavedSettlement).toHaveBeenCalledWith('s1', { dossier_edits: answer });
  });
  it('no other path in the product writes the edits; only the kit\'s state calls the two writers', () => {
    const root = resolve(process.cwd(), 'src');
    /** @type {string[]} */
    const files = [];
    const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (/\.(js|jsx|mjs)$/.test(n)) files.push(p); } };
    walk(root);
    const rel = (p) => p.slice(root.length + 1).replace(/\\/g, '/');
    for (const p of files) {
      const src = readFileSync(p, 'utf-8');
      // a write of the edits' column by the client (an update or an insert naming it) is nowhere
      expect(/\.(update|upsert|insert)\([^)]*dossier_edits/s.test(src), rel(p)).toBe(false);
      if (src.includes("'save_dossier_part'") || src.includes('SAVE_PART_FUNCTION')) expect(rel(p)).toBe('lib/dossierEdits.js');
      // an account's import lays the maker's words on the settlements it has just saved for that account, through the same function
      if (/\bsaveDossierPart\b/.test(src)) expect(['lib/dossierEdits.js', 'components/editKit/editKitState.js', 'store/accountImportBody.js']).toContain(rel(p));
      if (src.includes("'set_dossier_eye'") || src.includes('SET_EYE_FUNCTION')) expect(rel(p)).toBe('lib/dossierEdits.js');
      if (/\bsetDossierEye\b/.test(src)) expect(['lib/dossierEdits.js', 'components/editKit/editKitState.js']).toContain(rel(p));
      // the kit writes no hides of its own: its eye goes through the server's one-eye function alone (G-P11, EDIT KIT 2)
      if (rel(p).startsWith('components/editKit/')) expect(/\bupdateGalleryMetadata\b/.test(src), rel(p)).toBe(false);
    }
  });
});

describe('the leave guard', () => {
  it('with no guard set, navigation moves exactly as before', () => {
    const push = vi.spyOn(window.history, 'pushState');
    navigate('account');
    expect(push).toHaveBeenCalledTimes(1);
    expect(window.location.pathname).not.toBe('/');
    push.mockRestore();
  });
  it('a guard answering false holds the move and is handed it; cleared, it no longer holds', () => {
    let held = null;
    const clear = setLeaveGuard((go) => { held = go; return false; });
    navigate('account');
    expect(window.location.pathname).toBe('/');
    expect(typeof held).toBe('function');
    clear();
    held();
    expect(window.location.pathname).not.toBe('/');
  });
  it('clearing an old guard never clears a newer one', () => {
    const clearOld = setLeaveGuard(() => false);
    const clearNew = setLeaveGuard(() => false);
    clearOld();
    navigate('account');
    expect(window.location.pathname).toBe('/');
    clearNew();
  });
  it('where the newer guard is cleared, the one under it stands again, and each is told the address', () => {
    const told = [];
    const clearUnder = setLeaveGuard((_go, url) => { told.push(['under', url]); return false; });
    const clearOver = setLeaveGuard((_go, url) => { told.push(['over', url]); return false; });
    navigate('account');
    clearOver();
    navigate('gallery');
    clearUnder();
    expect(told).toEqual([['over', '/account'], ['under', '/gallery']]);
    expect(window.location.pathname).toBe('/');
  });
});
