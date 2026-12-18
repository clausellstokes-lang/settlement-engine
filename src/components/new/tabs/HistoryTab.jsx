import { VoicesAudienceContext, useVoicesModule } from '../../primitives/CardVoice.jsx';
import { tensionCardId } from '../../../domain/voices/cardIds.js';
import React, { useContext, useState, useMemo } from 'react';
import '../../../styles/organicDevices.css';
import '../../../styles/organicHistory.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { SheetHead, SectionFold, Entry, FieldList, CommaLine, ClerksWord, Fold, Timeline, Verb, labelWords } from '../../organic/Devices.jsx';
import { NarrativeNote } from '../NarrativeNote';
// THE GENERAL DESK IS REACHED THROUGH ITS ONE CALLER (the mount registry's ARM 2), which
// also owns the §885.3 public gate: corpus prose is a PAID surface and this tab is not
// filtered off a free gallery dossier.
import { generalDeskLines } from '../generalDeskRead.js';
import EntityLink from '../../primitives/EntityLink.jsx';
import { linkMentions } from '../../../domain/dossier/linkMentions.js';
import { useDossierEntities } from '../../dossier/DossierEntityContext.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import { entityAnchor, eventIdFor } from '../../../domain/dossier/entityLinks.js';
import { useEntityFocus } from '../../dossier/useEntityFocus.js';
import { eventOf, paragraphOf, tensionOf, timelineOf } from './historyView.js';
// EDIT MODE ON THE MAKER'S OWN PAGE (EDIT KIT 1, unit K4, the pattern): each part's marks and each field's words through the kit;
// inert on every other page (editKit/EditKitContext.jsx).
import PartMarks, { FieldWords, useFieldStands } from '../../editKit/PartMarks.jsx';
import { CARD_KINDS } from '../../../domain/display/galleryVeil.js';
import { partPath } from '../../../domain/editKit/partFields.js';
import { headIn, DEVICE_CHOICES } from '../../../design/organic/deviceChoices.js';

/** A card's eye address, the veil's own grammar and the card's veil id (galleryVeil.js :: CARD_KINDS); none for a card with no record of its own. */
const cardAddress = (kind, card) => (card && typeof card === 'object' ? `card:${kind}:${CARD_KINDS[kind].idOf(card)}` : null);

// Recency label (the event's era word; read here by the desk's and the arrival scene's own contracts)
const recencyLabel = yrs => yrs<=10?'Recent':yrs<=30?'Living memory':yrs<=80?'Last century':yrs<=200?'Ancient':'Deep history';

/**
 * tabs/HistoryTab.jsx: THE HISTORY TAB, SET IN THE KIT'S DEVICES (LOOK WORLD A 1, 2026-12-14; the owner's order of
 * 2026-12-14, "new look please"). Rebuilt in place: its props, its exports and its callers are unchanged; its derivations
 * moved unchanged into historyView.js; it prints the words it printed, in the form of the look's History sample
 * (samples/look/LookHistory.jsx), which the owner has seen.
 *
 * THE FORMS: the head is the kit's sheet head (the town's name, its age, the quoted character, Regenerate the kit's verb);
 * each of the three blocks a section fold, open at first paint as the live folds were; a tension an entry (its kind the
 * lead-in, its one severity word beside it, its sentence, its quote, its parties a comma line); the founding a field list
 * with its two sentences beneath; an event an entry in the annals (its years and its era in the margin, its name the
 * lead-in, its kind the clerk's word, its scale beside it), its lasting effects in the kit's small fold, one open at a
 * time; an event still relevant today wears the kit's one rubric rule; the strip of years the kit's timeline, its ends
 * "Founded" and "Now", each point's age at its tick with the strip's title, its kinds' words beneath. Every link in the
 * look's form (`LOOK_LINK_STYLE`).
 *
 * A READER'S PAGE READS THE RECORD IT IS HANDED: the owner's page reads the GATED record (`printRecordOf`, owner), as the
 * PDF and the Plot Hooks tab do; a reader's reads the record as stored (S-E-4).
 */

/**
 * ProseParagraph.jsx :: MentionText, mirrored with the look's link form (E-28 point 6), as the People roll's
 * PeopleMentions mirrors it: the same `linkMentions`, each link in the look's form.
 */
function HistoryMentions({ text, selfId = null, structural = false }) {
  const { index, scope } = useDossierEntities();
  if (typeof text !== 'string' || !text) return text ?? null;
  const segments = linkMentions(text, index, scope, { selfId, structural });
  if (segments.length === 1 && segments[0].type === 'text') return text;
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : seg.value))}</>;
}

/** ProseBlock's one paragraph, in the look: the same weave, the same mentions, one italic paragraph. */
function HistoryProse({ lines, settlementName, tier }) {
  const paragraph = paragraphOf(lines, settlementName, tier);
  if (!paragraph) return null;
  return <p className="lk-i lk-history-prose"><HistoryMentions text={paragraph} /></p>;
}

/**
 * A TENSION'S ONE QUOTE, SET AS THE KIT'S QUOTATION WITH ITS SPEAKER (the chair's ruling of 2026-12-15 on History beside
 * its mock: the sample's form). The quote is CardVoice's own (primitives/CardVoice.jsx, not changed): the same audience,
 * the same module and plan, the same line, the same words and byline, the DM's mark on a liar's line, the same hooks;
 * only its form is the kit's: indented italic words, the speaker beneath in plain type, no box.
 */
function TensionVoice({ id }) {
  const { audience, customTraditions, settlement } = useContext(VoicesAudienceContext);
  const owner = audience === 'owner' && !!settlement && !!id;
  const mod = useVoicesModule(owner);
  if (!owner || !mod) return null;
  const quote = mod.quoteFor(mod.voicePlanOf(settlement, { audience, customTraditions }), 'tension', id);
  if (!quote) return null;
  const { name, role } = quote.speaker;
  return (
    <blockquote className="lk-quote lk-history-voice" data-testid="card-voice" data-voice-line={quote.lineId} data-voice-kind="tension">
      <p>{`“${quote.text}”`}</p>
      <p data-testid="card-voice-by" className="lk-history-voice-by">{role ? `${name}, ${role}` : name}</p>
      {quote.liar && (
        <p data-testid="card-voice-dm" data-layer="dm" className="lk-history-voice-dm">
          <span className="lk-history-voice-mark">DM</span>{` In truth, ${quote.liar.inTruth}.`}
        </p>
      )}
    </blockquote>
  );
}

/**
 * One current-tension row (BUILD-W2-SEARCH U2: the dossier search mounts a tension through its own row), an entry.
 * The tension's plot hooks live on the Plot Hooks tab (X-2).
 */
export function TensionRow({t, settlement, index = null}) {
  const v = tensionOf(t, settlement);
  const at = Number.isInteger(index) ? partPath('tension', index) : null;
  const wordsAt = at && (typeof t === 'string' ? at : (typeof t?.description === 'string' ? [...at, 'description'] : null));
  const address = cardAddress('tension', t);
  return (
    <Entry className="lk-history-tension" name={v.label}
      particulars={v.sevOne && <span className="lk-history-scale">{v.sevOne}</span>}>
      <p>{wordsAt ? <FieldWords path={wordsAt}><HistoryMentions text={v.text}/></FieldWords> : <HistoryMentions text={v.text}/>}
        {(address || wordsAt) && <PartMarks address={address || `part:tension:${index}`} label={v.label} eye={!!address} quill={!!wordsAt} path={at} />}</p>
      {/* THE CARD'S ONE QUOTE (S-G1; ruling 4: the History card, never the Overview's row) */}
      {typeof t==='object'&&<TensionVoice id={tensionCardId(t)} />}
      {t.factions?.length>0&&<CommaLine items={t.factions.map((f,j)=><HistoryMentions key={j} text={f} structural/>)} />}
    </Entry>
  );
}

/**
 * One historical-event card (BUILD-W2-SEARCH U2), an entry of the annals. `h` is the settlement's history (the
 * still-relevant mark reads it); the tab owns which card is open and hands each card `isExp` and `onToggle`. A card with
 * lasting effects folds them in the kit's small fold: a press on its line opens or shuts it through `onToggle`, as the
 * live card's press did, and a link inside it follows its own address.
 */
export function HistoryEventCard({evt, h, isExp, onToggle, index = null}) {
  const v = eventOf(evt, h);
  const at = Number.isInteger(index) ? partPath('event', index) : null;
  const stands = useFieldStands();
  const descAt = at && typeof evt?.description === 'string' ? [...at, 'description'] : null;
  const nameAt = at && typeof evt?.name === 'string' ? [...at, 'name'] : null;
  const address = cardAddress('event', evt);
  // X-20 (c): a link to this event opens its detail and scrolls the card to the top. The tab
  // owns which card is open, so focus asks it through `onToggle`, and only when closed.
  const evtId = eventIdFor(evt);
  const { ref: focusRef } = useEntityFocus(evtId, () => { if (!isExp && evt.lastingEffects?.length) onToggle(); });
  const lead = (
    <>
      <p className="lk-entry__lead">
        <span className="lk-entry__name">{nameAt ? <FieldWords path={nameAt}>{v.name}</FieldWords> : v.name}</span>
        {v.typeLabel && <> <ClerksWord>{v.typeLabel}</ClerksWord></>}
        {v.sev && <span className="lk-entry__parts"><span className="lk-history-scale">{v.sev}</span></span>}
      </p>
      {(!descAt || stands(descAt)) && <div className="lk-entry__desc"><p>{descAt
        ? <FieldWords path={descAt}><HistoryMentions text={v.sentence} selfId={evtId}/></FieldWords>
        : <HistoryMentions text={v.sentence} selfId={evtId}/>}
        {address && <PartMarks address={address} label={v.name || 'event'} eye quill={!!at} path={at} />}</p></div>}
    </>
  );
  // The fold's line is the card's own control: its press goes to the tab (one card open at a time), never to the
  // browser's own toggle, so the fold shows exactly the tab's state. A press on a link inside it is the link's.
  const onPress = (e) => {
    if (!v.effects || !e.target?.closest) return;
    if (e.target.closest('a, button')) return;
    const summary = e.target.closest('summary');
    if (!summary || summary.parentElement?.parentElement?.parentElement !== e.currentTarget) return;
    e.preventDefault();
    onToggle();
  };
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the press is the fold's own summary's (a real control the keyboard reaches; Enter and Space fire this click); the section only routes it to the tab
    <section ref={focusRef} id={evtId ? entityAnchor('event', { id: evtId }) : undefined} onClick={onPress}
      className={['lk-entry', 'lk-entry--keyed', v.open && 'lk-entry--crisis', 'lk-history-annal'].filter(Boolean).join(' ')}
      data-open-thread={v.open ? 'true' : undefined}>
      <div className="lk-entry__key">
        <span className="lk-history-date">{v.when}</span>
        <span className="lk-history-era">{recencyLabel(evt.yearsAgo||0)}</span>
      </div>
      <div className="lk-entry__body">
        {v.effects ? (
          <Fold summary={lead} open={!!isExp}>
            {/* The event's plot hooks live on the Plot Hooks tab (X-2). Printed while the card is open, as before. */}
            {isExp&&<p className="lk-entry__line">
              <span className="lk-entry__label">{labelWords('Lasting Effects')}</span> {at
                ? v.effects.map((x, j) => <React.Fragment key={j}>{j > 0 && ' · '}<FieldWords path={[...at, 'lastingEffects', j]}><HistoryMentions text={x} selfId={evtId}/></FieldWords></React.Fragment>)
                : <HistoryMentions text={v.effects.join(' · ')} selfId={evtId}/>}
            </p>}
          </Fold>
        ) : lead}
      </div>
    </section>
  );
}

// RECENT EVENTS ARE THE CHRONICLE'S (chair ruling H5, 2026-10-30): the slice this tab
// re-styled was the Chronicle feed's first eight rows, so it is cut and the Chronicle tab
// is the feed's one home. The router may still pass `recentEvents`; nothing reads it.
export function HistoryTab({settlement:r, narrativeNote, onReroll, publicDossier = false, playerView = false}) {
  const [expandedEvent, setExpandedEvent] = useState(null);
  const stands = useFieldStands();
  // DS-GEN-9 (who this town is, and the one event it is still explained by), DS-GEN-14
  // (founded once, grown since) and DS-GEN-16 (what the record still carries forward).
  // ⭐ MEMOISED, AND ABOVE THE EARLY RETURN (ARCH §4.1, X-F9, SEAM car 3g): from car 3 this
  // call composes eleven of the desk's blocks through `composeStateProse` rather than through
  // a single kernel read. The result is a pure function of the settlement and the two view flags.
  const historyDesk = useMemo(
    () => generalDeskLines(r, {publicDossier, playerView, publicSite: 'general:history', tier: r?.tier}).history,
    [r, publicDossier, playerView],
  );
  if (!r?.history) {
    return (
      <Surface as="article" className="lk-page lk-history-page">
        <p className="lk-history-empty">No historical data available.</p>
      </Surface>
    );
  }
  const h = (publicDossier ? r : printRecordOf(r, { audience: 'owner' })).history; // S-E-4 (the chair's 19:55): the owner's tab reads the GATED record (its events' hooks, its open dots), as the PDF and the Plot Hooks tab do; a reader's as stored
  // DS-GEN-9 (history.identity) and DS-GEN-16 (history.record) are GLANCE rows by chair
  // ruling (H3, H4): the founding line is the history desk's one sentence on this page.
  const {foundedLine, legacyLines} = historyDesk;
  const {founding, historicalEvents=[], currentTensions=[], historicalCharacter, age} = h;

  // Sort events most recent first
  // each event keeps its place in the record (the gated record keeps every event in its order), for its fields' paths
  const sortedEvents = historicalEvents.map((evt, at) => ({ evt, at })).sort((a,b) => (a.evt.yearsAgo||0)-(b.evt.yearsAgo||0));
  const strip = timelineOf(h);
  const foundingAt = partPath('founding');
  const foundingRows = founding ? [
    {label:'Origin',     key:'reason'},
    {label:'Founded by', key:'foundedBy'},
    {label:'Early trial',key:'initialChallenge'},
    {label:'How survived',key:'overcoming'},
  ].map(f=>({...f, value:founding[f.key]})).filter(f=>f.value && stands([...foundingAt, f.key]))
    .map(({label,key,value})=>({label, value:<FieldWords path={[...foundingAt, key]}><HistoryMentions text={value}/></FieldWords>})) : [];

  return (
    <Surface as="article" className="lk-page lk-history-page">
      <NarrativeNote note={narrativeNote} />

      {/* ── THE HEAD: the town's name, its age, its character. The "Keep this history" padlock is gone (owner order
          2026-09-17, "remove the other padlocks"); the Reroll it wrapped stays, for a viewer who may roll. */}
      <SheetHead name={r.name} particulars={[`${age} years old`]}
        lines={historicalCharacter&&<p className="lk-head__line lk-i lk-history-character">"<HistoryMentions text={historicalCharacter}/>"</p>}
        controls={onReroll && <Verb onAction={onReroll}>Regenerate</Verb>} />

      {/* ── CURRENT TENSIONS (most DM-relevant: first) */}
      {currentTensions.length>0&&<SectionFold id="history-tensions" head={`Current Tensions (${currentTensions.length})`}>
        {currentTensions.map((t,i)=><TensionRow key={i} t={t} settlement={r} index={i}/>)}
      </SectionFold>}

      {/* ── FOUNDING */}
      {founding&&<SectionFold id="history-founding" head={<>{headIn('Founding', DEVICE_CHOICES.headCase)}<PartMarks address="part:history.founding" label="Founding" quill path={foundingAt} /></>}>
        {foundingRows.length>0&&<FieldList rows={foundingRows} />}
        {founding.stressNote&&stands([...foundingAt, 'stressNote'])&&<p className="lk-i lk-history-prose"><FieldWords path={[...foundingAt, 'stressNote']}>{founding.stressNote}</FieldWords></p>}
        {/* ── DS-GEN-14 (history.founded): the one sentence of texture, coupled to the founding facts it explains
            (chair ruling H3), UNDER them (the block law, X-16: prose never above the fact it explains). */}
        {foundedLine&&<HistoryProse lines={[foundedLine]} settlementName={r.name} tier={r.tier}/>}
      </SectionFold>}

      {/* ── MAJOR HISTORICAL EVENTS (sorted recent first); THE TIMELINE IS THE EVENTS' HEADER (chair ruling H6) */}
      {sortedEvents.length>0&&<SectionFold id="history-events" head={`Major Historical Events (${sortedEvents.length})`}>
        {strip&&<div data-testid="history-timeline" className="lk-history-strip">
          <Timeline from="Founded" to="Now" legend={strip.legend} points={strip.points.map((p)=>({
            at: p.at,
            label: <span title={p.title} className={p.open ? 'lk-history-open' : undefined}>{p.words}</span>,
          }))} />
        </div>}
        <div className="lk-history-annals">
          {sortedEvents.map(({evt, at},i)=><HistoryEventCard key={i} evt={evt} h={h} index={at} isExp={expandedEvent===i} onToggle={()=>setExpandedEvent(expandedEvent===i?null:i)}/>)}
        </div>
        {/* ── DS-GEN-16 (history.legacy): the recent blow in living memory and the record's
            past-to-present link, UNDER the events they name (X-16). W5 construction 2026-11-07. */}
        {legacyLines.length>0&&<HistoryProse lines={legacyLines} settlementName={r.name} tier={r.tier}/>}
      </SectionFold>}
    </Surface>
  );
}

export default React.memo(HistoryTab);
import { printRecordOf } from '../../../domain/display/printRecord.js'; // S-E-4: one gate on every surface; at the end of the file, so no cited line moves
