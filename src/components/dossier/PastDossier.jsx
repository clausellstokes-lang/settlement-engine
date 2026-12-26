import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { readEdits } from '../../domain/editKit/editEntry.js';
import { editsOverEnhanced } from '../../domain/enhancement/enhancedRecord.js';
import { ComputerForm } from '../../hooks/useIsMobile.js';
import { useStore } from '../../store/index.js';
import OutputContainer from '../OutputContainer.jsx';
import { EditKitContext } from '../editKit/EditKitContext.jsx';
import { keptKitOf } from '../editKit/keptKit.js';
import { loadVoices } from '../primitives/CardVoice.jsx';
import { HookNamesContext } from './HookNamesContext.jsx';
import { PastPage } from './pastPage.js';

/**
 * dossier/PastDossier.jsx: THE MAKER'S OWN DOSSIER, DRAWN FROM ONE STATE OF THE SETTLEMENT (VERSIONS, 2026-12-24).
 *
 * NO SECOND DOSSIER: it mounts the dossier's own container, hands it the state's record and no saved row, and stands `PastPage` round it, which
 * turns off everything that belongs to today (dossier/pastPage.js). It is the MAKER'S page: secrets, quotes, the Crisis page and their own words are
 * drawn as they were. It holds no page of Notes, Chronicle, Versions or Sharing, writes nothing, and counts nothing as read.
 *
 * `bare` draws ONE page alone, always in a computer's form: no bar, no tabs, no bookmark, no search, nothing brought into view. For a caller that
 * reads the page's lines off a piece of page nobody sees: mount it, wait for `onPage`, read, unmount.
 *
 * @param {object} props
 * @param {{ settlement: any, dossierEdits?: unknown, aiData?: any, name?: string | null, tier?: string | null,
 *   hookNames?: null | ((personId: unknown, line: unknown) => string | null) }} props.state
 *   the state, as a version holds it: `settlement` the record, OPENED (domain/openSettlement.js); `dossierEdits` the maker's own words;
 *   `aiData` the narration (`aiSettlement`, `aiDailyLife`, `narrativeMode`). `name` and `tier` are the row's and belong to the state: the page
 *   prints the record's own, as the maker's page does. `hookNames` is handed in because the maker's page alone may work it out.
 *   HAND THE SAME OBJECT while the state is the same: another object is another state, and the page is drawn again.
 * @param {string} [props.page] the page it opens on; with `bare` the page it draws, another word drawing another page
 * @param {(page: string | null, pages: string[]) => void} [props.onPage] told once a page is drawn: which, and every page the state has. With
 *   `bare`, null for the page where the state has no such page or it could not be drawn
 * @param {boolean} [props.bare]
 * @param {any[]} [props.acts] the bookmark's actions
 * @param {string | null} [props.word] what the bar says at its end
 */
export default function PastDossier({ state, page = 'overview', onPage, bare = false, acts = NO_ACTS, word = null }) {
  const { settlement, dossierEdits, aiData, hookNames = null } = state;
  const told = useRef(onPage);
  useLayoutEffect(() => { told.current = onPage; });
  const tell = useCallback((/** @type {string | null} */ drawn, /** @type {string[]} */ pages) => told.current?.(drawn, pages), []);
  const kit = useMemo(() => keptKitOf(settlement, readEdits(aiData?.narrativeMode === 'narrated' ? editsOverEnhanced(dossierEdits, aiData.enhancement) : dossierEdits)), [settlement, dossierEdits, aiData]);
  const past = useMemo(() => ({
    of: `past:${settlement?.id ?? settlement?._seed ?? ''}`,
    page,
    bare,
    aiSettlement: aiData?.aiSettlement ?? null,
    aiDailyLife: aiData?.aiDailyLife ?? null,
    narrated: aiData?.narrativeMode === 'narrated',
    tell,
  }), [settlement, aiData, page, bare, tell]);
  const rail = useMemo(() => ({ visit: { acts } }), [acts]);

  // the townspeople's lines come with their own module: a page read off at once must hold them already
  const [voices, setVoices] = useState(!bare);
  useEffect(() => {
    if (voices) return undefined;
    let live = true;
    loadVoices().catch(() => {}).then(() => { if (live) setVoices(true); });
    return () => { live = false; };
  }, [voices]);

  // a link pressed inside marks its card in the store; the page that stands after this one must not open at it
  const clearFocus = useStore((s) => s.clearFocusedEntity);
  useEffect(() => (bare ? undefined : () => clearFocus?.()), [bare, clearFocus]);

  if (!settlement || !voices) return null;
  return (
    <PastPage.Provider value={past}>
      <ComputerForm.Provider value={bare}>
        <HookNamesContext.Provider value={hookNames}>
          <EditKitContext.Provider value={kit}>
            <OutputContainer settlement={settlement} readOnly suppressNarrativeCta rail={rail} barWord={word} />
          </EditKitContext.Provider>
        </HookNamesContext.Provider>
      </ComputerForm.Provider>
    </PastPage.Provider>
  );
}

const NO_ACTS = /** @type {any[]} */ ([]);
