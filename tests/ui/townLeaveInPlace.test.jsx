/** @vitest-environment jsdom */
/**
 * townLeaveInPlace.test.jsx: POP-UPS 9, UNIT (d), Q22 to Q24 (the chair's order of 15:50 UTC on 2026-12-21; the owner's order of
 * 13:01:52 UTC on 2026-12-20: the sign-in is the one pop-up the site keeps). On the town's adding page (Q22), a house's Backs page
 * (Q23) and a person's page (Q24), Cancel with a step waiting asks "Leave this page?" IN PLACE, as the editing page asks it (Q15):
 * the bookmark's Cancel line becomes the question, its words and both answers letter for letter ("Your changes are not saved and will
 * be lost.", "Keep editing", "Discard changes"). No dialog. "Keep editing" puts it away and the page stands; "Discard changes" leaves.
 */
import React, { useState } from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => true }));

import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { TownPagesOpen } from '../../src/components/townPages/townPagesOpen.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { useStore } from '../../src/store/index.js';
import { comeTo } from '../helpers/personSheet.js';

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
});
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, townEdit: null }); }); });

function seed(settlement) {
  act(() => {
    useStore.setState({ settlement, activeSaveId: 's1', townEdit: null,
      savedSettlements: [{ id: 's1', name: settlement.name, timestamp: '2026-12-21T00:00:00.000Z', settlement }],
      updateSavedSettlement: () => ({ ok: true }) });
  });
}

const rail = (container, words) => [...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === words);
const actions = (container) => container.querySelector('.lk-dr__actions');

/** Cancel with a step waiting: the question in the bookmark's place, word for word, no dialog; Keep, then Discard. */
async function asksInPlace(container, closed) {
  fireEvent.click(rail(container, 'Cancel'));
  await waitFor(() => expect(actions(container).textContent).toContain('Leave this page?'));
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  const q = actions(container);
  expect(q.textContent).toContain('Your changes are not saved and will be lost.');
  fireEvent.click(within(q).getByRole('button', { name: 'Keep editing' }));
  await waitFor(() => expect(actions(container).textContent).not.toContain('Leave this page?')); // anchored: the same box is found to hold this question above, before the press
  expect(closed()).toBe(false);
  fireEvent.click(rail(container, 'Cancel'));
  await waitFor(() => expect(within(actions(container)).getByRole('button', { name: 'Discard changes' })).toBeTruthy());
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  fireEvent.click(within(actions(container)).getByRole('button', { name: 'Discard changes' }));
  await waitFor(() => expect(closed()).toBe(true));
}

function Draw({ settlement, kind, onClose }) {
  return (
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
      <DossierRail name="A page" settlement={settlement}><TownAddingPage kind={kind} saveId="s1" onClose={onClose} /></DossierRail>
    </EditKitContext.Provider>
  );
}

describe('Q22 to Q24: "Leave this page?" asked in place', () => {
  test('Q22, the adding page: a pick waits; Cancel asks in the bookmark', async () => {
    const settlement = generateSettlementPipeline({ settType: 'village', terrainOverride: 'hills', tradeRouteAccess: 'river', culture: 'germanic', monsterThreat: 'moderate' }, null, { seed: 'town-pages-2', customContent: {} });
    seed(settlement);
    const onClose = vi.fn();
    const { container } = render(<Draw settlement={settlement} kind="institution" onClose={onClose} />);
    const page = await waitFor(() => { const p = container.querySelector('[data-town-page]'); expect(p).toBeTruthy(); return p; });
    const choice = [...page.querySelectorAll('[data-town-choice]')].find((b) => !b.hasAttribute('data-town-red'));
    fireEvent.click(choice);
    await waitFor(() => expect(page.querySelector('.tp-changes')).toBeTruthy(), { timeout: 60_000 });
    await asksInPlace(container, () => onClose.mock.calls.length > 0);
  }, 120_000);

  test('Q23, a house\'s Backs page: a move waits; Cancel asks in the bookmark', async () => {
    const settlement = {
      id: 'settlement.backs', name: 'Orderby', tier: 'village', population: 300,
      institutions: [{ name: 'Granary', category: 'Economy', desc: 'Grain in, grain out.', factionSource: 'Merchant Council' }],
      powerStructure: { factions: [{ faction: 'Merchant Council', category: 'merchant', power: 60 }, { faction: 'Town Council', category: 'government', power: 40, isGoverning: true }] },
    };
    seed(settlement);
    function Live() {
      const s = useStore((st) => st.savedSettlements?.[0]?.settlement || null);
      const [page, setPage] = useState(null);
      const open = React.useMemo(() => ({ saveId: 's1', open: setPage }), []);
      return (
        <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}><TownPagesOpen.Provider value={open}>
          <DossierRail name="Institutions" settlement={s}>
            {page ? <TownAddingPage kind={page} saveId="s1" onClose={() => setPage(null)} /> : <InstitutionsTab settlement={s} canAuthor />}
          </DossierRail>
        </TownPagesOpen.Provider></EditKitContext.Provider>
      );
    }
    const { container } = render(<Live />);
    fireEvent.click(within(container).getByRole('button', { name: 'Edit who is backed by Granary' }));
    const page = container.querySelector('[data-town-page="backs"]');
    fireEvent.change(within(page).getByRole('slider', { name: 'Town Council' }), { target: { value: '40' } });
    await asksInPlace(container, () => container.querySelector('[data-town-page="backs"]') === null);
  }, 120_000);

  test('Q24, a person\'s page: a step waits; Cancel asks in the bookmark', async () => {
    const settlement = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'people-page-1', customContent: {} });
    const person = settlement.npcs.find((p) => p.id != null);
    seed(settlement);
    const onClose = vi.fn();
    const { container } = render(<Draw settlement={settlement} kind={`person:${galleryMemberKey(person)}`} onClose={onClose} />);
    const hooks = await comeTo(container, 'hook'); // RE-AIMED (the owner's words of 2026-12-22): the ready hooks stand under the hook's line once one is in it
    fireEvent.click(hooks[0]);
    await waitFor(() => expect(useStore.getState().townEdit?.steps?.length).toBe(1), { timeout: 60_000 });
    await asksInPlace(container, () => onClose.mock.calls.length > 0);
  }, 180_000);
});
