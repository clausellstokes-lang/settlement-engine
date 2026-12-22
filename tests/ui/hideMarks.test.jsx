/** @vitest-environment jsdom */
/**
 * "HIDE MARKS", THEN "SHOW MARKS" (the owner's order of 2026-12-22, about 15:18 UTC: "New action in bookmark show/hide marks which shows or
 * hides the marks for the DMs view"): one line of the bookmark's Actions, on the maker's own pages that hold marks and on no other; hidden, no
 * eye, no quill and no sign is drawn; the choice is the device's.
 */
import React from 'react';
import { readFileSync, readdirSync } from 'node:fs';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useStore } from '../../src/store/index.js';
import { DEFAULT_DISPLAY_PREFS, marksHiddenOf } from '../../src/store/displayPrefsSlice.js';
import { OPERATIONS } from '../../src/store/operationRegistry.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { SectionHead } from '../../src/components/organic/Devices.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import PartMarks from '../../src/components/editKit/PartMarks.jsx';
import { MARKED_PAGES } from '../../src/components/editKit/markedPages.js';

const setMarks = (v) => act(() => { useStore.getState().setDossierMarks(v); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); setMarks('shown'); });

const HANDLERS = { onPolishAi: () => {}, onRegenerateAi: () => {} };
const kitOf = (more) => ({ ...INERT_KIT, owner: true, hasPart: () => true, cardEye: () => ({ closed: true, inert: false, why: null }), isHidden: () => true, isEdited: () => true, ...more });
const Rail = ({ kit = kitOf({ editing: true }), marks = true, save = { id: 's1' } }) => (
  <EditKitContext.Provider value={kit}>
    <DossierRail name="Power" settlement={{ name: 'Brandbruck', tier: 'town' }} save={save} handlers={save ? HANDLERS : null} marks={marks}>
      <div className="lk-page"><section><SectionHead id="one">One</SectionHead></section></div>
    </DossierRail>
  </EditKitContext.Provider>
);
const line = (words) => screen.queryAllByRole('button', { name: words });

describe('the line', () => {
  test('stands on the maker\'s page that holds marks, turns its words at a press, and writes the device\'s choice', async () => {
    await act(async () => { render(<Rail />); });
    expect(line('Hide marks').length).toBeGreaterThan(0);
    await act(async () => { fireEvent.click(line('Hide marks')[0]); });
    expect(useStore.getState().displayPrefs.dossierMarks).toBe('hidden');
    expect(line('Hide marks')).toEqual([]);
    await act(async () => { fireEvent.click(line('Show marks')[0]); });
    expect(marksHiddenOf(useStore.getState().displayPrefs)).toBe(false);
  });
  test('is drawn neither on a page without marks nor on a page that is not the maker\'s own', async () => {
    for (const props of [{ marks: false }, { kit: INERT_KIT }, { save: null }]) {
      await act(async () => { render(<Rail {...props} />); });
      expect(screen.getAllByText('One').length).toBeGreaterThan(0);
      expect([...line('Hide marks'), ...line('Show marks')]).toEqual([]);
      cleanup();
    }
  });
});

describe('hidden', () => {
  test('no eye and no quill at a desk, no sign on a phone; shown, each stands', () => {
    const marksOf = (more) => { const { container } = render(<EditKitContext.Provider value={kitOf(more)}><p><PartMarks address="card:faction:x" label="Merchants" eye quill /></p></EditKitContext.Provider>); const n = container.querySelectorAll('.ek-mark').length; cleanup(); return n; };
    expect([marksOf({ editing: true }), marksOf({ editing: false })]).toEqual([2, 2]);
    expect([marksOf({ editing: true, marksHidden: true }), marksOf({ editing: false, marksHidden: true })]).toEqual([0, 0]);
    // the page lays the device's choice over the kit, with Edit mode's own drawing off
    expect(readFileSync('src/components/SettlementDetail.jsx', 'utf8')).toMatch(/\(editMode \|\| phone \|\| marksHidden\) && editKitState\.editing \? \{ \.\.\.editKitState, editing: false, marksHidden \}/);
  });
  test('the choice: shown to start with, "hidden" alone hides; its setter is registered', () => {
    expect(DEFAULT_DISPLAY_PREFS.dossierMarks).toBe('shown');
    for (const odd of ['HIDDEN', 7, null, undefined]) { setMarks(odd); expect(useStore.getState().displayPrefs.dossierMarks).toBe('shown'); }
    expect(OPERATIONS.setDossierMarks).toMatchObject({ opType: 'setDossierMarks', slice: 'displayPrefsSlice', targetScope: 'global', klass: 'mechanical' });
  });
});

test('the pages named are the pages that draw a mark', () => {
  const DIR = 'src/components/new/tabs';
  const FILES = { defense: 'DefenseTab', economics: 'EconomicsTab', history: 'HistoryTab', institutions: 'InstitutionsTab', npcs: 'NPCsTab', overview: 'OverviewTab', plot_hooks: 'PlotHooksTab', power: 'PowerTab', relationships: 'RelationshipsTab', rumors: 'RumorsTab' };
  const drawing = readdirSync(DIR).filter((f) => f.endsWith('Tab.jsx') && /<(?:PartMarks|RumourEye|SecretEye)\b/.test(readFileSync(`${DIR}/${f}`, 'utf8'))).map((f) => f.replace('.jsx', ''));
  expect(MARKED_PAGES.map((id) => FILES[id]).sort()).toEqual(drawing.sort());
});
