import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../../store/index.js';
import { buildDossierEntityIndex } from '../../domain/dossier/entityLinks.js';
import { MentionText } from '../ProseParagraph.jsx';
import { servicesShownOf } from '../../domain/display/townOffers.js';
import { mentionScopeFor } from '../../domain/dossier/linkMentions.js';

/**
 * Build the dossier hyperlink context value for a settlement: the id->entity
 * index plus `navigateToEntity(id)`, ready to drop into
 * DossierEntityContext.Provider.
 *
 * `navigateToEntity` drives a link click end to end: resolve the id against the
 * live index, switch to the owning tab, mark the entity focused (so that tab
 * opens its matching card), then scroll the anchor into view. The mechanism
 * mirrors the proven CompendiumPanel.handleGlobalSelect pattern (set tab ->
 * mark target -> scroll after mount). The destination card also scrolls itself
 * from its own focus effect once it mounts, so a heavy lazy tab that has not
 * painted by the timeout still lands.
 *
 * @param {object|null} settlement     The settlement driving the tabs.
 * @param {(id: string, via?: string) => void} setActiveTab  OutputContainer's tab setter.
 * @param {{ id: string }[]} [tabs]     The tabs present for this settlement; a
 *        navigation to a gated-out tab is a no-op.
 * @param {{ playerView?: boolean, publicDossier?: boolean, cameBack?: boolean }} [viewer]  The audience. With the
 *        tabs it builds the mention scope (X-20 (d)): a link renders only for an object the
 *        viewer may open (its tab is present and, in a player or public view, it survives the
 *        public projection); otherwise EntityLink and the mention linker print plain text.
 * @returns {{ index: object, navigateToEntity: (id: string) => void, scope: object, focusHeld: { target: object|null }|null, Mention: typeof MentionText }}
 *        `focusHeld`, on a reader's page alone: the focus target the app's own store held when the page opened, which the
 *        page does not open (useEntityFocus.js :: usePageFocusTarget); null on the maker's own page, unless `viewer.cameBack`
 *        (the page is come back to at the tab it was left on).
 */
export function useDossierEntityNav(settlement, setActiveTab, tabs = [], viewer = {}) {
  const focusEntity = useStore(s => s.focusEntity);
  const [focusHeld] = useState(() => (viewer.playerView || viewer.publicDossier || viewer.cameBack ? { target: useStore.getState().focusedEntity ?? null } : null)); // N-17 point 4
  // THE INDEX IS BUILT FROM WHAT THE PAGE SHOWS (LINKS 1; row 519): the services the page prints, the derived rows among them.
  const readersPage = !!(viewer.playerView || viewer.publicDossier);
  const shown = useMemo(() => (settlement ? { ...settlement, availableServices: servicesShownOf(settlement, { audience: readersPage ? 'player' : 'owner' }) } : {}), [settlement, readersPage]);
  const index = useMemo(() => buildDossierEntityIndex(shown), [shown]);

  // Both `setActiveTab` and `tabs` arrive fresh-every-render from
  // OutputContainer (an unmemoized closure + an array rebuilt each render). If
  // navigateToEntity depended on them raw, its identity — and therefore the
  // {index, navigateToEntity} context value — would change every render, and
  // the EntityLink consumers nested under DossierEntityContext.Provider would
  // re-render unboundedly (React #185, max update depth) the moment narrative
  // prose mounts. We stabilize both inputs so the memo only changes when the
  // settlement or the actual SET of tab ids changes.

  // Keep the latest setActiveTab in a ref and expose a stable wrapper, so a
  // new closure each render doesn't perturb navigateToEntity's identity. The
  // ref is synced in an effect (after commit) rather than during render — a
  // navigation can only fire from a user click, which is always after the
  // latest commit, so the wrapper never calls a stale setter in practice.
  const setActiveTabRef = useRef(setActiveTab);
  useEffect(() => { setActiveTabRef.current = setActiveTab; }, [setActiveTab]);
  const stableSetActiveTab = useCallback((id, via) => setActiveTabRef.current(id, via), []);

  // Collapse the tabs array to a stable signature of its id set; only a real
  // change to which tabs are present re-derives the callback.
  const tabIdSignature = useMemo(() => tabs.map(t => t.id).join('|'), [tabs]);

  const navigateToEntity = useCallback((id) => {
    const entry = index.resolve(id);
    if (!entry) return; // unknown id -> no-op (rename-safe: ids are stable)
    if (entry?.identity?.interactive === false) return; // ambiguous legacy identity -> readable, never guessed
    if (!tabIdSignature.split('|').includes(entry.tab)) return; // tab gated out -> no-op

    stableSetActiveTab(entry.tab, 'entity_link');
    focusEntity(id);

    // Belt-and-braces scroll for an already-mounted tab; the card's own focus
    // effect is the reliable path. Matches CompendiumPanel's ~140ms heuristic.
    if (typeof document !== 'undefined' && entry.anchor) {
      setTimeout(() => {
        // The 140ms timer can fire AFTER the test/jsdom teardown (or an SSR
        // unmount), when `document` is no longer a defined global. A bare
        // `document` reference then throws an async ReferenceError that aborts
        // the whole Vitest run — the outer guard only holds at schedule time,
        // not when the deferred callback actually runs. Re-check here so the
        // belated scroll is always a safe no-op.
        if (typeof document === 'undefined') return;
        document.getElementById(entry.anchor)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
      }, 140);
    }
  }, [index, tabIdSignature, stableSetActiveTab, focusEntity]);

  // THE MENTION SCOPE (X-20 (d)), once per settlement, tab set and audience.
  const playerView = !!viewer.playerView;
  const publicDossier = !!viewer.publicDossier;
  const scope = useMemo(
    () => mentionScopeFor(shown, { playerView, publicDossier, tabs: tabIdSignature ? tabIdSignature.split('|') : [] }),
    [shown, tabIdSignature, playerView, publicDossier],
  );

  return useMemo(() => ({ index, navigateToEntity, scope, focusHeld, Mention: MentionText }), [index, navigateToEntity, scope, focusHeld]);
}
