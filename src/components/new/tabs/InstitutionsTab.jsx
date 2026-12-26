/**
 * InstitutionsTab: the Systems group's "Institutions" tab, THE ROLL OF HOUSES in the organic kit's devices (LOOK HOUSES 1,
 * 2026-12-11, built beside the old card stack; SWITCHED IN at this path by TABS SWITCH D 1, 2026-12-14, on the owner's word
 * "yes i want the new versions over the old. make that switch immediately", T-19 of the twentieth chair). It takes the props
 * the old tab took, reads what the old tab read through the same helpers (the view, institutionsView.js; the record's
 * helpers, institutionsHelpers.js) and prints its words. What the owner's X-35, X-40, X-41, X-45 and X-46 asked of the old
 * tab stands: every house leads with what it is (the catalogue's description, else on the owner's page the authored one-liner),
 * wears one status word (the worst state across what it renders), names its representative ("Connection:"), the powers it
 * backs (each a door to the Power tab; the maker edits the line in edit mode, the choice wearing "✎ YOU" and "As recorded"
 * letting it go), and the services it renders (each a door to the Services tab); the fabric of the place stands in its own
 * group at the foot, without a Backs line. Every fact here is public roster and catalogue data.
 *
 * Every house an entry (the kit's Entry): its label the lead-in, the provenance mark and the one status word beside it,
 * its category placed by the accent (DEVICE_CHOICES.accent through the device; this file forks on no choice), then the
 * description, the card's one quote and the contact row, and the run-in lines Backs, Services. THE LOOK'S RULED FORMS: UNIT
 * 2, a run prints its category once (a later house of the same run passes an empty category). EVERY NAME A LINK (E-5 point
 * 5): every house keeps its own address (`entityAnchor`) on its own entry and the link's landing (useEntityFocus) on its own
 * element; a run's address (`institutions-run-<category>`) is on the run's category word, an element of its own. The contact
 * row keeps the card's label as printed (E-5 point 6).
 *
 * KEPT AT THIS PATH, UNDER THEIR NAMES (T-19 point 2 (b)): the old house card (`InstitutionCard`, with its Backs editor),
 * which the dossier search still mounts; and the five record helpers the old tab exported, four of which stand
 * in institutionsHelpers.js (moved byte for byte, so that the view may call them without an import cycle) and are
 * re-exported here; the fifth, `institutionDescription`, stands here as it stood, and this file hands it to the view.
 */
import React, { useMemo, useState } from 'react';
import Button from '../../primitives/Button.jsx';
import '../../../styles/organicDevices.css';
import '../../../styles/organicInstitutionsRoll.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { Entry, GroupLabel } from '../../organic/Devices.jsx';
import { literaryTitle, tokenCase } from '../labelLadder.js';
import { useStore } from '../../../store/index.js';
import { FS, swatch, MUTED, GOLD_TINT, GOLD_DEEP, seenThrough } from '../../theme.js';
import CardVoice from '../../primitives/CardVoice.jsx';
import EntityLink from '../../primitives/EntityLink.jsx';
import useIsMobile from '../../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../../design/proseScale.js';
import { linkMentions } from '../../../domain/dossier/linkMentions.js';
import { useDossierEntities } from '../../dossier/DossierEntityContext.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
// The rows can shift with an economy event exactly as the Services tab's do, so the page carries
// the same freshness note (economyReadModelCoverage: COVERED; chair ruling 5, 2026-10-30).
import EconomyFreshnessNote from '../EconomyFreshnessNote.jsx';
import { useEntityFocus } from '../../dossier/useEntityFocus.js';
import { institutionCardId } from '../../../domain/voices/cardIds.js';
import { entityAnchor, entityIdFor, serviceEntityOf } from '../../../domain/dossier/entityLinks.js';
import { formatBacksValue } from '../../../domain/dossier/powerSupport.js';
import { powerSentenceName } from '../../../domain/display/powerSentenceName.js';
import { institutionHouseLabelShownIn } from '../../../domain/display/institutionDisplayNameShown.js';
import { factionIdFromName } from '../../../lib/entities.js';
import { slugify } from '../../../kernel/slugify.js';
import { cardOfficeOf } from '../../../domain/people/cardPowers.js';
import { connectionOf } from '../../../domain/people/seatKeeperDisplay.js';
import { MentionText } from '../../ProseParagraph.jsx';
import { FLUSH } from '../../../design/flush.js';
import { markedDescription } from '../../../domain/display/crisisStoppedRow.js'; import { descOfOrdinaryTimes } from '../../../domain/display/institutionDescShown.js'; import { rowWordOf, supplyInkOf, supplyOfHouse } from '../../../domain/display/supplyShown.js'; // BIRTH-3: no door word beside a failed venture's mark
import { PROVENANCE_TONE, institutionBadge } from './institutionsHelpers.js';
import { houseDescriptionLine } from '../../../domain/display/houseDescriptionLine.js';
import { housesAndFabricOf, rosterOf, marksOf, houseCardOf, shownPowersOf } from './institutionsView.js';

// The old tab's exports, under their names at their old path (T-19 point 2 (b)): three from the leaf, the fourth below.
export { institutionBadge, institutionsWithServices, rosterPowerNames } from './institutionsHelpers.js';

/**
 * The house's general description (X-35): the catalogue's own line for this instance when the
 * engine wrote one, else the authored identity one-liner, else nothing (a custom house with no
 * description honestly prints no line). SURVEY S-A: the stored line as the FINAL record admits it
 * (`institutionDescShown.js`; the shared page's rule is the leaf's), when the card is handed the record.
 * DESC-EYE (the sixteenth chair, 2026-12-06): a READER's page prints the house's own line or none; the one-liner is the
 * owner's page's alone. The rule is the one leaf's (`houseDescriptionLine.js`), which the house popover asks too.
 * @param {{ desc?: unknown, name?: string }} inst
 * @param {object | null} [settlement] the record the page reads
 * @param {{ audience?: 'owner' | 'reader' }} [options] whose page (S-A-4: none stated prints the stored line)
 * @returns {string|null}
 */
export function institutionDescription(inst, settlement = null, options = {}) {
  return houseDescriptionLine(inst, settlement, { audience: options.audience, line: 'description' });
}

/**
 * (PC) THE PEOPLE AFTER THE FACE on the connection row (the twenty-third chair's ruling of 17:05 UTC on 2026-12-19), each as the face
 * is named (connectionOf: the title's honorific, the name), with its link's id; a card with no name is left out.
 * @param {any[]} connections @param {any} settlement @returns {{ id: string, name: string, tail: string }[]}
 */
function connectionsOf(connections, settlement) {
  return (Array.isArray(connections) ? connections : []).filter((c) => c && c.name).map((c) => {
    const shown = connectionOf(c, settlement, false);
    return { id: entityIdFor('npc', c, String(c.name)), name: shown.name, tail: shown.tail };
  });
}

/** A run's own address: the category word its first house prints. @param {string} category */
export const runAddressOf = (category) => `institutions-run-${slugify(category)}`;

/** The editor's buttons as plain words (the proving Economics tab's AS_WORDS): a box round a word is a pill. */
const AS_WORDS = Object.freeze({ border: undefined, padding: undefined, minHeight: undefined, fontSize: undefined,
  fontWeight: undefined, fontFamily: undefined, color: undefined, transition: undefined });

/**
 * ProseParagraph.jsx :: MentionText, mirrored with the look's link form (E-28 point 6): the live component hands its links
 * no style, so the roll segments the words as it does (the same `linkMentions`) and draws each link in the look's form.
 */
function RollMentions({ text: said, selfId = null }) {
  const { index, scope } = useDossierEntities();
  if (typeof said !== 'string' || !said) return said ?? null;
  const text = thorpePrinted(said);
  const segments = linkMentions(text, index, scope, { selfId, structural: false });
  if (segments.length === 1 && segments[0].type === 'text') return townPrinted(text);
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : townPrinted(seg.value)))}</>;
}

/**
 * THE BACKS EDITOR (InstitutionsTab :: BacksEditor, X-45), its words and acts, set as words. Its powers stand A to Z on the
 * page (the owner's order); Done writes the choice in the roster's order, as the live editor writes it.
 */
function RollBacksEditor({ label, powers, selected, authored, onDone, onRevert, onClose }) {
  const [chosen, setChosen] = useState(() => new Set(selected));
  const toggle = (name) => setChosen((prev) => { const next = new Set(prev); if (next.has(name)) next.delete(name); else next.add(name); return next; });
  return (
    <p className="lk-entry__line lk-houses-editor" data-testid="institution-backs-editor">
      {shownPowersOf(powers).map((name) => (
        <Button key={name} type="button" variant="ghost" className="lk-houses-verb" style={AS_WORDS} aria-pressed={chosen.has(name)} onClick={() => toggle(name)}>{name}</Button>
      ))}
      <Button type="button" variant="ghost" className="lk-houses-verb" style={AS_WORDS} onClick={() => onDone(powers.filter((name) => chosen.has(name)))} aria-label={`Done editing who ${label} backs`}>Done</Button>
      {authored && <Button type="button" variant="ghost" className="lk-houses-verb" style={AS_WORDS} onClick={onRevert}>As recorded</Button>}
      <Button type="button" variant="ghost" className="lk-houses-verb" style={AS_WORDS} onClick={onClose} aria-label={`Stop editing who ${label} backs`}>Cancel</Button>
      <span className="lk-houses-hint">Who this institution stands behind. Your choice replaces the original.</span>
    </p>
  );
}

/** One house (InstitutionsTab :: InstitutionCard) as an entry. */
export function House({ entry, ctx, kind, runAddress }) {
  const { inst, label, services, backs = [], authored = false, face = null, connections = [], fabric = false } = entry;
  const { settlement, audience, shared = false, canAuthor, powers, roster } = ctx; const has = useReaderHas(); const marks = has('institutions.supply') ? ctx.marks : NO_MARKS; // what only the GM sees
  const card = houseCardOf(entry, { settlement, crisisMark: marks.markOf(inst), audience, institutionDescription, ordinary: !has('institutions.supply') });
  const selfId = entityIdFor('institution', inst);
  const { ref: focusRef } = useEntityFocus(selfId);
  const backsQuill = useBacksQuillShown(); // TOWN SECOND 4, STEP 6: the Backs line's quill stands where the town's door does, wider than a phone
  const applyUserEditAction = useStore((s) => s.applyUserEditAction);
  const revertUserEditAction = useStore((s) => s.revertUserEditAction);
  const [editingBacks, setEditingBacks] = useState(false);
  // EDIT TABS 2, unit (6): the house's eye by the veil's own address, first in its lead line in Edit mode, last out of it; no
  // quill (what is in an institution is never edited, Z-5 point 7); inert on every page but the maker's own
  const { editing } = useEditKit();
  const index = fabric ? -1 : roster.indexOf(inst);
  const mayEditBacks = !fabric && canAuthor && editing && backsQuill && index >= 0 && powers.length > 0; // TOWN SECOND 4, STEP 6: armed by today's Edit mode
  // THE QUILL STANDS AT THE ENTRY'S RIGHT, NEXT TO ITS EYE (the owner's word of about 14:05 UTC on 2026-12-22): it opens whom the house backs
  const quill = mayEditBacks ? <BacksQuill label={label} house={inst} /> : null;
  const houseAddress = cardPartAddress('institution', inst);
  const houseMarks = houseAddress ? <PartMarks address={houseAddress} label={label} eye beside={quill} /> : quill && <span className="ek-marks ek-marks--edit">{quill}</span>;
  const title = card.isCustom ? 'Custom content' : card.badge.title;
  // THE CONTACT ROW (E-5 point 6): its label as the live card prints it today, "Connection:" in the row's own words, not
  // a capitals label; it keeps its one colon, as the owner ruled (E-124 point 4 (b) names "Connection", his own word of
  // 2026-11-09, among the labels that end in one colon); so it closes the entry's body.
  // (PC) (the twenty-third chair's ruling of 17:05 UTC on 2026-12-19): after the face, every person the maker gives the house, each a
  // link, in the order added; "Connections:" from two
  const others = connectionsOf(connections, settlement);
  const contact = face && face.name ? (
    <p className="lk-houses-contact" data-testid="institution-face"><span data-testid="institution-face-label">{others.length ? 'Connections:' : 'Connection:'}</span>{' '}
      <EntityLink id={entityIdFor('npc', face, String(face.name))} type="npc" fallback={card.connection.name} verbatim style={LOOK_LINK_STYLE} />{card.connection.tail}
      {others.map((o) => <React.Fragment key={o.id}>{', '}<EntityLink id={o.id} type="npc" fallback={o.name} verbatim style={LOOK_LINK_STYLE} />{o.tail}</React.Fragment>)}</p>
  ) : null;
  const lines = [];
  if (!fabric && has('institutions.backs') && (backs.length > 0 || authored || mayEditBacks)) {
    const said = [
      ...backs.map((back) => <span key={back.faction} className="lk-houses-name"><EntityLink id={factionIdFromName(back.faction) || back.faction} type="faction" fallback={powerSentenceName(back.faction)} verbatim={powerSentenceName(back.faction) !== back.faction} style={LOOK_LINK_STYLE} /></span>),
      ...(backs.length === 0 ? [<em key="nobody">nobody</em>] : []),
      ...(authored && !shared ? [<span key="yours" className="lk-houses-mark">Chosen by you</span>] : []),
    ];
    lines.push({ label: 'Backs', value: (
      <span className="lk-houses-links" data-testid="institution-backs">
          {said.map((word, i) => <React.Fragment key={word.key}>{i > 0 && i < backs.length && ', '}{word}</React.Fragment>)}
      </span>
    ) });
  }
  if (services.length > 0) {
    lines.push({ label: 'Services', value: (
      <span className="lk-houses-links" data-testid="institution-services">
        {services.map((svc, j) => {
          const entity = serviceEntityOf(svc);
          const after = marks.wordOf(svc);
          return <React.Fragment key={`${entity.id}-${j}`}>{j > 0 && ', '}<span className="lk-houses-name"><EntityLink id={entityIdFor('service', entity)} type="service" fallback={institutionHouseLabelShownIn(svc.name, settlement)} style={LOOK_LINK_STYLE} />{after && <em>{` (${after})`}</em>}</span></React.Fragment>;
        })}
      </span>
    ) });
  }
  // LINKS 2, point B (the chair's ruling of 04:06 UTC on 2026-12-22): what the small page of a house alone said, on the maker's page
  if (ctx.work) {
    const goods = goodsNeeding(inst, settlement);
    if (goods.length > 0) lines.push({ label: 'Needed to make', value: <span data-testid="institution-goods">{goods.join(', ')}</span> });
    const defence = entry.category === 'Defense' ? null : defenceKindOf(inst, settlement); // under the Defence group the head says it
    if (defence) lines.push({ label: 'Defence', value: <span data-testid="institution-defence">{defence}</span> });
  }
  return (
    <div ref={focusRef} className="lk-houses-at">
      <Entry id={entityAnchor('institution', inst)} testId="institution-card" className="lk-houses-entry"
        name={<>{editing && houseMarks}<span title={title}>{label}</span>{card.isCustom
          ? <span className="lk-houses-mark">✦</span>
          : (card.badge.label && !(shared && card.badge.byHand) && <span className="lk-houses-mark" title={card.badge.title}>{card.badge.label}</span>)}{!editing && houseMarks}</>}
        kind={runAddress ? <span id={runAddress}>{printedGroupingOf(kind)}</span> : printedGroupingOf(kind)}
        todayStripe={card.isCustom ? GOLD_DEEP : shared && card.badge.byHand ? PROVENANCE_TONE.none : card.badge.color}
        word={marks.pillOf(inst)} wordInk={supplyInkOf(marks.pillOf(inst))} lines={lines}>
        {card.description && <p data-testid="institution-desc"><RollMentions text={card.description} selfId={selfId} /></p>}
        <CardVoice kind="institution" id={institutionCardId(inst)} />
        {contact}
      </Entry>
      {mayEditBacks && editingBacks && (
        <RollBacksEditor label={label} powers={powers} selected={backs.map((b) => b.faction)} authored={authored}
          onDone={(names) => { if (!backsLineHoldsHidden(useStore.getState().settlement, formatBacksValue(names))) applyUserEditAction?.('institution', index, 'backs', formatBacksValue(names)); setEditingBacks(false); }}
          onRevert={() => { revertUserEditAction?.('institution', index, 'backs'); setEditingBacks(false); }}
          onClose={() => setEditingBacks(false)} />
      )}
    </div>
  );
}

/**
 * One roll of houses in the owner's order (institutionsView.js): UNIT 2, a run's first house prints its category, and in the houses' roll carries
 * the run's address on that word. The fabric's roll is one run, addressed on its own printed label (the sixteenth chair's
 * ruling (a) on LOOK STOP 7), so its houses' words carry none (`addressed` false).
 */
function Roll({ entries, ctx, addressed = true }) {
  return rollOf(entries, addressed).map(({ entry, kind, runAddress }, i) => <House key={i} entry={entry} ctx={ctx} kind={kind} runAddress={runAddress} />);
}

/** What a roll hands each house: its category word on a run's first house, and the run's address where the roll is addressed. */
export function rollOf(entries, addressed = true) {
  return entries.map((entry, i) => {
    const kind = entry.category ? tokenCase(entry.category) : '';
    const first = i === 0 || entries[i - 1].category !== entry.category;
    return { entry, kind: first ? kind : '', runAddress: addressed && first && kind ? runAddressOf(kind) : null };
  });
}

/**
 * WHAT THE PAGE HANDS ITS HOUSES' ENTRIES, for one record and one reader: the houses, the fabric's houses as its roll hands
 * them, and the context every house is handed. The one function the page and the dossier search's results both call, so that
 * a house found by the search is drawn exactly as this page draws it (the owner's word of about 02:08 UTC on 2026-12-20).
 * @param {any} settlement @param {{ publicDossier?: boolean, playerView?: boolean, canAuthor?: boolean }} [viewer]
 */
export function housesPageOf(settlement, { publicDossier = false, playerView = false, canAuthor = false } = {}) {
  const { entries, houses, fabric } = housesAndFabricOf(settlement, publicDossier || playerView ? 'player' : 'owner');
  const { powers, roster } = rosterOf(settlement);
  const marks = marksOf(settlement, entries);
  // E-27 point 3 (P1): a fabric card is handed what the live tab hands it (its house, category, label and services) and no
  // contact, backing or authored mark, so a person's card naming a fabric row prints nothing.
  const fabricRoll = fabric.map(({ inst, category, label, services }) => ({ inst, category, label, services, fabric: true }));
  return { entries, houses, fabric, fabricRoll, ctx: { settlement, marks, audience: publicDossier ? 'reader' : 'owner', work: !publicDossier && !playerView, shared: publicDossier || playerView, canAuthor, powers, roster } };
}

/** The fabric's printed label (InstitutionsTab, X-46 car 3). */
const FABRIC_LABEL = 'Everyday needs';

/**
 * The page. The live tab's props, and the live tab's reads in its order.
 * @param {{ settlement: any, canAuthor?: boolean, publicDossier?: boolean, playerView?: boolean }} props
 */
export function InstitutionsTab({ settlement, canAuthor = false, publicDossier = false, playerView = false }) {
  const { entries, houses, fabric, fabricRoll, ctx } = useMemo(() => housesPageOf(settlement, { publicDossier, playerView, canAuthor }), [settlement, publicDossier, playerView, canAuthor]);
  const { marks } = ctx; const has = useReaderHas();
  if (!entries.length) return <Surface as="article" className="lk-page lk-houses-page"><p className="lk-houses-line">No institutions recorded.</p></Surface>;
  return (
    <Surface as="article" className="lk-page lk-houses-page">
      <div className="lk-houses-head"><AddMark kind="institution" label={TOWN_PAGE_WORDS.changeInstitutions} /></div>
      {marks.ordinaryLine && has('institutions.supply') && <p className="lk-houses-line lk-i">{marks.ordinaryLine}</p>}
      <Roll entries={houses} ctx={ctx} />
      {fabric.length > 0 && (
        <>
          <GroupLabel><span id={runAddressOf(FABRIC_LABEL)}>{FABRIC_LABEL}</span></GroupLabel>
          <Roll entries={fabricRoll} ctx={ctx} addressed={false} />
        </>
      )}
      <EconomyFreshnessNote settlement={settlement} variant="catalog" />
    </Surface>
  );
}


/**
 * THE BACKS EDITOR (X-45): the roster's powers as toggles, Done writes the house's `backs` edit
 * as one line of names, "As the engine has it" reverts it. Chips are the Button primitive (the
 * raw-button baseline holds), in a WRAPPING row (the name-list census reads it as no list).
 */
function BacksEditor({ label, powers, selected, authored, onDone, onRevert, onClose }) {
  const mobile = useIsMobile();
  const [chosen, setChosen] = useState(() => new Set(selected));
  const toggle = (name) => setChosen((prev) => { const next = new Set(prev); if (next.has(name)) next.delete(name); else next.add(name); return next; });
  return (
    <div data-blot-each="" data-testid="institution-backs-editor" style={{ display: 'flex', alignItems: 'center', gap: '4px 6px', flexWrap: 'wrap', marginTop: 4 }}>
      {powers.map((name) => (
        <Button key={name} variant={chosen.has(name) ? 'gold' : 'secondary'} size="sm" aria-pressed={chosen.has(name)} onClick={() => toggle(name)}>
          {name}
        </Button>
      ))}
      <Button variant="primary" size="sm" onClick={() => onDone(powers.filter((name) => chosen.has(name)))} aria-label={`Done editing who ${label} backs`}>Done</Button>
      {authored && <Button variant="ghost" size="sm" onClick={onRevert}>As recorded</Button>}
      <Button variant="ghost" size="sm" onClick={onClose} aria-label={`Stop editing who ${label} backs`}>Cancel</Button>
      <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, flexBasis: '100%' }}>Who this institution stands behind. Your choice replaces the original.</span>
    </div>
  );
}

/**
 * One institution: what it is, the powers it backs, then the doors to the services it renders
 * (X-35, X-40, X-45). Mounted by the tab and, through its own card, by the dossier search
 * (BUILD-W2-SEARCH U2). `backs`
 * is the house's list from `houseBacksOnPageOf`; `canAuthor` and `index` arm the editor. `fabric` (X-46
 * car 3) marks the place rather than a house: no Backs line and no editor.
 */
export function InstitutionCard({ inst, category, label, services, backs = [], authored = false, canAuthor = false, index = -1, powers = [], fabric = false, face = null, connections = [], seatFaced: seatFacedRow = false, settlement = null, crisisMark = null, audience = undefined }) {
  const mobile = useIsMobile();
  // COHERENCE-POWERS: a face that is not this house's own (the seat's house, faced by the dual-hat leader)
  const seatFaced = seatFacedRow && !!face && !!cardOfficeOf(face);
  // COHERENCE-POWERS-3 (F7): the empty seat's keeper in the caretaker's form; a disambiguated name's title once
  const connection = face && face.name ? connectionOf(face, settlement, seatFaced) : { name: '', tail: '' };
  const isCustom = inst.source === 'custom' || inst.isCustom === true;
  const badge = institutionBadge(inst);
  // X-20 (c): the card is always open; a link to the house scrolls it to the top.
  const { ref: focusRef } = useEntityFocus(entityIdFor('institution', inst));
  const selfId = entityIdFor('institution', inst);
  // TAIL-SERVICES (ruling S1): under a crisis that stops what the house lives on, its mark leads the description of ordinary times.
  const shownDesc = institutionDescription(inst, settlement, { audience }); const description = crisisMark ? markedDescription(crisisMark, descOfOrdinaryTimes(shownDesc || '', settlement, { audience })) : shownDesc; // SURVEY S-A
  const pill = supplyOfHouse(settlement, inst.name)?.pill ?? null;
  // X-45: the editor is offered to a viewer who may author, in edit mode, on a house the
  // roster can address (the NPC card's own gate, `authorEditMode`).
  const editMode = useStore((s) => s.editMode);
  const applyUserEditAction = useStore((s) => s.applyUserEditAction);
  const revertUserEditAction = useStore((s) => s.revertUserEditAction);
  const [editingBacks, setEditingBacks] = useState(false);
  const mayEditBacks = !fabric && canAuthor && editMode && index >= 0 && powers.length > 0;
  return (
    <section ref={focusRef} id={entityAnchor('institution', inst)} data-testid="institution-card" style={{
      ...FLUSH, padding: '8px 11px', background: swatch['#FAF8F4'],
      ...(isCustom ? { ...GOLD_TINT, borderWidth: 1, borderStyle: 'solid' } : { border: `1px solid ${seenThrough(badge.color, '30')}`, borderLeft: `3px solid ${badge.color}` }),
    }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
        <span title={isCustom ? 'Custom content' : badge.title} style={{ ...literaryTitle(FS.sm), color: swatch.inkMag }}>
          {label}
        </span>
        {isCustom
          ? <span style={{ fontSize: chromeFontSize(FS.nano, mobile), fontWeight: 800, color: GOLD_DEEP, letterSpacing: '0.04em' }}>✦</span>
          : (badge.label && <span title={badge.title} style={{ fontSize: chromeFontSize(FS.nano, mobile), fontWeight: 800, color: badge.color, letterSpacing: '0.04em' }}>{badge.label}</span>)}
        {category && <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED }}>{tokenCase(printedGroupingOf(category))}</span>}
        {/* THE HOUSE'S ONE TAG (X-41): "Trade dependent", or none (`supplyShown.js`); a mark stands with the description. */}
        {pill && <span data-testid="institution-status" style={{ fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 800, color: supplyInkOf(pill) === 'quiet' ? swatch.inkMag3 : swatch.danger, letterSpacing: '0.04em' }}>{pill}</span>}
      </div>
      {/* WHAT IT IS, FIRST (X-35): the house's general description leads every card. */}
      {description && (
        <p data-testid="institution-desc" style={{ fontSize: proseFontSize(FS.xs, mobile), color: swatch.inkMag3, lineHeight: 1.4, margin: '2px 0 0' }}><MentionText text={description} selfId={selfId} /></p>
      )}
      {/* THE CARD'S ONE QUOTE (S-G1): under the description; nothing when the card is silent */}
      <CardVoice kind="institution" id={institutionCardId(inst)} />
      {/* THE FACE ROW (PEOPLE-6 LINKS, the owner's word of 2026-11-07): the house's representative
          as "Pastor Robert Thomas" — the honorific of its title (src/data/faceHonorifics.js), then
          the full name — a door to its NPC card (EntityLink, by the card's own id). A house with no
          face shows no row. The row opens on the word "Connection:" (the owner, 2026-11-09,
          OWNER-WORDS-DOSSIER item 1), outside the door, so the link's name stays the face's alone. */}
      {face && face.name && (
        <div data-testid="institution-face" style={{ marginTop: 4, fontSize: proseFontSize(FS.xs, mobile), color: swatch.inkMag3 }}>
          <span data-testid="institution-face-label">{connectionsOf(connections, settlement).length ? 'Connections:' : 'Connection:'}</span>{' '}
          {/* COHERENCE-POWERS: the seat's house faced by the dual-hat leader names both hats: "Reeve Egilbert Neumann, the miller" */}
          <EntityLink id={entityIdFor('npc', face, String(face.name))} type="npc" fallback={connection.name} verbatim style={{ color: swatch.inkMag, fontWeight: 600 }} />
          {connection.tail}
          {/* (PC): after the face, every person the maker gives the house, in the order added */}
          {connectionsOf(connections, settlement).map((o) => <React.Fragment key={o.id}>{', '}<EntityLink id={o.id} type="npc" fallback={o.name} verbatim style={{ color: swatch.inkMag, fontWeight: 600 }} />{o.tail}</React.Fragment>)}
        </div>
      )}
      {/* THE BACKS LINE (X-40, X-45): who the house contributes to, each name a door to the Power
          tab; the ✎ mark when the DM named them; the pencil when the DM may. A wrapping row like
          the doors below (the name-list census reads it as no list). */}
      {!fabric && (backs.length > 0 || authored || mayEditBacks) && (
        <div data-testid="institution-backs" style={{ display: 'flex', alignItems: 'baseline', gap: '2px 8px', flexWrap: 'wrap', marginTop: 4, fontSize: proseFontSize(FS.xs, mobile), color: swatch.inkMag3 }}>
          <span>Backs</span>
          {backs.map((back) => (
            // BAR2-SERVICES (SV4): the line names the power in its sentence form, the one leaf's ("Backs The Guard", never the roster's "Military/Guard"), as the Crisis tab's doors do
            <EntityLink key={back.faction} id={factionIdFromName(back.faction) || back.faction} type="faction" fallback={powerSentenceName(back.faction)} verbatim={powerSentenceName(back.faction) !== back.faction} style={{ color: swatch.inkMag, fontWeight: 600 }} />
          ))}
          {backs.length === 0 && <span style={{ fontStyle: 'italic' }}>nobody</span>}
          {authored && <span data-testid="institution-backs-authored" title="Chosen by you" style={{ fontSize: chromeFontSize(FS.nano, mobile), fontWeight: 800, color: PROVENANCE_TONE.you }}>✎ YOU</span>}
          {mayEditBacks && !editingBacks && (
            <Button variant="ghost" size="sm" onClick={() => setEditingBacks(true)} aria-label={`Edit who ${label} backs`} style={{ padding: '0 6px', minHeight: 0 }}>✎ Edit</Button>
          )}
        </div>
      )}
      {mayEditBacks && editingBacks && (
        <BacksEditor
          label={label}
          powers={powers}
          selected={backs.map((b) => b.faction)}
          authored={authored}
          onDone={(names) => { if (!backsLineHoldsHidden(useStore.getState().settlement, formatBacksValue(names))) applyUserEditAction?.('institution', index, 'backs', formatBacksValue(names)); setEditingBacks(false); }}
          onRevert={() => { revertUserEditAction?.('institution', index, 'backs'); setEditingBacks(false); }}
          onClose={() => setEditingBacks(false)}
        />
      )}
      {/* THE SUBTITLE OF DOORS (X-35): each service the house renders, as a link that opens the
          Services tab with that row at the top (ServiceItem is the sink, X-20 (c)). The row's
          own description stays on the Services tab — the inverse of that tab, not a copy of it.
          The doors carry no status pill (X-41): the house wears the one tag above. A WRAPPING
          row, so a long name moves whole to the next line (the name-list census reads a
          wrapping chip row as no list). */}
      {services.length > 0 && (
        <div data-testid="institution-services" style={{ display: 'flex', alignItems: 'baseline', gap: '2px 10px', flexWrap: 'wrap', marginTop: 6 }}>
          <span style={{ fontSize: chromeFontSize(FS.nano, mobile), fontWeight: 800, letterSpacing: '0.06em', color: MUTED }}>Services</span>
          {services.map((svc, j) => {
            const entity = serviceEntityOf(svc);
            return (
              <span key={`${entity.id}-${j}`} data-testid="institution-service" style={{ fontSize: FS['12.5'] }}>
                <EntityLink id={entityIdFor('service', entity)} type="service" fallback={institutionHouseLabelShownIn(svc.name, /** @type {never} */ (settlement))} style={{ color: swatch.inkMag, fontWeight: 600 }} />
                {rowWordOf(settlement, 'service', svc) && <span data-testid="institution-service-stopped" style={{ color: MUTED, fontStyle: 'italic' }}> ({rowWordOf(settlement, 'service', svc)})</span>}
              </span>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default React.memo(InstitutionsTab);
import PartMarks from '../../editKit/PartMarks.jsx'; import { useEditKit } from '../../editKit/EditKitContext.jsx'; import { cardPartAddress } from '../../../domain/editKit/partFields.js'; // EDIT TABS 2, unit (6): each house's eye through the kit; at the end of the file, so no cited line moves
import AddMark from '../../townPages/AddMark.jsx'; import { TOWN_PAGE_WORDS } from '../../../copy/townPages.js'; // TOWN PAGES 1: the plus that opens the institutions' adding page (Edit mode, the maker's own page alone); at the end of the file, so no cited line moves
import { printedGroupingOf } from '../../../data/categoryVocabulary.js'; // SPELLING 3 (J): the stored category printed through the one map; the stored word, its keys and comparisons stay
import BacksQuill, { useBacksQuillShown } from '../../townPages/BacksQuill.jsx'; // TOWN SECOND 4, STEP 6: the Backs line's quill opens the house's page through the town's door; at the end of the file, so no cited line moves
import { backsLineHoldsHidden } from '../../../domain/dossier/powerSupport.js'; import '../../../domain/powerNameHidden.js'; /* the reading the store asks before it writes a backs line */ // TOWN SECOND 4, STEP 6: the old inline editors' write passes the hidden powers' refusal; at the end of the file, so no cited line moves
import { goodsNeeding, defenceKindOf } from '../../../domain/display/houseWork.js'; // LINKS 2, point B; at the end of the file, so no cited line moves
import { townPrinted } from '../../../domain/display/townPrinted.js'; // the mark turns as it is printed; at the end of the file, so no cited line moves
import { thorpePrinted } from '../../../domain/display/thorpePrinted.js'; // row 1463: the smallest size's word as printed
import { useReaderHas } from '../readerRules.js'; // what only the GM sees; at the end of the file, so no cited line moves
/** A house as it is, with nothing of what it lacks. */
const NO_MARKS = Object.freeze({ markOf: () => null, pillOf: () => null, wordOf: () => null, ordinaryLine: null });
