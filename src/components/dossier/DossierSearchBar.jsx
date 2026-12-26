/**
 * DossierSearchBar — the dossier search's field, above the group strip (RULINGS-CROSS X-19,
 * corrected by X-19b; BUILD-W2-SEARCH U4). Scoped to the open dossier; the cmd-K palette stays
 * the global jump bar and is not duplicated here.
 *
 * Keyboard: typing searches, and the results take the tab body's place (DossierSearchResults);
 * the field is a SEARCHBOX pointing its aria-controls at that region, not a combobox, because
 * X-19b withdrew the popup list of rows a combobox announces (and a dossier's only combobox is
 * an authoring lever, tests/components/npcAuthoringScope.test.jsx). Escape clears, which returns the reader to
 * the tab they were on, because the tab state was never touched; Enter opens the best result's
 * owning tab and lands on that object's card when it is an indexed entity, or at its place where it has one there (openPageAt.js).
 *
 * Controlled: OutputContainer owns the query (its tab setter clears it, so opening any tab ends
 * the search). Lazy, like the palette's body: the container imports this file through
 * React.lazy. It imports no icon library (the icons-off law): the glass at its left end is the site's own ink mark.
 *
 * THE NEW LOOK (LOOK CHROME 1, 2026-12-14): the field is the kit's ruled slip (`lk-search`) on a page of the kit, as
 * the rebuilt Services tab keeps its own; the clear control is the house Button with its box unset, its mark drawn by
 * the sheet (organicChrome.css), named "Clear search" as before.
 */
import { useEditKit } from '../editKit/EditKitContext.jsx'; import { usedTool } from '../../lib/usage.js';
import { useContext, useMemo } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicChrome.css';
import { Surface } from '../organic/Manuscript.jsx';
import Button from '../primitives/Button.jsx'; import useIsMobile from '../../hooks/useIsMobile.js';
import InkMark from '../primitives/InkMark.jsx';
import { useStore } from '../../store/index.js'; import { shownCustomTraditions } from '../../lib/customContentDraw.js';
import { useDossierEntities } from './DossierEntityContext.jsx';
import { searchDossier, isSearchActive, SEARCH_RESULTS_ID } from '../../domain/dossier/dossierSearch.js';
import { printRecordOf } from '../../domain/display/printRecord.js';
import { openPageAt, placeOf } from './openPageAt.js';
import { searchExampleFor } from '../../domain/dossier/dossierSearchExample.js';

/** A control as plain marks (the rebuilt Services tab's AS_WORDS): a box round a mark is a pill. */
const AS_WORDS = Object.freeze({ border: undefined, padding: undefined, minHeight: undefined, fontSize: undefined,
  fontWeight: undefined, fontFamily: undefined, color: undefined, transition: undefined });

/**
 * @param {{
 *   query: string,
 *   onQueryChange: (next: string) => void,
 *   settlement: object,
 *   tabs: Array<{ id: string }>,
 *   publicDossier?: boolean,
 *   playerView?: boolean,
 *   onOpenTab: (tabId: string) => void,
 * }} props
 */
export default function DossierSearchBar({ query, onQueryChange, settlement, tabs, publicDossier = false, playerView = false, onOpenTab }) {
  const { index, navigateToEntity } = useDossierEntities();
  const { laid } = useEditKit(); // QUILLS 1: the maker's own words are what their search reads
  const customTraditions = useStore(shownCustomTraditions); const { fromBefore = false } = useContext(ReaderRulesContext);
  const active = isSearchActive(query);
  // "Jump to" and "Actions" stand at the line's end on a phone: the hint is printed whole without its example, and on the narrowest as its first word
  const narrow = useIsMobile(480);
  const narrowest = useIsMobile(389);
  const tabIds = (tabs || []).map((t) => t.id).join(' ');
  // The example: a common word this search finds on this page for this reader (dossierSearchExample.js), else none.
  const example = useMemo(() => searchExampleFor(publicDossier ? settlement : printRecordOf(settlement, { audience: 'owner' }),
    { publicDossier, playerView, fromBefore }, { tabs: tabIds ? tabIds.split(' ') : [], customTraditions, nameSource: settlement }),
  [settlement, publicDossier, playerView, fromBefore, tabIds, customTraditions]);

  // Enter: the best object of the best group. An indexed entity lands on its own card (the
  // navigator switches tab, focuses and scrolls); anything else opens its owning tab.
  const openBest = () => {
    const { groups } = searchDossier(publicDossier ? settlement : printRecordOf(laid || settlement, { audience: 'owner' }), query, { publicDossier, playerView, fromBefore }, // SURVEY S-A-2
      { tabs: (tabs || []).map((t) => t.id), customTraditions });
    const best = groups[0]?.objects[0];
    usedTool('dossier_search', best ? 'found' : 'nothing_found'); if (!best) return;
    const entry = best.id ? index?.resolve?.(best.id) : null;
    if (entry && entry.tab === best.tab && entry.identity?.interactive !== false) navigateToEntity(best.id);
    else openPageAt(onOpenTab, best.tab, placeOf(best)); // a rumour, a good, a force, the crisis, the seat: at its place
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && query) {
      e.preventDefault();
      e.stopPropagation();
      onQueryChange('');
    } else if (e.key === 'Enter' && active) {
      e.preventDefault();
      openBest();
    }
  };

  return (
    <Surface role="search" className="lk-page lk-chrome-search" data-look-page="">
      <InkMark kind="glass" className="lk-chrome-glass" />
      <input
        type="text"
        className="lk-search"
        value={query}
        onChange={(e) => { if (!query && e.target.value) usedTool('dossier_search', 'open'); onQueryChange(e.target.value); }}
        onKeyDown={onKeyDown}
        role="searchbox"
        aria-label="Search this dossier"
        aria-controls={SEARCH_RESULTS_ID}
        placeholder={narrowest ? 'Search' : example && !narrow ? `Search this dossier: ${example}` : 'Search this dossier'} // the owner's words of about 05:29 and 05:38 UTC on 2026-12-20 (AA-9 point 3); the example found where it is shown (WORDS 3 unit 3)
        autoComplete="off"
      />
      {query && <Button type="button" variant="ghost" className="lk-chrome-clear" style={AS_WORDS} aria-label="Clear search"
        title="Clear search" onClick={() => onQueryChange('')} />}
    </Surface>
  );
}
import { ReaderRulesContext } from '../new/readerRules.js'; // who reads; at the end of the file, so no cited line moves
