/** @vitest-environment jsdom */
/**
 * editPagesSections.test.jsx: EVERY EDIT AND ADDING PAGE LISTS ITS OWN PARTS IN THE BOOKMARK (the owner's word of 2026-12-22: "don't
 * forget to include the section links In the bookmark for the edit and adding pages"), each by the words the page itself prints over it.
 */
import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import EditingPage from '../../src/components/editKit/EditingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import HistoryTab from '../../src/components/new/tabs/HistoryTab.jsx';
import { partsIn } from '../../src/components/organic/SectionList.jsx';
import { editKitTown } from '../fixtures/editKitTown.js';
import { useStore } from '../../src/store/index.js';
import { governmentOfBox, boxFor } from '../../src/data/governmentGrid.js';

const seat = { v: 1, from: 'born', ...governmentOfBox(boxFor({ kind: 'merchant', tier: 'town', way: 'council' })), kind: 'merchant', sex: null, officePart: 0, crisis: null, standing: null, folk: governmentOfBox(boxFor({ kind: 'folk', tier: 'town', way: 'council' })), why: null, vacant: false };
const TOWN = { id: 'settlement.parts', name: 'Orderby', tier: 'town', population: 900, institutions: [{ name: 'Granary', category: 'Economy', desc: 'Grain in, grain out.' }], npcs: [],
  powerStructure: { governingName: 'Merchants', government: seat.name, seat, factions: [{ faction: 'Merchants', category: 'economy', power: 60, isGoverning: true, desc: 'They buy.' }, { faction: 'Religion', category: 'religious', power: 40 }] } };
window.matchMedia = window.matchMedia || ((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
afterEach(cleanup);

const parts = (page) => {
  act(() => { useStore.setState({ settlement: TOWN, activeSaveId: 's1', townEdit: null, savedSettlements: [{ id: 's1', name: TOWN.name, timestamp: '2026-12-20T00:00:00.000Z', settlement: TOWN }] }); });
  const { container } = render(<EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true, settlement: TOWN }}><DossierRail name="Power" settlement={TOWN}>{page}</DossierRail></EditKitContext.Provider>);
  const found = partsIn(container);
  expect(new Set(found.map((p) => p.id)).size, 'each part has an address of its own').toBe(found.length);
  return found.map((p) => p.words);
};

describe('the bookmark on an edit or an adding page', () => {
  test('a page with an action of its own keeps its list and "Pages"; a page of the editor and a quill\'s page list their parts alone', () => {
    const links = (kit, props) => {
      const { container } = render(<EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true, settlement: TOWN, ...kit }}>
        <DossierRail name="Institutions" settlement={TOWN} {...props}><div className="lk-page"><section id="crafts" data-lk-mark="Crafts"><h3>Crafts</h3></section><section id="defence" data-lk-mark="Defence"><h3>Defence</h3></section></div></DossierRail></EditKitContext.Provider>);
      const words = [...container.querySelectorAll('.lk-dr .lk-sl-list a')].map((a) => a.textContent);
      cleanup();
      return words;
    };
    const adding = { id: 'town-add-institution', words: 'Change institutions', onAction: () => {}, apart: true, townAdd: 'institution' };
    expect(links({}, { adding })).toEqual(['Pages', 'Crafts', 'Defence']);
    expect(links({}, { own: true })).toEqual(['Crafts', 'Defence']);
    expect(links({ openAddress: 'card:event:e1' }, { adding })).toEqual(['Crafts', 'Defence']);
  });

  test('the powers, the rumours, and a list in one run', () => {
    const at = (kind) => <TownAddingPage kind={kind} saveId="s1" onClose={() => {}} />;
    expect(parts(at('powers'))).toEqual(['Who rules', 'Government', 'Names']); cleanup();
    expect(parts(at('rumours:add'))).toEqual(['What people say', 'Heard at', 'Off the record']); cleanup(); // the last was 'DM truth' until the owner's words of 2026-12-25 on "DM secret only or such immersion breaking language". RE-AIMED 2026-12-23 (RUN 9, d50eaba603: the page is one sheet of three lines, each a part; was ['Add rumour']). REMOVING 1: a made rumour has a page of its own by its quill (townRumoursPage.test.jsx), so this one adds alone
    expect(parts(at('crisis'))).toEqual(['Change crises']); cleanup();
  });

  test('the quill\'s page: its line or its heading; a section link asks nothing and closes nothing, and Back still asks', async () => {
    const record = editKitTown();
    function Harness() {
      const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], record, saveEdits: async () => [], updateSavedSettlement: () => {} });
      React.useEffect(() => { if (!kit.editing) kit.toggleEditing(); }, [kit]);
      return <EditKitContext.Provider value={kit}><DossierRail name="History" settlement={record}>{kit.openAddress ? <EditingPage address={kit.openAddress} /> : <HistoryTab settlement={record} narrativeNote={null} />}</DossierRail></EditKitContext.Provider>;
    }
    const { container } = render(<Harness />);
    await act(async () => { fireEvent.click(screen.getByLabelText('Edit The Long Flood')); });
    const found = partsIn(container);
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((p) => p.words && document.getElementById(p.id)), 'anchored: each part is drawn').toBe(true);
    const field = container.querySelector('[contenteditable]');
    field.innerHTML = 'Another flood.';
    fireEvent.input(field);
    const pop = () => act(() => { window.dispatchEvent(new PopStateEvent('popstate', { state: window.history.state })); });
    const page = () => container.querySelector('[data-edit-kit-page]');
    const asks = () => !!document.querySelector('[role="alertdialog"], [data-inplace-question]') || /not saved and will be lost/.test(document.body.textContent);
    window.history.pushState(null, '', `#${encodeURIComponent(found[0].id)}`); // as the browser does at the press
    pop();
    expect([!!page(), asks(), field.innerHTML]).toEqual([true, false, 'Another flood.']);
    window.history.replaceState(null, '', window.location.pathname); // as the browser stands after Back
    pop();
    expect([!!page(), asks()]).toEqual([true, true]);
  });
});
