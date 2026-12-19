import CardVoice, { CardRoots } from '../primitives/CardVoice.jsx'; import { cardCategoryShownOf } from '../../domain/display/cardCategoryShown.js'; // AR-4: one line, so no cited line moves
import { personCardId } from '../../domain/voices/cardIds.js'; import { churchLineShown, houseNameShownIn, titleShownIn } from '../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { Fragment, useState, useMemo } from 'react';
import { FS, MUTED, swatch } from '../theme.js';
import { edged } from '../../design/edgedBox.js';
import { Pin } from 'lucide-react';
import { catColor } from './design';
import { serif } from './Primitives';
import { EditableText } from '../primitives/EditableText.jsx';
import Button from '../primitives/Button.jsx';
import ProseParagraph, { MentionText } from '../ProseParagraph.jsx';
import EntityLink from '../primitives/EntityLink.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { useStore } from '../../store/index.js';
import { flag } from '../../lib/flags.js';
import { isEdited, getOriginalValue } from '../../domain/userEdits.js';
import { entityAnchor, entityIdFor, normalizeNpcTraits } from '../../domain/dossier/entityLinks.js';
import { useEntityFocus } from '../dossier/useEntityFocus.js';
import { describeCompromiseConjunction } from '../../domain/display/causeConjunctionContent.js';
import { npcGoalShownOf, npcInteriority } from '../../domain/display/npcInteriorityRead.js';
import { cardStandingLine } from '../../domain/display/cardStandingRead.js';
// the card's house prints through churchLinesElsewhere.js :: houseNameShownIn (SOUTH ASIAN BUILD 2, U1b (3)); one line, so no cited line moves
import { whereaboutsLine, whereaboutsBadge } from '../../domain/roads/whereaboutsDisplay.js';
import { cardTieLines } from '../../domain/relationships/cardTies.js';
import { cardPowerLine, cardPowerNames, cardHouseOf, governingNameOf } from '../../domain/people/cardPowers.js';
import { cardInstitutionDoorOf, cardRoleWordWithheldOf } from '../../domain/people/cardDoor.js'; // AR-17: the role word
import { keeperFormOf, seatKeeperOf } from '../../domain/people/seatKeeper.js';
import { shownHonorificOf } from '../../domain/people/seatKeeperDisplay.js';
import { allegianceOf, handlerNameableOf } from '../../domain/people/allegiance.js';
import { rowMarkText } from '../../domain/display/crisisStoppedRow.js'; import { officeAsHeld } from '../../data/officeHolderForms.js'; import { copiedRoleAsHeld, roleSearchWordsOf } from '../../data/copiedRoleAsHeld.js'; // CULTURE-TRUE 127 (127-33): the one print door
import {
  NPC_GOALS, NPC_ROLE_ARCHETYPES, npcFacetOf,
} from '../../domain/npc/npcBank.js';
import NpcLifecycleControls, {
  hasNpcLifecycleAction, humanizeNpcFacet,
} from './NpcLifecycleControls.jsx';

/**
 * Stable identifier used to pin an NPC. Matches the backend filter contract
 * in supabase/functions/generate-narrative/index.ts — `npc.id` when defined,
 * otherwise `npc.name`. Kept at module scope so every consumer agrees.
 */
function npcPinKey(npc) {
  if (npc?.id != null) return String(npc.id);
  if (npc?.name != null) return String(npc.name);
  return null;
}

function durableNpcId(npc) {
  const id = npc?.id == null ? '' : String(npc.id).trim();
  return id || null;
}

/**
 * THE ROW PADLOCK IS GONE (owner order 2026-09-17, "remove the other padlocks").
 *
 * Each roster row carried a bronze padlock beside the purple pin ("Lock this person
 * so they stay through any new roll."), writing the character's id into
 * `locks.npcs`. It is removed with the NPCs and History section locks, and a lock a
 * save still stores is not read (domain/locksPreservation.js normalizeLocks). The PIN
 * is a different promise (the AI leaves this person's prose alone) and stays.
 */

function uniqueNpcIndex(npcs, npcId) {
  if (!Array.isArray(npcs) || !npcId) return -1;
  let match = -1;
  for (let index = 0; index < npcs.length; index += 1) {
    if (durableNpcId(npcs[index]) !== npcId) continue;
    if (match >= 0) return -1;
    match = index;
  }
  return match;
}

export function NPCCategoryGroup({
  category,
  label,
  group,
  search,
  pinnedIds,
  onTogglePin,
  canAuthorNpc = false,
  settlement = null, reader = false, // MERGE-CAR: the tab's own settlement, for the place-guarded honorific (A-11); AR-4: a reader's page
}) {
  const [open, setOpen] = useState(true);
  const mobile = useIsMobile();
  const color = catColor(category);
  const displayLabel = label || (category.charAt(0).toUpperCase() + category.slice(1));
  const filtered = group.filter(npc => {
    if (search) {
      const q = search.toLowerCase();
      return (npc.name||'').toLowerCase().includes(q) ||
             roleSearchWordsOf(npc).some((w) => w.toLowerCase().includes(q)) || // 127-35 (5): the role as printed, and as stored
             cardPowerNames(npc).some(p => p.toLowerCase().includes(q)) ||
             (cardHouseOf(npc)||'').toLowerCase().includes(q);
    }
    return true;
  });
  if (!filtered.length) return null;
  // Sort: high first, then moderate, then low, then by power
  const sorted = [...filtered].sort((a,b) => {
    const ord = {high:0,moderate:1,low:2};
    const ia = ord[a.influence]??2, ib = ord[b.influence]??2;
    if (ia !== ib) return ia - ib;
    if ((b.power||0) !== (a.power||0)) return (b.power||0) - (a.power||0);
    return (a.name||'').localeCompare(b.name||'');
  });
  return (
    <div style={{marginBottom:14}}>
      <button type="button" aria-expanded={open} onClick={()=>setOpen(v=>!v)} style={{width:'100%',display:'flex',alignItems:'center',gap:8,background:'none',border:'none',cursor:'pointer',padding:'4px 0',WebkitTapHighlightColor:'transparent',marginBottom:open?8:0}}>
        <div style={{height:1,flex:1,background:`${color}35`}}/>
        <span style={{fontSize:chromeFontSize(FS.xs, mobile),fontWeight:700,color,textTransform:'uppercase',letterSpacing:'0.07em',flexShrink:0}}>{displayLabel} ({filtered.length})</span>
        <span style={{fontSize:chromeFontSize(FS.xxs, mobile),color:MUTED,flexShrink:0}}>{open?'▾':'▴'}</span>
        <div style={{height:1,flex:1,background:`${color}35`}}/>
      </button>
      {open && sorted.map((npc, index) => (
        <NPCInlineCard
          key={durableNpcId(npc) || `legacy-presentation-${index}`}
          npc={npc}
          pinnedIds={pinnedIds}
          onTogglePin={onTogglePin}
          canAuthorNpc={canAuthorNpc}
          settlement={settlement} reader={reader}
        />
      ))}
    </div>
  );
}


export function NPCRelCard2({rel, style={color:'#6b5340',bg:'#faf8f4',border:'#e0d0b0'}, settlement=null, reader=false}) {
  // R2-CODE-B round 3 (the increment's #pf-717 #pf-718, the chair's ruling): the keeper of an EMPTY seat is styled as the
  // Power tab styles it ("Acting First Magnate"), from the powers lane's one home (people/seatKeeper.js), never by the
  // bare title of the office no one holds. The stored role is read unchanged for everyone else.
  const keeperSettlement = reader ? null : settlement; // N-16: the card's town is the page's own record on the owner's page and none on a reader's page, never the store's
  const seatKeeper = seatKeeperOf(keeperSettlement);
  const seatKeeperForm = seatKeeper ? keeperFormOf(keeperSettlement) : '';
  const people = (settlement || keeperSettlement)?.npcs; const roleShown = (/** @type {unknown} */ id, /** @type {unknown} */ stored, /** @type {unknown} */ name) => (seatKeeper && seatKeeperForm && seatKeeper.id && seatKeeper.id === id ? seatKeeperForm : titleShownIn(copiedRoleAsHeld(people, { id, name }, stored), settlement || keeperSettlement, (people || []).find((/** @type {{ id?: unknown, gender?: unknown }} */ p) => p?.id === id)?.gender)); // CULTURE-TRUE 127 (127-33): a tie's copy of a person's role prints through the one door, by the tie's person (the page's own town where the caller passes it: the players' page holds no store town); one line, so no cited line below moves
  const [open,setOpen]=useState(false); const hasBody = !!(rel.description || rel.tension); // CL-5: a tie served without its sentences opens to nothing, so it offers nothing to open
  // THE TWO PHONE FLOORS — the card's two paragraphs take the PROSE floor; the
  // role line beneath the names takes the CHROME floor.
  //
  // ⚠ THE ROLE LINE HAS NOW BEEN RULED TWICE, AND THE SECOND RULING STANDS. It
  // was left at 11px when the floor first landed (furniture); the whole-dossier
  // test then measured it at 45+ characters and it was promoted to 14px prose;
  // that promotion put it one pixel under the 15px NAMES it sits beneath and
  // erased the step the card is read by. It is furniture that is long enough to
  // read, which is exactly the class `chromeFontSize` was cut for: 12px on the
  // phone, still two clear steps below the name. `data-sf-chrome` DECLARES the
  // classification to the floor test rather than leaving it to be guessed from
  // CSS — the line carries no pill, no case and no weight to infer it from.
  // The names, the kind badge and the emergent tag keep their own steps.
  const mobile = useIsMobile();
  return (
    <div style={{border:`1px solid ${style.border}`,borderLeft:`3px solid ${style.color}`,overflow:'hidden',marginBottom:10}}>
      {/* X-20: each name is a door to that person's card, and only the name, so the names sit
          above the toggle; the role line and the chevron are the toggle. */}
      <div style={{background:open?style.bg:'#faf8f4'}}>
        <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap',padding:'10px 14px 0',marginBottom:3}}>
          <span style={{...serif,fontSize:FS.lg,fontWeight:700,color:swatch.inkMag}}>{rel.from?<EntityLink id={rel.from} type="npc" fallback={rel.npc1Name} style={{...serif,fontSize:FS.lg}}/>:<MentionText text={rel.npc1Name} structural/>}</span>
          <span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:800,color:style.color,background:style.bg,border:`1px solid ${style.border}`,padding:'1px 6px',letterSpacing:'0.05em'}}>{rel.typeName||rel.type}</span>
          <span style={{...serif,fontSize:FS.lg,fontWeight:700,color:swatch.inkMag}}>{rel.to?<EntityLink id={rel.to} type="npc" fallback={rel.npc2Name} style={{...serif,fontSize:FS.lg}}/>:<MentionText text={rel.npc2Name} structural/>}</span>
          {rel.flagDriven&&<span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:700,color:swatch.magic,background:swatch['#F0EBFF'],padding:'1px 6px',textTransform:'uppercase'}}>◆ Emergent</span>}
        </div>
        <button type="button" aria-expanded={hasBody ? open : undefined} aria-label={hasBody ? `Toggle relationship between ${rel.npc1Name} and ${rel.npc2Name}` : undefined} onClick={()=>{ if (hasBody) setOpen(v=>!v); }} style={{width:'100%',display:'flex',alignItems:'flex-start',gap:8,background:'none',border:'none',cursor:'pointer',padding:'0 14px 10px',textAlign:'left',WebkitTapHighlightColor:'transparent'}}>
          <div data-sf-chrome="" style={{flex:1,fontSize:chromeFontSize(FS.xs,mobile),color:MUTED}}>{[roleShown(rel.from, rel.npc1Role, rel.npc1Name), rel.strength, roleShown(rel.to, rel.npc2Role, rel.npc2Name)].filter((part) => (typeof part === 'string' ? part.trim() !== '' : part != null)).join(' · ')}</div>
          {hasBody && <span style={{fontSize:chromeFontSize(FS.xs, mobile),color:MUTED,flexShrink:0,paddingTop:2}}>{open?'▾':'▴'}</span>}
        </button>
      </div>
      {open&&hasBody&&<div style={{padding:'10px 14px',background:swatch['#FAF8F4'],borderTop:`1px solid ${style.border}`}}>
        {rel.description&&<TieFieldWords rel={rel} field="description" frame={(w)=><p style={{fontSize:proseFontSize(FS.md,mobile),color:swatch.inkMag2,lineHeight:1.6,margin:'0 0 10px'}}>{w}</p>}><MentionText text={churchLineShown(rel.description, settlement)}/></TieFieldWords>}
        {rel.tension&&<TieFieldWords rel={rel} field="tension" frame={(w)=><div style={{background:swatch['#FDF8E8'],border:'1px solid #e0c860',borderLeft:'3px solid #b8860b',padding:'7px 10px',fontSize:proseFontSize(FS.sm,mobile),color:swatch['#5A3A10'],lineHeight:1.5}}>{w}</div>}><MentionText text={churchLineShown(rel.tension, settlement)}/></TieFieldWords>}
      </div>}
    </div>
  );
}

export function ConflictCard({conflict:c}) {
  // THE PHONE PROSE FLOOR — the stakes sentence (and a legacy description).
  const mobile = useIsMobile();
  // ONE CARD, EACH FACT ONCE (chair ruling 2026-10-30). The generator's `desc` is a fixed
  // template restating the parties, the intensity and the stakes the card already prints,
  // so the head carries the one new fact (the issue) and `desc` is not rendered. A record
  // with no issue (another writer, or a legacy save) still shows its description. The
  // conflict's plot hooks live on the Plot Hooks page (X-2).
  const intStyle={high:{color:'#8b1a1a',label:'High tension'},moderate:{color:'#a0762a',label:'Moderate tension'},low:{color:'#1a5a28',label:'Low tension'}};
  const d=intStyle[c.intensity]||intStyle.moderate;
  return (
    <div style={{background:swatch['#FAF8F4'],border:'1px solid #e8c0c0',borderLeft:'3px solid #8b1a1a',padding:'12px 14px',marginBottom:10}}>
      <div style={{display:'flex',alignItems:'baseline',gap:8,marginBottom:6}}>
        <span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:800,color:d.color,background:`${d.color}18`,padding:'1px 6px',letterSpacing:'0.05em'}}>{d.label}</span>
        {/* ROUND THREE (the cut's #389 "Moderate tensionMilitary Council vs …"): a space the copied text keeps between the
            pill and the parties; a whitespace text node between flex items does not move the layout. */}
        {' '}
        <span style={{...serif,fontSize: FS['14'],fontWeight:600,color:swatch.inkMag}}><MentionText text={c.parties?.[0]} structural/> vs <MentionText text={c.parties?.[1]} structural/>{c.issue?` · ${c.issue}`:''}</span>
      </div>
      {!c.issue&&(c.desc||c.description)&&<p style={{fontSize:proseFontSize(FS.md,mobile),color:swatch.inkMag2,lineHeight:1.5,margin:'0 0 6px'}}><MentionText text={c.desc||c.description}/></p>}
      {c.stakes&&<div style={{fontSize:proseFontSize(FS.xs,mobile),color:MUTED}}><strong>At stake:</strong> <MentionText text={c.stakes}/></div>}
    </div>
  );
}


/**
 * BAR6-PEOPLE (LAW 8, 8b.person; BRIEF-BAR6 fact (a)) set the house's mark IN FRONT of "How they deal", and only where the
 * line matched twelve trade verbs ("How they deal Short of wool. Talks about who is weaving what ..."): every reader of the
 * sixth read read it as broken (25 LOW rows), and 1,589 lines of a marked house's keeper of the census's 720 carried none.
 * BAR7-CARDS item 1 (the chair's ruling CM1, 2026-11-17; vetoable by the owner): THE PERSON'S SENTENCES ARE LEFT AS
 * WRITTEN. "How they deal" prints the birth-drawn `presentation.behaviour` as drawn, nothing set in front of it; the
 * house's mark is the card's own line (`houseMarkShown`). Display only: no draw, no stored byte.
 * @param {Record<string, any>} npc @param {Record<string, any> | null} [_settlement] kept for the callers' form
 * @returns {string}
 */
export function dealingShown(npc, _settlement) {
  return typeof npc?.presentation?.behaviour === 'string' ? npc.presentation.behaviour.trim() : '';
}

/**
 * BAR7-CARDS item 1 (the chair's ruling CM1, 2026-11-17; vetoable by the owner): A PERSON'S CARD SAYS ITS HOUSE'S STATE
 * ONCE. Every person who keeps a house the one leaf marks (`crisisStoppedRow.js :: rowMarkText`, kind `house`: the mark
 * the Institutions and Services tabs print, "Stopped by the siege.", "Short of timber.") takes that mark as ONE LINE OF ITS
 * OWN, straight under the card's house line; by the second check's rule 1 a card's mark covers what its rows say, so
 * the card's deal, Wants and secret lines are covered at once with no line of prose touched. Null for a house the leaf
 * marks not, a minted face (its "house" is a power), a DM's person. The PDF's person card prints the same line
 * (`pdf/lib/viewModel.js :: houseMark`). Display only: no draw, no stored byte.
 * @param {Record<string, any>} npc @param {Record<string, any> | null} settlement @returns {string | null}
 */
export function houseMarkShown(npc, settlement) {
  const houseName = cardHouseOf(npc);
  if (!houseName) return null;
  const roster = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  const house = roster.find((r) => r && r.name === houseName);
  return house ? rowMarkText(settlement, 'house', house) : null;
}

// Inline NPC card — replaces the removed NPCCard export. Exported for the dossier search
// (BUILD-W2-SEARCH U2), which mounts a person through this same card.
export function NPCInlineCard({
  npc,
  pinnedIds,
  onTogglePin,
  canAuthorNpc = false,
  settlement: placeSettlement = null, reader = false, // MERGE-CAR: the settlement the card is shown in (the tab's); the store's when absent; AR-4: a reader's page (the players' page or the owner's preview of it)
}) {
  // Tier 5.4 — manual prose editing. The save/revert handlers resolve only a
  // unique durable id at edit time, so duplicate legacy names and roster
  // reordering cannot redirect a secret edit to another person.
  const editMode             = useStore(s => s.editMode);
  const applyUserEditAction  = useStore(s => s.applyUserEditAction);
  const revertUserEditAction = useStore(s => s.revertUserEditAction);
  const settlement           = reader ? null : placeSettlement; // E-83 point 9 (c), E-70 point 7 (f), N-16: the card's town is the page's own record on the owner's page and none on a reader's page, never the store's
  const savedSettlements     = useStore(s => s.savedSettlements);
  const focusEntity          = useStore(s => s.focusEntity);
  // DESIGN_THE_ROADS §12 — the ONE dossier whereabouts line + short badge (display-read only;
  // DM-SECRET by construction — npc.whereabouts never ships, §15). Resolves place ids to names
  // from the saved roster so "Held in Dulwich" reads over a raw id.
  const resolvePlaceName = useMemo(() => {
    const map = new Map((savedSettlements || []).map((s) => [String(s?.id), s?.settlement?.name || s?.name]));
    return (id) => (id ? (reader ? null : map.get(String(id))) || 'another settlement' : null); // N-16: no roster on a reader's page; a raw id never prints
  }, [savedSettlements, reader]);
  const wLine = whereaboutsLine(npc.whereabouts, resolvePlaceName);
  // THE PEOPLE CAR (PEOPLE-4 TIES, R-P7): the card's OWN tie first, then the ties naming it.
  const relationships = settlement?.relationships;
  const npcTieId = npc?.id;
  const tieLines = useMemo(() => cardTieLines(relationships, npcTieId), [relationships, npcTieId]);
  const wBadge = whereaboutsBadge(npc.whereabouts);
  const npcId = durableNpcId(npc);
  const editSettlement = useStore(s => s.settlement); const resolveNpcIndex = () => uniqueNpcIndex(editSettlement?.npcs, npcId); // the edit layer writes the store's record, so its index is resolved there; nothing of it prints
  const authorEditMode = canAuthorNpc && editMode;
  const canEditSecret = authorEditMode && resolveNpcIndex() >= 0;
  const secretText = typeof npc.secret === 'string'
    ? npc.secret
    : (npc.secret?.what || '');
  const secretIsEdited = isEdited(npc, 'secret.what');
  const secretOriginal = getOriginalValue(npc, 'secret.what');
  const onSaveSecret = (value) => {
    const idx = resolveNpcIndex();
    if (idx >= 0) applyUserEditAction('npc', idx, 'secret.what', value);
  };
  const onRevertSecret = () => {
    const idx = resolveNpcIndex();
    if (idx >= 0) revertUserEditAction('npc', idx, 'secret.what');
  };
  const [open, setOpen] = useState(false);
  // X-20 (c): a link to this person opens the card fully and scrolls it to the top.
  const { ref: focusRef } = useEntityFocus(entityIdFor('npc', npc), () => setOpen(true));
  // THE PHONE PROSE FLOOR — every SENTENCE in the expanded card (the
  // compromise phrase, the replacement note, the whereabouts line, the
  // structural position, the constraint, the wants, the disposition and the
  // secret). The trait chips, the name and the labels are glanced at rather than read, and keep their own scale.
  // ⛔ NO INFLUENCE DOTS (PAGE-1 CARD, F4, 2026-11-20): the header's ●/●●/●●● read the stored `influence`, a keyword
  // misread at birth (88.6% of the chair's 300 towns' cards one dot). The Standing row below says the record's fact.
  const mobile = useIsMobile();
  const shownCategory = cardCategoryShownOf(npc, reader), color = catColor(shownCategory); // AR-4: the category as the page may print it (none where the card withholds its role)
  const traits = normalizeNpcTraits(npcGoalShownOf(placeSettlement || settlement, npc)); // FAITH-CURE D-3b: the Goal trait through the one goal door
  // Bank edits declare a role archetype and goal facet. Preserve the NPC's richer
  // authored office/title while making the declared archetype visible, and only
  // humanize values that are known engine vocabulary so free-authored prose is
  // never rewritten at the presentation boundary.
  const roleFacet = npcFacetOf(shownCategory === npc.category ? npc : { ...npc, category: undefined }, 'role'); // AR-4: never inferred from a withheld category
  const roleArchetype = NPC_ROLE_ARCHETYPES.includes(roleFacet)
    ? humanizeNpcFacet(roleFacet)
    : '';
  // The card's house, then its standing in each power by rank (PEOPLE-5A, M-1b). PEOPLE-6 LINKS:
  // the house is a door to its Institutions card; a minted face's door is its power's card.
  const cardDoor = cardInstitutionDoorOf(npc, settlement);
  const cardPowerTail = cardPowerLine(npc, [], governingNameOf(settlement), !!npc?.id && seatKeeperOf(settlement)?.id === npc.id); // COHERENCE-POWERS: the leader's office (F7: an empty seat's keeper, its caretaker's form)
  const cardLineTail = cardDoor || cardPowerTail;
  // PEOPLE-6 LINKS step 2 (the owner's word): a face's heading is its full name alone, and its
  // role is the honorific of its institution's title, on its own row under the door. The card's
  // `role`/`title` (the title itself, M-1b) is not printed beside it; a DM's person keeps both.
  // MERGE-CAR: the place's coast picks the pool (A-11) — read from the settlement the card is SHOWN in (the tab's), the
  // store's when absent; the edit layer above keeps the live store record (its roster order resolves the edit's index).
  const honorific = shownHonorificOf(npc, settlement, placeSettlement || settlement) || cardRoleWordWithheldOf(npc, placeSettlement || settlement); // COHERENCE-POWERS-3 (F7): an empty seat's keeper; AR-17: a gendered honorific withheld (no sex in hand) leaves the card's own role word, as production's players' card printed it
  const nativeRole = cardDoor ? '' : NPC_ROLE_ARCHETYPES.includes(npc.role)
    ? humanizeNpcFacet(npc.role)
    : (officeAsHeld(npc) || ''); // 127-33: printed through the door
  const showRoleArchetype = roleArchetype
    && String(roleFacet) !== String(npc.role || '');
  const hasSubline = Boolean(nativeRole || showRoleArchetype || cardLineTail || honorific);
  const goalFacet = npcFacetOf(npcGoalShownOf(placeSettlement || settlement, npc), 'goal'); // FAITH-CURE D-3b: the goal facet through the one goal door
  const goalText = NPC_GOALS.includes(goalFacet)
    ? humanizeNpcFacet(goalFacet)
    : (npcGoalShownOf(placeSettlement || settlement, npc).goal?.short || goalFacet || ''); // FAITH-CURE D-3b: through the one goal door
  // DESIGN_VISION_WAVE V-24c — INTERIORITY-LITE: the composed "disposition & wants" read-model
  // (a pure display projection over existing state; no new store, no writes). Player-safe here —
  // the DM-truth block (bonds/grudges/credibility) is gated in the leaf and left for a
  // worldState-bearing surface; this card reads the mirror-safe view (secrets seam honoured).
  const interiority = npcInteriority({ npc: npcGoalShownOf(placeSettlement || settlement, npc) }); // FAITH-CURE D-3b
  // THE GOAL IS PRINTED ONCE (2026-09-18). The expanded card used to state it three
  // times over: a `Goal:` trait chip, an arrow line of its own, and this Wants line —
  // all three reading the same `npc.goal.short`, so a reader met the same sentence
  // three times before reaching the secret. Wants is the one that survives, because
  // it is the line that also carries the ambition.
  //
  // The declared goal FACET still reads here, and it has to: the read-model's
  // `firstText(goal, goals)` can only see authored goal prose, so a bank-edited
  // person who carries a facet and no prose would otherwise state no want at all.
  const readWants = (interiority?.wants || []).map(value => (
    NPC_GOALS.includes(value) ? humanizeNpcFacet(value) : value
  ));
  const wants = readWants.length > 0 ? readWants : (goalText ? [goalText] : []);
  const disposition = interiority?.disposition || [];
  // THE STANDING IS THE RECORD'S FACT (PAGE-1 CARD, F4, 2026-11-20): the powers the person stands first of and each one's
  // weight here, read from the power's own figure (cardStandingRead.js), never the stored `influence` band ("marginal" on
  // 88.6% of cards, a keyword misread at birth). First of no power: no row.
  const standingWord = cardStandingLine(npc, placeSettlement || settlement) || '';
  // WIRING W3 C9 (R-W6, FOR THE OWNER'S VETO): how the face deals with strangers, the authored
  // `presentation.behaviour` line drawn at birth. X-48's look-and-voice class (`impression`) stays dark.
  const dealing = dealingShown(npc, placeSettlement || settlement);
  const houseMark = houseMarkShown(npc, placeSettlement || settlement); // BAR7-CARDS item 1 (CM1): the house's mark, once
  // NO CHIP REPEATS A WANT (2026-09-18). The `Goal:` chip went first, because the
  // card printed that one sentence three times over. The rule behind it is wider
  // than the goal, and keying it on a LABEL would have left the same defect a row
  // away: npcInteriority's wants are goal, ambition and ideal, and
  // normalizeNpcTraits mints a chip for each of those three from the same fields.
  // So the filter is on the VALUE — a chip is dropped exactly when the Wants line
  // above already prints its text, whatever the chip happens to be called.
  //
  // Everything the Wants line does NOT carry stays: flaw, bond, loyalty, fear,
  // temperament, and a second ambition or ideal that differs from the one the
  // read-model chose. The filter runs here rather than in normalizeNpcTraits
  // because the dossier entity index reads that same trait list.
  // ⛔ BOTH SPELLINGS, BECAUSE THE TWO ROWS DO NOT AGREE ON ONE. `readWants`
  // humanizes a want that is a bank token — `secure_office` becomes `Secure
  // office` — while the chip's value comes straight out of normalizeNpcTraits and
  // is still the RAW token. Keyed on the humanized form alone, a person whose
  // `goal` field holds a bank token printed `Goal: secure_office` beside `Wants
  // Secure office`: the same goal twice, wearing the other spelling, which is the
  // exact defect this filter exists to stop. Measured, not supposed.
  const printedWants = new Set(
    [...(interiority?.wants || []), ...wants].map(w => String(w).trim().toLowerCase()),
  );
  const publicTraits = traits.filter(t => (
    t.visibility !== 'gm' && !printedWants.has(String(t.value).trim().toLowerCase())
  ));
  // W-C5/W2: the worldPulse-attributed cause + lifecycle stage, rendered through
  // the W2 conjunction ladder (specific -> role -> class -> the W-C5 generic
  // floor). Null unless the world pulse touched this compromise. The npc pin key
  // seeds variant selection so two bearers of one conjunction read differently.
  const compromiseLc = describeCompromiseConjunction(npc.compromiseLifecycle, npcPinKey(npc));
  // ALLEGIANCE-CAR1 (2026-11-08): the hidden allegiance replaces the "compromised" mark on the card — "an NPC simply
  // has an allegiance to the thieves guild" (the owner). The DM's line: "answers to {guild}, through {handler}".
  const allegiance = allegianceOf(npc);
  const allegianceGuild = allegiance ? (allegiance.power || allegiance.house || null) : null;
  // ROUND THREE (the cut's #967 #968 #1097: "answers to Whisper market, through Achilles Melissenos", the Black market's
  // black marketeer): the handler is named only where the record puts the handler in the house or power the person answers
  // to — the handler's own house (`institution.key`) is it, or the handler holds a standing in it. Otherwise the line says
  // whom the person answers to and names no go-between the record does not give that house (284 of 923 such lines, 105
  // of the census's 720 + the readers' 80). The record's `handler` is unchanged.
  const handlerCard = allegiance?.handler
    ? ((placeSettlement || settlement)?.npcs || []).find((n) => String(n?.id) === allegiance.handler) || null
    : null;
  const handlerOfHouse = !!handlerCard && !!allegianceGuild && (String(handlerCard.institution?.key || '') === allegianceGuild
    || (Array.isArray(handlerCard.memberships) && handlerCard.memberships.some((m) => m?.power === allegianceGuild)));
  const allegianceHandler = handlerOfHouse && handlerNameableOf(placeSettlement || settlement)(allegianceGuild, handlerCard) ? handlerCard?.name || null : null; // FAITH-CURE AR-28: nor where the handler leads or sits in another independent criminal power of the town (allegiance.js :: handlerNameableOf, the DM view's reader); the line reads whole without its "through"

  // Pin UI is optional. When `onTogglePin` isn't provided (read-only views,
  // unsaved settlements) the icon doesn't render at all. `pinnedIds` is a Set
  // of pin keys; we compute isPinned against the same key the backend filters
  // on so the UI state can't drift from the edge function's behaviour.
  const pinKey = npcPinKey(npc);
  const pinAvailable = typeof onTogglePin === 'function' && pinKey != null;
  const isPinned = pinAvailable && pinnedIds instanceof Set && pinnedIds.has(pinKey);
  const pinColor = swatch['#6A2A9A']; // purple — ties visually to the narrative accent.

  return (
    <div ref={focusRef} id={entityAnchor('npc', npc)} style={{
      background:swatch['#FAF8F4'],
      // LONGHANDS ONLY — the shorthand varies with `isPinned`, and pinning a card is
      // exactly the re-render on which React would reset the 3px accent beside it.
      ...edged(`1px solid ${isPinned ? '#c8a8e8' : `${color}20`}`, `3px solid ${isPinned ? pinColor : color}`),
      marginBottom:6,overflow:'hidden',
    }}>
      <button type="button" aria-expanded={open} onClick={()=>setOpen(v=>!v)} style={{width:'100%',display:'flex',alignItems:'center',gap:8,padding: hasSubline ? '8px 12px 0' : '8px 12px',background:'none',border:'none',cursor:'pointer',textAlign:'left',WebkitTapHighlightColor:'transparent'}}>
        <div style={{flex:1,minWidth:0}}>
          <div style={{display:'flex',alignItems:'baseline',gap:6,flexWrap:'wrap'}}>
            <span style={{...serif,fontSize: FS['14'],fontWeight:700,color:swatch.inkMag}}>{npc.name}</span>
            {!cardDoor && <span style={{fontSize:chromeFontSize(FS.xxs, mobile),color:MUTED}}>{titleShownIn(npc.title, placeSettlement || settlement, npc.gender)}</span>}
          </div>
        </div>
        {pinAvailable && (
          <span
            role="button"
            tabIndex={0}
            onClick={(e)=>{ e.stopPropagation(); onTogglePin(pinKey); }}
            onKeyDown={(e)=>{ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onTogglePin(pinKey); } }}
            title={isPinned
              ? 'Pinned. The AI will not rewrite this NPC.'
              : 'Pin this NPC so the AI leaves it unchanged.'}
            style={{
              display:'inline-flex',alignItems:'center',justifyContent:'center',
              width:22,height:22,flexShrink:0,
              background: isPinned ? swatch['#F0EBFF'] : 'transparent',
              border: `1px solid ${isPinned ? pinColor : 'transparent'}`,
              color: isPinned ? pinColor : '#b8a898',
              cursor:'pointer',
              transition:'all 0.15s',
            }}
          >
            <Pin size={12} fill={isPinned ? pinColor : 'none'} strokeWidth={isPinned ? 2 : 1.7}/>
          </span>
        )}
        <span style={{fontSize:chromeFontSize(FS.xxs, mobile),color:MUTED,flexShrink:0}}>{open?'▾':'▴'}</span>
      </button>
      {/* THE CARD'S LINE, under the toggle (PEOPLE-6 LINKS): it holds the door back, a link, which
          may not sit inside the toggle's <button>; the role row follows it. */}
      {hasSubline && (
        <div data-testid="npc-card-line" style={{padding:'0 12px 8px'}}>
      <div style={{fontSize:proseFontSize(FS.xs, mobile),color:swatch.inkMag3}}>
        {nativeRole}
        {showRoleArchetype ? `${nativeRole ? ' · ' : ''}${roleArchetype} archetype` : ''}
        {/* THE POWER LINE (PEOPLE-5A, M-1b): the card's house, then its standing in
            each power by rank — "first of X · second of Y" — read from its memberships. */}
        {cardLineTail && (nativeRole || showRoleArchetype) ? ' · ' : ''}
        {/* R2-CODE-B item 1: the house by the seam's label, without the catalogue's count range or
            gate ("Merchant guilds (15-40)", "Dream parlors (high magic)"); `verbatim` so a resolved
            link prints this label, not the index's raw catalogue key. */}
        {cardDoor && <span data-testid="npc-institution-door"><EntityLink id={cardDoor.id} type={cardDoor.type} fallback={houseNameShownIn(cardDoor.name, placeSettlement || settlement)} verbatim style={{ color: swatch.inkMag3, fontWeight: 600 }} /></span>}
        {cardDoor && cardPowerTail ? ' · ' : ''}
        {cardPowerTail}
      </div>
      {/* BAR7-CARDS item 1 (the chair's ruling CM1, 2026-11-17): the house's mark, ONE LINE OF ITS OWN straight under the
          house line, said once; the person's sentences below print as written. */}
      {houseMark && <div data-testid="npc-house-mark" style={{fontSize:proseFontSize(FS.xs, mobile),color:swatch.inkMag3,fontStyle:'italic'}}>{houseMark}</div>}
      {honorific && <div data-testid="npc-role" style={{fontSize:chromeFontSize(FS.xs, mobile),color:MUTED}}>{honorific}</div>}
      {/* THE CARD'S ONE QUOTE (S-G1): a line of the person's own, on the visible face; nothing when silent */}
      <CardRoots npc={npc} settlement={placeSettlement} />
      <CardVoice kind="person" id={personCardId(npc)} settlement={placeSettlement} />
        </div>
      )}
      {!hasSubline && <CardRoots npc={npc} settlement={placeSettlement} inset={12} />}
      {!hasSubline && <CardVoice kind="person" id={personCardId(npc)} settlement={placeSettlement} inset={12} />}
      {open && (
        <div style={{padding:'0 12px 10px',borderTop:`1px solid ${color}15`}}>
          {flag('settlementWorkbench') && canAuthorNpc && npc?.id != null && (
            <div style={{display:'flex',justifyContent:'flex-end',marginTop:6}}>
              <Button variant="ghost" size="sm" onClick={() => focusEntity?.(String(npc.id))}>
                Inspect person
              </Button>
            </div>
          )}
          {publicTraits.length > 0 && (
            <div style={{display:'flex',gap:4,flexWrap:'wrap',marginBottom:6,marginTop:6}}>
              {/* R2-CODE-B-5 (the third seat's note: "Flaw: vainTemperament: clever"): two chips are two things; a space the
                  copied text keeps between them. A whitespace text node between flex items does not move the layout. */}
              {publicTraits.map((t,i) => <Fragment key={`${t.key}-${i}`}>{i > 0 && ' '}<span title={t.value} style={{fontSize:chromeFontSize(FS.xxs, mobile),color:swatch.inkMag3,background:swatch['#EDE3CC'],padding:'0 5px'}}>{t.label}: {t.value}</span></Fragment>)}
            </div>
          )}
          {(allegiance || npc.ousted) && (
            <div style={{display:'flex',alignItems:'center',gap:6,flexWrap:'wrap',margin:'6px 0',fontSize:chromeFontSize(FS.xs, mobile)}}>
              {allegiance ? (
                // W-C5: the lifecycle stage tunes the badge — a historicized compromise
                // reads muted ("Longstanding"), an exposed one reads "Exposed", the rest
                // "Compromised". Falls back to the plain badge when the pulse never touched it.
                <span style={{
                  fontWeight:800,
                  ...(compromiseLc?.tone === 'muted'
                    ? { color:swatch.inkMag3, border:`1px solid ${swatch.inkMag3}` }
                    : compromiseLc?.tone === 'exposed'
                      ? { color:swatch.inkMag3, border:`1px solid ${swatch.inkMag3}` }
                      : { color:swatch.danger, border:`1px solid ${swatch.danger}` }),
                  padding:'1px 6px',
                }}>{(compromiseLc?.badge) || 'Hidden allegiance'}</span>
              ) : (
                <span style={{
                  fontWeight:800,color:swatch.inkMag3,
                  border:`1px solid ${swatch.inkMag3}`,padding:'1px 6px',
                }}>Exposed</span>
              )}
              {/* ROUND THREE: the badge and the line are two things; a space the copied text keeps ("Hidden allegiance answers
                  to …", never "Hidden allegianceanswers to …"). A whitespace text node between flex items does not move the layout. */}
              {allegianceGuild && ' '}
              {allegianceGuild && (
                <span style={{fontSize:proseFontSize(FS.xs, mobile),color:swatch.inkMag3,fontStyle:'italic'}}>answers to <MentionText text={allegianceGuild} structural/>{allegianceHandler && <>, through <MentionText text={allegianceHandler} structural/></>}</span>
              )}
            </div>
          )}
          {allegiance && compromiseLc?.phrase && (
            <p style={{fontSize:proseFontSize(FS.xs,mobile),color:swatch.inkMag3,margin:'2px 0 6px',lineHeight:1.4,fontStyle:'italic'}}>{compromiseLc.phrase}</p>
          )}
          {npc.replacedNpc && (
            <div style={{margin:'6px 0',fontSize:proseFontSize(FS.xs,mobile),color:swatch.inkMag3,fontStyle:'italic'}}>
              Newly installed. Replaced {npc.replacedNpc} after a corruption scandal.
            </div>
          )}
          {/* DESIGN_THE_ROADS §12 — the whereabouts line (away/held). Present only when the
              mover wrote the mirror; DM-SECRET by construction (§15). */}
          {wLine && (
            <div style={{display:'flex',alignItems:'baseline',gap:6,flexWrap:'wrap',margin:'6px 0',fontSize:chromeFontSize(FS.xs, mobile)}}>
              {/* Flat material (deep-craft): a colored uppercase label, no box/tint/radius. */}
              <span style={{
                fontWeight:800,
                color: wBadge === 'Held' ? swatch.danger : swatch.inkMag3,
              }}>{wBadge}</span>
              <span style={{fontSize:proseFontSize(FS.xs,mobile),color:swatch.inkMag3,fontStyle:'italic'}}>{wLine}</span>
            </div>
          )}
          {tieLines.length>0 && (
            <div data-testid="npc-card-ties" style={{display:'flex',flexDirection:'column',gap:2,margin:'6px 0',fontSize:proseFontSize(FS.xs, mobile)}}>
              {tieLines.map((t,i)=>(
                t.direction==='own' ? (
                <div key={`tie-${i}`} data-tie-direction={t.direction} style={{display:'flex',alignItems:'baseline',gap:6,flexWrap:'wrap'}}>
                  <span style={{fontWeight:800,color:swatch.inkMag3,textTransform:'uppercase',letterSpacing:'0.04em'}}>{t.kind||'Tie'}</span>
                  <span style={{color:swatch.inkMag2}}>{t.withId?<EntityLink id={t.withId} type="npc" fallback={t.withName}/>:t.withName}</span>
                </div>
                ) : (
                // PAGE-1 CARD (F4, 2026-11-20): a tie another person holds toward this one, in plain words, never the
                // "CALLED BY" header: "<name> holds a tie to them: <kind>". The tie's own prose is the generator's.
                <div key={`tie-${i}`} data-tie-direction={t.direction} style={{color:swatch.inkMag2}}>
                  {t.withId?<EntityLink id={t.withId} type="npc" fallback={t.withName}/>:t.withName}{t.kind?` holds a tie to them: ${t.kind}`:' holds a tie to them'}
                </div>
                )
              ))}
            </div>
          )}
          {npc.structuralPosition && (
            <p style={{fontSize:proseFontSize(FS.xs,mobile),color:swatch.inkMag3,margin:'4px 0',lineHeight:1.4,fontStyle:'italic'}}><MentionText text={npc.structuralPosition} selfId={entityIdFor('npc', npc)}/></p>
          )}
          {npc.activeConstraint && (
            <p style={{fontSize:proseFontSize(FS.xs,mobile),color:swatch.danger,margin:'4px 0',lineHeight:1.4}}>
              <ConstraintWords npc={npc} lead={<span style={{fontWeight:700}}>Constraint: </span>}><MentionText text={npc.activeConstraint} selfId={entityIdFor('npc', npc)}/></ConstraintWords>
            </p>
          )}
          {(wants.length > 0 || disposition.length > 0 || standingWord || dealing) && (
            <div style={{margin:'6px 0',display:'flex',flexDirection:'column',gap:2}}>
              {wants.length > 0 && (
                // Each want goes through ProseParagraph: the first one is the goal the
                // narrative server may have rewritten, and its prose can carry
                // ⟦entity:…⟧ tokens that would otherwise reach the reader as literals.
                <div style={{fontSize:proseFontSize(FS.xs,mobile),color:swatch.inkMag3,lineHeight:1.4}}>
                  <span style={{fontWeight:700,color:swatch['#A0762A']}}>Wants </span>
                  {wants.map((want, i) => (
                    <Fragment key={`${want}-${i}`}>
                      {i > 0 ? ' · ' : ''}<ProseParagraph text={want} selfId={entityIdFor('npc', npc)} />
                    </Fragment>
                  ))}
                </div>
              )}
              {standingWord && (
                <div style={{fontSize:proseFontSize(FS.xs,mobile),color:swatch.inkMag3,lineHeight:1.4}}>
                  <span style={{fontWeight:700,color:MUTED}}>Standing </span>{standingWord}
                </div>
              )}
              {disposition.length > 0 && (
                <div style={{fontSize:proseFontSize(FS.xs,mobile),color:swatch.inkMag3,lineHeight:1.4}}>
                  <span style={{fontWeight:700,color:MUTED}}>Disposition </span>{disposition.join(', ')}
                </div>
              )}
              {dealing && (
                <div style={{fontSize:proseFontSize(FS.xs,mobile),color:swatch.inkMag3,lineHeight:1.4}}>
                  <span style={{fontWeight:700,color:MUTED}}>How they deal </span>{dealing}
                </div>
              )}
            </div>
          )}
          {(npc.secret || authorEditMode) && (
            <div style={{marginTop:6,background:swatch['#F5F0E8'],padding:'5px 8px'}}>
              <span style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch.inkMag3}}>Secret: </span>
              {canAuthorNpc ? (
                <EditableText
                  value={secretText}
                  originalValue={secretOriginal}
                  isEdited={secretIsEdited}
                  editMode={canEditSecret}
                  onSave={canEditSecret ? onSaveSecret : undefined}
                  onRevert={canEditSecret ? onRevertSecret : undefined}
                  placeholder="Add a secret…"
                  ariaLabel={`Secret for ${npc.name}`}
                  textStyle={{fontSize:proseFontSize(FS.xs,mobile),color:swatch.inkMag2}}
                />
              ) : (
                <span style={{fontSize:proseFontSize(FS.xs,mobile),color:swatch.inkMag2}}>{secretText}</span>
              )}
            </div>
          )}
          {/* Bank-bounded editing stays behind edit mode. Party decisions that
              cannot wait (hostage/road actions) also appear on an owner's normal
              saved-dossier view, never on a public/player dossier. */}
          {canAuthorNpc && (authorEditMode || hasNpcLifecycleAction(npc)) && (
            <NpcLifecycleControls
              npc={npc}
              canAuthorNpc={canAuthorNpc}
              showEditor={authorEditMode}
            />
          )}
        </div>
      )}
    </div>
  );
}
import { ConstraintWords, TieFieldWords } from './tabs/personFieldWords.jsx'; // EDIT TABS 1 (G-T7): a person's constraint and a tie's words through the kit; at the end of the file, so no cited line moves
