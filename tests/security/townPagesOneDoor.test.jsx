/** @vitest-environment jsdom */
/**
 * THE ADDING PAGES WRITE THROUGH THE ONE DOOR (TOWN PAGES 1; the guarantee's first clause, the town chair's seating message of
 * 2026-12-19, point 1): "WHAT AN ADDING PAGE WRITES IS ONE CHANGE TO THE MAKER'S OWN SAVE THROUGH THE ONE DOOR".
 *
 * The institutions' adding page is drawn on a real forged town held as the maker's saved row in a real store (zustand with
 * immer, as the app's). The door is the real `applyTownChange`, watched. A pick that fits is added, then Save is pressed. HELD:
 * every change the page made went through the door, each one `add-institution`; the saved row was written exactly once, by
 * the library's writer for a saved row, and what it wrote is the town the door's last answer gave, letter for letter; the
 * durable write carried the same town; and no other write touched the saved rows. Positive controls: the page drew the list,
 * the pick's changes were shown before Save, the page closed after Save.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ calls: [], persisted: [], writes: [], store: null }));

vi.mock('../../src/domain/townEdit/door.js', async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    applyTownChange: (save, change) => {
      const result = real.applyTownChange(save, change);
      watch.calls.push({ change, result });
      return result;
    },
  };
});
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, persistSaveUpdate: async (id, partial) => { watch.persisted.push({ id, partial }); return true; } };
});
vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const { immer } = await import('zustand/middleware/immer');
  const useStore = create(immer(() => ({})));
  watch.store = useStore;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { livingContentRosterLoaded } from '../../src/domain/content/livingContentSeam.js';

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
});
afterEach(cleanup);

function seedStore(settlement) {
  const row = { id: 's1', name: settlement.name, timestamp: '2026-12-19T00:00:00.000Z', settlement };
  watch.store.setState((draft) => {
    draft.savedSettlements = [row];
    draft.activeSaveId = 's1';
    draft.settlement = settlement;
    draft.townEdit = null;
    draft.updateSavedSettlement = (id, partial) => {
      watch.writes.push({ id, partial });
      watch.store.setState((d) => {
        const at = d.savedSettlements.findIndex((r) => String(r.id) === String(id));
        if (at >= 0) Object.assign(d.savedSettlements[at], partial);
      });
      return { ok: true };
    };
  });
}

const forge = () => generateSettlementPipeline({ settType: 'village', terrainOverride: 'hills', tradeRouteAccess: 'river', culture: 'germanic', monsterThreat: 'moderate' }, null, { seed: 'town-pages-1', customContent: {} });

/** The page on the store's saved row: a pick that fits added, then Save; every write held to the door's town. */
async function addAndSave(settlement) {
    watch.calls.length = 0; watch.persisted.length = 0; watch.writes.length = 0;
    seedStore(settlement);
    const rowChanges = [];
    let last = watch.store.getState().savedSettlements;
    const stop = watch.store.subscribe((s) => { if (s.savedSettlements !== last) { rowChanges.push(watch.writes.length); last = s.savedSettlements; } });
    const onClose = vi.fn();
    // the page stands inside the dossier's bookmark, which holds its Save (TOWN PAGES 2, (B1))
    const { container } = render(<DossierRail name="Institutions" settlement={settlement}><TownAddingPage kind="institution" saveId="s1" onClose={onClose} /></DossierRail>);

    // positive control: the list stands, with a pick that fits
    const choice = [...container.querySelectorAll('[data-town-choice]')].find((li) => li.querySelector('.tp-ask__words')?.textContent === 'Add?');
    expect(choice, 'the page drew a pick that fits').toBeTruthy();
    fireEvent.click([...choice.querySelectorAll('.tp-act [role="radiogroup"] [role="radio"]')].find((b) => b.textContent === 'Yes'));
    await waitFor(() => expect(container.querySelector('.tp-changes')).toBeTruthy(), { timeout: 60_000 });
    expect(watch.writes, 'nothing is written before Save').toHaveLength(0);

    const save = [...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === 'Save');
    fireEvent.click(save);
    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 30_000 });
    stop();

    // every change the page made went through the door, and each was one add of the institution picked
    expect(watch.calls.length).toBeGreaterThan(0);
    for (const { change } of watch.calls) expect(change).toEqual({ kind: 'add-institution', name: choice.getAttribute('data-town-choice') });
    const answer = watch.calls[watch.calls.length - 1].result;
    expect(answer.ok).toBe(true);

    // the saved row was written once, by its writer, with the door's town; the durable write carried the same
    expect(watch.writes).toHaveLength(1);
    expect(watch.writes[0].id).toBe('s1');
    expect(JSON.stringify(watch.writes[0].partial.settlement)).toBe(JSON.stringify(answer.town.settlement));
    expect(watch.persisted).toHaveLength(1);
    expect(JSON.stringify(watch.persisted[0].partial.settlement)).toBe(JSON.stringify(answer.town.settlement));

    // no other write touched the saved rows: each change of them came inside the writer's one call
    expect(rowChanges).toEqual([1]);
    expect(watch.store.getState().townEdit, 'the working copy is closed after Save').toBeNull();
}

describe('an adding page writes one change to the maker\'s own save through the one door', () => {
  // FIRST in the file, so the simulator's lazy payload starts unloaded: a town opened by its address, born under the
  // living-content law as the app forges every town now; the page arms nothing itself, the working copy does
  test('institutions, a town under the living-content law opened by its address: the change stands and is saved through the door', async () => {
    const settlement = forge();
    for (const home of ['config', '_config']) settlement[home] = { ...settlement[home], _livingContentLawVersion: 2 };
    expect(livingContentRosterLoaded(), 'the payload starts unloaded').toBe(false);
    await addAndSave(settlement);
    expect(livingContentRosterLoaded()).toBe(true);
  }, 120_000);
  test('institutions: a pick added and saved is the door\'s town, written once by the saved row\'s writer', async () => {
    await addAndSave(forge());
  }, 120_000);
});
