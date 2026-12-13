/**
 * PowerStrata — the Power tab's three strata (owner order 2026-07-22): powers,
 * factions, and the web are semantically distinct layers, not one equal-weight
 * list. Sibling components so PowerTab stays under its size ceiling.
 *
 *   ThePowers   — dominant cards for the seat + its contenders. Each card keeps
 *                 the shipped institution-support disclosure (powerSupport.js).
 *   TheFactions — the lighter full roster, one row each; a power's row carries a
 *                 compact marker linking UP to its card (an in-tab anchor), never
 *                 a duplicate of the card: "Holds power" on the ruler's row alone,
 *                 "Contests the seat" on a contender's (lane RULERS, 2026-11-03 —
 *                 four factions all read "Holds power" in 52 of 60 fresh towns).
 *   TheWeb      — the typed relationships between factions, grouped by their
 *                 finite `type` kind. Each side is an EntityLink to its row.
 *
 * Flush idiom: within a stratum the cards/rows are born flush — a single 1px
 * seam between them, one framing border, no radius, no gaps. The breathing lives
 * BETWEEN strata (the Section headers), matching the dossier's card grammar.
 *
 * Display-only: no store writes, no rng. EntityLink degrades to plain text when
 * rendered without a dossier entity provider (its safe no-op default).
 */

import { useState } from 'react'; import { churchLineShown, houseNameShownIn } from '../../../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { FS, MUTED, BORDER, swatch } from '../../../theme.js';
import { Section } from '../../Primitives.jsx';
import { FACTION_COLORS } from '../../tabConstants.js';
import Button from '../../../primitives/Button.jsx';
import InstitutionLink from '../../../primitives/InstitutionLink.jsx';
import NameColumns from '../../../primitives/NameColumns.jsx';
import EntityLink from '../../../primitives/EntityLink.jsx';
import { MentionText } from '../../../ProseParagraph.jsx';
import { factionIdFromName } from '../../../../lib/entities.js';
import { deriveFactionSupport } from '../../../../domain/dossier/powerSupport.js';
import { derivePowerStrata, groupRelationships, crisisNoteFor, powerDescShownOf, withoutShownSentences } from '../../../../domain/dossier/powerStrata.js'; import { printedNameArchetypeOf } from '../../../../domain/factionArchetypes.js'; import { isVeiledPower } from '../../../../domain/people/cardVeil.js'; // AR-4: a veiled power's chip on a reader's page reads its printed name
import { coupContenders, coupRiskLabel } from '../../../../domain/rulingPowerCoup.js';
import { isSeatVacant } from '../../../../domain/people/seatKeeper.js';
import useIsMobile from '../../../../hooks/useIsMobile.js';
import { membersByRank, rankIn } from '../../../../domain/people/membership.js';
import { leaderlessLineOf } from '../../../../domain/people/stressPowerFaces.js';
import { RANK_WORD } from '../../../../domain/people/cardPowers.js';
import { entityIdFor } from '../../../../domain/dossier/entityLinks.js';
import { chromeFontSize, proseFontSize } from '../../../../design/proseScale.js';
import { powerNameInProse } from '../../../../domain/display/governanceAccount.js';
import CardVoice from '../../../primitives/CardVoice.jsx';
import { powerCardId } from '../../../../domain/voices/cardIds.js';

// The parchment seam between flush cards. Imported (never a re-declared hex) so
// it tracks the design token — the forked-color rule.
const SEAM = BORDER;

// The powers-stratum accent: a deliberate darker gold for the seat, a muted
// brown for contenders. A helper (never a bare `const = '#hex'` nor a raw style
// literal) so it satisfies the forked-color / raw-color rules while staying the
// one place the powers tint is defined.
const powerAccent = (role) => (role === 'contender' ? '#6b5340' : '#8b6a1a');

// Relationship kind -> display meta. The LABEL is the typed kind (the finite-
// semantics law: never a composed phrase) — only capitalised for display. The
// palette is the shipped Power-tab relationship palette.
const RELATIONSHIP_META = {
  symbiotic:   { label: 'Symbiotic',   color: '#1a5a28', bg: '#f0faf4', glyph: '⇌' },
  dependent:   { label: 'Dependent',   color: '#1a3a6a', bg: '#f0f4fa', glyph: '↔' },
  subordinate: { label: 'Subordinate', color: '#4a6a1a', bg: '#f4f8ec', glyph: '↓' },
  tense:       { label: 'Tense',       color: '#8a4010', bg: '#fdf6ec', glyph: '~' },
  competitive: { label: 'Competitive', color: '#8b1a1a', bg: '#fdf4f4', glyph: '×' },
  corrupted:   { label: 'Corrupted',   color: '#4a1a4a', bg: '#fdf0fc', glyph: '◆' },
};
const metaFor = (kind) => RELATIONSHIP_META[kind] || { label: kind || 'Other', color: MUTED, bg: swatch['#FAF8F4'], glyph: '·' };

const ARCHETYPE_LABEL = {
  government: 'Government', noble: 'Noble', military: 'Military', merchant: 'Merchant',
  religious: 'Religious', criminal: 'Criminal', arcane: 'Arcane', craft: 'Craft',
  labor: 'Labour', outsider: 'Outsider', occupation: 'Occupation', civic: 'Civic', other: 'Other',
};

const powerLabelColor = (lbl) =>
  lbl === 'Dominant'    ? '#1a3a6a' :
  lbl === 'Strong'      ? '#1a5a28' :
  lbl === 'Significant' ? '#a0762a' :
  lbl === 'Minor'       ? '#6b5340' : '#9c8068';

/**
 * The seat's coup exposure: THE PAGE's OWN BAND (the chair's ruling V-9 (13)-c, 16:52 UTC 2026-11-29), read from the call
 * the succession prose makes (`printProse.js`, `powerDeskRead.js`: `coupRiskLabel(coupContenders(s))`), never re-derived
 * by a count of its own: before, any contender read "Contested", so a Holding seat (rivals stand, none outweighs it) was
 * called contested where the prose says nobody has moved. Stable "Uncontested", Holding "Holding", Contested "Contested",
 * Critical "Critical". ON A VACANT SEAT NONE (V-9 (14), ruled 21:45 UTC): the band ignores the vacancy, and the page says it
 * once, by the seat row's "Stands empty" (DS-POW-4 is silent there by its own law); no chip word for an empty seat exists.
 * @param {any} settlement @returns {{ label: string, color: string } | null}
 */
export function rulerRiskOf(settlement) {
  if (isSeatVacant(settlement)) return null;
  const read = coupContenders(settlement);
  const band = read ? coupRiskLabel(read) : 'Stable';
  if (band === 'Critical. The seat could fall') return { label: 'Critical', color: '#8b1a1a' };
  if (band === 'Contested') return { label: 'Contested', color: '#a0762a' };
  if (band === 'Holding') return { label: 'Holding', color: powerAccent('ruler') }; // the seat's own gold, the file's one tint
  return { label: 'Uncontested', color: '#1a5a28' };
}

const powerCardAnchorId = (name) => `power-card-${factionIdFromName(name) || 'x'}`;

/**
 * THE BASIS IS THE GROUP'S CAPTION, NOT THE ROW'S (2026-09-18).
 *
 * powerSupport's `why` is a typed phrase keyed by the BACKING FACTION'S archetype,
 * so every aligned institution under one power carries the SAME sentence — a
 * merchant power with nine houses behind it printed "A commercial house of this
 * power" nine times down the card, once per row. Grouping by the phrase says it
 * once and lets the names be the list.
 *
 * Insertion order is preserved, so the groups arrive in the derivation's order —
 * founded (the exact factionSource signal) before aligned (the category signal),
 * each in the settlement's own institution order. Presentation only: the
 * derivation is untouched and still returns one flat, ordered list.
 *
 * @param {import('../../../../domain/dossier/powerSupport.js').SupportEdge[]} support
 * @returns {{ why: string, edges: import('../../../../domain/dossier/powerSupport.js').SupportEdge[] }[]}
 */
function groupSupportByBasis(support) {
  /** @type {Map<string, import('../../../../domain/dossier/powerSupport.js').SupportEdge[]>} */
  const byBasis = new Map();
  for (const edge of support) {
    const bucket = byBasis.get(edge.why);
    if (bucket) bucket.push(edge);
    else byBasis.set(edge.why, [edge]);
  }
  return [...byBasis].map(([why, edges]) => ({ why, edges }));
}

// ── THE POWERS ───────────────────────────────────────────────────────────────

/**
 * `showCoupChip` (UX consolidation 2026-10-30, RULINGS-T2 T2-18): the ruler's coup-risk chip
 * yields to the DS-POW-4 coup-risk sentence where that sentence speaks; PowerTab decides.
 * @param {{ settlement: any, powers: import('../../../../domain/dossier/powerStrata.js').PowerEntry[], factionSupport: Map<string, any[]>, showCoupChip?: boolean }} props
 */
export function ThePowers({ settlement, powers, factionSupport, showCoupChip = true, reader = false, audience = undefined }) {
  const [openIdx, setOpenIdx] = useState(null);
  // THE PHONE PROSE FLOOR — the stratum's caption and the support BASIS line,
  // the two reading passages here. Read BEFORE the early return so the hook
  // order is stable on a town with no powers; the role pill, the faction name,
  // the archetype and the power/risk badges keep their own steps.
  const mobile = useIsMobile();
  if (!powers.length) return null;

  return (
    <Section title={seatListTitle(powers)} collapsible defaultOpen accent="#8b6a1a">
      <div style={{ fontSize: proseFontSize(FS.xxs, mobile), color: MUTED, marginBottom: 8, lineHeight: 1.4 }}>
        Who holds and who contests the seat. Open a power to see the institutions behind it.
      </div>
      <div style={{ border: `1px solid ${SEAM}` }}>
        {powers.map((p, i) => {
          const isRuler = p.role === 'ruler';
          const accent  = powerAccent(p.role);
          const support = factionSupport.get(p.name) || [];
          const hasSupport = support.length > 0;
          const isExp = openIdx === i;
          const risk = isRuler ? rulerRiskOf(settlement) : null;
          const last = i === powers.length - 1;
          return (
            <div key={`${p.name}-${i}`} id={powerCardAnchorId(p.name)}
              style={{ borderBottom: last ? 'none' : `1px solid ${SEAM}`, borderLeft: `3px solid ${accent}`, background: isExp ? '#f7f2e6' : swatch.white }}>
              <div
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', cursor: hasSupport ? 'pointer' : 'default' }}
                {...(hasSupport ? {
                  role: 'button', tabIndex: 0,
                  'aria-label': `${p.name} power details`,
                  'aria-expanded': isExp,
                  'aria-controls': `power-card-${i}-detail`,
                  onClick: () => setOpenIdx(isExp ? null : i),
                  onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpenIdx(isExp ? null : i); } },
                } : {})}>
                <span style={{ fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 800, color: accent, background: `${accent}14`, border: `1px solid ${accent}40`, padding: '1px 6px', flexShrink: 0 }}>
                  {isRuler ? 'Ruler' : p.bound ? 'Could contend' : 'Contender' /* D6 (G7): a power bound to the ruler could contend */}
                </span>
                <span style={{ fontSize: FS.md, fontWeight: 700, color: swatch.inkMag, flex: 1, minWidth: 0, lineHeight: 1.2 }}>
                  <EntityLink id={factionIdFromName(p.name)} type="faction" fallback={p.name} style={{ color: swatch.inkMag }} />
                </span>
                <span style={{ fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 600, color: MUTED, flexShrink: 0 }}>{ARCHETYPE_LABEL[readerChipOf(settlement, p.name, p.archetype, reader)] || 'Other'}</span>
                {p.powerLabel && (
                  <span style={{ fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 700, color: powerLabelColor(p.powerLabel), background: `${powerLabelColor(p.powerLabel)}12`, border: `1px solid ${powerLabelColor(p.powerLabel)}30`, padding: '1px 5px', flexShrink: 0 }}>
                    {p.powerLabel}
                  </span>
                )}
                {isRuler && risk && showCoupChip && (
                  <span aria-label={`Coup risk: ${risk.label}`} style={{ fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 700, color: risk.color, background: `${risk.color}12`, border: `1px solid ${risk.color}40`, padding: '1px 5px', flexShrink: 0 }}>
                    {risk.label}
                  </span>
                )}
                {/* ⛔ THE COUP WEIGHT IS GONE FROM THE READER'S VIEW (browser pass 3), and the
                    row above is why it could be. This span printed the raw engine scalar —
                    "w 41.25", "w 26.4", "w 19" — beside `powerLabel`, which is the SAME fact
                    in the typed band the rest of the dossier speaks in. FINITE-SEMANTICS
                    calls the band the reader's answer and the float the engine's, so the
                    abbreviation was carrying nothing the chip did not already say, in the one
                    register the estate has ruled out.

                    ⚠ NOT REPLACED BY A PERCENT SHARE, which was the other option on the
                    table. A share is a new number in reader prose, and the prose-numerics
                    ratchet's ceilings only fall — trading an unbanked float for a banked
                    percent would have cost the estate a row to say what 'Contender' and the
                    power chip already say. THE FIELD ITSELF IS UNTOUCHED: `rulingPowerCoup`
                    still computes it, still sorts the challengers by it
                    (`byWeightDescThenName`) and still samples the winner in proportion to it,
                    and `powerStrata` still carries it onto the entry. The reader gets the
                    ORDER the weight decides; they no longer get the weight. */}
                {hasSupport && <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, flexShrink: 0 }}>{isExp ? '▲' : '▼'}</span>}
              </div>
              {/* U7 (the chair's E70, item 4, the chair's wording): the holder's card names the form whose seat it holds,
                  only where the holder stands apart from the form (`seatOf`; never for a holder veiled to the reader) */}
              {isRuler && p.seatOf && (
                <div data-testid="power-seat-of" style={{ fontSize: proseFontSize(FS.xxs, mobile), color: MUTED, padding: '0 10px 8px 13px', lineHeight: 1.4 }}>
                  {`Holds the seat of ${powerNameInProse(p.seatOf)}.`}
                </div>
              )}

              {isExp && hasSupport && (
                <div id={`power-card-${i}-detail`} style={{ padding: '2px 12px 10px 14px', background: swatch['#FAF8F4'] }}>
                  <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, color: swatch.inkMag3, marginBottom: 5 }}>
                    Institutions behind this power ({support.length})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {groupSupportByBasis(support).map((group) => (
                      <div key={group.why}>
                        {/* The basis, said once for the whole group. */}
                        <div style={{ fontSize: proseFontSize(FS.xs, mobile), color: MUTED, lineHeight: 1.45, marginBottom: 2 }}>{group.why}</div>
                        {/* ⭐ THE NAMES RUN IN COLUMNS (owner order 2026-09-19, on this exact
                            list: "could we also have sections like these be in two or three
                            columns to conserve space?"). A merchant power with twenty-five
                            houses behind it printed twenty-five full-width lines for
                            twenty-five words. The caption above is said once per group either
                            way; this is the other half of the same economy.
                            ⚠ THE FLEX COLUMN HAD TO GO, not be decorated: a flex container
                            ignores `column-count` outright, so the rows would have stayed one
                            per line with the property quietly inert. NameColumns is a block
                            box and the row spacing moves from the flex `gap` to the row's own
                            margin, which is what a multi-column box can express. */}
                        <NameColumns count={group.edges.length} style={{ paddingLeft: 8, borderLeft: `1px solid ${SEAM}` }}>
                          {/* A BLOCK CONTAINER, because InstitutionLink renders the card BESIDE its
                              trigger — see that primitive's docblock. These two were `<span>`, which
                              React's DOM-nesting validator does not check, so the same defect the
                              Services tab printed twelve errors for was SILENT here. Both were already
                              flex children, so the box is identical. */}
                          {group.edges.map((edge, si) => (
                            <div key={si} style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: swatch.inkMag, lineHeight: 1.45, marginBottom: 3 }}>
                              <InstitutionLink name={edge.name} settlement={settlement} audience={audience}>{houseNameShownIn(edge.name, settlement)}</InstitutionLink>
                            </div>
                          ))}
                        </NameColumns>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

// ── THE FACTIONS ─────────────────────────────────────────────────────────────

/**
 * The full roster, lighter weight. Uses the caller's expanded-index state so the
 * NPC-faction-link focus affordance (PowerTab's focusedEntity effect) still
 * expands the right row.
 *
 * @param {{ settlement:any, roster:any[], expandedFaction:number|null, setExpandedFaction:(i:number|null)=>void, focusIndex:number, focusedRowRef:any }} props
 */
export function TheFactions({ settlement, roster, expandedFaction, setExpandedFaction, focusIndex, focusedRowRef, shownOnTab = [], reader = false, audience = undefined }) {
  // THE PHONE PROSE FLOOR — a faction's description and its crisis note, the two
  // reading passages in this stratum. Read BEFORE the early return so the hook
  // order is stable on an empty roster. The names, the archetype, the power
  // figure and the 'holds power' marker keep their own steps.
  const mobile = useIsMobile();
  if (!roster.length) return null;
  const powerGold = powerAccent('ruler');

  const jumpToPower = (name) => {
    const el = typeof document !== 'undefined' ? document.getElementById(powerCardAnchorId(name)) : null;
    el?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  return (
    <Section title={`The Powers (${roster.length})${reader && roster.some(shareKnown) ? PRINTED_FIGURE_WORDS.powersTitleTail : ''}`} collapsible defaultOpen>
      {/* Distribution bar — the whole roster by power share (the flat view, demoted to an overview). */}
      <div style={{ display: 'flex', height: 18, overflow: 'hidden', marginBottom: 10, gap: 1 }}>
        {roster.map((r, i) => {
          // ODQ §934.20 — the same second derivation SummaryTab carried, on the same
          // declared unit (domain/factionPowerShare.js: `factions[].power` IS the integer
          // percent share). The distribution run said `{pct}` while the roster row below it
          // said `{r.power}`, and this card prints both — so a lived roster the pulse has
          // moved off 100 showed one faction two numbers. The declared share is read once.
          const pct = Math.max(0, Math.min(100, Math.round(r.power || 0)));
          const c = FACTION_COLORS[i % FACTION_COLORS.length];
          return (
            <div key={i} role="img" aria-label={`${r.name}: ${pct} percent (power ${r.power})`}
              {...(shareKnown(r) ? {} : { 'aria-label': r.name })} style={{ flex: Math.max(pct, 1), background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {pct > 9 && <span style={{ fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 800, color: swatch.white, userSelect: 'none' }}>{pct}</span>}
            </div>
          );
        })}
      </div>

      <div style={{ border: `1px solid ${SEAM}` }}>
        {roster.map((r, i) => (
          <FactionRow key={i} settlement={settlement} r={r} i={i} last={i === roster.length - 1} powerGold={powerGold}
            isExp={expandedFaction === i} onToggle={() => setExpandedFaction(expandedFaction === i ? null : i)} rowRef={i === focusIndex ? focusedRowRef : null} onJumpToPower={jumpToPower} shownOnTab={shownOnTab} reader={reader} audience={audience} />
        ))}
      </div>
    </Section>
  );
}

/** One roster row, extracted verbatim from TheFactions (BUILD-W2-SEARCH U2, no behaviour change) so the dossier search mounts a faction through its own row; TheFactions keeps the expanded index and the focus ref. */
export function FactionRow({ settlement, r: row, i, last = false, isExp, onToggle, rowRef = null, onJumpToPower, powerGold = powerAccent('ruler'), shownOnTab = [], reader = false, audience = undefined }) {
  const mobile = useIsMobile();
  const c = FACTION_COLORS[i % FACTION_COLORS.length];
  const r = shareKnown(row) ? row : { ...row, power: '' }; const f = r.faction || {}; // SERVER-VEIL (unit 4): a share not known prints no figure
  // PEOPLE-5A (M-1b): the members are the faces holding a membership in this power (any rank), read from the
  // cards' memberships; the power's first, second and third are named beneath the count.
  const members = membersByRank(settlement?.npcs || [], r.name);
  const memberCount = members.length;
  const ranked = members.map((npc) => ({ npc, rank: rankIn(npc, r.name) })).filter((x) => x.rank).slice(0, 3);
  // COHERENCE-POWERS item 3: a power a stress brings that by its nature has no single voice says so in its one declared line
  const leaderless = memberCount === 0 ? leaderlessLineOf(settlement, r.name) : '';
  // The crisis note as the dossier prints it (powerStrata.js :: crisisNoteFor), less any sentence the tab prints in another
  // block (X-50, BOILERPLATE ONCE: the legitimacy panel's fracture line has one home; the search mount passes none).
  const crisisNote = withoutShownSentences(crisisNoteFor(settlement, f), shownOnTab);
  const desc = powerDescShownOf(settlement, f, f.desc); const expandable = !!(desc || crisisNote); // FAITH-CURE D-1: the one-kind claim withheld where the three seat none of the kind
  const holds = r.powerRole === 'ruler';
  return (
    <div ref={rowRef}
      style={{ borderBottom: last ? 'none' : `1px solid ${SEAM}`, background: isExp ? '#f5f0e8' : f.legitimacyCrisis ? '#fdf4f4' : swatch.white }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '5px 9px', cursor: expandable ? 'pointer' : 'default' }}
        {...(expandable ? {
          role: 'button', tabIndex: 0, 'aria-label': `${r.name} details`, 'aria-expanded': isExp, 'aria-controls': `roster-faction-${i}-detail`,
          onClick: onToggle, onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(); } } } : {})}>
        <span style={{ width: 10, height: 10, background: c, flexShrink: 0 }} />
        {f.legitimacyCrisis && <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: swatch.danger, flexShrink: 0 }}>{'⚠'}</span>}
        <div style={{ fontSize: FS.md, fontWeight: 600, color: swatch.inkMag, flex: 1, minWidth: 0, lineHeight: 1.2 }}><InstitutionLink name={r.name} settlement={settlement} audience={audience}>{houseNameShownIn(r.name, settlement)}</InstitutionLink></div>
        {r.isPower && (
          <Button variant="ghost" size="sm"
            aria-label={`${r.name} ${holds ? 'holds power' : r.powerBound ? 'could contest the seat' : 'contests the seat'}, jump to its power card`} onClick={(e) => { e.stopPropagation(); onJumpToPower(r.name); }}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); }}
            style={{ minHeight: 0, borderRadius: 0, fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 700, color: powerGold, background: `${powerGold}12`, border: `1px solid ${powerGold}40`, padding: '1px 6px', flexShrink: 0 }}>
            {holds ? '↑ Holds power' : r.powerBound ? 'Could contest the seat' : 'Contests the seat'}
          </Button>
        )}
        <span style={{ fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 600, color: MUTED, flexShrink: 0 }}>{ARCHETYPE_LABEL[readerChipOf(settlement, r.name, r.archetype, reader)] || 'Other'}</span>
        <span style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: c, flexShrink: 0, minWidth: 24, textAlign: 'right' }}>{r.power}</span>
        {expandable && <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, flexShrink: 0 }}>{isExp ? '▲' : '▼'}</span>}
      </div>

      {memberCount > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '3px 9px 3px 24px', background: `${c}08`, borderLeft: `2px solid ${c}30` }}>
          <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: c }}>{'↳'}</span>
          <span style={{ fontSize: proseFontSize(FS.xxs, mobile), color: swatch.inkMag3 }}>{memberCount} member{memberCount !== 1 ? 's' : ''}
            {ranked.map(({ npc, rank }) => (
              <span key={npc.id || npc.name}>{` · ${RANK_WORD[rank]} `}<EntityLink id={entityIdFor('npc', npc, npc.name)} type="npc" fallback={npc.name} style={{ color: swatch.inkMag }} /></span>
            ))}
          </span>
        </div>
      )}

      {memberCount === 0 && leaderless && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '3px 9px 3px 24px', background: `${c}08`, borderLeft: `2px solid ${c}30` }}>
          <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: c }}>{'↳'}</span>
          <span style={{ fontSize: proseFontSize(FS.xxs, mobile), color: swatch.inkMag3 }}>{leaderless}</span>
        </div>
      )}

      {/* THE CARD'S ONE QUOTE (S-G1; ruling 4: the roster row, never the seat card): under the members line */}
      <CardVoice kind="power" id={powerCardId(r.name, settlement)} inset={24} />

      {isExp && expandable && (
        <div id={`roster-faction-${i}-detail`} style={{ padding: '4px 12px 8px 26px', background: swatch['#FAF8F4'] }}>
          {desc && <p style={{ fontSize: proseFontSize(FS.sm, mobile), color: swatch.inkMag2, lineHeight: 1.6, margin: '0 0 4px' }}><MentionText text={desc} selfId={factionIdFromName(f.faction)} /></p>}
          {crisisNote && <p style={{ fontSize: proseFontSize(FS['11.5'], mobile), color: swatch.danger, fontStyle: 'italic', margin: '6px 0 0', lineHeight: 1.4 }}>{crisisNote}</p>}
        </div>
      )}
    </div>
  );
}

// ── THE WEB ──────────────────────────────────────────────────────────────────

/**
 * ⭐ A PAIR'S CHIP READS ONE RELATION (TAIL-DISPLAY-CIVIC, the chair's ruling X2 of 2026-11-14; READ-ALL 13341 10196
 * 13403 04908 10188 23115 13395 06925 07168 07174 10187 03798 09976): the chip is the relationship row's `direction`, and
 * the record's `powerStructure.conflicts` can hold the same two powers in a HIGH quarrel, which the Overview and the
 * Relationships tab print ("High tension Merchant Guilds vs Craft Guilds") beside a chip that said "stable". Where the
 * pair is in a high-intensity conflict the record names, the "stable" chip is not printed (114 chips in 107 of the
 * census's 720 towns at f663a2699); the relation's own narrative stays, and an "escalating" or "declining" chip (the tie
 * worsening or weakening, factionDynamics.js), which the quarrel does not contradict, stays.
 * @param {unknown} conflicts the record's `powerStructure.conflicts`
 * @returns {Set<string>} the pairs in a high quarrel, each keyed both ways
 */
export function highQuarrelPairsOf(conflicts) {
  const out = new Set();
  for (const c of Array.isArray(conflicts) ? conflicts : []) {
    const parties = Array.isArray(c?.parties) ? c.parties.filter((p) => typeof p === 'string') : [];
    if (parties.length !== 2 || c?.intensity !== 'high') continue;
    out.add(`${parties[0]}\u0000${parties[1]}`).add(`${parties[1]}\u0000${parties[0]}`);
  }
  return out;
}
/** The direction a pair's chip prints, or '' where a high quarrel contradicts it. @param {{ pair: string[], direction: string }} e @param {Set<string>} quarrels */
const chipDirection = (e, quarrels) => (e.direction === 'stable' && quarrels.has(`${e.pair[0]}\u0000${e.pair[1]}`) ? '' : e.direction);

/**
 * @param {{ groups: import('../../../../domain/dossier/powerStrata.js').WebGroup[], conflicts?: unknown }} props
 */
export function TheWeb({ groups, conflicts = [] }) {
  // THE PHONE PROSE FLOOR — the per-edge narrative. Read BEFORE the early return
  // so the hook order is stable when no tie exists. The kind label, the glyph,
  // the counts and the direction pill keep their own steps.
  const mobile = useIsMobile();
  if (!groups.length) return null;
  const edgeCount = groups.reduce((n, g) => n + g.edges.length, 0);
  const quarrels = highQuarrelPairsOf(conflicts);

  return (
    <Section title={`The Web (${edgeCount})`} collapsible defaultOpen accent="#4a6a1a">
      <div style={{ fontSize: proseFontSize(FS.xxs, mobile), color: MUTED, marginBottom: 8, lineHeight: 1.4 }}>
        How the powers stand to one another, grouped by the kind of tie.
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {groups.map((g) => {
          const meta = metaFor(g.kind);
          return (
            <div key={g.kind} style={{ border: `1px solid ${meta.color}30`, borderLeft: `3px solid ${meta.color}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: meta.bg, borderBottom: `1px solid ${meta.color}20` }}>
                <span aria-hidden="true" style={{ fontSize: chromeFontSize(FS.xs, mobile), color: meta.color, fontWeight: 800 }}>{meta.glyph}</span>
                <span style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 800, color: meta.color }}>{meta.label}</span>
                <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED }}>({g.edges.length})</span>
              </div>
              <div>
                {g.edges.map((e, i) => {
                  const last = i === g.edges.length - 1;
                  const direction = chipDirection(e, quarrels);
                  return (
                    <div key={i} style={{ padding: '6px 10px', borderBottom: last ? 'none' : `1px solid ${SEAM}` }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: FS.sm, fontWeight: 700, color: swatch.inkMag }}>
                          <EntityLink id={factionIdFromName(e.pair[0])} type="faction" fallback={e.pair[0]} style={{ color: swatch.inkMag }} />
                        </span>
                        <span aria-hidden="true" style={{ fontSize: chromeFontSize(FS.xs, mobile), color: meta.color, fontWeight: 800 }}>{meta.glyph}</span>
                        <span style={{ fontSize: FS.sm, fontWeight: 700, color: swatch.inkMag }}>
                          <EntityLink id={factionIdFromName(e.pair[1])} type="faction" fallback={e.pair[1]} style={{ color: swatch.inkMag }} />
                        </span>
                        {direction && (
                          <span style={{ fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 600, color: MUTED, background: swatch['#FAF8F4'], border: `1px solid ${SEAM}`, padding: '0 5px', flexShrink: 0 }}>{direction}</span>
                        )}
                      </div>
                      {e.narrative && <p style={{ fontSize: proseFontSize(FS.xs, mobile), color: MUTED, lineHeight: 1.45, margin: '3px 0 0' }}>{e.narrative}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

// ── The seat's heading ───────────────────────────────────────────────────────

/**
 * A COUNT READS THE LIST IT HEADS (R2-CODE-B-SIDE item 4; round three's #562 #712 #806 and ten more): ThePowers lists
 * the seat and those who contest it, and TheFactions lists every power the record holds, and both were headed
 * "The Powers (N)" with two counts (282 of the census's 720 towns). This list's heading names what it lists; "The
 * Powers (N)" heads the whole roster alone. Declared below its one caller so no line above moves.
 * @param {ReadonlyArray<{ role?: string }>} powers
 * @returns {string}
 */
function seatListTitle(powers) {
  const held = powers.some((p) => p.role === 'ruler');
  if (!held) return `Contenders for the Seat (${powers.length})`;
  return powers.length > 1 ? `The Seat and Its Contenders (${powers.length})` : 'The Seat';
}

// ── Composed strata block ────────────────────────────────────────────────────

/**
 * The three strata, composed. PowerTab owns the roster expand/focus state and
 * threads it through so the NPC-faction-link focus affordance keeps working.
 *
 * DESC-EYE (the sixteenth chair, 2026-12-06): `audience` is whose page draws the strata ('reader' on the players' page,
 * from the page's `publicDossier`, as the Institutions tab states it), handed to each house popover (houseDescriptionLine.js).
 * @param {{ settlement:any, powerStructure:any, expandedFaction:number|null, setExpandedFaction:(i:number|null)=>void, focusIndex:number, focusedRowRef:any, showCoupChip?: boolean, shownOnTab?: ReadonlyArray<string> }} props
 */
export function PowerStrata({ settlement, powerStructure, expandedFaction, setExpandedFaction, focusIndex, focusedRowRef, showCoupChip = true, shownOnTab = [], reader = false, audience = undefined }) {
  const { powers, roster } = derivePowerStrata(settlement);
  const groups = groupRelationships((Array.isArray(powerStructure?.factionRelationships) ? powerStructure.factionRelationships : []).map((r) => (r && typeof r === 'object' ? { ...r, narrative: churchLineShown(r.narrative, settlement) } : r))); // SOUTH ASIAN BUILD 1, U1: the culture's words
  const factionSupport = deriveFactionSupport(settlement);

  return (
    <>
      <ThePowers settlement={settlement} powers={powers} factionSupport={factionSupport} showCoupChip={showCoupChip} reader={reader} audience={audience} />
      <TheFactions
        settlement={settlement}
        roster={roster}
        expandedFaction={expandedFaction}
        setExpandedFaction={setExpandedFaction}
        focusIndex={focusIndex}
        focusedRowRef={focusedRowRef} shownOnTab={shownOnTab} reader={reader} audience={audience}
      />
      <TheWeb groups={groups} conflicts={powerStructure?.conflicts} />
    </>
  );
}

/**
 * AR-4 (A'): the chip a row prints. On a reader's page (the players' page, or the owner's preview of it) a power the veil
 * classes as veiled (`cardVeil.js :: isVeiledPower`) prints the chip its printed name reads (`printedNameArchetypeOf`);
 * every other row, and every row of the owner's page, prints its own archetype, as before.
 * @param {unknown} settlement @param {string} name @param {string} archetype @param {boolean} reader @returns {string}
 */
export function readerChipOf(settlement, name, archetype, reader) {
  if (!reader) return archetype;
  const rows = /** @type {{ powerStructure?: { factions?: unknown } }} */ (settlement || {}).powerStructure?.factions;
  const row = (Array.isArray(rows) ? rows : []).find((f) => f && f.faction === name); // AR-4r: a power row's printed name is its `faction` (the key the producer writes)
  return row && isVeiledPower(row) ? printedNameArchetypeOf(name) : archetype;
}
import { PRINTED_FIGURE_WORDS } from '../../../../data/printedFigureWords.js'; // FIGURES: the words beside a players' page's shares; at the end, so no cited line moves

/**
 * SERVER-VEIL (unit 4): is a roster row's share known? Only where its record carries a figure (a save of the old roster shape
 * carries a word: `domain/factions/powerBands.js :: isOldPowerShape`); a share not known prints no figure, and the roster's
 * heading says "shares among the powers listed" only where a share is printed.
 * @param {{ faction?: { power?: unknown } }} r a roster entry @returns {boolean}
 */
function shareKnown(r) {
  const power = r?.faction?.power;
  return typeof power === 'number' && Number.isFinite(power);
}
