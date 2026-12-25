import React, { useEffect, useMemo, useRef } from 'react'; import { bringTo } from '../../dossier/bringTo.js';
import '../../../styles/organicDevices.css';
import '../../../styles/organicPowerRegister.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { Entry, SectionHead, SectionFold, ClerksWord, FieldList, GroupLabel, Roll, Schedule, Rating, Verb, Unfolded } from '../../organic/Devices.jsx';
import { usePageFocusTarget } from '../../dossier/useEntityFocus.js'; // N-17 point 4, the old tab's own cure, carried
import { factionIdFromName } from '../../../lib/entities.js';
import { hasLadder } from '../../../domain/townMap/ladderRead.js';
import { derivePowerStrata, groupRelationships, crisisNoteFor, powerDescShownOf, withoutShownSentences } from '../../../domain/dossier/powerStrata.js';
import { deriveFactionSupport, SUPPORT_BASIS } from '../../../domain/dossier/powerSupport.js';
import { heldBackOf } from '../../../domain/institutions/houseBonds.js';
import { orderByName } from '../../../design/organic/lookOrder.js';
import { isVeiledPower } from '../../../domain/people/cardVeil.js';
import { governmentOwnName, ownNameOf } from '../../../domain/display/powerOwnName.js';
import { seatHeadOf } from '../../../domain/dossier/seatHead.js';
import { governmentNamesOf } from '../../../domain/dossier/governmentNames.js';
import { membersByRank, rankIn } from '../../../domain/people/membership.js';
import { leaderlessLineOf } from '../../../domain/people/stressPowerFaces.js';
import { RANK_WORD } from '../../../domain/people/cardPowers.js';
import { entityIdFor } from '../../../domain/dossier/entityLinks.js';
import { powerCardId } from '../../../domain/voices/cardIds.js';
import { institutionHouseLabelShownIn } from '../../../domain/display/institutionDisplayNameShown.js';
import { churchLineShown } from '../../../domain/display/churchLinesElsewhere.js';
import { dmPowerViewOf } from '../../../domain/people/patronage.js';
import { boostWords, rulingHeadOf } from '../../../data/people/dmPowerLines.js';
import { powerNameWithArticle } from '../../../data/people/powerSentenceName.js';
import { PRINTED_FIGURE_WORDS } from '../../../data/printedFigureWords.js';
import { linkMentions } from '../../../domain/dossier/linkMentions.js';
import { drawnAtMount } from '../../../domain/display/stateProse/dossierMounts.js';
import { tierNounFor, weaveBlock } from '../../../domain/display/stateProse/weaveBlock.js';
import { powerDeskRead, powerDeskReadings, powerLadderRead, powerLadderRowsOf, governanceAccountRead, beyondTheHead } from '../powerDeskRead.js';
import { readerChipOf, rulerRiskOf } from './power/PowerStrata.jsx';
import { NarrativeNote } from '../NarrativeNote';
import InstitutionLink from '../../primitives/InstitutionLink.jsx';
import EntityLink from '../../primitives/EntityLink.jsx';
import CardVoice from '../../primitives/CardVoice.jsx';
import { DossierSelf, useDossierEntities } from '../../dossier/DossierEntityContext.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import { stabilityPrinted } from '../../../domain/display/stabilityWords.js';
import { tieLineShown } from '../../../domain/display/tieLineShown.js';
import { captureLabelOf, kindLabelOf, kindWordOf, powerMarkOf, directionWordOf, seatListNamed, seatListTitle, shareKnown, chipDirection, PANEL_PLACE, PANEL_RANK_WORD, titleAfter, seatShownOf, rosterShownOf, ladderShownOf, webShownOf, supportShownOf, houseNameShownOf, panelShownOf } from './powerView.js';

/**
 * new/tabs/PowerTab.jsx: THE POWER TAB, the register (LOOK HOUSES 6, 2026-12-12), switched into the old tab's place and
 * name by TABS SWITCH F 1 (2026-12-14; T-19 point 2 (a), on the owner's word "yes i want the new versions over the old.
 * make that switch immediately"). Built beside the old Power tab as an unrouted twin, its strata from power/PowerStrata.jsx
 * (which stays, its code unchanged: this tab takes three helpers from it) and its owner's panel set in the kit's type, it
 * takes the old tab's props, reads what the old tab read through the same helpers (the old tab's inline derivations
 * mirrored, unchanged, in powerView.js beside it), and prints its words. It spells the seven mount ids once each, and
 * reaches the desk through powerDeskRead.js alone.
 *
 * EACH FORM AS THE CHAIR RULED IT (E-66 point 4, on LOOK HOUSES 5's measure): a power's share printed once, on its roster
 * row; no other figure of the engine (the legitimacy score is the kit's Rating, its word the label and its measure drawn
 * to the score; a rung is a Schedule of rank and name with the Rating's measure alone; the churn is its word alone); the
 * distribution bar not drawn; no colour stands for a faction; no glyph; each chip and badge the clerk's word, unboxed; one
 * rubric rule, the Entry's, on a power in a legitimacy crisis; the jump control the kit's Verb, its words alone, its
 * description the old control's label word for word (the chair's ruling of 00:58 UTC, E-70). THE LINK'S
 * FORM (E-28 point 6): every live link takes the look's one constant (`LOOK_LINK_STYLE`). A section fold shows no marker
 * of its own: that is the kit's (E-67 point 3).
 */

/** The seven mount ids, each bound once, as the live tab binds them. */
const LEGITIMACY_MOUNT = 'power.legitimacyBanner';
const STABILITY_MOUNT = 'power.stabilityHeader';
const UNDERSIDE_MOUNT = 'power.criminalUnderside';
const SUCCESSION_MOUNT = 'power.succession';
const LADDER_MOUNT = 'power.factionLadder';
const STRUCTURE_MOUNT = 'power.rulingStructure';
const BLOCS_MOUNT = 'power.blocs';

const cardAnchorOf = (name) => `power-card-${factionIdFromName(name) || 'x'}`;

/** ProseParagraph.jsx :: MentionText, mirrored with the look's link form (E-28 point 6), as the Services bill mirrors it. */
function RegisterMentions({ text: said, selfId = null, structural = false }) {
  const { index, scope } = useDossierEntities();
  if (typeof said !== 'string' || !said) return said ?? null;
  const text = thorpePrinted(said);
  const segments = linkMentions(text, index, scope, { selfId, structural });
  if (segments.length === 1 && segments[0].type === 'text') return townPrinted(text); // the mark turns as it is printed, after the names are found
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : townPrinted(seg.value)))}</>;
}

/** ProseBlock.jsx, in the kit's type: one position's lines woven into one paragraph. */
function RegisterLines({ lines, settlementName, tier }) {
  const { paragraph } = weaveBlock(lines, { settlementName, tierNoun: tierNounFor(tier) });
  if (!paragraph) return null;
  return <p className="lk-power-desk"><RegisterMentions text={paragraph} /></p>;
}

/** The own name of a renamed power or government, behind the name it goes by; no part of its link (R82, f). */
const OwnName = ({ own }) => (own ? <span className="lk-power-own">{` (${own})`}</span> : null);

/** The head of the page: the government, the power in the seat, the person who rules (`domain/dossier/seatHead.js`), as rows. */
function headRowsOf(head, settlement, reader) {
  if (!head) return [];
  const rows = [];
  const doorTo = (words) => (head.seat ? <EntityLink id={factionIdFromName(head.seat.name)} type="faction" fallback={words} verbatim style={LOOK_LINK_STYLE} /> : words);
  if (head.government) {
    rows.push({ label: 'Government', value: <>
      <strong data-testid="ruling-chain-government">{doorTo(head.government)}</strong><OwnName own={reader && !head.seat ? null : governmentOwnName(settlement, head.government)} />
      {head.modifier && <>{' · '}<span data-testid="ruling-chain-modifier"><ClerksWord>{head.modifier}</ClerksWord></span></>}
    </> });
  }
  if (head.seat) rows.push({ label: 'The seat', value: <><strong data-testid="ruling-chain-seat">{doorTo(head.seat.name)}</strong><OwnName own={ownNameOf(settlement, head.seat.name, { reader })} />{head.seat.strength ? (ownNameOf(settlement, head.seat.name, { reader }) ? ` · ${head.seat.strength.toLowerCase()}` : ` (${head.seat.strength.toLowerCase()})`) : ''}</> });
  if (head.ruler) rows.push({ label: 'Ruler', value: <><strong data-testid="ruling-chain-npc"><RegisterMentions text={head.ruler.name} structural /></strong>{head.ruler.title ? `, ${head.ruler.title}` : null}</> });
  else if (head.absence) rows.push({ label: 'Ruler', value: <span className="lk-i" data-testid="ruling-chain-absence"><RegisterMentions text={head.absence} /></span> });
  return rows;
}

/**
 * Who runs this settlement: the head's rows, then public legitimacy, stability and crime, one list with a rule between each two
 * wherever no sentence stands between them (row 1103). `parts`: rows, or the words that stand between two rows.
 */
function WhoRuns({ parts }) {
  const lists = [];
  for (const part of parts.filter(Boolean)) {
    if (!part.label) { lists.push(part); continue; }
    const last = lists[lists.length - 1];
    if (Array.isArray(last)) last.push(part); else lists.push([part]);
  }
  return lists.map((list, i) => (Array.isArray(list) ? <FieldList key={i} rows={list} /> : <div key={i} className="lk-power-prose">{list}</div>));
}

/** The head's own parts: its rows, the government's line, and why it rules, as the page and the search's result of the seat print them. */
const headPartsOf = (head, settlement, reader) => [
  ...headRowsOf(head, settlement, reader),
  head?.line && <p className="lk-power-account" data-testid="ruling-chain-line"><RegisterMentions text={head.line} /></p>,
  head?.why && <p className="lk-power-account" data-testid="ruling-chain-why"><RegisterMentions text={head.why} /></p>,
];
/**
 * WHO RULES, as the dossier's search draws the seat it found (DossierSearchResults.jsx): the head of this page and its parts, no
 * more; its name is the way to this page.
 * @param {{ head: any, settlement: any, reader: boolean, onOpen: () => void }} props
 */
export function SeatFound({ head, settlement, reader, onOpen }) {
  return (
    <Entry testId="seat-found" className="lk-power-found" name={<Verb onAction={onOpen}>Who runs this settlement</Verb>}>
      <WhoRuns parts={headPartsOf(head, settlement, reader)} />
    </Entry>
  );
}

/**
 * The account of who governs, and the recent conflict that closes it, in a paragraph of its own (QUILLS 1, (e)): printed when it is
 * printed today, with its eye and its quill.
 */
function TheAccount({ account, conflict }) {
  const stands = useFieldStands()(POWER_CONFLICT, ['recentConflict']);
  const marks = { address: POWER_CONFLICT, eyeAddress: 'block:power.conflict', label: 'the recent conflict', quill: true };
  return <>
    {account && <p className="lk-power-account" data-testid="power-governance-account"><RegisterMentions text={account} /></p>}
    {conflict && (stands
      ? <p className="lk-power-account ek-part" data-testid="power-recent-conflict"><FieldWords part={POWER_CONFLICT} field={['recentConflict']}><RegisterMentions text={conflict} /></FieldWords><PartMarks {...marks} /></p>
      : <TakenOut heading="Recent conflict" {...marks} />)}
  </>;
}

/** PowerStrata :: ThePowers, each power an entry; the houses behind it always beneath (NO FOLDS F10). */
function ThePowers({ settlement, powers, factionSupport, showCoupChip, reader }) {
  const hears = useHearsPowers();
  const holding = useMemo(() => (reader ? null : heldBackOf(settlement)), [settlement, reader]); // the maker's own page alone
  if (!powers.length) return null;
  return (
    <div className="lk-power-seat">
      <SectionFold head={seatListTitle(powers)} id="power-seat">
        {seatShownOf(powers).map((p, i) => {
          if (isNameOnlyCard('faction', powerCardNamed(settlement, p.name))) return <NameOnlyCard key={`${p.name}-${i}`} kind="faction" card={powerCardNamed(settlement, p.name)} className="lk-power-card" />;
          const isRuler = p.role === 'ruler';
          const support = factionSupport.get(p.name) || [];
          const risk = isRuler ? rulerRiskOf(settlement) : null;
          const entry = (
            <Entry id={cardAnchorOf(p.name)} className="lk-power-card"
              name={<><EntityLink id={factionIdFromName(p.name)} type="faction" fallback={p.name} style={LOOK_LINK_STYLE} /><OwnName own={ownNameOf(settlement, p.name, { reader })} /></>}
              word={townPrinted(powerMarkOf(p, showCoupChip ? risk : null, hears ? rulerShownOf(powers, settlement) : ''))}
              particulars={partsOf([
                p.powerLabel && <ClerksWord>{p.powerLabel}</ClerksWord>,
                kindShownOf(settlement, p.name, p.archetype, reader),
              ], true)}>
            </Entry>
          );
          const held = holding?.get(p.name) || [];
          if (!support.length && !held.length) return <div key={`${p.name}-${i}`} className="lk-power-at">{entry}</div>;
          const groups = supportShownOf(groupSupportByBasis(support), settlement);
          return (
            <div key={`${p.name}-${i}`} className="lk-power-at">
              <Unfolded summary={entry}>
                {support.length > 0 && <p className="lk-power-label">Institutions behind this power ({support.length})</p>}
                {groups.map((g) => (
                  <div key={g.why} className="lk-power-basis">
                    {g.why && !(reader && g.edges.every((e) => e.basis === 'authored')) && <p className="lk-power-why">{townPrinted(g.why)}</p>}{/* row 517: no reader is told what the maker chose by hand */}
                    <Roll items={g.edges.map((edge) => ({ name: <InstitutionLink name={edge.name} settlement={settlement} style={LOOK_LINK_STYLE} /> }))} />
                  </div>
                ))}
                {held.length > 0 && <HoldingBack held={held} settlement={settlement} />}
              </Unfolded>
            </div>
          );
        })}
      </SectionFold>
    </div>
  );
}

/** THE HOUSES THAT HOLD BACK from a power a crisis lifts (R129), those with one reason together: two people at odds, or two powers in conflict. */
function HoldingBack({ held, settlement }) {
  const person = (npc) => <EntityLink id={entityIdFor('npc', npc, npc.name)} type="npc" fallback={npc.name} style={LOOK_LINK_STYLE} />;
  const reasons = new Map();
  for (const h of orderByName(held, (x) => houseNameShownOf(x.house, settlement))) {
    const why = h.tie ? `${h.tie.a.id} ${h.tie.b.id}` : h.quarrel.join(' ');
    reasons.set(why, [...(reasons.get(why) || []), h]);
  }
  return (
    <div className="lk-power-basis">
      <p className="lk-power-why">Holding back</p>
      {[...reasons].map(([why, houses]) => {
        const { tie, quarrel } = houses[0];
        return (
          <div key={why} className="lk-power-held">
            {houses.map(({ house }, i) => <React.Fragment key={house}>{i > 0 && ', '}<InstitutionLink name={house} settlement={settlement} style={LOOK_LINK_STYLE} /></React.Fragment>)}{': '}
            {tie ? <>{person(tie.a)} and {person(tie.b)} are {tie.type === 'enemy' ? 'enemies' : 'rivals'}.</>
              : <RegisterMentions text={`${powerNameWithArticle(quarrel[0], false)} and ${powerNameWithArticle(quarrel[1], false)} are in conflict.`} />}
          </div>
        );
      })}
    </div>
  );
}

/**
 * A head's parts after its name and its mark, each parted from the one before it by a dot; none stands between the name and its
 * mark (POWER-KINDS.md). @param {unknown[]} parts @param {boolean} [after] whether a mark stands before the first
 */
function partsOf(parts, after = false) {
  return parts.filter(Boolean).map((part, i) => <span key={i} className="lk-power-part">{after || i > 0 ? ' · ' : ''}{part}</span>);
}
/** The word for a power's kind on this page, or none where its name says it: on a reader's page from the kind the page may show. */
function kindShownOf(settlement, name, archetype, reader) {
  const row = (settlement?.powerStructure?.factions || []).find((f) => (f?.faction || f?.name) === name);
  if (ownNameOf(settlement, name, { reader }) || (reader && row && isVeiledPower(row))) return ''; // the own name stands in its place; a veiled power's kind is on no reader's page
  return kindWordOf(name, readerChipOf(settlement, name, archetype, reader), reader ? null : row);
}

/** The reasons that are said over the houses they hold for (row 1081); every other house, one that a crisis moved there too, stands under no caption, first. */
const CAPTIONED = Object.freeze([SUPPORT_BASIS.founded, SUPPORT_BASIS.authored]);
/** PowerStrata :: groupSupportByBasis, less the captions that say no more than the heading. */
function groupSupportByBasis(support) {
  const byBasis = new Map(support.some((edge) => !CAPTIONED.includes(edge.why)) ? [['', []]] : []);
  for (const edge of support) {
    const why = CAPTIONED.includes(edge.why) ? edge.why : '';
    const bucket = byBasis.get(why);
    if (bucket) bucket.push(edge);
    else byBasis.set(why, [edge]);
  }
  return [...byBasis].map(([why, edges]) => ({ why, edges }));
}

/** PowerStrata :: TheFactions and FactionRow, each power an entry; its description and crisis note always beneath (NO FOLDS F10). */
function TheFactions({ settlement, roster, reader, rowRefs, noShare = false, seatHead }) {
  const own = useOwnEdit();
  if (!roster.length) return null;
  return (
    <div className="lk-power-roster">
      <SectionFold head={`The Powers (${roster.length})${reader && roster.some(shareKnown) ? PRINTED_FIGURE_WORDS.powersTitleTail : ''}`} id="power-roster">
        {rosterRowsOf(roster, settlement, (f) => !!own(cardPartAddress('faction', f), ['desc'])).map(({ row, at: i, shownAbove }) => (
          <PowerRow key={i} settlement={settlement} row={row} i={i} shownAbove={shownAbove} reader={reader} rowRef={(el) => { rowRefs.current[i] = el; }} noShare={noShare} seatHead={seatHead} onJump={jumpToPower} />
        ))}
      </SectionFold>
    </div>
  );
}

/** What a roster row prints beneath its line: the power's description and its crisis note, as this record prints them. */
const rowWordsOf = (settlement, f) => [powerDescShownOf(settlement, f, f.desc), crisisNoteFor(settlement, f)];
/**
 * X-50 (BOILERPLATE ONCE) with every row open (NO FOLDS F10): the sentences a row's description and crisis note print, so that a
 * sentence two powers share has one home on the tab, under the first of them. The old roster kept it by opening one row at a time.
 */
const rowSentencesOf = (settlement, row, isOwn) => (isNameOnlyCard('faction', row.faction) ? [] : rowWordsOf(settlement, row.faction || {}).slice(isOwn(row.faction) ? 1 : 0) // forged words the maker's stand in place of are printed nowhere, so they stand above nothing
  .flatMap((words) => String(words || '').split(/(?<=[.!?])\s+/)).map((words) => words.trim()).filter(Boolean));
/** The roster's rows as the page lists them: by the share printed, or, where a share is not printed, A to Z by the name printed (LISTS, row 36). */
export const rosterRowsOf = (roster, settlement, isOwn = (/** @type {any} */ _power) => false) => rosterShownOf(roster, settlement).map((x, n, all) => ({ ...x, shownAbove: all.slice(0, n).flatMap((above) => rowSentencesOf(settlement, above.row, isOwn)) })); // each row with the sentences the rows above it print, for the page and the search alike
/** P (EDIT TABS 4): no power of the readers' roster carries a share. */
export const noShareOf = (roster, reader) => !!reader && roster.length > 0 && !roster.some(shareKnown);
/** The powers the seat's heading counts and its cards show: the holder alone where no power carries a share. */
export const seatPowersOf = (powers, noShare) => (noShare ? powers.filter((p) => p.role === 'ruler') : powers);
/** The roster row's jump: to the power's own card on this page. */
const jumpToPower = (name) => {
  const el = typeof document !== 'undefined' ? document.getElementById(cardAnchorOf(name)) : null;
  bringTo(el);
};

/** The power that rules, by the name this page prints. @param {ReadonlyArray<{ role?: string | null, name: string }>} powers @param {any} settlement @returns {string} */
const rulerShownOf = (powers, settlement) => { const ruler = powers.find((p) => p.role === 'ruler'); return ruler ? houseNameShownOf(ruler.name, settlement) : ''; };

const NOTHING_SHOWN = Object.freeze(/** @type {string[]} */ ([]));

/**
 * PowerStrata :: ONE ROW OF THE POWERS, lifted whole out of `TheFactions`'s map (SEARCH 3, the chair's ruling (SP) of 04:11
 * UTC on 2026-12-20: no result wears a box, so the dossier's search draws a found power by this row). It is handed what the
 * inline row read: the row and its place (`rosterRowsOf`), its place's ref in the roster's focus refs, the jump verb's action, the share rule
 * (`noShare`) and the reader; it reads Edit mode from the kit as the roster did.
 */
export function PowerRow({ settlement, row, i, reader, rowRef, noShare = false, onJump, shownAbove = NOTHING_SHOWN, seatHead = '' }) { // `shownAbove`: the sentences the rows above print on the page (rosterRowsOf), handed by the page and by the search alike
  // EDIT MODE (EDIT TABS 1, unit (3)): each power's eye by the veil's own address, in Edit mode first in its lead line (a phone
  // floats it at the right of the first line), out of it last; its quill opens its description alone (QUILLS 1; its share is worked out),
  // and the powers' names, the ruler and the government change on the page "Change powers" of the bookmark's Actions (AddMark.jsx).
  const { editing } = useEditKit(); const own = useOwnEdit(); const says = usePowerSays(settlement, row.name); const hears = useHearsPowers(); // `says`, and why a power only could contend: for the audience of the voices alone
  if (isNameOnlyCard('faction', row.faction)) return <NameOnlyCard kind="faction" card={row.faction} className="lk-power-row" />;
  const r = shareKnown(row) ? row : { ...row, power: '' }; const f = r.faction || {};
  const members = membersByRank(settlement?.npcs || [], r.name);
  const memberCount = members.length;
  const selfId = factionIdFromName(f.faction || r.name); // the power's own card: its own name there stays text
  const ranked = members.map((npc) => ({ npc, rank: rankIn(npc, r.name) })).filter((x) => x.rank).slice(0, 3);
  const leaderless = ranked.some((x) => x.rank === 1) ? '' : leaderlessLineOf(settlement, r.name); // nobody leads two powers: one may stand with members and no first
  const [desc, crisisNote] = rowWordsOf(settlement, says.stands && !isMakersWords(settlement, f.desc) ? { ...f, desc: withoutRivalNotes(f.desc) } : f).map((words) => withoutShownSentences(words, shownAbove));
  const holds = r.powerRole === 'ruler';
  const address = (f.faction || f.name) ? cardPartAddress('faction', f) : null;
  const mine = own(address, ['desc']); // the maker's own words: no sentence of theirs is dropped for a likeness, no claim is read in them
  const described = mine ? !isTakenOut(mine) : !!desc;
  const expandable = !!(described || crisisNote || says.stands);
  const marks = address ? <PartMarks address={address} label={r.name} eye quill={typeof f.desc === 'string' && !!f.desc.trim()} /> : null;
  const entry = (
    <Entry className="lk-power-row" crisis={!!f.legitimacyCrisis}
      name={<>{editing && marks}<InstitutionLink name={r.name} settlement={settlement} style={LOOK_LINK_STYLE} /><OwnName own={ownNameOf(settlement, r.name, { reader })} /></>}
      particulars={<>
        {partsOf([
          r.isPower && !(noShare && !holds) && <Verb id={`power-jump-${i}`} onAction={() => onJump(r.name)}
            hint={`Go to ${townPrinted(r.name)} in ${seatHead}`}>{townPrinted(powerMarkOf({ role: r.powerRole, bound: r.powerBound }, null, hears && r.powerBound ? rulerShownOf(derivePowerStrata(settlement).powers, settlement) : ''))}</Verb>,
          shareKnown(row) && <><span className="lk-power-share">{r.power}</span>%</>,
          kindShownOf(settlement, r.name, r.archetype, reader),
        ])}
        {!shareKnown(row) && <span className="lk-power-share" />}
        {!editing && marks}
      </>}>
      {memberCount > 0 && (
        <p className="lk-power-members">{memberCount} member{memberCount !== 1 ? 's' : ''}
          {ranked.map(({ npc, rank }) => (
            <span key={npc.id || npc.name}>{` · ${RANK_WORD[rank]} `}<EntityLink id={entityIdFor('npc', npc, npc.name)} type="npc" fallback={npc.name} style={LOOK_LINK_STYLE} /></span>
          ))}
        </p>
      )}
      {leaderless && <p className="lk-power-members"><RegisterMentions text={leaderless} selfId={selfId} /></p>}
      <CardVoice kind="power" id={powerCardId(r.name, settlement)} inset={24} />
    </Entry>
  );
  return (
    <DossierSelf anchor={selfId}>
    <div className="lk-power-at" ref={rowRef}>
      {expandable ? (
        <Unfolded summary={entry}>
          {described && <p><FieldWords part={address} field={['desc']} selfId={selfId}><RegisterMentions text={desc} selfId={selfId} /></FieldWords></p>}
          {crisisNote && <p className="lk-i"><RegisterMentions text={crisisNote} selfId={selfId} /></p>}
          <PowerSays rows={says.rows} nameShown={(name) => townPrinted(houseNameShownOf(name, settlement))} selfId={selfId} Words={RegisterMentions} />
        </Unfolded>
      ) : entry}
    </div>
    </DossierSelf>
  );
}

/** PowerStrata :: TheWeb, each kind a group, each tie an entry. */
function TheWeb({ groups }) {
  const { editing } = useEditKit(); const stands = useFieldStands();
  if (!groups.length) return null;
  const edgeCount = groups.reduce((n, g) => n + g.edges.length, 0);
  return (
    <div className="lk-power-web">
      <SectionFold head={<>{headIn(`Ties between the powers (${edgeCount})`)}<PartMarks address={POWER_TIES_EYE} label="the ties between the powers" eye /></>} id="power-web">
        {webShownOf(groups).map((g) => (
          <div key={g.kind} className="lk-power-kind">
            <GroupLabel count={`(${g.edges.length})`}>{kindLabelOf(g.kind)}</GroupLabel>
            {g.edges.map((e, i) => {
              const direction = chipDirection(e);
              const address = itemPartAddress('powerTie', e);
              const marks = address ? <PartMarks address={address} label={`${e.pair[0]} and ${e.pair[1]}`} quill={!!e.narrative} /> : null;
              return (
                <Entry key={i} className="lk-power-tie"
                  name={<>
                    {editing && marks}<span className="lk-power-party"><EntityLink id={factionIdFromName(e.pair[0])} type="faction" fallback={e.pair[0]} style={LOOK_LINK_STYLE} /></span>{' and '}
                    <span className="lk-power-party"><EntityLink id={factionIdFromName(e.pair[1])} type="faction" fallback={e.pair[1]} style={LOOK_LINK_STYLE} /></span>
                    {direction && <>{' · '}<ClerksWord>{directionWordOf(direction)}</ClerksWord></>}{!editing && marks}
                  </>}>
                  {e.narrative && stands(address, ['narrative']) && <p><FieldWords part={address} field={['narrative']}><RegisterMentions text={e.narrative} /></FieldWords></p>}
                </Entry>
              );
            })}
          </div>
        ))}
      </SectionFold>
    </div>
  );
}

/** One desk block (the shape of authority, rule and succession, crime and the hall, sides and combinations), its head at its address. */
function DeskBlock({ id, head, lines, settlement }) {
  if (!lines.length) return null;
  return (
    <div className="lk-power-block">
      <SectionFold head={head} id={id}><RegisterLines lines={lines} settlementName={settlement?.name} tier={settlement?.tier} /></SectionFold>
    </div>
  );
}

/** WhoRunsThisTownPanel, its rows in the kit's type (the owner's page alone, as the live tab mounts it). */
function Face({ face }) {
  return <EntityLink id={entityIdFor('npc', face, face.name)} type="npc" fallback={face.name} style={LOOK_LINK_STYLE} />;
}
function WhoRunsThisTown({ settlement }) {
  const view = panelShownOf(dmPowerViewOf(settlement), settlement);
  if (!view) return null;
  return (
    <div className="lk-power-dm" data-testid="who-runs-this-town" data-layer="dm">
      <SectionFold head={`Who really runs this ${view.tierNoun}`} id="power-dm">
      <p className="lk-power-caption">For the DM only. Readers never see it.</p>
      <div data-testid="dm-ruling-head"><GroupLabel><RegisterMentions text={rulingHeadOf(view.rulingThree.length, view.ruler)} /></GroupLabel></div>
      {view.rulingThree.map((f) => (
        <div key={f.id} data-testid="dm-ruling-face">
          <p className="lk-power-dm-row">
            <strong>{f.place || PANEL_PLACE[f.rank]}</strong>{' · '}<Face face={f} />{titleAfter(f)}
            {f.openPowers.length > 0 && <RegisterMentions text={` · also ${f.openPowers.map((m) => (m.rank ? `${PANEL_RANK_WORD[m.rank]} in ${powerNameWithArticle(m.powerName)}` : `in ${powerNameWithArticle(m.powerName)}`)).join(', ')}`} />}
            {f.answersTo && <RegisterMentions text={` · answers to ${powerNameWithArticle(f.answersTo.guild)}${f.answersTo.handler ? ` through ${f.answersTo.handler}` : ''}`} />}
          </p>
          {f.lends.map((l) => <p key={l.powerName} className="lk-power-dm-line"><RegisterMentions text={l.line} /></p>)}
        </div>
      ))}
      {view.answers.length > 0 && <>
        <GroupLabel>Who answers to whom</GroupLabel>
        {view.answers.map((g) => (
          <div key={g.guild} data-testid="dm-answers-group">
            <p className="lk-power-dm-row"><strong><RegisterMentions text={g.guild} structural /></strong>{g.boss && <>{' · led by '}<Face face={g.boss} />{titleAfter(g.boss)}</>}</p>
            {g.handlers.map((h) => (
              <div key={h.id} className="lk-power-dm-in">
                <p className="lk-power-dm-row">{'handled by '}<Face face={h} />{titleAfter(h)}{h.house ? <RegisterMentions text={` (${institutionHouseLabelShownIn(h.house, settlement)})`} structural /> : ''}</p>
                {h.agents.map((a) => (
                  <p key={a.id} className="lk-power-dm-row lk-power-dm-in">
                    <Face face={a} />{titleAfter(a)}{a.house ? <RegisterMentions text={` (${institutionHouseLabelShownIn(a.house, settlement)})`} structural /> : ''}<RegisterMentions text={` · brings ${a.brings}${a.tie ? ` · ${a.tie}` : ''}`} />
                  </p>
                ))}
              </div>
            ))}
          </div>
        ))}
      </>}
      {view.fronts.length > 0 && <>
        <GroupLabel>The fronts</GroupLabel>
        {view.fronts.map((f) => (
          <p key={f.id} className="lk-power-dm-row">
            <strong><RegisterMentions text={institutionHouseLabelShownIn(f.house, settlement)} structural /></strong>{' · '}<Face face={f} /><RegisterMentions text={` · fronts for ${powerNameWithArticle(f.guild)}`} />{f.handler ? <RegisterMentions text={` · handled by ${f.handler}`} /> : ''}
          </p>
        ))}
      </>}
      <GroupLabel>The hall and the criminals</GroupLabel>
      <p className="lk-power-dm-row" data-testid="dm-hall"><strong><RegisterMentions text={view.hall.label} /></strong>{'. '}<RegisterMentions text={view.hall.line} /></p>
      {view.boosts.length > 0 && <>
        <GroupLabel>Borrowed strength</GroupLabel>
        {view.boosts.map((b) => (
          <div key={b.powerName} data-testid="dm-boost">
            <p className="lk-power-dm-row"><strong><RegisterMentions text={b.powerName} structural /></strong>{` · ${boostWords(b.base, b.boost, b.powerName)}`}</p>
            <p className="lk-power-dm-line"><RegisterMentions text={b.line} /></p>
          </div>
        ))}
      </>}
      {/* car 4's "who hunts whom": the slot is mounted, empty and hidden, until car 4 fills it (the old panel's) */}
      <div data-slot="who-hunts-whom" hidden />
      </SectionFold>
    </div>
  );
}

/** PowerTab's ladder: per power its name, its churn word, its desk line, and its rungs as a schedule. */
function TheLadder({ settlement, factions, roster, publicDossier, playerView }) {
  if (!hasLadder(settlement)) return null;
  const rows = ladderShownOf(powerLadderRowsOf(settlement, factions), rosterShownOf(roster, settlement));
  if (!rows.length) return null;
  const columns = [{ key: 'rank', label: '' }, { key: 'name', label: '' }, { key: 'measure', label: '' }];
  return (
    <div className="lk-power-ladder">
      <SectionFold head="Who is rising in each power" id="power-ladder">
        {rows.map(({ f, i, rungs, instab }) => {
          const drawn = drawnAtMount(LADDER_MOUNT, powerLadderRead(settlement, { publicDossier, playerView, factionName: f.faction, rungs, instability: instab }));
          return (
            <div key={i} className="lk-power-rungs">
              <GroupLabel>{f.faction}</GroupLabel>
              {instab > 0.05 && <p className="lk-power-churn"><ClerksWord>unstable</ClerksWord></p>}
              {drawn?.sentence && <p className="lk-power-desk">{townPrinted(thorpePrinted(drawn.sentence))}</p>}
              <Schedule columns={columns} rows={rungs.map((rung, j) => ({ rank: j + 1, name: rung.name, measure: <Rating word={null} level={Math.round(rung.standing * 100)} /> }))} />
            </div>
          );
        })}
      </SectionFold>
    </div>
  );
}

/**
 * The page. The live tab's props, and the live tab's reads in its order.
 * @param {{ powerStructure: any, settlement: any, narrativeNote?: any, publicDossier?: boolean, playerView?: boolean, worldState?: any }} props
 */
export function PowerTab({ powerStructure: r, settlement: s, narrativeNote, publicDossier = false, playerView = false, worldState = null }) {
  // Dossier hyperlink focus (PowerTab's): a link to a power brings its roster row, always open (NO FOLDS F10), into view. N-17 point 4: on a
  // reader's page a target the store held at opening moves nothing (the old tab's own read, carried at the switch).
  const focusedEntity = usePageFocusTarget();
  const rowRefs = useRef([]);
  const focusFactionList = r?.factions || [];
  const focusIndex = focusedEntity?.id ? focusFactionList.findIndex((f) => factionIdFromName(f.faction) === focusedEntity.id) : -1;
  // a link written to a government while it still stood among the powers finds no row: it goes to the head of the page (GOVERNMENT ONE 6)
  const headRef = useRef(null);
  const toHead = focusIndex < 0 && !!focusedEntity?.id && governmentNamesOf(s).some((n) => factionIdFromName(n) === focusedEntity.id);
  useEffect(() => {
    const at = toHead ? headRef.current : focusIndex < 0 ? null : rowRefs.current[focusIndex];
    if (!at) return;
    bringTo(at);
  }, [focusedEntity?.ts, focusIndex, toHead]);

  if (!r) return <Surface as="article" className="lk-page lk-power-page"><p className="lk-power-caption">No powers recorded.</p></Surface>;

  const { factions: pf = [], stability: m, publicLegitimacy: leg, criminalCaptureState: crimCapture } = r;
  const deskReadings = publicDossier ? {} : powerDeskReadings(s, { playerView, worldState, settlementId: s?.id ?? null });
  const deskProse = powerDeskRead(s, { publicDossier, playerView, readings: deskReadings });
  const drawnBanner = drawnAtMount(LEGITIMACY_MOUNT, deskProse.legitimacyBanner);
  const drawnLens = drawnAtMount(LEGITIMACY_MOUNT, deskProse.legitimacyLens);
  const drawnStab = drawnAtMount(STABILITY_MOUNT, deskProse.stabilityHeader);
  const governanceAccount = governanceAccountRead(s, { publicDossier, playerView });
  const accountShown = governanceAccount?.text ? beyondTheHead(s, governanceAccount.text, { publicDossier, playerView }) : '';
  const drawnCapture = drawnAtMount(UNDERSIDE_MOUNT, deskProse.captureReading);
  const undersideLines = [drawnAtMount(UNDERSIDE_MOUNT, deskProse.legitimacyReading), drawnCapture,
    drawnAtMount(UNDERSIDE_MOUNT, deskProse.operationReading), drawnAtMount(UNDERSIDE_MOUNT, deskProse.gmAdvisory)].map((d) => d?.sentence).filter(Boolean);
  const blocsDormant = String(deskProse.blocPresence?.provenance?.poolKey || '').startsWith('layer DORMANT');
  const blocLines = blocsDormant ? [] : [drawnAtMount(BLOCS_MOUNT, deskProse.blocPresence), drawnAtMount(BLOCS_MOUNT, deskProse.blocGlue),
    drawnAtMount(BLOCS_MOUNT, deskProse.blocEnd)].map((d) => d?.sentence).filter(Boolean);
  const structureLines = [drawnAtMount(STRUCTURE_MOUNT, deskProse.rulingStructure), drawnAtMount(STRUCTURE_MOUNT, deskProse.structureFlag)].map((d) => d?.sentence).filter(Boolean);
  const successionLines = [drawnAtMount(SUCCESSION_MOUNT, deskProse.successionRisk)].map((d) => d?.sentence).filter(Boolean);
  const coupRiskSpoken = successionLines.length > 0;
  const captureSpoken = !!drawnCapture?.sentence;
  const reader = publicDossier || playerView;
  const head = seatHeadOf(s, { reader });
  const { powers, roster } = derivePowerStrata(s);
  const noShare = noShareOf(roster, reader); // P (EDIT TABS 4): no power of the readers' roster carries a share
  const seatPowers = seatPowersOf(powers, noShare);
  // PowerStrata :: the web's ties, each narrative read through the door as the live tab reads it (SOUTH ASIAN BUILD 1, U1;
  // mirrored by JOIN CURES 11, unit 3).
  const groups = groupRelationships((Array.isArray(r?.factionRelationships) ? r.factionRelationships : []).map((t) => (t && typeof t === 'object' ? { ...t, narrative: churchLineShown(tieLineShown(t.narrative), s) } : t)));
  const factionSupport = deriveFactionSupport(s);

  const standing = [{ label: 'Stability', value: stabilityPrinted(m) }];
  if (crimCapture && crimCapture !== 'none' && !captureSpoken) standing.push({ label: 'Crime and the hall', value: <ClerksWord>{captureLabelOf(crimCapture)}</ClerksWord> });

  return (
    <Surface as="article" className="lk-page lk-power-page">
      <NarrativeNote note={narrativeNote} />
      <div className="lk-power-chain" data-testid="ruling-chain" ref={headRef}>
        {head && <SectionHead id="power-rulers">Who runs this settlement</SectionHead>}
        <WhoRuns parts={[
          ...headPartsOf(head, s, reader),
          leg && { label: 'Public legitimacy', value: <Rating word={statusCase(leg.label)} level={leg.score} /> },
          leg && (drawnBanner?.sentence || drawnLens?.sentence) && <RegisterLines lines={[drawnBanner?.sentence, drawnLens?.sentence]} settlementName={s?.name} tier={s?.tier} />,
          ...standing,
          drawnStab?.sentence && <RegisterLines lines={[drawnStab.sentence]} settlementName={s?.name} tier={s?.tier} />,
          (accountShown || governanceAccount?.conflict) && <TheAccount key="account" account={accountShown} conflict={governanceAccount.conflict || ''} />,
        ]} />
      </div>
      <ThePowers settlement={s} powers={seatPowers} factionSupport={factionSupport} showCoupChip={!coupRiskSpoken && !noShare} reader={reader} />
      <TheFactions settlement={s} roster={roster} reader={reader} rowRefs={rowRefs} noShare={noShare} seatHead={seatListNamed(seatPowers)} />
      <TheWeb groups={groups} />
      <DeskBlock id="power-shape" head="The shape of authority" lines={structureLines} settlement={s} />
      <DeskBlock id="power-succession" head="Rule and succession" lines={successionLines} settlement={s} />
      <DeskBlock id="power-underside" head="Crime and the hall" lines={undersideLines} settlement={s} />
      {!publicDossier && !playerView && <WhoRunsThisTown settlement={s} />}
      <DeskBlock id="power-blocs" head="Sides and combinations" lines={blocLines} settlement={s} />
      {!noShare && <TheLadder settlement={s} factions={pf} roster={roster} publicDossier={publicDossier} playerView={playerView} />}
    </Surface>
  );
}

export default React.memo(PowerTab);

import PartMarks, { FieldWords, TakenOut, useFieldStands } from '../../editKit/PartMarks.jsx'; import { useOwnEdit, isTakenOut } from '../../editKit/ownEdit.js'; import { useEditKit } from '../../editKit/EditKitContext.jsx'; import { cardPartAddress, itemPartAddress } from '../../../domain/editKit/partFields.js'; import { POWER_CONFLICT } from '../../../domain/editKit/kinds/power.js'; import { POWER_TIES_EYE } from '../../../domain/editKit/textEyes.js'; import { headIn } from '../../../design/organic/deviceChoices.js'; // EDIT TABS 1, unit (3): each power's eye through the kit; at the end of the file, so no cited line moves
import { NameOnlyCard, isNameOnlyCard, powerCardNamed } from '../../dossier/NameOnlyCard.jsx'; // EDIT PAGE 3, G-P2: a card served by its name alone; at the end of the file, so no cited line moves
import { thorpePrinted } from '../../../domain/display/thorpePrinted.js'; // row 1463: the smallest size's word as printed
import { statusCase } from '../../../domain/display/labelCase.js'; import { townPrinted } from '../../../domain/display/townPrinted.js'; // the mark turns as it is printed; at the end of the file, so no cited line moves
import { PowerSays, useHearsPowers, usePowerSays } from './power/PowerSays.jsx'; import { withoutRivalNotes } from '../../../domain/display/rivalNotes.js'; import { isMakersWords } from '../../../domain/display/makersWords.js'; // what each power says; at the end of the file, so no cited line moves
