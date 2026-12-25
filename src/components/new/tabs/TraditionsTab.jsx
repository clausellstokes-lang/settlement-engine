/**
 * TraditionsTab — the dossier's "Traditions" World-area sub-tab (THE TRADITIONS
 * wave, Engine Lift #4, slice T-1). It voices a settlement's holidays, festivals,
 * and rites in the register: the singular founding observance and the customs the
 * town accrued as it grew.
 *
 * TWO MODES, ONE SURFACE (the town-map view-time-projection precedent):
 *  • ENGINE mode — a lit campaign carries `settlement.traditions` (the mirror the
 *    T-2 mover writes) with live ownership, last outcomes, and a mutation history.
 *    Rendered read-only. (No settlement carries the mirror yet in this slice; the
 *    branch is here so T-2 lights it with no tab change.)
 *  • PREVIEW mode — a draft/uncampaigned settlement has no mirror, so the tab calls
 *    the SAME pure `deriveFoundingTraditions` view-time and shows the FOUNDING
 *    traditions: what the town has kept since the beginning. Ownership and outcomes
 *    exist only where time exists, so the preview prints no owner or outcome row at all
 *    (chair ruling 2026-10-30: two placeholder dashes are labels with no content).
 *
 * Pure read: ZERO settlement-object writes, ZERO store writes. Lazy chunk
 * (OutputContainer lazy-imports this file via dossierLazyTabs) — zero first-paint
 * bytes; the genesis leaf + corpus ride this chunk, never the eager graph.
 */

import CardVoice from '../../primitives/CardVoice.jsx';
import { traditionCardId } from '../../../domain/voices/cardIds.js';
import { useMemo } from 'react';
import '../../../styles/organicDevices.css';
import '../../../styles/organicTraditions.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { Entry, SectionHead, labelWords } from '../../organic/Devices.jsx';
import { shownTraditionsOf, sameWindowPlan, descriptionSetOf } from '../../../domain/traditions/shownTraditions.js';
import { describeTradition } from '../../../domain/traditions/traditionDescription.js';
import { publicProseOf } from '../../../domain/display/publicProse.js';
import { useStore } from '../../../store/index.js'; import { useLiveSaves } from '../../dossier/pastPage.js'; import { shownCustomTraditions } from '../../../lib/customContentDraw.js';
import { MentionText } from '../../ProseParagraph.jsx';
import { traditionRowOf, traditionsInOrder } from './traditionsView.js';

/**
 * THE LOOK (LOOK WORLD A 2, 2026-12-15; the owner's order of 2026-12-14, "new look please"): the tab set in the kit's
 * devices, in place: its props, its exports (`TraditionRow`, which the dossier search mounts, and the default) and its
 * callers are unchanged; the row's derivations moved unchanged into traditionsView.js; it prints the words it printed,
 * in the order it printed them. A tradition is an entry: its name the lead-in, its motif chip the clerk's word, then its
 * calendar line, its description, its card's one quote, its owner and last outcome as the entry's run-in lines, and its
 * provenance in italics. The motif's glyph stamp (an icon) and the bordered card are not drawn. No head, as before.
 */

/** A tradition row: name, motif element, window phrase, and (engine mode
 *  only) owner, last outcome and provenance. Exported for the dossier search (W2-SEARCH U2).
 *  `sameWindowAs` (the tab's plan, X-50 F2 REPEAT-ONCE): the name of an earlier tradition on
 *  the tab kept in the same weeks; the calendar line then names it instead of repeating. */
export function TraditionRow({ rec, preview, sameWindowAs = null, description = '', calendarLine = null }) {
  const saves = useLiveSaves();
  const nameOf = (id) => (Array.isArray(saves) ? saves.find((s) => String(s?.id) === id) : null)?.name;
  const { owner, outcome, provenance, motifChip, when } = traditionRowOf(rec, preview, sameWindowAs, calendarLine, nameOf);
  return (
    <Entry className="lk-traditions-rite" name={rec.name} word={motifChip}>
      {/* none for a DM's rite (no window: the form has no date, POINT 128 U3 (a)) */}
      {when !== null && <p className="lk-traditions-when">{when}</p>}
      {/* THE DESCRIPTION (TRAD-1): two or three plain sentences from the town's own record
          (domain/traditions/traditionDescription.js), composed for this page's audience. */}
      {description && <p data-testid="tradition-description"><MentionText text={description} /></p>}
      {/* THE CARD'S ONE QUOTE (S-G1): under the description */}
      <CardVoice kind="tradition" id={traditionCardId(rec, !preview)} />
      {/* The owner and the last outcome (engine mode only): the entry's run-in lines, in the kit's form, before the
          provenance as the row printed them. */}
      {!preview && <>
        <p className="lk-entry__line"><span className="lk-entry__label">{labelWords('Kept by')}</span> <MentionText text={owner} structural /></p>
        <p className="lk-entry__line"><span className="lk-entry__label">{labelWords('Last held')}</span> {outcome}</p>
      </>}
      {provenance && <p className="lk-i lk-traditions-provenance">{provenance}</p>}
    </Entry>
  );
}

/** A row of the shared page (CTR9): the owner's save drew its chip, calendar line and the reader's description as text. */
function SharedTraditionRow({ row }) {
  const description = typeof row.text === 'string' ? row.text : '';
  const calendarLine = typeof row.when === 'string' ? row.when : '';
  return (
    <TraditionRow rec={{ id: row.id, name: row.name, chip: row.chip, coreMotif: { element: row.element } }}
      preview description={description} calendarLine={calendarLine} />
  );
}

/** A row of the owner's page (or the owner's player view): the description is composed here for this page's audience,
 *  over the audience's set (`descriptionSet`, TRAD-4 unit 10: no town prints the same sentence in two of its rites). */
function OwnTraditionRow({ rec, preview, sameWindowAs, settlement, audience, descriptionSet }) {
  const described = describeTradition(rec, settlement, { audience, set: descriptionSet });
  return <TraditionRow rec={rec} preview={preview} sameWindowAs={sameWindowAs} description={described ? described.text : ''} />;
}

/**
 * @param {{ settlement: any, saveId?: string|null, publicDossier?: boolean, playerView?: boolean }} props
 *   `publicDossier` (a shared page: the record has no seed): the tab prints the traditions the OWNER's save drew as text
 *   (`publicProse`, site `traditions`, CTR9) and never derives a set. `playerView`: the owner's own page read as the
 *   players read it; the description is composed for the reader. Neither given: the owner's page.
 */
export default function TraditionsTab({ settlement, publicDossier = false, playerView = false }) {
  // WB-j genesis consumption — a DM's authored custom traditions merge into the PREVIEW founding set; the lit mirror
  // is the tick mover's authored truth. The set, the admissible rows (CENSUS-3b unit 5) and the calendar plan are the
  // one helper's (domain/traditions/shownTraditions.js), which the save-time composer of the shared page also reads.
  const customTraditions = useStore(shownCustomTraditions);
  const shown = useMemo(
    () => (publicDossier ? null : shownTraditionsOf(settlement, customTraditions)),
    [publicDossier, settlement, customTraditions],
  );
  // THE SHARED PAGE (CTR9): the owner's set and the reader's descriptions, as the owner's save drew them. A page saved
  // before the traditions were drawn carries none, and prints no set the owner never saw.
  const sharedRows = publicDossier ? publicProseOf(settlement, 'traditions') : null;
  const preview = publicDossier ? true : !!shown?.preview;
  const traditions = publicDossier ? (Array.isArray(sharedRows) ? sharedRows : []) : traditionsInOrder(shown?.recs || []); // by week, before the plan below names a window's first; a shared page prints the rows as the save drew them
  const audience = playerView ? 'reader' : 'owner';
  // THE SET THE DESCRIPTIONS ROTATE OVER (TRAD-4 unit 10; shownTraditions.js :: descriptionSetOf): the owner's set for the
  // owner's page; in the player view the drawn set the shared page serves (CTR11), so the town reads the same on both.
  const descriptionSet = useMemo(
    () => (publicDossier ? null : descriptionSetOf(settlement, audience, customTraditions)),
    [publicDossier, settlement, audience, customTraditions],
  );

  const name = settlement?.name || settlement?.identity?.name || 'this settlement';
  // ONE CALENDAR LINE PER WINDOW (X-50, F2 REPEAT-ONCE): two traditions kept in the same weeks
  // are two facts and both stand; the window prints once, on the first, and a later card names it.
  const windowPlan = publicDossier ? new Map() : sameWindowPlan(traditions);

  if (!traditions || traditions.length === 0) {
    return (
      <Surface as="article" data-testid="traditions-tab" className="lk-page lk-traditions-page">
        <SectionHead>Traditions</SectionHead>
        <p className="lk-traditions-empty">{publicDossier ? <>No traditions shared.</> : <>No traditions recorded.</>}</p>
      </Surface>
    );
  }

  return (
    <Surface as="article" data-testid="traditions-tab" className="lk-page lk-traditions-page">
      <SectionHead>Traditions</SectionHead>
      <div className="lk-traditions-list">
        {traditions.map((rec, i) => (publicDossier
          ? <SharedTraditionRow key={rec.id || i} row={rec} />
          : <OwnTraditionRow key={rec.id} rec={rec} preview={preview} sameWindowAs={windowPlan.get(rec.id) ?? null} settlement={settlement} audience={audience} descriptionSet={descriptionSet} />
        ))}
      </div>
    </Surface>
  );
}
