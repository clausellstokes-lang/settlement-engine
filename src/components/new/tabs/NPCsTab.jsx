import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import '../../../styles/organicDevices.css';
import '../../../styles/organicPeopleRoll.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { ClerksWord, Fold, GroupLabel, SectionHead, Verb, labelWords } from '../../organic/Devices.jsx';
import { SECTION_HELP } from '../../../copy/sectionHelp.js';
import { useStore } from '../../../store/index.js';
import { flag } from '../../../lib/flags.js';
import Button from '../../primitives/Button.jsx';
import CardVoice, { CardRoots } from '../../primitives/CardVoice.jsx';
import EntityLink from '../../primitives/EntityLink.jsx';
import { EditableText } from '../../primitives/EditableText.jsx';
import { NarrativeNote } from '../NarrativeNote';
import NpcLifecycleControls, { hasNpcLifecycleAction } from '../NpcLifecycleControls.jsx';
import UnaffiliatesSection from './UnaffiliatesSection.jsx';
import { linkMentions } from '../../../domain/dossier/linkMentions.js';
import { tokenizeProse } from '../../../lib/entityRefTokenizer.js';
import { useDossierEntities } from '../../dossier/DossierEntityContext.jsx';
import { useEntityFocus } from '../../dossier/useEntityFocus.js';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import { personCardId } from '../../../domain/voices/cardIds.js';
import { entityAnchor, entityIdFor } from '../../../domain/dossier/entityLinks.js';
import { houseNameShownIn } from '../../../domain/display/churchLinesElsewhere.js';
import { slugify } from '../../../kernel/slugify.js';
import { durableIdOf, groupsOf, matchesSearch, personOf, pinKeyOf, uniqueIndexOf } from './peopleView.js';
// EDIT MODE ON THE MAKER'S OWN PAGE (EDIT TABS 1, unit (1), by the kit's recipe): each person's marks and each of its fields'
// words through the kit; inert on every other page (editKit/EditKitContext.jsx).
import PartMarks, { FieldWords, SecretEye, useFieldStands } from '../../editKit/PartMarks.jsx';
import { galleryMemberKey } from '../../../domain/display/publicSafe.js';
import { cardPartAddress } from '../../../domain/editKit/partFields.js';
/** The separating dot of a person's parts line, held to the word before it (FIXES 6, (T7b)): it reads ' · ' as before. */
const PARTS_DOT = <><span className="lk-people-dot">{' ·'}</span>{' '}</>;

/**
 * NPCsTab.jsx: THE PEOPLE TAB, REBUILT IN THE ORGANIC KIT (LOOK PEOPLE 2, 2026-12-12; switched in place by TABS SWITCH A 1 on
 * 2026-12-14, T-19 of the twentieth chair, on the owner's word "yes i want the new versions over the old. make that switch
 * immediately"). Built beside the old People tab (its groups and cards from npcComponents.jsx) and proved word for word
 * against it, then put at its path and name; the old tab's code left. It takes the old tab's props, reads what the old tab
 * read through the same helpers (its inline derivations mirrored in peopleView.js) and prints its words, drawn as the chair
 * ruled each form (E-70 point 7, as E-71 point 2, E-73 point 2, E-83 and E-86 amend it).
 *
 * A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE. A card's ties are read from the page's own town, the record
 * the page is handed, and printed on the owner's page alone; on a players' page a card prints no ties (E-70 point 7 (f)).
 *
 * THE FORMS: the head is the kit's section head with the "?" and the live help, the pinned tally a clerk's word, Reroll the
 * kit's verb; the search the live field in the kit's ruled slip; a group the kit's group label with its count, never a fold,
 * its address `groupAddressOf(label)`; a card one entry in the kit's small fold, shut at first paint, its lead "Name, role ·
 * house · standing" with the pin the kit's verb at its end, the house's mark and the person's own quote beneath (no byline
 * on a person's own card: E-83 ruling 1); opened, run-in lines whose labels end in the owner's one colon where their value
 * follows (his word of 2026-12-12, E-124 point 4; no word is exempt, E-129 point 4), printed by the kit's labelWords. Every link in the look's form
 * (`LOOK_LINK_STYLE`). THE AUTHOR'S TOOLS ARE MOUNTED LIVE, AS THEY ARE (E-70 point 7 (e)): the lifecycle panel, the
 * secret's editor, the unaffiliated section, the narrative note.
 */

/** A group's own address, built from the label the page prints. @param {string} label */
export const groupAddressOf = (label) => `people-group-${slugify(label)}`;

/** A control as plain marks (the proving Services tab's AS_WORDS): a box round a mark is a pill. */
const AS_WORDS = Object.freeze({ border: undefined, padding: undefined, minHeight: undefined, fontSize: undefined,
  fontWeight: undefined, fontFamily: undefined, color: undefined, transition: undefined });

/** The live tally's title and the pin's two titles, word for word. */
const TALLY_TITLE = 'Pinned NPCs are protected from AI rewrites. Their goal and secret won\'t be rewritten.';
const PINNED_TITLE = 'Pinned. The AI will not rewrite this NPC.';
const UNPINNED_TITLE = 'Pin this NPC so the AI leaves it unchanged.';

/**
 * ProseParagraph.jsx :: MentionText, mirrored with the look's link form (E-28 point 6), as the Institutions twin's
 * RollMentions mirrors it: the same `linkMentions`, each link in the look's form.
 */
function PeopleMentions({ text, selfId = null, structural = false }) {
  const { index, scope } = useDossierEntities();
  if (typeof text !== 'string' || !text) return text ?? null;
  const segments = linkMentions(text, index, scope, { selfId, structural });
  if (segments.length === 1 && segments[0].type === 'text') return text;
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : seg.value))}</>;
}

/** ProseParagraph.jsx :: ProseParagraph, mirrored with the look's link form: a narrative token first, then the mentions. */
function PeopleProse({ text, selfId = null }) {
  return <>{tokenizeProse(text).map((seg, i) => (seg.type === 'ref'
    ? <EntityLink key={i} id={seg.id} fallback={seg.value} verbatim={seg.verbatim} style={LOOK_LINK_STYLE} />
    : <span key={i}><PeopleMentions text={seg.value} selfId={selfId} /></span>))}</>;
}

/**
 * One labelled run-in line (the kit's entry line). THE OWNER'S COLON (E-124 point 4, as E-129 point 4 corrects it): a label
 * that its value follows ends in one colon, printed by the kit's labelWords and never typed into the label's words; a label
 * with nothing after it on its line (an ousted person's "Exposed" with no allegiance) takes none (E-124 point 4 (c)).
 */
function Line({ label, children, ...rest }) {
  const followed = children != null && children !== false && children !== '';
  return <p className="lk-entry__line" {...rest}><span className="lk-entry__label">{followed ? labelWords(label) : label}</span> {children}</p>;
}

/** One person (NPCInlineCard) as an entry in the kit's small fold, shut at first paint. */
export function Person({ npc, settlement, town, reader, placeNames, pinnedIds, onTogglePin, canAuthorNpc }) {
  const editMode = useStore((s) => s.editMode);
  const applyUserEditAction = useStore((s) => s.applyUserEditAction);
  const revertUserEditAction = useStore((s) => s.revertUserEditAction);
  const focusEntity = useStore((s) => s.focusEntity);
  const c = personOf(npc, { page: settlement, town, reader, placeNames, canAuthorNpc, editMode });
  const selfId = entityIdFor('npc', npc);
  const [open, setOpen] = useState(false);
  // X-20 (c): a link to this person opens the card fully and scrolls it to the top.
  const { ref: focusRef } = useEntityFocus(selfId, () => setOpen(true));
  // THE FOLD'S STATE, READ FROM THE PAGE: the kit's <details> toggles itself; its toggle (which does not bubble) is caught
  // on the way down, so a link to the person opens a card the reader shut.
  useEffect(() => {
    const el = focusRef.current;
    if (!el) return undefined;
    const onToggle = (e) => { if (e.target?.tagName === 'DETAILS' && e.target.parentElement?.parentElement === el) setOpen(e.target.open); };
    el.addEventListener('toggle', onToggle, true);
    return () => el.removeEventListener('toggle', onToggle, true);
  }, [focusRef]);
  // THE EDIT'S TARGET (the old card's own resolution, carried at the switch by TABS SWITCH A 1, T-19 point 2 (c)): the edit
  // layer writes the store's record, so its index is resolved there; nothing of it prints.
  const editSettlement = useStore((s) => s.settlement);
  const editIndex = () => uniqueIndexOf(editSettlement?.npcs, c.npcId);
  const canEditSecret = c.authorEditMode && editIndex() >= 0;
  const onSaveSecret = (value) => { const idx = editIndex(); if (idx >= 0) applyUserEditAction('npc', idx, 'secret.what', value); };
  const onRevertSecret = () => { const idx = editIndex(); if (idx >= 0) revertUserEditAction('npc', idx, 'secret.what'); };
  const pinKey = pinKeyOf(npc);
  const pinAvailable = typeof onTogglePin === 'function' && pinKey != null;
  const isPinned = pinAvailable && pinnedIds instanceof Set && pinnedIds.has(pinKey);
  const anchor = entityAnchor('npc', npc);
  // THE PIN (E-70 point 7 (c)): the kit's verb at the lead's end, its word the state, its hint the live title; a press pins
  // or unpins and neither opens nor shuts the card.
  const pin = pinAvailable ? (
    <> <Verb id={`${anchor}-pin`} hint={isPinned ? PINNED_TITLE : UNPINNED_TITLE}
      onAction={(e) => { e?.preventDefault?.(); e?.stopPropagation?.(); onTogglePin(pinKey); }}>{isPinned ? 'Pinned' : 'Pin'}</Verb></>
  ) : null;
  const ownWords = c.nativeRole || c.showRoleArchetype;
  // THE PERSON'S PART (EDIT TABS 1): its eye's address, the veil's own (`card:npc:<veil id>`); its one field the constraint, the
  // town's stored words printed on this card alone (domain/editKit/kinds/npcs.js; the chair's rule (m)). Its marks stand on the
  // lead's line, which always stands: they never leave with its words.
  const address = cardPartAddress('npc', npc);
  const stands = useFieldStands();
  const editable = !!useTownPagesOpen() || (typeof npc.activeConstraint === 'string' && !!npc.activeConstraint); // TOWN PAGES 4: where the door stands every card asks the quill
  const constrained = npc.activeConstraint && stands(address, ['activeConstraint']);
  const summary = (
    <>
      <p className="lk-entry__lead lk-people-line">
        <span className="lk-entry__name">{npc.name}</span>
        {!c.cardDoor && npc.title ? <span className="lk-people-title">{npc.title}</span> : null}
        {c.hasSubline && c.honorific ? <span className="lk-people-role">{c.honorific}</span> : null}
        {c.cardLineTail || ownWords ? (
          <span className="lk-people-parts">
            {c.nativeRole}
            {/* NO LINE BEGINS WITH THE SEPARATING DOT (FIXES 6, (T7b); the owner's word of 2026-12-19, "Do fix 7"): each dot is a run of its
                own held to the word before it (PARTS_DOT), the line folding after the plain space that follows it; the words as before */}
            {c.showRoleArchetype ? <>{c.nativeRole ? PARTS_DOT : ''}{`${c.roleArchetype} archetype`}</> : ''}
            {c.cardLineTail && ownWords ? PARTS_DOT : ''}
            {c.cardDoor && <span className="lk-people-house"><EntityLink id={c.cardDoor.id} type={c.cardDoor.type} fallback={houseNameShownIn(c.cardDoor.name, settlement)} verbatim style={LOOK_LINK_STYLE} /></span>}
            {c.cardDoor && c.cardPowerTail ? PARTS_DOT : ''}
            {c.cardPowerTail && <span className="lk-people-standing">{c.cardPowerTail}</span>}
          </span>
        ) : null}
        {pin}
        {address && <PartMarks address={address} label={npc.name || 'person'} eye quill={editable} />}
      </p>
      {c.hasSubline && c.houseMark && <p className="lk-people-mark lk-i">{c.houseMark}</p>}
      {/* A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE: the voice part is handed the page's own record */}
      <CardRoots settlement={settlement} npc={npc} />
      <CardVoice settlement={settlement} kind="person" id={personCardId(npc)} byline={false} />
    </>
  );
  return (
    <section ref={focusRef} id={anchor} className="lk-entry lk-people-person">
      <Fold summary={summary} open={open}>
        <div className="lk-people-fold">
          {flag('settlementWorkbench') && canAuthorNpc && npc?.id != null && (
            <p className="lk-entry__line"><Verb onAction={() => focusEntity?.(String(npc.id))}>Inspect person</Verb></p>
          )}
          {c.publicTraits.map((t, i) => <Line key={`${t.key}-${i}`} label={t.label} title={t.value}>{t.value}</Line>)}
          {(c.allegiance || npc.ousted) && (
            <Line label={c.allegiance ? (c.compromiseLc?.badge || 'Hidden allegiance') : 'Exposed'}>
              {c.allegianceGuild && <>answers to <PeopleMentions text={c.allegianceGuild} structural />{c.allegianceHandler && <>, through <PeopleMentions text={c.allegianceHandler} structural /></>}</>}
            </Line>
          )}
          {c.allegiance && c.compromiseLc?.phrase && <p className="lk-entry__line lk-people-sentence">{c.compromiseLc.phrase}</p>}
          {npc.replacedNpc && <p className="lk-entry__line lk-people-sentence">Newly installed. Replaced {npc.replacedNpc} after a corruption scandal.</p>}
          {c.wLine && <Line label={c.wBadge}>{c.wLine}</Line>}
          {/* THE TIES' MARK (TABS SWITCH A 1, T-19 point 2 (d)): the old card's own marker on its ties, carried at the switch */}
          {c.ties.length > 0 && <div data-testid="npc-card-ties">{c.ties.map((t, i) => (t.direction === 'own' ? (
            <Line key={`tie-${i}`} label={t.kind || 'Tie'} data-tie-direction={t.direction}>
              {t.withId ? <EntityLink id={t.withId} type="npc" fallback={t.withName} style={LOOK_LINK_STYLE} /> : t.withName}
            </Line>
          ) : (
            <p key={`tie-${i}`} className="lk-entry__line" data-tie-direction={t.direction}>
              {t.withId ? <EntityLink id={t.withId} type="npc" fallback={t.withName} style={LOOK_LINK_STYLE} /> : t.withName}{t.kind ? ` holds a tie to them: ${t.kind}` : ' holds a tie to them'}
            </p>
          )))}</div>}
          {npc.structuralPosition && <p className="lk-entry__line lk-people-sentence"><PeopleMentions text={npc.structuralPosition} selfId={selfId} /></p>}
          {constrained && <Line label="Constraint"><FieldWords part={address} field={['activeConstraint']}><PeopleMentions text={npc.activeConstraint} selfId={selfId} /></FieldWords></Line>}
          {c.wants.length > 0 && (
            <Line label="Wants">{c.wants.map((want, i) => <Fragment key={`${want}-${i}`}>{i > 0 ? ' · ' : ''}<PeopleProse text={want} selfId={selfId} /></Fragment>)}</Line>
          )}
          {c.standingWords && <Line label="Standing">{c.standingWords}</Line>}
          {c.dispositionShown && <Line label="Disposition">{c.dispositionShown}</Line>}
          {c.dealing && <Line label="How they deal">{c.dealing}</Line>}
          {(npc.secret || c.authorEditMode) && (
            <Line label="Secret">
              {canAuthorNpc ? (
                <EditableText value={c.secretText} originalValue={c.secretOriginal} isEdited={c.secretIsEdited} editMode={canEditSecret}
                  onSave={canEditSecret ? onSaveSecret : undefined} onRevert={canEditSecret ? onRevertSecret : undefined}
                  placeholder="Add a secret…" ariaLabel={`Secret for ${npc.name}`} />
              ) : <span>{c.secretText}</span>}
              {/* A SECRET'S OWN EYE (the kit's contract 6a, the chair's order of 21:16 UTC point 6): right after the secret's words,
                  by the person's own key; only in Edit mode on the maker's own page; the way and the switch are the page's */}
              {npc.secret && <SecretEye address={`field:npc:${galleryMemberKey(npc)}:secret`} name={npc.name} />}
            </Line>
          )}
          {canAuthorNpc && (c.authorEditMode || hasNpcLifecycleAction(npc)) && (
            <NpcLifecycleControls npc={npc} canAuthorNpc={canAuthorNpc} showEditor={c.authorEditMode} />
          )}
        </div>
      </Fold>
    </section>
  );
}

/**
 * The page. The live tab's props, and the live tab's reads in its order.
 * `placeNames`: the names of the places the record's whereabouts cite, handed by the page's maker with the record; read on
 * the owner's page alone (A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE).
 * @param {{ npcs: any[], onRerollNPCs?: any, settlement: any, narrativeNote?: any, pinnedIds?: Set<string>, onTogglePin?: any,
 *   canAuthorNpc?: boolean, saveId?: string|null, playerView?: boolean, publicDossier?: boolean,
 *   placeNames?: Record<string, string> | null }} props
 */
/**
 * WHAT THE PAGE HANDS ITS PEOPLE'S ENTRIES, for one record and one reader: whether the reader is a reader, the record a card
 * reads and the place names (A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE: on the owner's page that record; on
 * a players' page none), and the groups of people the page draws. The one function the page and the dossier search's results
 * both call, so that a person found by the search is drawn exactly as this page draws that person.
 * @param {any[]} npcs @param {any} settlement @param {{ publicDossier?: boolean, playerView?: boolean, placeNames?: Record<string, string> | null }} [viewer]
 */
export function peoplePageOf(npcs, settlement, { publicDossier = false, playerView = false, placeNames = null } = {}) {
  const reader = publicDossier || playerView;
  return { reader, town: reader ? null : settlement, names: reader ? null : placeNames, groups: npcs?.length ? groupsOf(openCardsOf('npc', npcs), settlement) : [] };
}

export function NPCsTab({ npcs, onRerollNPCs, settlement, narrativeNote, pinnedIds, onTogglePin, canAuthorNpc = false,
  saveId = null, playerView = false, publicDossier = false, placeNames = null }) {
  const [search, setSearch] = useState('');
  const root = useRef(null);
  const { reader, town, names, groups } = useMemo(() => peoplePageOf(npcs, settlement, { publicDossier, playerView, placeNames }), [npcs, settlement, publicDossier, playerView, placeNames]);
  const pinnedCount = pinnedIds instanceof Set ? pinnedIds.size : 0;
  const unaffiliates = <UnaffiliatesSection saveId={saveId} settlement={settlement} playerView={playerView} publicDossier={publicDossier} />;
  if (!npcs?.length) {
    return (
      <Surface as="article" className="lk-page lk-people-page">
        <AddMark kind="person" label={TOWN_PAGE_WORDS.addPerson} />{/* TOWN PAGES 4: the plus, for the maker alone (AddMark.jsx) */}
        <p className="lk-people-empty">No key NPCs are recorded for this settlement.</p>
        {unaffiliates}
      </Surface>
    );
  }
  const q = search.trim().toLowerCase();
  return (
    <Surface as="article" className="lk-page lk-people-page">
      <div ref={root}>
        <NarrativeNote note={narrativeNote} />
        <div className="lk-people-head">
          <SectionHead pill={SECTION_HELP.npcs}>{`${npcs.length} Key NPCs`}</SectionHead><AddMark kind="person" label={TOWN_PAGE_WORDS.addPerson} />
          {pinnedCount > 0 && <span className="lk-people-tally" title={TALLY_TITLE}><ClerksWord>{pinnedCount} pinned</ClerksWord></span>}
          {onRerollNPCs && <DieMark label="Regenerate NPCs" onPress={onRerollNPCs} />}
        </div>
        <div className="lk-people-search">
          <input className="lk-search" value={search} onChange={(e) => setSearch(e.target.value)}
            aria-label="Filter by name, role, or power" placeholder="Filter by name, role, or power…" />
          {search && <Button type="button" variant="ghost" className="lk-people-clear" style={{ ...AS_WORDS, borderRadius: 0 }} aria-label="Clear filter" title="Clear filter" onClick={() => setSearch('')}>Clear</Button>}
        </div>
        {groups.map(({ label, members }) => {
          const shown = members.filter((npc) => matchesSearch(npc, q));
          if (!shown.length) return null;
          return (
            <div key={label} className="lk-people-group">
              <GroupLabel count={`(${shown.length})`}><span id={groupAddressOf(label)}>{label}</span></GroupLabel>
              {shown.map((npc, index) => (
                <Person key={durableIdOf(npc) || `legacy-presentation-${index}`} npc={npc} settlement={settlement} town={town}
                  reader={reader} placeNames={names} pinnedIds={pinnedIds} onTogglePin={onTogglePin} canAuthorNpc={canAuthorNpc} />
              ))}
            </div>
          );
        })}
        <NameOnlyCards kind="npc" cards={npcs} keep={(npc) => matchesSearch(npc, q)} className="lk-people-person" />
        {unaffiliates}
      </div>
    </Surface>
  );
}

export default React.memo(NPCsTab);
import { NameOnlyCards, openCardsOf } from '../../dossier/NameOnlyCard.jsx'; // EDIT PAGE 3, G-P2: a card served by its name alone; at the end of the file, so no cited line moves
import AddMark, { useTownPagesOpen } from '../../townPages/AddMark.jsx'; import { TOWN_PAGE_WORDS } from '../../../copy/townPages.js'; // TOWN PAGES 4: the plus and the adding pages' door; at the end of the file, so no cited line moves
import DieMark from '../../townPages/DieMark.jsx'; // TOWN SECOND 3, STEP 4 (ii): the die in the head row; at the end of the file, so no cited line moves
