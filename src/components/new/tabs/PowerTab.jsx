import React, { useCallback, useEffect, useRef } from 'react';
import '../../../styles/organicDevices.css';
import '../../../styles/organicPowerRegister.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { Entry, SectionHead, SectionFold, ClerksWord, FieldList, GroupLabel, Roll, Schedule, Rating, Verb } from '../../organic/Devices.jsx';
import { usePageFocusTarget } from '../../dossier/useEntityFocus.js'; // N-17 point 4, the old tab's own cure, carried
import { factionIdFromName } from '../../../lib/entities.js';
import { hasLadder } from '../../../domain/townMap/ladderRead.js';
import { derivePowerStrata, groupRelationships, crisisNoteFor, powerDescShownOf, withoutShownSentences, rulingChainOf } from '../../../domain/dossier/powerStrata.js';
import { deriveFactionSupport } from '../../../domain/dossier/powerSupport.js';
import { governingModifierWordsOf } from '../../../domain/display/governingModifierWords.js';
import { isVeiledPower } from '../../../domain/people/cardVeil.js';
import { governingFactionOf } from '../../../domain/rulingPower.js';
import { membersByRank, rankIn } from '../../../domain/people/membership.js';
import { leaderlessLineOf } from '../../../domain/people/stressPowerFaces.js';
import { RANK_WORD } from '../../../domain/people/cardPowers.js';
import { entityIdFor } from '../../../domain/dossier/entityLinks.js';
import { powerNameInProse } from '../../../domain/display/governanceAccount.js';
import { powerCardId } from '../../../domain/voices/cardIds.js';
import { institutionHouseLabelShownIn } from '../../../domain/display/institutionDisplayNameShown.js';
import { churchLineShown } from '../../../domain/display/churchLinesElsewhere.js';
import { dmPowerViewOf } from '../../../domain/people/patronage.js';
import { boostWords, rulingHeadOf } from '../../../data/people/dmPowerLines.js';
import { PRINTED_FIGURE_WORDS } from '../../../data/printedFigureWords.js';
import { linkMentions } from '../../../domain/dossier/linkMentions.js';
import { drawnAtMount } from '../../../domain/display/stateProse/dossierMounts.js';
import { tierNounFor, weaveBlock } from '../../../domain/display/stateProse/weaveBlock.js';
import { powerDeskRead, powerDeskReadings, powerLadderRead, powerLadderRowsOf, governanceAccountRead } from '../powerDeskRead.js';
import { readerChipOf, rulerRiskOf, highQuarrelPairsOf } from './power/PowerStrata.jsx';
import { NarrativeNote } from '../NarrativeNote';
import InstitutionLink from '../../primitives/InstitutionLink.jsx';
import InstitutionPageHost from '../../primitives/InstitutionPageHost.jsx';
import EntityLink from '../../primitives/EntityLink.jsx';
import CardVoice from '../../primitives/CardVoice.jsx';
import { useDossierEntities } from '../../dossier/DossierEntityContext.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import { captureLabelOf, archetypeLabelOf, kindLabelOf, seatListTitle, shareKnown, chipDirection, PANEL_PLACE, PANEL_RANK_WORD, titleAfter, seatShownOf, rosterShownOf, ladderShownOf, webShownOf, supportShownOf, panelShownOf } from './powerView.js';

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
function RegisterMentions({ text, selfId = null }) {
  const { index, scope } = useDossierEntities();
  if (typeof text !== 'string' || !text) return text ?? null;
  const segments = linkMentions(text, index, scope, { selfId, structural: false });
  if (segments.length === 1 && segments[0].type === 'text') return text;
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : seg.value))}</>;
}

/** ProseBlock.jsx, in the kit's type: one position's lines woven into one paragraph. */
function RegisterLines({ lines, settlementName, tier }) {
  const { paragraph } = weaveBlock(lines, { settlementName, tierNoun: tierNounFor(tier) });
  if (!paragraph) return null;
  return <p className="lk-power-desk"><RegisterMentions text={paragraph} /></p>;
}

/** PowerTab :: RulingChainBlock, the rows a field list. */
function RulingChain({ settlement, reader }) {
  const chain = rulingChainOf(settlement);
  if (!chain.power && !chain.faction) return null;
  const governmentWord = chain.power?.government || '';
  const governingModifier = chain.power && !(reader && veiledRulerOf(settlement)) ? governingModifierWordsOf(settlement) : '';
  const rows = [];
  if (chain.power) {
    rows.push({ label: 'The power', value: <>
      <strong>{chain.power.name}</strong>
      {chain.power.powerLabel ? ` (${chain.power.powerLabel.toLowerCase()})` : ''}
      {governingModifier && <> <span data-testid="ruling-chain-modifier"><ClerksWord>{governingModifier}</ClerksWord></span></>}
      {governmentWord && governmentWord !== chain.power.name ? ` · rule is carried by ${governmentWord}` : ''}
    </> });
  }
  if (chain.faction && chain.faction.name !== chain.power?.name) rows.push({ label: 'Seat held by', value: <><strong>{chain.faction.name}</strong>{' holds the governing seat'}.</> });
  if (chain.npc) rows.push({ label: 'The seat', value: <><strong data-testid="ruling-chain-npc">{chain.npc.name}</strong>{chain.npc.role ? `, ${chain.npc.role}` : null}</> });
  if (chain.absence) rows.push({ label: 'The seat', value: <span className="lk-i" data-testid="ruling-chain-absence">{chain.absence.line}</span> });
  return (
    <div className="lk-power-chain" data-testid="ruling-chain">
      <SectionHead id="power-rulers">Who runs this settlement?</SectionHead>
      <FieldList rows={rows} />
    </div>
  );
}

/** PowerStrata :: ThePowers, each power an entry; the houses behind it a fold. */
function ThePowers({ settlement, powers, factionSupport, showCoupChip, reader, audience }) {
  if (!powers.length) return null;
  return (
    <div className="lk-power-seat">
      <SectionFold head={seatListTitle(powers)} id="power-seat">
        <p className="lk-power-caption">Who holds and who contests the seat.</p>
        {seatShownOf(powers).map((p, i) => {
          if (isNameOnlyCard('faction', powerCardNamed(settlement, p.name))) return <NameOnlyCard key={`${p.name}-${i}`} kind="faction" card={powerCardNamed(settlement, p.name)} className="lk-power-card" />;
          const isRuler = p.role === 'ruler';
          const support = factionSupport.get(p.name) || [];
          const risk = isRuler ? rulerRiskOf(settlement) : null;
          const entry = (
            <Entry id={cardAnchorOf(p.name)} className="lk-power-card"
              name={<EntityLink id={factionIdFromName(p.name)} type="faction" fallback={p.name} style={LOOK_LINK_STYLE} />}
              word={isRuler ? 'Ruler' : p.bound ? 'Could contend' : 'Contender'}
              particulars={<>
                <span className="lk-power-part">{archetypeLabelOf(readerChipOf(settlement, p.name, p.archetype, reader))}</span>
                {p.powerLabel && <span className="lk-power-part"><ClerksWord>{p.powerLabel}</ClerksWord></span>}
                {isRuler && risk && showCoupChip && <span className="lk-power-part" aria-label={`Coup risk: ${risk.label}`}><ClerksWord>{risk.label}</ClerksWord></span>}
              </>}>
              {isRuler && p.seatOf && <p data-testid="power-seat-of">{`Holds the seat of ${powerNameInProse(p.seatOf)}.`}</p>}
            </Entry>
          );
          if (!support.length) return <div key={`${p.name}-${i}`} className="lk-power-at">{entry}</div>;
          const groups = supportShownOf(groupSupportByBasis(support), settlement);
          return (
            <div key={`${p.name}-${i}`} className="lk-power-at">
              <NamedFold label={`${p.name} power details`} summary={entry}>
                <p className="lk-power-label">Institutions behind this power ({support.length})</p>
                {groups.map((g) => (
                  <div key={g.why} className="lk-power-basis">
                    <p className="lk-power-why">{g.why}</p>
                    <Roll items={g.edges.map((edge) => ({ name: <InstitutionLink name={edge.name} settlement={settlement} audience={audience} style={LOOK_LINK_STYLE} /> }))} />
                  </div>
                ))}
              </NamedFold>
            </div>
          );
        })}
      </SectionFold>
    </div>
  );
}

/** PowerStrata :: groupSupportByBasis, verbatim. */
function groupSupportByBasis(support) {
  const byBasis = new Map();
  for (const edge of support) {
    const bucket = byBasis.get(edge.why);
    if (bucket) bucket.push(edge);
    else byBasis.set(edge.why, [edge]);
  }
  return [...byBasis].map(([why, edges]) => ({ why, edges }));
}

/** PowerStrata :: TheFactions and FactionRow, each power an entry; its description and crisis note a fold. */
function TheFactions({ settlement, roster, reader, audience, rowRefs, noShare = false }) {
  const oneOpen = useOneRowOpen();
  if (!roster.length) return null;
  return (
    <div className="lk-power-roster" ref={oneOpen}>
      <SectionFold head={`The Powers (${roster.length})${reader && roster.some(shareKnown) ? PRINTED_FIGURE_WORDS.powersTitleTail : ''}`} id="power-roster">
        <PowersQuill />{/* TOWN SECOND 7, unit 6: the one quill, on the maker's own page wider than a phone */}
        {rosterRowsOf(roster, settlement, noShare).map(({ row, at: i }) => (
          <PowerRow key={i} settlement={settlement} row={row} i={i} reader={reader} audience={audience} rowRef={(el) => { rowRefs.current[i] = el; }} noShare={noShare} onJump={jumpToPower} />
        ))}
      </SectionFold>
    </div>
  );
}

/** The roster's rows as the page lists them: shown in the page's order, or, where no power carries a share for the reader, as they stand. */
export const rosterRowsOf = (roster, settlement, noShare) => (noShare ? roster.map((row, at) => ({ row, at })) : rosterShownOf(roster, settlement));
/** P (EDIT TABS 4): no power of the readers' roster carries a share. */
export const noShareOf = (roster, reader) => !!reader && roster.length > 0 && !roster.some(shareKnown);
/** The roster row's jump: to the power's own card on this page. */
const jumpToPower = (name) => {
  const el = typeof document !== 'undefined' ? document.getElementById(cardAnchorOf(name)) : null;
  el?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
};

/**
 * PowerStrata :: ONE ROW OF THE POWERS, lifted whole out of `TheFactions`'s map (SEARCH 3, the chair's ruling (SP) of 04:11
 * UTC on 2026-12-20: no result wears a box, so the dossier's search draws a found power by this row). It is handed what the
 * inline row read: the row and its place (`rosterRowsOf`), its place's ref in the roster's focus refs, the jump verb's action, the share rule
 * (`noShare`), the reader and the audience; it reads Edit mode from the kit as the roster did.
 */
export function PowerRow({ settlement, row, i, reader, audience, rowRef, noShare = false, onJump, open }) { // `open`: handed by the dossier search alone, for a power whose name the reader typed exactly (S0b); the page hands none
  // EDIT MODE (EDIT TABS 1, unit (3)): each power's eye by the veil's own address, in Edit mode first in its lead line (a phone
  // floats it at the right of the first line), out of it last; no quill on a power (rule (m): its name stands everywhere; its description
  // holds the catalogue's sentence and the town's own in one field, the chair's word of 19:39 UTC point 6; its share is worked out),
  // but for THE ONE RENAME QUILL of the roster (TOWN SECOND 7), drawn only where the town's door is mounted, never at a phone's width.
  const { editing } = useEditKit();
  if (isNameOnlyCard('faction', row.faction)) return <NameOnlyCard kind="faction" card={row.faction} className="lk-power-row" />;
  const r = shareKnown(row) ? row : { ...row, power: '' }; const f = r.faction || {};
  const members = membersByRank(settlement?.npcs || [], r.name);
  const memberCount = members.length;
  const ranked = members.map((npc) => ({ npc, rank: rankIn(npc, r.name) })).filter((x) => x.rank).slice(0, 3);
  const leaderless = memberCount === 0 ? leaderlessLineOf(settlement, r.name) : '';
  const crisisNote = withoutShownSentences(crisisNoteFor(settlement, f), []);
  const desc = powerDescShownOf(settlement, f, f.desc); const expandable = !!(desc || crisisNote);
  const holds = r.powerRole === 'ruler';
  const address = (f.faction || f.name) ? cardPartAddress('faction', f) : null;
  const marks = address ? <PartMarks address={address} label={r.name} eye /> : null;
  const entry = (
    <Entry className="lk-power-row" crisis={!!f.legitimacyCrisis}
      name={<>{editing && marks}<InstitutionLink name={r.name} settlement={settlement} audience={audience} style={LOOK_LINK_STYLE} /></>}
      particulars={<>
        {r.isPower && !(noShare && !holds) && <span className="lk-power-part"><Verb id={`power-jump-${i}`} onAction={() => onJump(r.name)}
          hint={`${r.name} ${holds ? 'holds power' : r.powerBound ? 'could contest the seat' : 'contests the seat'}, jump to its power card`}>{holds ? 'Holds power' : r.powerBound ? 'Could contest the seat' : 'Contests the seat'}</Verb></span>}
        <span className="lk-power-part">{archetypeLabelOf(readerChipOf(settlement, r.name, r.archetype, reader))}</span>
        <span className="lk-power-part lk-power-share">{r.power}</span>
        {!editing && marks}
      </>}>
      {memberCount > 0 && (
        <p className="lk-power-members">{memberCount} member{memberCount !== 1 ? 's' : ''}
          {ranked.map(({ npc, rank }) => (
            <span key={npc.id || npc.name}>{` · ${RANK_WORD[rank]} `}<EntityLink id={entityIdFor('npc', npc, npc.name)} type="npc" fallback={npc.name} style={LOOK_LINK_STYLE} /></span>
          ))}
        </p>
      )}
      {memberCount === 0 && leaderless && <p className="lk-power-members">{leaderless}</p>}
      <CardVoice kind="power" id={powerCardId(r.name, settlement)} inset={24} />
    </Entry>
  );
  return (
    <div className="lk-power-at" ref={rowRef}>
      {expandable ? (
        <NamedFold label={`${r.name} details`} summary={entry} open={open}>
          {desc && <p><RegisterMentions text={desc} selfId={factionIdFromName(f.faction)} /></p>}
          {crisisNote && <p className="lk-i">{crisisNote}</p>}
        </NamedFold>
      ) : entry}
    </div>
  );
}

/** PowerStrata :: TheWeb, each kind a group, each tie an entry. */
function TheWeb({ groups, conflicts = [] }) {
  if (!groups.length) return null;
  const edgeCount = groups.reduce((n, g) => n + g.edges.length, 0);
  const quarrels = highQuarrelPairsOf(conflicts);
  return (
    <div className="lk-power-web">
      <SectionFold head={`The Web (${edgeCount})`} id="power-web">
        <p className="lk-power-caption">How the powers stand to one another, grouped by the kind of tie.</p>
        {webShownOf(groups).map((g) => (
          <div key={g.kind} className="lk-power-kind">
            <GroupLabel count={`(${g.edges.length})`}>{kindLabelOf(g.kind)}</GroupLabel>
            {g.edges.map((e, i) => {
              const direction = chipDirection(e, quarrels);
              return (
                <Entry key={i} className="lk-power-tie"
                  name={<>
                    <span className="lk-power-party"><EntityLink id={factionIdFromName(e.pair[0])} type="faction" fallback={e.pair[0]} style={LOOK_LINK_STYLE} /></span>
                    {direction && <> <ClerksWord>{direction}</ClerksWord></>}{' '}
                    <span className="lk-power-party"><EntityLink id={factionIdFromName(e.pair[1])} type="faction" fallback={e.pair[1]} style={LOOK_LINK_STYLE} /></span>
                  </>}>
                  {e.narrative && <p>{e.narrative}</p>}
                </Entry>
              );
            })}
          </div>
        ))}
      </SectionFold>
    </div>
  );
}

/**
 * The kit's Fold (organic/Devices.jsx :: Fold), its markup and classes as the kit draws them, whose summary carries the
 * spoken name the old tab's toggle carried ("<power> power details" on a card, "<power> details" on a roster row): the
 * old tab's names, carried by the rebuilt rows (T-21 point 6 (b) (ii)).
 */
function NamedFold({ label, summary, children, open }) {
  return (
    <details className="lk-fold" open={open}>
      <summary className="lk-fold__summary" aria-label={label}>{summary}</summary>
      <div className="lk-fold__body">{children}</div>
    </details>
  );
}

/**
 * THE ROSTER OPENS ONE ROW AT A TIME, as the old tab's roster did (its one expanded row): a row opened shuts the row that
 * stood open, so no two rows' words stand open together (a sentence two powers' descriptions share is printed once, as the
 * old tab printed it). A reader's own press shuts the other row at once; a row opened by the page's own focus, at its toggle.
 * @returns {(el: HTMLElement | null) => void} the roster's ref
 */
function useOneRowOpen() {
  const shutOthers = (root, row) => {
    for (const other of root.querySelectorAll('.lk-power-at > details.lk-fold[open]')) if (other !== row) other.open = false;
  };
  const listen = useRef(/** @type {null | (() => void)} */ (null));
  return useCallback((/** @type {HTMLElement | null} */ el) => {
    listen.current?.();
    listen.current = null;
    if (!el) return;
    const rowOf = (/** @type {EventTarget | null} */ t) => (t instanceof Element ? t.closest('.lk-power-at > details.lk-fold') : null);
    const onClick = (/** @type {Event} */ e) => {
      const summary = e.target instanceof Element ? e.target.closest('a, button, summary') : null; // a link inside the summary opens no row
      const row = summary && summary.tagName === 'SUMMARY' && summary.parentElement === rowOf(summary) ? summary.parentElement : null;
      if (row && !row.open) shutOthers(el, row);
    };
    const onToggle = (/** @type {Event} */ e) => { const row = rowOf(e.target); if (row && row === e.target && row.open) shutOthers(el, row); };
    el.addEventListener('click', onClick, true);
    el.addEventListener('toggle', onToggle, true);
    listen.current = () => { el.removeEventListener('click', onClick, true); el.removeEventListener('toggle', onToggle, true); };
  }, []);
}

/** One desk block (the shape of authority, rule and succession, crime and the hall, sides and combinations), its head at its address. */
function DeskBlock({ id, head, lines, settlement }) {
  if (!lines.length) return null;
  return (
    <div className="lk-power-block">
      <SectionHead id={id}>{head}</SectionHead>
      <RegisterLines lines={lines} settlementName={settlement?.name} tier={settlement?.tier} />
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
      <SectionHead id="power-dm">{`Who really runs this ${view.tierNoun}`}</SectionHead>
      <p className="lk-power-caption">For the DM only. Never on a player view or a shared page.</p>
      <div data-testid="dm-ruling-head"><GroupLabel>{rulingHeadOf(view.rulingThree.length, view.ruler)}</GroupLabel></div>
      {view.rulingThree.map((f) => (
        <div key={f.id} data-testid="dm-ruling-face">
          <p className="lk-power-dm-row">
            <strong>{f.place || PANEL_PLACE[f.rank]}</strong>{' · '}<Face face={f} />{titleAfter(f)}
            {f.openPowers.length > 0 && ` · also ${f.openPowers.map((m) => (m.rank ? `${PANEL_RANK_WORD[m.rank]} in ${m.powerName}` : `in ${m.powerName}`)).join(', ')}`}
            {f.answersTo && ` · answers to ${f.answersTo.guild}${f.answersTo.handler ? ` through ${f.answersTo.handler}` : ''}`}
          </p>
          {f.lends.map((l) => <p key={l.powerName} className="lk-power-dm-line">{l.line}</p>)}
        </div>
      ))}
      {view.answers.length > 0 && <>
        <GroupLabel>Who answers to whom</GroupLabel>
        {view.answers.map((g) => (
          <div key={g.guild} data-testid="dm-answers-group">
            <p className="lk-power-dm-row"><strong>{g.guild}</strong>{g.boss && <>{' · led by '}<Face face={g.boss} />{titleAfter(g.boss)}</>}</p>
            {g.handlers.map((h) => (
              <div key={h.id} className="lk-power-dm-in">
                <p className="lk-power-dm-row">{'handled by '}<Face face={h} />{titleAfter(h)}{h.house ? ` (${institutionHouseLabelShownIn(h.house, settlement)})` : ''}</p>
                {h.agents.map((a) => (
                  <p key={a.id} className="lk-power-dm-row lk-power-dm-in">
                    <Face face={a} />{titleAfter(a)}{a.house ? ` (${institutionHouseLabelShownIn(a.house, settlement)})` : ''}{` · brings ${a.brings}${a.tie ? ` · ${a.tie}` : ''}`}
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
            <strong>{institutionHouseLabelShownIn(f.house, settlement)}</strong>{' · '}<Face face={f} />{` · fronts for ${f.guild}`}{f.handler ? ` · handled by ${f.handler}` : ''}
          </p>
        ))}
      </>}
      <GroupLabel>The hall</GroupLabel>
      <p className="lk-power-dm-row" data-testid="dm-hall"><strong>{view.hall.label}</strong>{'. '}{view.hall.line}</p>
      {view.boosts.length > 0 && <>
        <GroupLabel>The boosts</GroupLabel>
        {view.boosts.map((b) => (
          <div key={b.powerName} data-testid="dm-boost">
            <p className="lk-power-dm-row"><strong>{b.powerName}</strong>{` · ${boostWords(b.base, b.boost)}`}</p>
            <p className="lk-power-dm-line">{b.line}</p>
          </div>
        ))}
      </>}
      {/* car 4's "who hunts whom": the slot is mounted, empty and hidden, until car 4 fills it (the old panel's) */}
      <div data-slot="who-hunts-whom" hidden />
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
      <SectionFold head="The Ladder" id="power-ladder">
        <p className="lk-power-caption">Who is rising within each power: standing on the internal ladder, top rung first.</p>
        {rows.map(({ f, i, rungs, instab }) => {
          const drawn = drawnAtMount(LADDER_MOUNT, powerLadderRead(settlement, { publicDossier, playerView, factionName: f.faction, rungs, instability: instab }));
          return (
            <div key={i} className="lk-power-rungs">
              <GroupLabel>{f.faction}</GroupLabel>
              {instab > 0.05 && <p className="lk-power-churn"><span aria-label="Leadership churn: recent turnover at the top erodes effective power"><ClerksWord>unstable</ClerksWord></span></p>}
              {drawn?.sentence && <p className="lk-power-desk">{drawn.sentence}</p>}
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
  // Dossier hyperlink focus (PowerTab's): a link to a power opens its roster row and brings it into view. N-17 point 4: on a
  // reader's page a target the store held at opening opens no row (the old tab's own read, carried at the switch).
  const focusedEntity = usePageFocusTarget();
  const rowRefs = useRef([]);
  const focusFactionList = r?.factions || [];
  const focusIndex = focusedEntity?.id ? focusFactionList.findIndex((f) => factionIdFromName(f.faction) === focusedEntity.id) : -1;
  useEffect(() => {
    if (focusIndex < 0) return;
    const at = rowRefs.current[focusIndex];
    if (!at) return;
    const fold = at.closest('details');
    if (fold && !fold.open) fold.open = true;
    const own = at.querySelector('details');
    if (own && !own.open) own.open = true;
    at.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }, [focusedEntity?.ts, focusIndex]);

  if (!r) return <Surface as="article" className="lk-page lk-power-page"><p className="lk-power-caption">No powers recorded for this settlement.</p></Surface>;

  const { factions: pf = [], stability: m, publicLegitimacy: leg, criminalCaptureState: crimCapture } = r;
  const deskReadings = publicDossier ? {} : powerDeskReadings(s, { playerView, worldState, settlementId: s?.id ?? null });
  const deskProse = powerDeskRead(s, { publicDossier, playerView, readings: deskReadings });
  const drawnBanner = drawnAtMount(LEGITIMACY_MOUNT, deskProse.legitimacyBanner);
  const drawnLens = drawnAtMount(LEGITIMACY_MOUNT, deskProse.legitimacyLens);
  const drawnStab = drawnAtMount(STABILITY_MOUNT, deskProse.stabilityHeader);
  const governanceAccount = governanceAccountRead(s, { publicDossier, playerView });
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
  const audience = publicDossier ? 'reader' : 'owner';
  const { powers, roster } = derivePowerStrata(s);
  const noShare = noShareOf(roster, reader); // P (EDIT TABS 4): no power of the readers' roster carries a share
  // PowerStrata :: the web's ties, each narrative read through the door as the live tab reads it (SOUTH ASIAN BUILD 1, U1;
  // mirrored by JOIN CURES 11, unit 3).
  const groups = groupRelationships((Array.isArray(r?.factionRelationships) ? r.factionRelationships : []).map((t) => (t && typeof t === 'object' ? { ...t, narrative: churchLineShown(t.narrative, s) } : t)));
  const factionSupport = deriveFactionSupport(s);

  const standing = [{ label: 'Stability', value: m }];
  if (crimCapture && crimCapture !== 'none' && !captureSpoken) standing.push({ label: 'Criminal capture', value: <ClerksWord>{captureLabelOf(crimCapture)}</ClerksWord> });

  return (
    <Surface as="article" className="lk-page lk-power-page">
      {/* P1 (POP-UPS 9): a house's profile is a page drawn here, in the tab's place. */}
      <InstitutionPageHost>
      <NarrativeNote note={narrativeNote} />
      <RulingChain settlement={s} reader={reader} />
      {leg && <>
        <FieldList rows={[{ label: 'Public legitimacy', value: <Rating word={leg.label} level={leg.score} />, note: leg.governanceFractured ? <strong>Governance fractured.</strong> : null }]} />
        {(drawnBanner?.sentence || drawnLens?.sentence) && <RegisterLines lines={[drawnBanner?.sentence, drawnLens?.sentence]} settlementName={s?.name} tier={s?.tier} />}
      </>}
      <FieldList rows={standing} />
      {drawnStab?.sentence && <RegisterLines lines={[drawnStab.sentence]} settlementName={s?.name} tier={s?.tier} />}
      {governanceAccount?.text && <p className="lk-power-account" data-testid="power-governance-account">{governanceAccount.text}</p>}
      <ThePowers settlement={s} powers={noShare ? powers.filter((p) => p.role === 'ruler') : powers} factionSupport={factionSupport} showCoupChip={!coupRiskSpoken && !noShare} reader={reader} audience={audience} />
      <TheFactions settlement={s} roster={roster} reader={reader} audience={audience} rowRefs={rowRefs} noShare={noShare} />
      <TheWeb groups={groups} conflicts={r?.conflicts} />
      <DeskBlock id="power-shape" head="The shape of authority" lines={structureLines} settlement={s} />
      <DeskBlock id="power-succession" head="Rule and succession" lines={successionLines} settlement={s} />
      <DeskBlock id="power-underside" head="Crime and the hall" lines={undersideLines} settlement={s} />
      {!publicDossier && !playerView && <WhoRunsThisTown settlement={s} />}
      <DeskBlock id="power-blocs" head="Sides and combinations" lines={blocLines} settlement={s} />
      {!noShare && <TheLadder settlement={s} factions={pf} roster={roster} publicDossier={publicDossier} playerView={playerView} />}
      </InstitutionPageHost>
    </Surface>
  );
}

export default React.memo(PowerTab);

/** AR-4m (PowerTab :: veiledRulerOf): the governing row is one the veil classes as veiled. @param {unknown} settlement */
function veiledRulerOf(settlement) {
  const ruler = governingFactionOf(/** @type {any} */ (settlement));
  return !!ruler && isVeiledPower(ruler);
}
import PartMarks from '../../editKit/PartMarks.jsx'; import { useEditKit } from '../../editKit/EditKitContext.jsx'; import { cardPartAddress } from '../../../domain/editKit/partFields.js'; // EDIT TABS 1, unit (3): each power's eye through the kit; at the end of the file, so no cited line moves
import { NameOnlyCard, isNameOnlyCard, powerCardNamed } from '../../dossier/NameOnlyCard.jsx'; // EDIT PAGE 3, G-P2: a card served by its name alone; at the end of the file, so no cited line moves
import PowersQuill from '../../townPages/PowersQuill.jsx'; // TOWN SECOND 7, unit 6: the one quill opens the town's powers page; at the end of the file, so no cited line moves
