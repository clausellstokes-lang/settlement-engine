import { emblem } from '../../design/organic/ornament/compose.js';
import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';
import { formatCount } from '../../domain/formatNumber.js';
import { TIER_LABELS } from '../new/design';
import { threatDisplay, isCalmThreat } from '../map/settlementThreat.js';
import { t } from '../../copy/index.js';
import EditableInline from '../primitives/EditableInline.jsx';
import { ClerksWord, Verb } from './Devices.jsx';
import '../../styles/organicDevices.css';
import './dossierBar.css';

/**
 * DossierBar.jsx: THE DOSSIER'S BAR as the look rules it (LOOK FRAME 4, unit C, the eighteenth chair, 2026-12-11; E-40
 * point 3, E-51 point 3, E-54 point 4), for a visitor's face and, since LOOK FRAME 5's unit C2 (E-70 point 4 (b)), for the
 * owner's. MOUNTED BY NOTHING (tests/ui/dossierBarLive.test.jsx holds it so).
 *
 * HANDED, field by field and by their live names, what the live row (dossier/DossierHeaderRow.jsx) is handed, what its
 * narrative slot reads to draw the free view toggle (dossier/DossierNarrativeButtons.jsx) and what the band under it reads
 * (OutputContainer.jsx, the lifecycle band: `playerView`, the stage, the host's navigation back); and one thing more from
 * its mount, THE TITLE ITS HOST PRINTS (`hostTitle`), or nothing. Its defaults are a visitor's face. It reads no store and
 * no record of its own.
 *
 * ITS AUDIENCE, by the live expressions over the same props, never by a prop of its own: the name is the app's own rename
 * primitive, mounted as it is, where the live row's `nameEditable` holds; the owner's facts below stand where the live
 * band's gate holds (`hideHeader` is the host's: it mounts no bar); the choice of view stands where the live toggle stands,
 * and is inert while a regeneration runs, as the live toggle is.
 *
 * WHAT IT PRINTS (the owner's words of 2026-12-15, the twenty-first chair's X-2 point 3 (a); DRAFT ACTIONS 6): THE NAME BY THE
 * WORDS first on the dark: printed unless the host prints the same words as its title (a visitor then reads it once), and
 * always where it is the rename; the town's seal, as the live bar draws it, at the name's right on its line (first, where
 * no name is printed); on a narrated town, on the name's line, the choice between the narrative and the raw simulation,
 * two of the kit's verbs with the chip's own words, the view shown pressed, one group named by the view shown; the tier,
 * the population and the route; the threat where it is not calm and the stress, each as the kit's clerk's word. The one way
 * back and the five steps of the town's standing are drawn no more: the site's own "Library" is the way back. `stage` and
 * `onBack` are still handed by the host (cases name them) and are not read.
 * WHAT THE SAVED PAGE'S HEAD STRIP ALONE HELD (the twentieth chair's T-49 point 9 (g); DRAFT ACTIONS 4, unit 3), handed by
 * the strip's own name, `narrated`, and printed on the owner's face in the strip's words with its hints: the
 * narrative's state where no choice of view is drawn, and the count of hand edits where there are any; and (T-51 point 1 (i); DRAFT
 * ACTIONS 5) the phase's status chip, the chip alone, handed whole by the host as `chip`. The progress of a narration and
 * edit mode's paid verbs are the rail's, never the bar's (E-70 point 4 (b) (iii)): it draws neither.
 * A GALLERY VISITOR'S PAGE (GALLERY VISITOR 1; X-5 point 2 (b), point 3): its host hands `visit`, the listing's own facts the
 * card over the dossier printed before the card went: `name` (the listing's title, printed in place of the town's name), `facts`
 * (words after the bar's own, such as the living world's figure) and `end` (at the bar's right end, one word or several in the same
 * letters: the day it was shared and the count of views; unit (53): an entry may be `{ key, words, tab }`, a link that opens
 * that tab by the host's `openTab`)
 * and `maker` (unit (53): `{ name, mark }`, the maker's public name and the host's picture, at the right end over `end`).
 * Every other host hands none, and the bar is as it was.
 * THE BAR SIMPLIFIED AND SHORTENED (FIXES 6, (BB); the owner's words of 2026-12-19, "keep the black on the phone and desktop just
 * simplify it shorten it", "Remove the raw in the black", "In the black have a "last updated""): on every page but a Gallery
 * visitor's (which keeps its words, its rows and its height) the bar is ONE ROW: the name and the seal (drawn at 30 px, from 38),
 * then the threat's and the stress's clerk's words, and on the maker's own page the narrative's state where it stands ("Narrated";
 * "Raw" is printed no more), the phase's chip and the count of hand edits; the choice of view at the row's right on a narrated
 * town. The kind, the population and the route are the sheet head's, under the bar. On the maker's own saved page alone (the
 * band's gate, no visitor's facts, no preview's word) the row's right end prints "Last updated" and the day the host hands as
 * words (`updated`, the Library card's date in the Gallery's form, galleryUtils.js :: formatDate); no other page prints it.
 * CREATED ON (the owner's order of 08:49 UTC on 2026-12-23, "remove the word saved in the black bar. Rather above the last updated line
 * have a created on line"): above that line, in the same letters, "Created on" and the day the host hands as `created`; a day that is
 * not known prints no line. A SAMPLE SETTLEMENT'S PAIR (SAMPLE WORDS, 2026-12-25): its host hands `pair`, the choice of text drawn whole
 * (dossier/SampleTextPair.jsx), and it stands where a narrated town's choice stands; never both. The chip handed as `chip` prints "Canon" alone and nothing on a settlement not yet canon (PhaseBadge.jsx).
 */
export default function DossierBar({ settlement, stressObj, hostTitle = null, readOnly = true, queueEdit = null, saveId = null,
  allowRename = false, onRenameSettlement = null, playerView = false, stage = 'draft', onBack = null, narrativeEnabled = false,
  aiSettlement = null, aiLoading = false, aiRegenerating = false, storeShowNarrative = false, setShowNarrative = null,
  narrated = null, chip = null, visit = null, word = null, updated = null, created = null, pair = null }) {
  const threat = settlement.config?.monsterThreat;
  const route = settlement.config?.tradeRouteAccess;
  const nameEditable = (!readOnly && queueEdit) || (allowRename && typeof onRenameSettlement === 'function');
  const commitRename = (newName) => {
    if (allowRename && typeof onRenameSettlement === 'function') {
      onRenameSettlement(newName);
    } else if (queueEdit) {
      queueEdit('rename-settlement', { newName });
    }
  };
  const publicDossier = readOnly && !saveId;
  const band = !playerView && !publicDossier;
  const choice = narrativeEnabled && !(!aiSettlement && !aiLoading) && !(aiLoading && !aiRegenerating);
  const regenerating = aiLoading && aiRegenerating;
  const showing = storeShowNarrative ? 'narrated' : 'raw';
  const name = nameEditable ? (
    <EditableInline
      value={settlement.name || ''}
      ariaLabel={`Rename ${settlement.name || 'settlement'}`}
      provenance={{ kind: 'rename-settlement', entityId: saveId || 'unsaved' }}
      onCommit={commitRename}
    />
  ) : (visit?.name || settlement.name);
  const named = nameEditable || hostTitle !== settlement.name;
  // A GALLERY VISITOR'S BAR (V3, the chair's order of 01:07 UTC on 2026-12-16): a dot between every two facts (the tier carries its
  // own after it) and between the day and the count at the bar's right end; drawn on a visitor's bar alone, never spoken.
  const seen = { pop: settlement.population != null, threat: !!threat && !isCalmThreat(threat) };
  const dotted = (/** @type {any} */ el, /** @type {number} */ i) => (
    <span key={`f-${el.key}`} className="lk-db__fact">{i > 0 && <span className="lk-db__dot" aria-hidden="true">{'\u00B7'}</span>}{el}</span>);
  const ends = [].concat(visit?.end ?? []).filter(Boolean);
  // the sheet's case: the first letter up, the rest as written
  const sheetWord = (w) => { const s = String(w ?? ''); return s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : s; };
  // the right end's line: the day, the count of views and, as the host hands it, the count of comments, which opens them (unit (53))
  const endLine = (
    <span className="lk-db__end"><span className="lk-db__row">{ends.map((e, i) => dotted(typeof e === 'string' ? <span key={e}>{e}</span>
      : <a key={e.key} className="lk-db__endlink" href={`#sf-panel-${e.tab}`} onClick={(ev) => { ev.preventDefault(); visit?.openTab?.(e.tab); }}>{e.words}</a>, i))}</span></span>
  );
  const row = !visit; // THE ONE ROW (FIXES 6, (BB)): every bar but a Gallery visitor's
  const seal = <span className="lk-db__seal" aria-hidden="true" dangerouslySetInnerHTML={{ __html: emblem(settlement.name || 'settlement', { mode: 'field', size: row ? 30 : 38 }) }} />;
  // THE NAME FIRST ON THE DARK, THE SEAL AT ITS RIGHT (the owner's words of 2026-12-15; X-2 point 3 (a)): where no name is printed
  // the seal stands where it stood, first.
  return (
    <div className="lk-db" data-dark-bar="">
      {!named && seal}
      <div className={['lk-db__id', (choice || pair) && 'lk-db__id--wide', row && 'lk-db__id--row'].filter(Boolean).join(' ')}>
        {(named || choice || pair) && (
          <div className="lk-db__nameline">
            {named && <div className="lk-db__name">{name}</div>}
            {named && seal}
            {choice && (
              <span className="lk-db__choice" role="group" aria-label="Text shown">
                {['narrated', 'raw'].map((v) => (
                  <Verb key={v} onAction={() => setShowNarrative?.(v === 'narrated')} pressed={v === showing} disabled={regenerating}>{t(`state.badges.${v}`)}</Verb>
                ))}
              </span>
            )}
            {!choice && pair}
          </div>
        )}
        <div className={visit ? 'lk-db__facts lk-db__row' : 'lk-db__facts'}>
          {/* A GALLERY VISITOR'S BAR: the kind, the population, the road as the sheet names it, the host's facts (the terrain), then the
              war's words, in the line's one case. EVERY DOT BY ONE RULE (NEW WORDS 4, row 258): it stands before its fact and goes
              with it, the same room on both sides, and the one that would begin a line is not seen (dossierBar.css). */}
          {visit && [
            <span key="tier" className="lk-db__tier">{TIER_LABELS[settlement.tier] || settlement.tier}</span>,
            seen.pop && <span key="pop">{'population ' + formatCount(settlement.population)}</span>,
            route && <span key="route">{sheetWord(route.replace(/_/g, ' '))}</span>,
            ...(visit.facts || []).map((f) => <span key={f}>{f}</span>),
            seen.threat && <span key="threat">{sheetWord(threatDisplay(threat)?.label || threat)}</span>,
            stressObj && <span key="stress">{sheetWord(stressObj.label)}</span>,
          ].filter(Boolean).map(dotted)}
          {!visit && seen.threat && <ClerksWord>{threatDisplay(threat)?.label || threat}</ClerksWord>}
          {!visit && stressObj && <ClerksWord>{crisisNamePrinted(stressObj.label)}</ClerksWord>}
          {/* the narrative's state where it stands; "Raw" is printed no more (the owner's word: "Remove the raw in the black") */}
          {band && !choice && narrated && <span>{t('state.badges.narrated')}</span>}
          {band && chip}
        </div>
      </div>
      {visit?.maker ? (
        <div className="lk-db__side">
          {/* THE MAKER (GALLERY VISITOR 1, unit (53)): "by", the public name in the bar's gold serif, the host's picture after it */}
          {/* MAKERS 1 (d): the host may hand `link`, which wraps the name and the picture together in ONE link */}
          <div className="lk-db__maker"><span className="lk-db__by">by</span>{(visit.maker.link || ((x) => x))(<><span className="lk-db__makername">{visit.maker.name}</span>{visit.maker.mark ?? null}</>)}</div>
          {ends.length > 0 && endLine}
        </div>
      ) : (ends.length > 0 && endLine)}
      {/* CREATED ON over LAST UPDATED (FIXES 6, (BB)): the maker's own saved page alone, at the row's right end in the visitor's end's letters; on a
          phone, where the row cannot hold it, they fold whole under the row at its left (a flex item at its own width: never cut) */}
      {row && band && !word && updated && (
        <div className="lk-db__end lk-db__days">
          {created && <span className="lk-db__created">{`Created on ${created}`}</span>}
          <span className="lk-db__updated">{`Last updated ${updated}`}</span>
        </div>
      )}
      {/* THE MAKER'S PREVIEW (EDIT PAGE 6, (V3)): the one word, in the name's letters and the bar's ink; a word and no control */}
      {word && <span className="lk-db__word">{word}</span>}
    </div>
  );
}
