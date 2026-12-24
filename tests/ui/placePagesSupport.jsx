/** What the cases of "Change settlement" and "Change resources" share: a forged settlement saved, its page opened from the bookmark's Actions, the width drawn at. */
import React, { useState } from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { TownPagesOpen } from '../../src/components/townPages/townPagesOpen.js';
import { addingActOf } from '../../src/components/townPages/AddMark.jsx';
import useIsMobile from '../../src/hooks/useIsMobile.js';
import { useStore } from '../../src/store/index.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

await loadGenerationLawPayloads();

/** The width the page is drawn at, one list per query, as the browser keeps them. */
const media = { width: 1440, lists: new Map() };
window.matchMedia = (query) => {
  if (!media.lists.has(query)) {
    const max = /max-width:\s*(\d+)px/.exec(query);
    const listeners = new Set();
    media.lists.set(query, { media: query, listeners, get matches() { return max ? media.width <= Number(max[1]) : false; },
      addEventListener: (_t, f) => listeners.add(f), removeEventListener: (_t, f) => listeners.delete(f), addListener: (f) => listeners.add(f), removeListener: (f) => listeners.delete(f) });
  }
  return media.lists.get(query);
};
/** @param {number} width */
export function atWidth(width) {
  act(() => { media.width = width; for (const list of media.lists.values()) for (const f of list.listeners) f({ matches: list.matches }); });
}

/** A town of a forest on a road, as it is forged. */
export const forged = () => JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType: 'town', terrainOverride: 'forest', tradeRouteAccess: 'road', monsterThreat: 'heartland' }) }, null, { seed: 'place-page-1', customContent: {} })));

/** @param {any} settlement @param {any} [more] */
export function laySaved(settlement, more = {}) {
  act(() => {
    useStore.setState({ settlement, activeSaveId: 's1', townEdit: null, auth: { ...useStore.getState().auth },
      savedSettlements: [{ id: 's1', name: settlement.name, tier: settlement.tier, timestamp: '2026-12-24T00:00:00.000Z', campaignState: { phase: 'draft', eventLog: [] }, dossier_edits: [], settlement, ...more }] });
  });
}
export const row = () => useStore.getState().savedSettlements[0];

/** @param {{ tab: string, door?: boolean }} props */
export function Dossier({ tab, door = true }) {
  const settlement = useStore((s) => s.savedSettlements?.[0]?.settlement || null);
  const [page, setPage] = useState(null);
  const phone = useIsMobile(601); // the dossier hands no adding action at a phone's width (OutputContainer.jsx)
  const open = React.useMemo(() => (door ? { saveId: 's1', open: setPage } : null), [door]);
  return (
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: door, editing: door }}><TownPagesOpen.Provider value={open}>
      <DossierRail name="Page" settlement={settlement} adding={page || phone ? null : addingActOf(tab, open)}>
        {page ? <TownAddingPage kind={page} saveId="s1" onClose={() => setPage(null)} /> : <h2>The tab</h2>}
      </DossierRail>
    </TownPagesOpen.Provider></EditKitContext.Provider>
  );
}

const acts = (container) => [...container.querySelectorAll('.lk-dr__actions button')];
export const actOf = (container, words) => acts(container).find((b) => b.textContent === words) ?? null;
/** The page of a tab, opened from its Actions. @param {string} tab @param {string} words */
export async function openPage(tab, words) {
  const { container } = render(<Dossier tab={tab} />);
  fireEvent.click(actOf(container, words));
  await waitFor(() => { if (!container.querySelector('[data-town-page] h2')) throw new Error('not open yet'); });
  return { container, page: container.querySelector('[data-town-page]') };
}
export const named = (page, key) => page.querySelector(`[data-town-choice=${JSON.stringify(key)}]`);
/** The names behind black, and those behind the grey of what it had; the small states of a resource aside. */
export const chosenOf = (page) => [...page.querySelectorAll('[data-town-choice][aria-pressed="true"]:not([data-town-state])')].map((b) => b.getAttribute('data-town-choice'));
export const hadOf = (page) => [...page.querySelectorAll('[data-town-choice][data-blot-had]')].map((b) => b.getAttribute('data-town-choice'));
export const saveReady = (container) => waitFor(() => { if (actOf(container, 'Save').disabled) throw new Error('Save is not ready'); }, { timeout: 20_000 });
export const closed = (container) => waitFor(() => { if (container.querySelector('[data-town-page]')) throw new Error('still open'); }, { timeout: 20_000 });
