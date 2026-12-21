import { SECTION_HELP } from '../../../copy/sectionHelp.js';
import React, { useState, useMemo } from 'react';
import '../../../styles/organicDevices.css';
import '../../../styles/organicRelationships.css';
import { relColor } from '../../../domain/display/relationshipColors.js';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionFold, SectionHead, Entry, ClerksWord, CommaLine, Fold, Verb } from '../../organic/Devices.jsx';
import { useStore } from '../../../store/index.js';
import { NEIGHBOUR_MIRROR_HEADING, neighbourMirrorLines } from '../../../domain/display/neighbourMirror.js';
import { relationshipsDeskLists } from '../../../domain/display/stateProse/relationshipsDeskRead.js'; // DS-REL-1 · the two lists, assembled ONCE
import EntityLink from '../../primitives/EntityLink.jsx';
import Button from '../../primitives/Button.jsx';
import { MentionText } from '../../ProseParagraph.jsx';
import { Ti } from '../Primitives';
import { useDossierEntities } from '../../dossier/DossierEntityContext.jsx';
import { useEntityFocus } from '../../dossier/useEntityFocus.js';
import { entityAnchor, neighbourIdFor, localNpcId } from '../../../domain/dossier/entityLinks.js';
import { churchLineShown } from '../../../domain/display/churchLinesElsewhere.js';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import {
  REL_TYPES, relationshipsPageOf, filteredTiesOf, typeFilterCountOf, emergentWordsOf, contactWordOf, engagementWordOf,
  neighbourWordsOf, connectionLinesOf, tieRoleLineOf, tieHasBody, conflictWordOf,
} from './relationshipsView.js';
// EDIT MODE ON THE MAKER'S OWN PAGE (EDIT TABS 1, unit (2), by the kit's recipe): each tie's and each conflict's eye, and a tie's
// quill and its words through the kit; inert on every other page (editKit/EditKitContext.jsx).
import PartMarks, { FieldWords, useFieldStands } from '../../editKit/PartMarks.jsx';
import { useEditKit } from '../../editKit/EditKitContext.jsx';
import { cardPartAddress } from '../../../domain/editKit/partFields.js';

/**
 * tabs/RelationshipsTab.jsx: THE RELATIONSHIPS TAB, SET IN THE KIT'S DEVICES (LOOK WORLD A 3, 2026-12-15; the owner's
 * order of 2026-12-14, "new look please"). Rebuilt in place: its props, its exports (`RelationshipsTab`,
 * `relationshipTypeStyle`, which the dossier search reads, and the default) and its callers are unchanged; its
 * derivations moved unchanged into relationshipsView.js; it prints the words it printed.
 *
 * THE FORMS: each section a section fold (open at first paint, as the live sections were) whose head carries its address
 * for the bookmarks, the neighbours' head with its "?"; the active conflicts a section head (that section never folded).
 * A neighbour, a contact, an engagement, a tie and a conflict are each an entry: the name the lead-in, the kind the clerk's
 * word, where the live card printed it (a conflict's before its parties, a contact's under its sentence). A neighbour and
 * a tie keep their own open control, a real button that says whether it is open (a tie's under its spoken name, "Toggle relationship between ..."), its body drawn only while it is open, as before; the fold's mark is
 * drawn by the tab's sheet, never printed. The filters are the kit's verbs, one of a selection pressed. A contact's and an
 * engagement's colour is the one palette's (relationshipColors.js), handed to the entry as the live card's colour, so the
 * owner's accent choice decides whether it is drawn.
 *
 * THE THREE CARD PARTS THE SEARCH ALSO MOUNTS (npcComponents.jsx :: NPCRelCard2, ConflictCard; neighbourComponents.jsx ::
 * NeighbourLinkCard) are not changed: each is drawn here from the kit, reading what the part read.
 *
 * WHAT A READER'S PAGE IS SHOWN IS NOT CHANGED: a reader's page reads no saved town (N-16), the tie's town is none there,
 * and no campaign's ledger reaches a shared page.
 */

/** A tie's card palette by its type (the NPC relationship cards and the neighbour cards), hoisted
 *  from the tab (BUILD-W2-SEARCH U2, no behaviour change) so the dossier search styles a tie as
 *  this tab does. */
export const relationshipTypeStyle=(t)=>({
  ally:{color:'#1a5a28',bg:'#f0faf2',border:'#a8d8b0'},
  rival:{color:'#8b1a1a',bg:'#fdf4f4',border:'#e8c0c0'},
  enemy:{color:'#5a0a0a',bg:'#fdf0f0',border:'#e0a0a0'},
  patron_client:{color:'#a0762a',bg:'#faf8e4',border:'#e0d090'},
  political:{color:'#2a3a7a',bg:'#f0f4ff',border:'#a8b8e8'},
  respect:{color:'#1a4a6a',bg:'#f0f8ff',border:'#a8c8e8'},
  debtor_creditor:{color:'#5a2a8a',bg:'#f8f4fd',border:'#d0b8e8'},
  mentor_student:{color:'#2a5a2a',bg:'#f4faf4',border:'#b0d8b0'},
  family:{color:'#6a3a1a',bg:'#faf4ee',border:'#d8b898'},
}[t]||{color:'#1a4a6a',bg:'#f0f8ff',border:'#a8c8e8'});

/**
 * The house's Button with every inline mark of its box unset, as the kit draws its "?" and its verbs (Devices.jsx ::
 * AS_DRAWN, not exported), so that the tab's sheet alone draws an entry's open control.
 */
const AS_DRAWN = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, borderRadius: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  boxShadow: undefined, transition: undefined, whiteSpace: undefined });

/**
 * A NEIGHBOUR (NeighbourLinkCard's reads, drawn from the kit). This entry IS the neighbour's card (its own anchor), so its
 * lead stays the open control rather than a self-link. A link to the neighbour (its id the index's `neighbourIdFor`) opens
 * it and brings it into view; a reader's press shuts it again. The local person of a connection links to their card.
 */
export function NeighbourEntry({ link, settlement }) {
  const [open, setOpen] = useState(false);
  const { index } = useDossierEntities();
  const { label } = neighbourWordsOf(link);
  const neighbourId = neighbourIdFor(link);
  const { ref: cardRef, isFocused } = useEntityFocus(neighbourId, () => setOpen(true));
  return (
    <section ref={cardRef} id={entityAnchor('neighbour', { id: neighbourId, name: link.neighbourName || link.name })}
      className="lk-entry lk-relationships-neighbour" data-focused={isFocused ? 'true' : undefined}>
      <div className="lk-entry__body">
        <Button className="lk-relationships-press" style={AS_DRAWN} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <span className="lk-entry__lead lk-relationships-line">
            <span className="lk-entry__name">{link.neighbourName || link.name}</span>
            {' '}<ClerksWord>{label}</ClerksWord>
            {link.neighbourTier && <span className="lk-entry__parts">{link.neighbourTier}</span>}
          </span>
          {link.sharedHistory && <span className="lk-relationships-line lk-relationships-detail">{link.sharedHistory}</span>}
        </Button>
        {open && <div className="lk-entry__desc lk-relationships-fold">
          {link.cause && <div className="lk-relationships-list">
            <p className="lk-entry__label">Cause</p>
            <p><MentionText text={link.cause} selfId={neighbourId}/></p>
          </div>}
          {link.diplomaticStatus && <div className="lk-relationships-list">
            <p className="lk-entry__label">Diplomatic status</p>
            <p><MentionText text={link.diplomaticStatus} selfId={neighbourId}/></p>
          </div>}
          {link.tensions?.length > 0 && <div className="lk-relationships-list">
            <p className="lk-entry__label">Tensions</p>
            {link.tensions.map((t, i) => <p key={i}><MentionText text={t} selfId={neighbourId}/></p>)}
          </div>}
          {link.opportunities?.length > 0 && <div className="lk-relationships-list">
            <p className="lk-entry__label">Opportunities</p>
            {link.opportunities.map((o, i) => <p key={i}><MentionText text={o} selfId={neighbourId}/></p>)}
          </div>}
          {link.npcConnections?.length > 0 && <div className="lk-relationships-list">
            <p className="lk-entry__label">NPC connections</p>
            {link.npcConnections.map((conn, i) => {
              const lines = connectionLinesOf(conn, link, settlement);
              // The primary side is a LOCAL NPC -> link to its card (rename-safe). neighbourNPCName stays plain (foreign).
              const lid = localNpcId(index, conn.primaryNPCName);
              return (
                <div key={i} className="lk-relationships-connection">
                  <p>
                    <span className="lk-entry__name">{lid ? <EntityLink id={lid} type="npc" fallback={conn.primaryNPCName} style={LOOK_LINK_STYLE} /> : conn.primaryNPCName}</span>
                    {' '}<span className="lk-entry__parts">{lines.primary}</span>
                    {' ↔ '}
                    <span className="lk-entry__name">{lines.neighbourName}</span>
                    {' '}<span className="lk-entry__parts">{lines.neighbour}</span>
                  </p>
                  {conn.description && <p><MentionText text={conn.description} selfId={neighbourId}/></p>}
                </div>
              );
            })}
          </div>}
          {link.tradeGoods?.length > 0 && <CommaLine label="Trade goods" items={link.tradeGoods} />}
          {link.plotHooks?.length > 0 && <div className="lk-relationships-list">
            {link.plotHooks.map((h, i) => <p key={i} className="lk-i">{Ti(typeof h === 'string' ? h : Ti(h))}</p>)}
          </div>}
        </div>}
      </div>
    </section>
  );
}

/**
 * A TIE (NPCRelCard2's reads, drawn from the kit). X-20: each name is a door to that person's card, and only the name, so
 * the names sit above the open control; the role line is the control. `data-sf-chrome` declares the role line's class to
 * the phone floor's test, as the card does.
 */
export function TieEntry({ rel, settlement, reader }) {
  const [open, setOpen] = useState(false);
  const hasBody = tieHasBody(rel);
  const roleLine = tieRoleLineOf(rel, settlement, reader);
  const person = (id, name) => (id ? <EntityLink id={id} type="npc" fallback={name} style={LOOK_LINK_STYLE} /> : <MentionText text={name} structural />);
  // THE TIE'S PART (EDIT TABS 1): its eye's address, the veil's own (`card:relationship:<veil id>`); its marks on the lead's line,
  // which always stands; its two fields' words through the kit (domain/editKit/kinds/relationships.js).
  const address = cardPartAddress('relationship', rel);
  const stands = useFieldStands();
  const described = rel.description && stands(address, ['description']);
  const tense = rel.tension && stands(address, ['tension']);
  // A TIE'S QUILL (the chair's grant of 21:16 UTC, G-T7): its words are printed through the kit in every place that prints them,
  // here and on the dossier search's tie card; a tie with no words of its own takes its eye alone.
  const editable = (typeof rel.description === 'string' && !!rel.description) || (typeof rel.tension === 'string' && !!rel.tension);
  // In Edit mode the marks stand first in the lead's line, so that on a phone they float at the right end of its FIRST line and
  // the names wrap beside them (the chair's word of 21:16 UTC, point 2); out of it they follow the line like a footnote mark.
  const { editing } = useEditKit();
  const marks = address ? <PartMarks address={address} label={`${rel.npc1Name} and ${rel.npc2Name}`} eye quill={editable} /> : null;
  return (
    <Entry className="lk-relationships-tie" name={<>{editing && marks}{person(rel.from, rel.npc1Name)}</>} word={rel.typeName || rel.type}
      particulars={<>{person(rel.to, rel.npc2Name)}{rel.flagDriven && <> <ClerksWord><span className="lk-mark lk-relationships-mark">◆</span> Emergent</ClerksWord></>}
        {!editing && marks}</>}>
      {hasBody
        ? <Button className="lk-relationships-press" style={AS_DRAWN} aria-expanded={open} aria-label={`Toggle relationship between ${rel.npc1Name} and ${rel.npc2Name}`} onClick={() => setOpen((v) => !v)}>
          <span data-sf-chrome="" className="lk-relationships-roles">{roleLine}</span>
        </Button>
        : <p data-sf-chrome="" className="lk-relationships-roles">{roleLine}</p>}
      {open && hasBody && <div className="lk-relationships-fold">
        {described && <p><FieldWords part={address} field={['description']}><MentionText text={churchLineShown(rel.description, settlement)}/></FieldWords></p>}
        {tense && <p className="lk-i"><FieldWords part={address} field={['tension']}><MentionText text={churchLineShown(rel.tension, settlement)}/></FieldWords></p>}
      </div>}
    </Entry>
  );
}

/**
 * A CONFLICT (ConflictCard's reads, drawn from the kit). ONE CARD, EACH FACT ONCE (chair ruling 2026-10-30): the head
 * carries the issue; a record with no issue still shows its description. The conflict's plot hooks live on the Plot
 * Hooks page (X-2).
 */
export function ConflictEntry({ conflict: c }) {
  // THE CONFLICT'S PART (EDIT TABS 1): an eye by the veil's own address (`card:conflict:<veil id>`), no quill: its stakes are a word
  // the engine picks, its sentence is printed elsewhere and not here, its parties and issue are its identity.
  const address = cardPartAddress('conflict', c);
  return (
    <Entry className="lk-relationships-conflict"
      name={<><ClerksWord>{conflictWordOf(c)}</ClerksWord>{' '}<MentionText text={c.parties?.[0]} structural/> vs <MentionText text={c.parties?.[1]} structural/>{c.issue ? ` · ${c.issue}` : ''}
        {address && <PartMarks address={address} label={`${conflictWordOf(c)} ${c.parties?.[0]} vs ${c.parties?.[1]}${c.issue ? ` · ${c.issue}` : ''}`} eye />}</>}>
      {!c.issue && (c.desc || c.description) && <p><MentionText text={c.desc || c.description}/></p>}
      {c.stakes && <p className="lk-entry__line"><span className="lk-entry__label">At stake:</span> <MentionText text={c.stakes}/></p>}
    </Entry>
  );
}

/**
 * WHAT THE PAGE HANDS ITS NEIGHBOURS', TIES' AND CONFLICTS' ENTRIES, for one record: the desk's two lists through their one
 * assembler, and the page's lists over them. The one function the page and the dossier search's results both call, so that
 * a thing found by the search is drawn exactly as this page draws it (the owner's word of about 02:08 UTC on 2026-12-20).
 * @param {any} r
 */
export function relationshipsEntriesOf(r) {
  const lists = relationshipsDeskLists(r);
  return { lists, page: r ? relationshipsPageOf(r, lists.neighbours) : null };
}

export function RelationshipsTab({ settlement:r, saveId=null, playerView=false, publicDossier=false }) {
  const [typeFilter,setTypeFilter]=useState('all');
  const [fromFilter,setFromFilter]=useState('all');
  // ── IN-1b: THE STANDING LINE ───────────────────────────────────────────────
  // What our OWN durable record says each counterpart has been shown of us. The
  // one gate stands a layer down at the collector, so nothing here reads it:
  // dark, the read-model answers an empty list by identity and no Section
  // renders at all. The DM seam is composed HERE from the render path alone
  // (the landed RumorsTab convention): the view and the data, never the tier.
  const campaigns = useStore(s => s.campaigns);
  const savedSettlements = useStore(s => s.savedSettlements);
  const includeGroundTruth = !playerView && !publicDossier;
  // CULTURE-TRUE 127 (127-33): a link's copy of a person's role prints through the one door, by that person (the partner town's
  // card from the saved towns, where the page holds them)
  const partnerPeople = (/** @type {unknown} */ town) => (playerView || publicDossier ? [] : (savedSettlements || [])).find(x => (x?.settlement?.name || x?.name) === town)?.settlement?.npcs; // N-16: a reader's page reads no saved town
  // `sid` is derived OUTSIDE the memo deliberately: it keeps `r` out of the memo
  // body entirely, so the inferred dependency is this one string rather than the
  // whole settlement object that re-allocates on unrelated state changes.
  const sid = saveId != null ? String(saveId) : (r?.id != null ? String(r.id) : '');
  // Hooks-order: this memo sits ABOVE the `!r` early return.
  // A shared/public dossier carries no campaign world, and must never carry a
  // court's own ledger of its concealments even if one were reachable.
  const mirrorLines = useMemo(() => {
    const campaign = publicDossier || !sid || !Array.isArray(campaigns) ? null : campaigns.find(c => (c.settlementIds || []).map(String).includes(sid) && c.worldState?.spatialLedgers);
    const byId = new Map((savedSettlements || []).map(x => [String(x?.id ?? x?.settlement?.id ?? ''), x?.settlement?.name || x?.name || '']));
    return campaign ? neighbourMirrorLines({ worldState: campaign.worldState, settlementId: sid, counterpartIds: (campaign.settlementIds || []).map(String).filter(i => i !== sid), tick: campaign.worldState?.tick, nameFor: id => byId.get(String(id)) || String(id), includeGroundTruth }) : [];
  }, [sid, campaigns, savedSettlements, includeGroundTruth, publicDossier]);

  // ⭐ THE TWO LISTS THE DS-REL-1 DESK READS, THROUGH THEIR ONE ASSEMBLER (ODQ §934.9, §934.16): the
  // live-conflict derivation, the typed-engagement merge and the neighbour merge, in the domain module
  // `domain/display/stateProse/relationshipsDeskRead.js`, which `printProse.js` calls too, so the prose
  // and the cards cannot describe two different sets. STILL ABOVE THE `!r` EARLY RETURN (ARCH §4.1,
  // X-F9): the assembler takes `!r` itself and answers the frozen silent lists. DS-REL-1
  // (`relationships.network`) is a GLANCE row by chair ruling (2026-10-30): the desk has no sentence here.
  const entries = useMemo(() => relationshipsEntriesOf(r), [r]);
  const relLists = entries.lists;
  const crossConflicts = relLists.crossEngagements;
  const neighbours = relLists.neighbours;

  if (!r) return null;

  const { rels, npcContacts, conflicts, flagDriven, allSettlements, npcSettlement, hasAny, conflictsElsewhere } = entries.page;
  const filteredRels = filteredTiesOf(rels, npcSettlement, typeFilter, fromFilter);
  const reader = playerView || publicDossier;

  return (
    <Surface as="article" className="lk-page lk-relationships-page">

      {/* Neighbour Network */}
      {neighbours.length>0&&<SectionFold id="relationships-neighbours" head={`Neighbour Network (${neighbours.length})`} pill={SECTION_HELP.relationships}>
        {neighbours.map((link,i)=><NeighbourEntry key={link.id||i} link={link} settlement={r}/>)}
      </SectionFold>}

      {/* Inter-Settlement NPC Contacts */}
      {npcContacts.length>0&&<SectionFold id="relationships-contacts" head={`Cross-Settlement Contacts (${npcContacts.length})`}>
        {npcContacts.map((isr,i)=>(
          <Entry key={i} className="lk-relationships-contact" todayStripe={relColor(isr.relType)}
            name={<>
              {isr.npcName}
              {isr.npcRole&&<span className="lk-entry__parts">({copiedRoleAsHeld(r?.npcs,{id:isr.npcId,name:isr.npcName},isr.npcRole)})</span>}
              {' ↔ '}
              {isr.partnerName}
              {isr.partnerRole&&<span className="lk-entry__parts">({copiedRoleAsHeld(partnerPeople(isr.partnerSettlement),{name:isr.partnerName},isr.partnerRole)})</span>}
              {' '}<span className="lk-entry__parts lk-i">{isr.partnerSettlement}</span>
            </>}>
            {isr.description&&<p className="lk-i">{contactDescriptionAsHeld(isr,copiedRoleAsHeld(r?.npcs,{id:isr.npcId,name:isr.npcName},isr.npcRole),copiedRoleAsHeld(partnerPeople(isr.partnerSettlement),{name:isr.partnerName},isr.partnerRole))}</p>}
            <p><ClerksWord>{contactWordOf(isr)}</ClerksWord></p>
          </Entry>
        ))}
      </SectionFold>}

      {/* Cross-Settlement Engagements */}
      {crossConflicts.length>0&&<SectionFold id="relationships-engagements" head={`Cross-Settlement Engagements (${crossConflicts.length})`}>
        {crossConflicts.map((c,i)=>{
          const isFaction = c.type==='faction_engagement';
          return (
            <Entry key={i} className="lk-relationships-engagement" todayStripe={relColor(c.relType)} word={engagementWordOf(c)}
              name={isFaction
                ? <>{c.factionName} <span className="lk-entry__parts">vs</span> {c.partnerFactionName} <span className="lk-entry__parts lk-i">({c.partnerSettlement})</span></>
                : <>{c.npcName} <span className="lk-entry__parts">({copiedRoleAsHeld(r?.npcs,{id:c.npcId,name:c.npcName},c.npcRole)})</span> <span className="lk-entry__parts">vs</span> {c.partnerName} <span className="lk-entry__parts">({copiedRoleAsHeld(partnerPeople(c.partnerSettlement),{name:c.partnerName},c.partnerRole)}, {c.partnerSettlement})</span></>}>
              {c.description&&<p>{c.description}</p>}
            </Entry>
          );
        })}
      </SectionFold>}

      {/* Emergent ties: the count, once (chair ruling R5). Each such entry carries its own ◆ word. */}
      {flagDriven.length>0&&<p data-testid="relationships-emergent" className="lk-relationships-emergent"><span className="lk-mark lk-relationships-mark">◆</span> {emergentWordsOf(flagDriven)}</p>}

      {/* NPC Relationships */}
      {rels.length>0&&<SectionFold id="relationships-ties" head={`NPC Relationships (${rels.length})`}>
        <p className="lk-relationships-filters">
          {REL_TYPES.map(({key,label})=>{
            const n=typeFilterCountOf(rels,key);
            if(n==null) return null;
            return <Verb key={key} onAction={()=>setTypeFilter(key)} pressed={typeFilter===key}>{`${label} (${n})`}</Verb>;
          })}
        </p>
        {/* From filter (only when neighbours exist) */}
        {neighbours.length>0&&<p className="lk-relationships-filters">
          <span className="lk-entry__label">From:</span>
          {['all',...allSettlements].map(name=>(
            <Verb key={name} onAction={()=>setFromFilter(name)} pressed={fromFilter===name}>{name==='all'?'All settlements':name}</Verb>
          ))}
        </p>}
        {filteredRels.map((rel,i)=><TieEntry key={`rel_${i}`} rel={rel} settlement={r} reader={reader}/>)}
      </SectionFold>}

      {/* GS-2 (ODQ §934.101): the "Factions" section is CUT. Its groups were tie-components
          wearing minted names; the power factions are the factions now, the NPCs tab owns
          membership, and the conflicts below name power factions directly. */}
      {/* Active Conflicts (a section that never folded) */}
      {conflicts.length>0&&<section className="lk-relationships-section">
        <SectionHead id="relationships-conflicts">{`Active Conflicts (${conflicts.length})`}</SectionHead>
        {conflicts.map((c,i)=><ConflictEntry key={i} conflict={c}/>)}
      </section>}

      {/* The neighbour mirror reads the campaign's own ledger, so it is campaign-only and closes
          the page (the block law, X-16 rung 6). */}
      {mirrorLines.length>0&&<SectionFold id="relationships-mirror" head={NEIGHBOUR_MIRROR_HEADING}>
        {mirrorLines.map(l=><div key={l.counterpartId} className="lk-relationships-mirror">
          <p>{l.line}</p>
          {l.basis&&l.basis.length>0&&<Fold summary="DM truth"><p className="lk-relationships-detail">Built from {l.basis.join('; ')}.</p></Fold>}
        </div>)}
      </SectionFold>}

      {/* The empty state says what the record holds, not an instruction to generate: it printed
          "Generate a settlement to see relationship data." on a generated thorp (STYLE-RULINGS-2
          B10(b); SW-9). `hasAny` reads exactly the three lists the line names. */}
      {!hasAny&&<p data-testid="relationships-empty" className="lk-i lk-relationships-empty">
        {conflictsElsewhere
          ? 'No neighbours or ties between people are recorded for this settlement.'
          : 'No neighbours, ties between people or conflicts are recorded for this settlement.'}
      </p>}
    </Surface>
  );
}

export default React.memo(RelationshipsTab);
import { copiedRoleAsHeld } from '../../../data/copiedRoleAsHeld.js'; // CULTURE-TRUE 127 (127-33): the one print door of a person's office; at the end of the file, so no cited line moves
import { contactDescriptionAsHeld } from '../../../domain/relationships/neighbourBackLink.js'; // 127-40 N4: the stored contact sentence, as the card prints its two people
