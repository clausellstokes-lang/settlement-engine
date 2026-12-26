import { foundingOriginShown } from '../../../domain/display/foundingOriginShown.js';
import { VoicesAudienceContext, useVoicesModule } from '../../primitives/CardVoice.jsx';
import { tensionCardId } from '../../../domain/voices/cardIds.js';
import React, { useContext, useMemo } from 'react';
import '../../../styles/organicDevices.css';
import '../../../styles/organicHistory.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionHead, SectionFold, Entry, FieldList, ClerksWord, Unfolded, Timeline, Verb, labelWords } from '../../organic/Devices.jsx';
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
import PartMarks, { FieldWords, TakenOut, useFieldStands } from '../../editKit/PartMarks.jsx';
import { PART_KINDS, cardPartAddress } from '../../../domain/editKit/partFields.js';
import { HISTORY_CHARACTER, CHARACTER_MARKS } from '../../../domain/editKit/kinds/overview.js';
import { headIn, DEVICE_CHOICES } from '../../../design/organic/deviceChoices.js';

/** The founding's address: a single part, a fixed name with no position in it (domain/editKit/partFields.js). */
const FOUNDING = PART_KINDS.founding.address;
/** Its eye; a share that holds its texts back still has the age, and a reader is shown no founding without a text. */
const FOUNDING_EYE = 'block:history.founding';

/**
 * tabs/HistoryTab.jsx: THE HISTORY TAB, SET IN THE KIT'S DEVICES (LOOK WORLD A 1, 2026-12-14; the owner's order of
 * 2026-12-14, "new look please"). Rebuilt in place: its props, its exports and its callers are unchanged; its derivations
 * moved unchanged into historyView.js; it prints the words it printed, in the form of the look's History sample
 * (samples/look/LookHistory.jsx), which the owner has seen.
 *
 * THE FORMS: the head is the kit's sheet head (the settlement's age, the quoted character, Regenerate the kit's verb);
 * each of the three blocks a section fold, open at first paint as the live folds were; a tension an entry (its kind the
 * lead-in, its one severity word beside it, its sentence, its quote, its sides on one line); the founding a field list
 * with its two sentences beneath; an event an entry in the annals (its years in the margin, and under them that it is still relevant where it is; its name the
 * lead-in, its kind the clerk's word, its scale beside it), its lasting effects always beneath it (NO FOLDS F6); an event still relevant today wears the kit's one rubric rule; the strip of years the kit's timeline, its ends
 * "Founded" and "Now", each point's age at its tick with the strip's title. Every link in the
 * look's form (`LOOK_LINK_STYLE`).
 *
 * A READER'S PAGE READS THE RECORD IT IS HANDED: the owner's page reads the GATED record (`printRecordOf`, owner), as the
 * PDF and the Plot Hooks tab do; a reader's reads the record as stored (S-E-4).
 */

/**
 * ProseParagraph.jsx :: MentionText, mirrored with the look's link form (E-28 point 6), as the People roll's
 * PeopleMentions mirrors it: the same `linkMentions`, each link in the look's form.
 */
function HistoryMentions({ text: said, selfId = null, structural = false }) {
  const { index, scope } = useDossierEntities();
  if (typeof said !== 'string' || !said) return said ?? null;
  const text = thorpePrinted(said);
  const segments = linkMentions(text, index, scope, { selfId, structural });
  if (segments.length === 1 && segments[0].type === 'text') return townPrinted(text);
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : townPrinted(seg.value)))}</>;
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
  const { audience, customTraditions, shared, settlement } = useContext(VoicesAudienceContext);
  const owner = audience === 'owner' && !!settlement && !!id;
  const mod = useVoicesModule(owner);
  if (!owner || !mod) return null;
  const quote = mod.quoteFor(mod.voicePlanOf(settlement, { audience, customTraditions, shared }), 'tension', id);
  if (!quote) return null;
  const { name, role } = quote.speaker;
  return (
    <blockquote className="lk-quote lk-history-voice" data-testid="card-voice" data-voice-line={quote.lineId} data-voice-kind="tension">
      <p>{'“'}<HistoryMentions text={quote.text} />{'”'}</p>
      <p data-testid="card-voice-by" className="lk-history-voice-by"><HistoryMentions text={name} structural />{role ? townPrinted(`, ${role}`) : ''}</p>
      {quote.liar && (
        <p data-testid="card-voice-dm" data-layer="dm" className="lk-history-voice-dm">
          {`${OFF_THE_RECORD}, `}<HistoryMentions text={quote.liar.inTruth} />{'.'}
        </p>
      )}
    </blockquote>
  );
}

/**
 * One current-tension row (BUILD-W2-SEARCH U2: the dossier search mounts a tension through its own row), an entry.
 * The tension's plot hooks live on the Plot Hooks tab (X-2).
 */
export function TensionRow({t, settlement}) {
  const stands = useFieldStands(); const has = useReaderHas();
  if (isNameOnlyCard('tension', t)) return <NameOnlyCard kind="tension" card={t} className="lk-history-tension" />;
  const v = tensionOf(t, settlement);
  // the tension's part is its eye's address; a tension kept as a bare sentence has none, so it takes no mark (K4b)
  const address = cardPartAddress('tension', t);
  const desc = address && typeof t?.description === 'string' ? ['description'] : null;
  return (
    <Entry className="lk-history-tension" name={address ? <>{v.label}<PartMarks address={address} label={v.label} eye quill={!!desc} /></> : v.label}
      particulars={v.sevOne && has('history.weight') && <span className="lk-history-scale">{v.sevOne}</span>}>
      {(!desc || stands(address, desc)) && <p>{desc ? <FieldWords part={address} field={desc}><HistoryMentions text={v.text}/></FieldWords> : <HistoryMentions text={v.text}/>}</p>}
      {/* THE CARD'S ONE QUOTE (S-G1; ruling 4: the History card, never the Overview's row) */}
      {typeof t==='object'&&<TensionVoice id={tensionCardId(t)} />}
      {t.factions?.length>0&&<p className="lk-entry__line"><span className="lk-entry__label">{labelWords('Sides')}</span> {orderByName(t.factions,(f)=>f).map((f,j)=><React.Fragment key={j}>{j>0&&' · '}<HistoryMentions text={sideShown(f)} structural/></React.Fragment>)}</p>}
    </Entry>
  );
}

/**
 * One historical-event card (BUILD-W2-SEARCH U2), an entry of the annals. `h` is the settlement's history (the
 * still-relevant mark reads it). A card's lasting effects always stand beneath its line (NO FOLDS F6; the owner's words of
 * 2026-12-21, "Remember there are no collapsible in the dossier."), and a link inside it follows its own address.
 */
export function HistoryEventCard({evt, h}) {
  const told = eventOf(evt, h);
  const has = useReaderHas(); const v = { ...told, open: told.open && has('history.legacy'), effects: has('history.effects') ? told.effects : null, sev: has('history.weight') ? told.sev : null };
  const stands = useFieldStands();
  // the event's part is its eye's address (K4b: never its place in the list)
  const address = cardPartAddress('event', evt);
  const desc = address && typeof evt?.description === 'string' ? ['description'] : null;
  const named = address && typeof evt?.name === 'string' ? ['name'] : null;
  const descStands = !desc || stands(address, desc);
  // X-20 (c): a link to this event scrolls the card to the top.
  const evtId = eventIdFor(evt);
  const { ref: focusRef } = useEntityFocus(evtId);
  const lead = (
    <>
      <p className="lk-entry__lead">
        <span className="lk-entry__name">{named ? <FieldWords part={address} field={named}>{v.name}</FieldWords> : v.name}{address && <PartMarks address={address} label={v.name || 'event'} eye quill />}</span>
        {v.typeLabel && <> <ClerksWord>{v.typeLabel}</ClerksWord></>}
        {v.sev && <span className="lk-entry__parts"><span className="lk-history-scale">{v.sev}</span></span>}
      </p>
      {/* A PART'S MARKS NEVER LEAVE WITH ITS WORDS (K4b): they stand on the title's line, as every card's, level with the first row of its text. */}
      {descStands && <div className="lk-entry__desc"><p>{desc
        ? <FieldWords part={address} field={desc}><HistoryMentions text={v.sentence} selfId={evtId}/></FieldWords>
        : <HistoryMentions text={v.sentence} selfId={evtId}/>}</p></div>}
    </>
  );
  return (
    <section ref={focusRef} id={evtId ? entityAnchor('event', { id: evtId }) : undefined}
      className={['lk-entry', 'lk-entry--keyed', v.open && 'lk-entry--crisis', 'lk-history-annal'].filter(Boolean).join(' ')}
      data-open-thread={v.open ? 'true' : undefined}>
      <div className="lk-entry__key">
        <span className="lk-history-date">{v.when}</span>
        {v.open && <span className="lk-history-era">Still relevant today</span>}
      </div>
      <div className="lk-entry__body">
        {v.effects ? (
          <Unfolded summary={lead}>
            {/* The event's plot hooks live on the Plot Hooks tab (X-2). */}
            <p className="lk-entry__line">
              <span className="lk-entry__label">{labelWords('Lasting effects')}</span> {address
                ? v.effects.map((x, j) => <React.Fragment key={j}>{j > 0 && ' · '}<FieldWords part={address} field={['lastingEffects', j]}><HistoryMentions text={x} selfId={evtId}/></FieldWords></React.Fragment>)
                : <HistoryMentions text={v.effects.join(' · ')} selfId={evtId}/>}
            </p>
          </Unfolded>
        ) : lead}
      </div>
    </section>
  );
}

// RECENT EVENTS ARE THE CHRONICLE'S (chair ruling H5, 2026-10-30): the slice this tab
// re-styled was the Chronicle feed's first eight rows, so it is cut and the Chronicle tab
// is the feed's one home. The router may still pass `recentEvents`; nothing reads it.
export function HistoryTab({settlement:r, narrativeNote, onReroll, rerollRests = false, publicDossier = false, playerView = false}) {
  const stands = useFieldStands(); const has = useReaderHas(); // what only the GM sees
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
        <p className="lk-history-empty">No history recorded.</p>
      </Surface>
    );
  }
  const h = (publicDossier ? withHistoryShown(r) : printRecordOf(r, { audience: 'owner' })).history; // S-E-4 (the chair's 19:55): the owner's tab reads the GATED record (its events' hooks, its open dots), as the PDF and the Plot Hooks tab do; a reader's as stored
  // DS-GEN-9 (history.identity) and DS-GEN-16 (history.record) are GLANCE rows by chair
  // ruling (H3, H4): the founding line is the history desk's one sentence on this page.
  const {foundedLine, legacyLines} = historyDesk;
  const {founding, historicalEvents=[], currentTensions=[], historicalCharacter, age} = h;

  // Sort events most recent first
  const sortedEvents = [...historicalEvents].sort((a,b) => (a.yearsAgo||0)-(b.yearsAgo||0));
  const strip = timelineOf({ ...h, eventsTimeline: openCardsOf('event', h.eventsTimeline) });
  const foundingRows = founding ? [
    {label:'Origin',     key:'reason'},
    {label:'Founded by', key:'foundedBy'},
    {label:'Early trial',key:'initialChallenge'},
    {label:'How it survived',key:'overcoming'},
  ].map(f=>({...f, value:(founding[f.key] && writtenFor(founding, f.key)) || (f.key==='reason'?foundingOriginShown(r, founding[f.key]):founding[f.key])})).filter(f=>f.value && stands(FOUNDING, [f.key]))
    .map(({label,key,value})=>({label, value:<FieldWords part={FOUNDING} field={[key]}><HistoryMentions text={value}/></FieldWords>})) : [];

  return (
    <Surface as="article" className="lk-page lk-history-page">
      <NarrativeNote note={narrativeNote} />

      {/* ── THE FIRST SECTION: the settlement's age, its character. Its heading is a section's: a page has one title, and it is the settlement's name
          (docs/BRAND_AND_STYLE.md, 7). The "Keep this history" padlock is gone (owner order
          2026-09-17, "remove the other padlocks"); the Reroll it wrapped stays, for a viewer who may roll. */}
      <div className="lk-history-head">
        <SectionHead>{Number(age) === 0 ? 'Newly founded' : `${age} ${Number(age) === 1 ? 'year' : 'years'} old`}</SectionHead>
        {historicalCharacter&&(stands(HISTORY_CHARACTER, ['historicalCharacter'])
          ? <p className="lk-head__line lk-i lk-history-character ek-part">{'\u201C'}<FieldWords part={HISTORY_CHARACTER} field={['historicalCharacter']}><HistoryMentions text={writtenFor(h, 'historicalCharacter') ?? withStop(historicalCharacter)}/></FieldWords>{'\u201D'}<PartMarks {...CHARACTER_MARKS} /></p>
          : <TakenOut heading="Character" {...CHARACTER_MARKS} />)}
        {onReroll && <div className="lk-head__controls"><DieMark label="Regenerate history" onPress={onReroll} disabled={rerollRests} /></div>}
      </div>

      {/* ── CURRENT TENSIONS (most DM-relevant: first) */}
      {currentTensions.length>0&&<SectionFold id="history-tensions" head={`Current Tensions (${currentTensions.length})`}>
        {orderByName(currentTensions,(t)=>tensionOf(t,r).label).map((t,i)=><TensionRow key={i} t={t} settlement={r}/>)}
      </SectionFold>}

      {/* ── FOUNDING */}
      {founding&&(!publicDossier||textEyeStands(r, FOUNDING_EYE))&&<SectionFold id="history-founding" head={<>{headIn('Founding', DEVICE_CHOICES.headCase)}<PartMarks address={FOUNDING} label="Founding" spoken="the founding" eyeAddress={FOUNDING_EYE} eyeSpoken="the founding" quill /></>}>
        {foundingRows.length>0&&<FieldList rows={foundingRows} />}
        {founding.stressNote&&stands(FOUNDING, ['stressNote'])&&<p className="lk-i lk-history-prose"><FieldWords part={FOUNDING} field={['stressNote']}>{writtenFor(founding, 'stressNote') ?? founding.stressNote}</FieldWords></p>}
        {/* ── DS-GEN-14 (history.founded): the one sentence of texture, coupled to the founding facts it explains
            (chair ruling H3), UNDER them (the block law, X-16: prose never above the fact it explains). */}
        {foundedLine&&<HistoryProse lines={[foundedLine]} settlementName={r.name} tier={r.tier}/>}
      </SectionFold>}

      {/* ── MAJOR HISTORICAL EVENTS (sorted recent first); THE TIMELINE IS THE EVENTS' HEADER (chair ruling H6) */}
      {sortedEvents.length>0&&<SectionFold id="history-events" head={`Past Events (${sortedEvents.length})`}>
        {strip&&<div data-testid="history-timeline" className="lk-history-strip">
          <Timeline from="Founded" to="Now" points={strip.points.map((p)=>({
            at: p.at, chars: p.words.length,
            label: <span title={p.title} className={p.open && has('history.legacy') ? 'lk-history-open' : undefined}>{p.words}</span>,
          }))} />
        </div>}
        <div className="lk-history-annals">
          {sortedEvents.map((evt,i)=>isNameOnlyCard('event', evt) ? null : <HistoryEventCard key={i} evt={evt} h={h}/>)}<NameOnlyCards kind="event" cards={historicalEvents} className="lk-history-annal" />
        </div>
        {/* ── DS-GEN-16 (history.legacy): the recent blow in living memory and the record's
            past-to-present link, UNDER the events they name (X-16). W5 construction 2026-11-07. */}
        {has('history.legacy')&&legacyLines.length>0&&<HistoryProse lines={legacyLines} settlementName={r.name} tier={r.tier}/>}
      </SectionFold>}
    </Surface>
  );
}

export default React.memo(HistoryTab);
import { printRecordOf } from '../../../domain/display/printRecord.js'; // S-E-4: one gate on every surface; at the end of the file, so no cited line moves
import { NameOnlyCard, NameOnlyCards, isNameOnlyCard, openCardsOf } from '../../dossier/NameOnlyCard.jsx'; // EDIT PAGE 3, G-P2: a card served by its name alone; at the end of the file, so no cited line moves
import DieMark from '../../townPages/DieMark.jsx'; // TOWN SECOND 3, STEP 4 (iii): the die in the sheet head; at the end of the file, so no cited line moves
import { textEyeStands } from '../../../domain/editKit/textEyes.js'; // QUILLS 1: at the end of the file, so no cited line moves
import { orderByName } from '../../../design/organic/lookOrder.js'; // LISTS 2, Part 17; at the end of the file, so no cited line moves
import { withHistoryShown } from '../../../domain/display/historyShown.js'; // the history's stored lines as every page prints them, a reader's too
import { withStop } from '../../../domain/display/townText.js'; // row 495: the saying ends in its stop; at the end of the file, so no cited line moves
import { townPrinted } from '../../../domain/display/townPrinted.js'; // the mark turns as it is printed; at the end of the file, so no cited line moves
import { thorpePrinted } from '../../../domain/display/thorpePrinted.js'; // row 1463: the smallest size's word as printed
import { OFF_THE_RECORD } from '../../../copy/offTheRecord.js'; // at the end of the file, so no cited line moves
import { writtenFor } from '../../../domain/display/writtenWords.js'; // SAMPLE WORDS: a text written for a field stands where the page prints that field
import { sideShown } from '../../../domain/display/sideShown.js'; // each side's first letter raised; at the end of the file, so no cited line moves
import { useReaderHas } from '../readerRules.js'; // what only the GM sees; at the end of the file, so no cited line moves
