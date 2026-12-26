/**
 * domain/dossier/powerStrata.js — the Power tab's three-strata read-model.
 *
 * Owner order (2026-07-22): "factions and powers need to be organized better
 * because it looks weighted equally when in fact there are powers, there are
 * factions, and there are the relationships between several. so it needs a
 * rework." The flat "Power Distribution" list is replaced by three semantically
 * distinct strata; this module derives them, READ-ONLY in the display layer:
 *
 *   1. THE POWERS   — the entities that hold or contest rule: the governing
 *                     faction (the ruler) plus the coup contenders (the rival
 *                     blocs the data marks as able to move on the seat).
 *   2. THE FACTIONS — the full roster, one entry per faction, each flagged
 *                     `isPower` when it appears in stratum 1 (so the roster row
 *                     can carry a "holds power" marker instead of duplicating
 *                     the power card).
 *   3. THE WEB      — the typed relationships BETWEEN factions, grouped by their
 *                     finite `type` kind (never a composed label — the
 *                     finite-semantics law).
 *
 * No generation change; no store write; pure and deterministic over the
 * settlement it is handed. Every faction-identity read goes through the
 * canonical helpers (governingFactionOf / coupContenders / factionArchetype /
 * nameOf) — never a hand-rolled `.name || .faction`.
 *
 * KEYING. Factions are keyed by DISPLAY NAME throughout the power domain
 * (coupContenders keys challengers by name; factionRelationships pair names are
 * display names). This module keys the same way, so the powers-set membership
 * that flags `isPower` on the roster is name-identity, matching the domain.
 */

import { isMakersWords } from '../display/makersWords.js';
import { coupContenders } from '../rulingPowerCoup.js'; import { churchLineShown } from '../display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { governingFactionOf, nameOf, num } from '../rulingPower.js';
import { factionArchetype } from '../factionArchetypes.js';
import { powerNameInSentence } from '../display/powerSentenceName.js';
import { seatsByHolder } from '../seat/seatLaw.js';
import { holderOf } from '../seat/holderOfSeat.js';
import { seatVacantOf } from '../seat/governmentRecord.js';

/** @typedef {import('../rulingPower.js').RulingPowerSettlement} RulingPowerSettlement */
/** @typedef {import('../rulingPower.js').RulingFaction} RulingFaction */

/**
 * A ruling faction as the dossier reads it: the canonical RulingFaction plus the
 * display-only power-band label the generator stamps on it (not part of the
 * shared RulingFaction contract, so declared locally here).
 * @typedef {RulingFaction & { powerLabel?: string }} StrataFaction
 */

/**
 * THE AUDIENCE OF THESE READS (U7, CS13; SEAT-10's brief U7-PAGE): `'owner'` or `'reader'`. They serve shared and public
 * pages, so a missing or unknown audience is the reader's (`seat/holderOfSeat.js :: holderOf`'s own fail-closed rule).
 * @typedef {{ audience?: unknown }} StrataOptions
 */

/**
 * THE HOLDER AS THE RULING HOUSE (U7, CS13). Under the seat law (`seat/seatLaw.js :: seatsByHolder`, the record's own
 * marker) the governing row is the FORM, the office, and the power that holds it is read apart
 * (`seat/holderOfSeat.js :: holderOf`). After a kept-form transfer the form row stays governing while the holder moves,
 * so a read that took the governing row as the ruling house named the OLD house's person (the probe `u7probe/`: 6 of
 * the 11 kept-form transfers on 160 lit births). This answers the holder's row where the reads must take it as the
 * ruling house, or null where they read exactly as before: under law 1 (holderOf is then never asked); with no holder
 * (the office holds itself, R4/R5, or an unattributed transfer); a holder that is the form's own row; a vacancy (the
 * seat stands empty by the record's own fact, and the chain says so; no house is named beside it); and, for the
 * reader, a hidden or criminal holder (`seat/seatTable.js :: isVeiledRow`, which `holderOf` refuses to the reader).
 * @param {RulingPowerSettlement | null | undefined} settlement @param {StrataOptions} [options]
 * @returns {{ holder: StrataFaction, person: import('./seatHolder.js').SeatNpc | null } | null}
 */
function rulingHouseApartOf(settlement, options) {
  if (!settlement || seatOf(settlement) || !seatsByHolder(settlement)) return null; // a record that names its seat has the power itself for its marked row (GOVERNMENT ONE 6)
  const governing = governingFactionOf(settlement);
  if (!governing || (Array.isArray(governing.modifiers) && governing.modifiers.includes('vacant'))) return null;
  const audience = options?.audience === 'owner' ? 'owner' : 'reader';
  const held = holderOf(/** @type {import('./seatHolder.js').SeatSettlement} */ (/** @type {unknown} */ (settlement)), { audience });
  const holder = /** @type {StrataFaction | null} */ (held.holder);
  if (!holder || holder === governing || nameOf(holder) === nameOf(governing)) return null;
  return { holder, person: held.person };
}

/**
 * The settlement as the RULING CHAIN reads it (§815): the shared ruling-power
 * contract plus the two keys the chain alone consults — `npcLadder`, handed
 * STRAIGHT to ladderRead's own `{ npcLadder?: unknown }` readers, and `npcs`,
 * the roster the ruler-title fallback scans. Neither belongs to the shared
 * RulingPowerSettlement contract (which declares `powerStructure` and `tier`
 * and nothing else), so both are declared locally, exactly as StrataFaction
 * declares `powerLabel` above.
 *
 * ⚠ THIS IS A WIDENING OF THE PARAMETER, NOT OF A BASELINE. The chain read
 * `settlement.npcLadder` and `settlement.npcs` from the day it landed; the
 * declared parameter simply did not say so, and `RulingPowerSettlement` shares
 * no property at all with `{ npcLadder?: unknown }`, which is why the call was
 * a TS2559 rather than a quiet `any`. The cure names what the function reads —
 * the typecheck ratchet's own instruction (fix them; do not widen the baseline).
 * @typedef {RulingPowerSettlement & { npcLadder?: unknown, npcs?: unknown }} RulingChainSettlement
 */

/** The seat as the record names it (`seat/governmentRecord.js`), or null. @param {unknown} settlement @returns {{ kind?: string, vacant?: boolean } | null} */
function seatOf(settlement) {
  const seat = /** @type {{ powerStructure?: { seat?: unknown } | null } | null | undefined} */ (settlement)?.powerStructure?.seat;
  return seat && typeof seat === 'object' ? /** @type {{ kind?: string, vacant?: boolean }} */ (seat) : null;
}
/** A power's kind: the seat's own for the power in it (never worked out from its row), else the row's. @param {unknown} settlement @param {StrataFaction} f */
const kindOf = (settlement, f) => (f?.isGoverning === true && seatOf(settlement)?.kind) || factionArchetype(f);

/** @typedef {'ruler'|'contender'} PowerRole */

/**
 * A power entry — an entity that holds or contests rule.
 * @typedef {Object} PowerEntry
 * @property {string}    name          Faction display name.
 * @property {string}    archetype     Canonical faction archetype.
 * @property {number}    power          Base power (0..100).
 * @property {string}    powerLabel     The faction's power-band label ('', 'Dominant', ...).
 * @property {PowerRole} role           'ruler' (the seat) or 'contender' (a rival bloc).
 * @property {number}    [weight]       Coup weight (contenders only).
 * @property {boolean}   [gated]        Whether the ruler's amplified case re-enters the field (ruler only).
 * @property {number}    [contenderCount]  How many contenders press the seat (ruler only).
 * @property {string}    [seatOf]       U7: the FORM whose seat the ruler holds, where the ruler is a holder apart from
 *                                      it (ruler only; never for a holder veiled to the reader, who is then not the ruler).
 * @property {boolean}   [bound]        D6: a contender the web shows bound to the ruler (`boundToRuler`; contenders only).
 */

/**
 * A roster entry — one per faction present.
 * @typedef {Object} RosterEntry
 * @property {StrataFaction} faction    The raw settlement faction object.
 * @property {string}  name             Faction display name.
 * @property {string}  archetype        Canonical faction archetype.
 * @property {number}  power             Base power (0..100).
 * @property {string}  powerLabel        The faction's power-band label.
 * @property {boolean} isPower           True when this faction appears in THE POWERS.
 * @property {PowerRole | null} powerRole  'ruler' (holds the seat), 'contender' (contests it), or null.
 * @property {boolean} [powerBound]      D6: a contender the web shows bound to the ruler (its marker's word).
 */

/**
 * THE TIES THAT BIND A POWER TO THE RULER (D6, WORDS-1; the tenth chair's ruling G7 of 2026-11-25, intake item 11): a
 * contender whose tie with the printed ruler, or with the form whose seat that ruler holds, is one of these kinds is shown
 * by the page itself as bound to the ruler, so it "could contend" and does not "contest" in the present tense. The word
 * only: the list, its order, every standing and every tie are as before.
 */
export const BOUND_TO_RULER_KINDS = Object.freeze(['dependent', 'symbiotic', 'subordinate']);

/**
 * Whether `name` is bound to any of `rulers` by a tie of `BOUND_TO_RULER_KINDS` in the record's web.
 * @param {unknown} relationships `powerStructure.factionRelationships` @param {string} name @param {string[]} rulers
 * @returns {boolean}
 */
function boundToRuler(relationships, name, rulers) {
  return (Array.isArray(relationships) ? relationships : []).some((r) => {
    const pair = /** @type {{ pair?: unknown }} */ (r)?.pair; const type = /** @type {{ type?: unknown }} */ (r)?.type;
    return Array.isArray(pair) && pair[0] !== pair[1] && pair.includes(name) && rulers.some((x) => pair.includes(x))
      && typeof type === 'string' && BOUND_TO_RULER_KINDS.includes(type);
  });
}

/**
 * Derive THE POWERS and THE FACTIONS strata from a settlement.
 *
 * THE POWERS = the governing faction (role 'ruler', when a seat exists) followed
 * by the coup contenders in the derivation's own order (role 'contender'),
 * de-duplicated by name — coupContenders already excludes the governing seat and
 * criminal factions, so the ruler never double-lists and the set stays small
 * (a seat + up to three challengers). THE FACTIONS = every faction in the
 * settlement's own order, each flagged `isPower` by membership in THE POWERS.
 *
 * UNDER THE SEAT LAW (U7): where the holder stands apart from the form (`rulingHouseApartOf`), the ruler entry is
 * the HOLDER's row, the power that holds the seat; the incumbent's case (`gated`, `contenderCount`) is the seat's, as
 * before. `coupContenders` already takes the holder out of the field.
 *
 * @param {RulingPowerSettlement | null | undefined} settlement
 * @param {StrataOptions} [options] the audience (the reader's, unless the caller is the owner's own document)
 * @returns {{ powers: PowerEntry[], roster: RosterEntry[] }}
 */
export function derivePowerStrata(settlement, options) {
  const ps = settlement?.powerStructure || {};
  const factions = /** @type {StrataFaction[]} */ (Array.isArray(ps.factions) ? ps.factions : []);
  const governing = /** @type {StrataFaction | null} */ (governingFactionOf(settlement));
  const { challengers: weighed, incumbent } = coupContenders(settlement);

  // Display-name -> raw faction, for enriching contenders (which carry no
  // powerLabel) back to their roster object. First spelling wins (deterministic).
  /** @type {Map<string, StrataFaction>} */
  const byName = new Map();
  for (const f of factions) {
    const n = nameOf(f);
    if (n && !byName.has(n)) byName.set(n, f);
  }
  // GOVERNMENT ONE 14: a saved place is weighed with the rows it was born with, a crisis's council among them; the page lists powers
  const challengers = weighed.filter((c) => byName.has(c.name));

  /** @type {PowerEntry[]} */
  const powers = [];
  /** @type {Map<string, PowerRole>} */
  const powerNames = new Map();
  /** @param {PowerEntry} entry */
  const pushPower = (entry) => {
    if (!entry.name || powerNames.has(entry.name)) return;
    powerNames.set(entry.name, entry.role);
    powers.push(entry);
  };

  const apart = rulingHouseApartOf(settlement, options);
  const ruler = apart?.holder || governing;
  // D6: the ruler as printed, and the form whose seat it holds where it stands apart
  const rulers = [ruler ? nameOf(ruler) : '', apart && governing ? nameOf(governing) : ''].filter(Boolean);
  const web = /** @type {{ factionRelationships?: unknown }} */ (ps).factionRelationships;
  if (ruler) {
    const name = nameOf(ruler);
    pushPower({
      ...(apart && governing ? { seatOf: nameOf(governing) } : {}),
      name,
      archetype: kindOf(settlement, ruler),
      power: num(ruler.power),
      powerLabel: ruler.powerLabel || '',
      role: 'ruler',
      gated: incumbent.gated,
      contenderCount: challengers.length,
    });
  }
  for (const c of challengers) {
    const f = byName.get(c.name) || null;
    pushPower({
      name: c.name,
      archetype: c.archetype,
      power: c.power,
      powerLabel: f ? (f.powerLabel || '') : '',
      role: 'contender',
      weight: c.weight,
      bound: boundToRuler(web, c.name, rulers),
    });
  }

  /** @type {RosterEntry[]} */
  const roster = factions.map((f) => {
    const name = nameOf(f);
    return {
      faction: f,
      name,
      archetype: kindOf(settlement, f),
      power: num(f.power),
      powerLabel: f.powerLabel || '',
      isPower: !!name && powerNames.has(name),
      // "Holds power" is the ruler's word alone; a contender contests the seat (D6: or could, where the web binds it to the ruler).
      powerRole: (name && powerNames.get(name)) || null,
      ...(name && powerNames.get(name) === 'contender' ? { powerBound: boundToRuler(web, name, rulers) } : {}),
    };
  });

  return { powers, roster };
}

// ── THE WEB — typed relationship grouping ────────────────────────────────────

/**
 * The order THE WEB presents relationship kinds in: the frictional kinds first
 * (a DM scans for where the settlement is about to break), the cooperative kinds
 * last. Any unrecognised `type` falls after these in codepoint order. This is a
 * PRESENTATION order only — the label of each group is always the typed kind
 * (the finite-semantics law: never a composed phrase).
 */
export const RELATIONSHIP_KIND_ORDER = Object.freeze([
  'corrupted',
  'competitive',
  'tense',
  'subordinate',
  'dependent',
  'symbiotic',
]);

/**
 * A rendered relationship edge (structurally reduced to what the tab shows).
 * @typedef {Object} WebEdge
 * @property {[string, string]} pair   The two faction display names.
 * @property {string} type             The finite relationship kind.
 * @property {string} direction        The typed trajectory ('stable'|'escalating'|'declining'|'').
 * @property {string} narrative        The generator's flavor line (may be '').
 */

/** @typedef {{ kind: string, edges: WebEdge[] }} WebGroup */

/**
 * Group a settlement's factionRelationships by their typed `type` kind.
 *
 * Edges are read-model-reduced (pair / type / direction / narrative) and grouped
 * by kind in RELATIONSHIP_KIND_ORDER; unknown kinds follow in codepoint order.
 * An edge without a two-name `pair` is dropped (nothing to link). Empty in ⇒
 * empty out, so a settlement whose generator emitted no relationships renders no
 * web (self-gated by the caller).
 *
 * @param {unknown} relationships   powerStructure.factionRelationships
 * @returns {WebGroup[]}
 */
export function groupRelationships(relationships) {
  const rels = Array.isArray(relationships) ? relationships : [];
  /** @type {Map<string, WebEdge[]>} */
  const byKind = new Map();
  for (const r of rels) {
    const rel = /** @type {{ pair?: unknown, type?: unknown, direction?: unknown, narrative?: unknown }} */ (r);
    const pair = rel?.pair;
    if (!Array.isArray(pair) || pair.length < 2) continue;
    const a = String(pair[0] || '');
    const b = String(pair[1] || '');
    if (!a || !b) continue;
    const kind = typeof rel.type === 'string' && rel.type ? rel.type : 'other';
    if (!byKind.has(kind)) byKind.set(kind, []);
    /** @type {WebEdge[]} */ (byKind.get(kind)).push({
      pair: [a, b],
      type: kind,
      direction: typeof rel.direction === 'string' ? rel.direction : '',
      narrative: typeof rel.narrative === 'string' ? rel.narrative : '',
    });
  }

  /** @type {WebGroup[]} */
  const groups = [];
  for (const kind of RELATIONSHIP_KIND_ORDER) {
    const edges = byKind.get(kind);
    if (edges) {
      groups.push({ kind, edges });
      byKind.delete(kind);
    }
  }
  for (const kind of [...byKind.keys()].sort()) {
    groups.push({ kind, edges: /** @type {WebEdge[]} */ (byKind.get(kind)) });
  }
  return groups;
}

// ── §815 — THE RULING CHAIN: power → faction → named NPC ─────────────────────

/**
 * THE SEAT IS READ BY ONE LEAF (lane RULERS, 2026-11-03). The chain used to guess
 * the seat from npcAgency's ruler labels, a list with no 'elder' and a substring
 * test ('chief' caught Chief Magistrate, 'lord' caught Crime Lord), and when the
 * guess found nobody it seated any lone ruler-titled person in the settlement:
 * 64 of 64 thorps read no seat-holder beside their Elder, and 12 of 63 hamlets
 * seated the Manor Household's unnamed "The Lord Mayor". seatHolder.js reads the
 * generator's own head titles instead, whole words, governing faction only, no
 * stand-ins, and the settlement-wide fallback is gone.
 */
import { seatCandidatesOf, isOfficeStandIn } from './seatHolder.js';
import { cardHatsOf } from '../people/cardPowers.js';
import { seatKeeperLineOf } from '../people/seatKeeper.js';
import { rulerTitleOn } from '../seat/rulerTitleShown.js';
import { membersByRank, rankIn } from '../people/membership.js';
import { hasLadder, ladderRungsOf, ladderFactionKeyOf } from '../townMap/ladderRead.js';
import { CLAIMANT_NAMED, powerKindOf } from '../facts/powerKind.js'; // POINT 124b K3-2 (4): the stored occupier verdict

/**
 * The seat's candidates, best first (seatHolder.js :: seatCandidatesOf), less anyone
 * ousted in play: the chain read `ousted` off the roster here from the day it landed,
 * and the seat's self-check reads the same list so the two never disagree.
 * @param {RulingChainSettlement | null | undefined} settlement
 * @returns {import('./seatHolder.js').SeatNpc[]}
 */
export function liveSeatCandidatesOf(settlement) {
  return seatCandidatesOf(settlement).filter((n) => !(/** @type {{ ousted?: unknown }} */ (n)).ousted);
}

/**
 * §815 — the full RULING CHAIN, three links of one answer ("Who runs this
 * place?"), with HONEST ABSENCE at each link:
 *
 *   power   — the governing POWER (the seat): the ruler entry of THE POWERS
 *             stratum + the settlement's government body. Null when no seat
 *             stands in the data (the chain then starts at its first honest
 *             absence).
 *   faction — the governing faction (governingFactionOf), with the
 *             missing-seat state surfaced (derived from the succession_void
 *             stressor's claimant blocs — see the signal note in the body).
 *   npc     — the named ruling NPC, resolved in the estate's own order:
 *             (1) the governing faction's TOP LADDER RUNG — warSeatBooks'
 *                 rulingSeatId convention (simulation-backed; tick-gated);
 *             (2) the seat-holder (liveSeatCandidatesOf, through seatHolder.js): the governing
 *                 faction's named member whose role carries one of the
 *                 generator's head titles, in its precedence. Never another
 *                 faction's person, never an office stand-in.
 *             NEVER a merely-senior member: showing seniority as rulership
 *             would paper over the §810.3 seat-floor gap the view must record
 *             instead (the warSeatBooks law — no NPC identity is invented).
 *   absence — when npc is null: a MISSING-SEAT story when the vacancy is the
 *             stressor's (the seat stands empty — read from the governing
 *             faction's `vacant` modifier; the claimants the record names
 *             as such circle it), else the honest
 *             pre-density line (§810.3 R12/R15 are not yet generation law;
 *             TE-DENSITY-1 is censusing the gap).
 *
 * UNDER THE SEAT LAW (U7, CS13), where the holder stands apart from the form (`rulingHouseApartOf`): `power` stays
 * the FORM (the office); `faction` is the HOLDER; `npc` is ONE FACT, the record's hat-wearer (`holderOf`'s person: the
 * one who wears the office, less the ousted, and for the reader less a veiled face), named by both hats. No fall-back
 * (the chair's E77): where nobody wears the hat, the absence line stands. After a kept-form transfer the hat is on the
 * holder's first because the transfer moved it (`rulingPower.js :: transferRulingPower`, U5-STALE), never because the
 * page chose another person. Elsewhere, not a byte moves.
 *
 * @param {RulingChainSettlement | null | undefined} settlement
 * @param {StrataOptions} [options] the audience (the reader's, unless the caller is the owner's own document)
 * @returns {{
 *   power: { name: string, archetype: string, powerLabel: string, government: string | null } | null,
 *   faction: { name: string, power: number, powerLabel: string, vacant: boolean } | null,
 *   npc: { name: string, role: string, via: 'ladder' | 'roster' } | null,
 *   absence: { kind: 'missing_seat' | 'unrecorded', claimants: string[], line: string } | null,
 * }}
 */
export function rulingChainOf(settlement, options) {
  const ps = settlement?.powerStructure || {};
  const factions = Array.isArray(ps.factions) ? ps.factions : [];
  const governing = /** @type {StrataFaction | null} */ (governingFactionOf(settlement));
  const government = typeof ps.government === 'string' && ps.government ? ps.government : null;

  const power = governing
    ? { name: nameOf(governing), archetype: factionArchetype(governing), powerLabel: governing.powerLabel || '', government }
    : null;
  // THE MISSING-SEAT SIGNAL is the record's own VACANCY FACT: the succession_void
  // stressor writes 'vacant' onto the governing faction's `modifiers`
  // (stressFactions.js :: applyStressEventFactions), and that fact, never a name,
  // says the seat stands empty. This read keyed on claimant NAMES ('Claimant …')
  // until RUNG1-TRUTH unit D (6da7d3f64) gave a non-royal vacancy's claimants
  // pool names, after which it never fired: 20 of 1,000 thorps held a vacant seat
  // and none said so (LANDING-7 lane G, second seat, ruling R-G1, 2026-11-06).
  // The claimants are still listed only where the record names them as claimants
  // (the royal branch's 'Noble Claimant …'); a pool-named claimant carries no
  // claimant marker, so the line then says only that the succession is unsettled.
  // When R13's typed missing-seat stressor family lands, the view keys on THAT.
  const vacant = !!governing && (seatVacantOf(settlement) || (Array.isArray(governing.modifiers) && governing.modifiers.includes('vacant')));
  // R6 (READER 124b; the chair's ruling of 20:40 UTC on 2026-11-29): a renamed power answers by its stored `kind.claimant`
  const claimants = vacant ? factions.filter((f) => powerKindOf(f)?.claimant ?? CLAIMANT_NAMED.test(nameOf(f))).map((f) => nameOf(f)) : [];
  // U7: under the seat law the ruling house is the holder where it stands apart from the form; else the governing row
  const apart = rulingHouseApartOf(settlement, options);
  const house = apart ? apart.holder : governing;
  const faction = house
    ? { name: nameOf(house), power: num(house.power), powerLabel: house.powerLabel || '', vacant }
    : null;

  // (0) U7 (the chair's E77): where the holder stands apart, the record's hat-wearer, and nothing else.
  const wearer = apart ? apart.person : null;
  /** @type {{ name: string, role: string, via: 'ladder' | 'roster' } | null} */
  let npc = wearer ? { name: String(wearer.name || ''), role: rulerTitleOn(settlement, wearer) || cardHatsOf(wearer), via: 'roster' } : null;
  // (1) The ladder-backed ruler — the governing faction's top rung.
  if (!apart && governing && hasLadder(settlement)) {
    const rungs = ladderRungsOf(settlement, ladderFactionKeyOf(governing));
    const roster = /** @type {unknown[]} */ (Array.isArray(settlement?.npcs) ? settlement.npcs : []);
    const top = rungs[0];
    const topRow = top ? roster.find((n) => !!n && typeof n === 'object' && /** @type {{ name?: unknown }} */ (n).name === top.name) : undefined;
    const standIn = !!topRow && isOfficeStandIn(/** @type {import('./seatHolder.js').SeatNpc} */ (topRow));
    if (top && !vacant && !standIn) {
      npc = { name: top.name, role: 'first of the governing house', via: /** @type {'ladder'} */ ('ladder') };
    }
  }
  // (2) The seat-holder (generation-time; never merely-senior, never a stand-in).
  if (!apart && !npc && governing && !vacant) {
    const chosen = liveSeatCandidatesOf(settlement)[0] || null;
    if (chosen) {
      // R90: the one who rules by the official title, never by the trade; a place that names no seat by the office on the card
      npc = { name: String(chosen.name || ''), role: rulerTitleOn(settlement, chosen) || cardHatsOf(chosen), via: /** @type {'roster'} */ ('roster') };
    }
  }

  // (3) Honest absence — the stressor's story, or the pre-density truth.
  let absence = null;
  if (!npc) {
    if (vacant) {
      // The row's own label is "The seat", so the line opens on the verb: the row
      // read "The seat The seat stands empty" while it opened on the noun.
      // COHERENCE-POWERS-4 (F3): a claimant is a person (castPowers.js mints the claimant who faces the power), so the row
      // names the person with the line it presses: "Theodelinde Roth for Noble Claimant (Senior Line)"
      const roster = Array.isArray(settlement?.npcs) ? settlement.npcs : [];
      const claimantWords = claimants.map((power) => {
        const first = /** @type {{ name?: unknown, memberships?: unknown } | undefined} */ (membersByRank(roster, power)[0]);
        const leads = !!first && Array.isArray(first.memberships)
          && first.memberships.some((m) => !!m && typeof m === 'object' && m.power === power && m.rank === 1);
        return leads && first?.name ? `${String(first.name)} for ${power}` : power;
      });
      const empty = claimants.length === 0
        ? 'Stands empty; the succession is unsettled.'
        : `Stands empty; ${claimants.length === 1 ? 'a claimant circles' : `${claimants.length} claimants circle`}: ${claimantWords.join(', ')}.`;
      // COHERENCE-POWERS-3 (F7): who keeps the seat while it stands empty, in the caretaker's form the card prints
      const keeper = seatKeeperLineOf(settlement);
      const line = keeper ? `${empty} ${keeper}` : empty;
      absence = { kind: /** @type {'missing_seat'} */ ('missing_seat'), claimants, line };
    } else if (governing) {
      absence = {
        kind: /** @type {'unrecorded'} */ ('unrecorded'),
        claimants: [],
        line: 'No one is named to the seat.',
      };
    }
  }

  return { power, faction, npc, absence };
}

// ── WHO REALLY GOVERNS — the fracture note names the rival or goes ───────────

/**
 * The generator's fixed claim (factionDynamics.js :: applyLegitimacyMultipliers,
 * re-applied by the economy reconciliation) attached to the governing faction
 * whenever public legitimacy falls below the contested cut. It names nobody, and
 * on the audit's 389 no stronger rival existed in 18 of 110 cases.
 */
export const APPEARS_TO_GOVERN = 'Holds the title, but the decisions that matter are made elsewhere.';

/**
 * The faction that outranks the governing faction on the power figures: the
 * strongest non-governing faction whose power is strictly greater, first in the
 * settlement's own order on a tie. Null when the governing faction is strongest,
 * or when there is no governing faction. U7: under the seat law, where the holder stands apart from the form, the
 * holder is the ruling house: the floor is its power, and neither it nor the form (its office) is its rival.
 * @param {RulingPowerSettlement | null | undefined} settlement
 * @param {StrataOptions} [options] the audience (the reader's, unless the caller is the owner's own document)
 * @returns {string | null}
 */
export function outrankingRivalOf(settlement, options) {
  /** @type {StrataFaction | null} */
  let best = null;
  for (const f of rivalsAboveRulerOf(settlement, options)) if (!best || num(f.power) > num(best.power)) best = f;
  return best ? nameOf(best) || null : null;
}

/**
 * Every power standing above the ruling house's own floor, the governing power and the ruling house apart: the rows
 * `outrankingRivalOf` chooses its foremost among, in the record's order.
 * @param {RulingPowerSettlement | null | undefined} settlement
 * @param {StrataOptions} [options] the audience (the reader's, unless the caller is the owner's own document)
 * @returns {StrataFaction[]}
 */
function rivalsAboveRulerOf(settlement, options) {
  const governing = governingFactionOf(settlement);
  if (!governing) return [];
  const factions = /** @type {StrataFaction[]} */ (Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : []);
  const house = rulingHouseApartOf(settlement, options)?.holder || governing;
  const floor = num(house.power);
  return factions.filter((f) => !(f === governing || nameOf(f) === nameOf(governing) || f === house || nameOf(f) === nameOf(house)) && num(f.power) > floor);
}

/**
 * The names of the powers standing above the ruling house, its floor read as `outrankingRivalOf` reads it.
 * @param {RulingPowerSettlement | null | undefined} settlement
 * @param {StrataOptions} [options]
 * @returns {string[]}
 */
export function powersAboveRulerOf(settlement, options) {
  return rivalsAboveRulerOf(settlement, options).map((f) => nameOf(f)).filter(Boolean);
}

/**
 * X-50 (BOILERPLATE ONCE): a note with every sentence the tab already prints elsewhere
 * dropped, so a sentence has one home per tab. Only whole sentences, matched verbatim.
 * @param {string} note
 * @param {ReadonlyArray<string>} shown sentences the tab prints in another block
 * @returns {string}
 */
export function withoutShownSentences(note, shown) {
  if (!note || !shown.length) return note;
  return note.split(/(?<=[.!?])\s+/)
    .filter((sentence) => !shown.includes(sentence.trim()))
    .join(' ').trim();
}

/**
 * BAR2-PEOPLE (PP2, the chair's ruling of 2026-11-15, vetoable by the owner): ONE HOME FOR WHO DECIDES. Under an
 * occupation the power the occupation sent in decides (factionDynamics.js: the hall "carries out what" it "decides"),
 * whatever the figures: the note named the strongest power ("made by Merchant Guilds" beside "The Guild Council carries
 * out what Occupation Authority decides"). Elsewhere the decider is the outranking rival, the fact the relation line reads.
 * An occupier is filed under the military category, so its name decides too (crisisCast.js :: isOccupier's rule, less its `garrison rule` alternative: no generated name carries it, and its defence word is the defence home's to read: BAR2-PEOPLE-3, the books, defenceFactReaders).
 * U7: under the seat law, where the holder stands apart from the form, the holder is the ruling house: neither it nor
 * the form is the occupier that decides for it.
 * @param {RulingPowerSettlement | null | undefined} settlement
 * @param {StrataOptions} [options] the audience (the reader's, unless the caller is the owner's own document)
 * @returns {string | null}
 */
export function deciderOf(settlement, options) {
  const governing = governingFactionOf(settlement);
  if (!governing) return null;
  const factions = /** @type {StrataFaction[]} */ (Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : []);
  const house = rulingHouseApartOf(settlement, options)?.holder || governing;
  const occupier = factions.find((f) => f !== governing && nameOf(f) !== nameOf(governing) && f !== house && nameOf(f) !== nameOf(house)
    && (factionArchetype(f) === 'occupation' || (powerKindOf(f)?.occupier ?? /occupation|occupying|imperial\s+presence|annex/i.test(nameOf(f) || '')))); // K3-2 (4): the stored verdict first
  return occupier ? nameOf(occupier) || null : outrankingRivalOf(settlement, options);
}

/**
 * Does a relation line of the record already say that `decider` decides for the governing power ("<gov> carries out what
 * <decider> decides.", "<gov> keeps the title; <decider> makes the decisions that matter.")? Then the note is silent.
 * @param {RulingPowerSettlement | null | undefined} settlement @param {StrataFaction | null} governing @param {string} decider
 * @returns {boolean}
 */
function relationNamesDecider(settlement, governing, decider) {
  const rows = /** @type {Array<{ pair?: unknown, narrative?: unknown }>} */ (Array.isArray(settlement?.powerStructure?.factionRelationships) ? settlement.powerStructure.factionRelationships : []);
  const gov = governing ? nameOf(governing) : null;
  // BAR3-PEOPLE (P2, C5598 C7553; the chair's word of 19:53): ANY relation row of the pair is the pair's one home ("tense":
  // the two do not agree on who decides; "competitive": taxes bargained, not ordered; "dependent": each props up the
  // other): the note claims no decider beside it (67 of the 91 printing towns at 59185b62a held such a row)
  return rows.some((row) => Array.isArray(row?.pair) && row.pair.includes(gov) && row.pair.includes(decider));
}

/**
 * A faction's crisis note as the dossier prints it. The "appears to govern" claim
 * stays only on the governing faction and only when a rival outranks it, and then
 * it names that rival; otherwise the sentence is dropped and the rest of the note
 * (the fracture reading) stands.
 * @param {RulingPowerSettlement | null | undefined} settlement
 * @param {{ crisisNote?: unknown } | null | undefined} faction
 * @returns {string}
 */
export function crisisNoteFor(settlement, faction) {
  const note = typeof faction?.crisisNote === 'string' ? faction.crisisNote : '';
  if (!note.includes(APPEARS_TO_GOVERN)) return note;
  const governing = governingFactionOf(settlement);
  const rival = governing && faction === governing ? deciderOf(settlement) : null;
  // POWERS-16 (the chair's ruling (r2)): the rival named in the sentence takes its prose form, from one leaf
  // BAR2-PEOPLE (PP2): a relation line that already names the decider is its one home; the note is then silent
  const said = rival && !relationNamesDecider(settlement, governing, rival)
    ? `Holds the title; the decisions that matter are made by ${powerNameInSentence(rival)}.` : ''; // a simpler base name in its sentence form (the chair's ruling of 2026-12-21)
  return note.replace(APPEARS_TO_GOVERN, said).replace(/\s{2,}/g, ' ').trim();
}

/**
 * FAITH-CURE D-1 (the fifteenth chair's unit of 2026-12-05, the owner's word "fix those 10 before the release"; vetoable by
 * the owner): THE GOVERNING LINE THAT SAYS ONE KIND GOVERNS, beside a ruling three that seats NOBODY of that kind. The
 * governing card's line ("Mages govern, and their magic is their claim to rule.", rulingStructure.js's govDesc, written at
 * birth) is withheld where the power's first, second and third (the members the card names beneath its count:
 * membersByRank, ranks 1-3) hold no card of the claimed kind (the card's own `category`). A mix (one of the kind among them)
 * keeps its line. The rest of the description stands as written; no word is added. One table, one reader: the Power tab's
 * card (PowerStrata.jsx) and the PDF's and the Foundry journal's power slice (viewModel.js :: powerSlice).
 * Keyed by the line's claim sentence, as the generator writes it; each value, the categories of the kind it names.
 */
export const KIND_CLAIM_LINES = Object.freeze(/** @type {Readonly<Record<string, readonly string[]>>} */ ({
  'Mages govern, and their magic is their claim to rule.': ['magic'],
  'A senate of senior mages governs; the stronger the mage, the louder the voice.': ['magic'],
  'Wealthy merchants hold exclusive power; political office is effectively purchased through commercial success.': ['economy'],
  'Wealthy merchants hold exclusive power; office is effectively purchased through commercial success.': ['economy'],
  'The richest merchant houses of the metropolis sit as its senate, so the houses that control the trade also make the law.': ['economy'],
  'A senate of the wealthiest merchant houses governs; political influence is measured in coin, trade concessions, and debt.': ['economy'],
  'Military commanders hold direct political authority; civic life is subordinate to defence.': ['military'],
  'Senior clergy hold civic authority; religious law and civil law are functionally the same.': ['religious'],
  'Religious leadership governs directly; doctrine shapes law and policy.': ['religious'],
  'A consortium of guild masters holds power; policy is shaped by trade interests and inter-guild bargaining.': ['economy', 'crafts'],
  "A formal consortium of the metropolis's most powerful guild masters holds civic authority; membership in the consortium is itself a prize.": ['economy', 'crafts'],
  'The guilds govern together; the richer the guild, the more say it has.': ['economy', 'crafts'],
}));

/**
 * A power's description as the dossier prints it (D-1): its one-kind claim withheld where the governing power's ranked three
 * seat nobody of that kind; every other description, and every other power's, as written.
 * @param {unknown} settlement @param {{ isGoverning?: unknown } | null | undefined} faction
 * @param {unknown} text the description as the caller reads it (the card's `desc`, the slice's `description || desc`)
 * @returns {string}
 */
export function powerDescShownOf(settlement, faction, text) {
  const written = text && text === /** @type {{ desc?: unknown } | null | undefined} */ (faction)?.desc ? writtenFor(faction, 'desc') : undefined;
  return written ?? churchLineShown(armsUnderOccupiers(settlement, faction, heldLine(settlement, faction, powerDescClaimShown(settlement, faction, text))), /** @type {never} */ (settlement)); // SOUTH ASIAN BUILD 1, U1: the culture's words
}

/** The line as it holds of the power that stands there (`seat/ownLineHolds.js`); what a maker wrote stands. @param {unknown} settlement @param {unknown} faction @param {string} desc */
const heldLine = (settlement, faction, desc) => (isMakersWords(settlement, desc) || /** @type {{ _userEdits?: { desc?: unknown } } | null | undefined} */ (faction)?._userEdits?.desc ? desc : ownLineShown(settlement, faction, desc));

/** The lines of the power under arms that have it keep the order or take up arms, and each as occupiers leave it (ROUND 2, force, 4), in the words the guard's line and the house's card have. */
const ARMS_AT_WILL = Object.freeze(/** @type {Array<[RegExp, string]>} */ ([
  [/^(?:Well-funded )?(Town|City) watch; [^.]*\./, '$1 watch; it walks only the rounds the occupiers allow.'],
  [/^Able-bodied residents who take up arms; [^.]*\./, 'Able-bodied residents who take up arms only when the occupiers allow it.'],
  [/^No watch or patrol stands here; [^.]*\./, 'No watch or patrol stands here.'],
  [/^Small for a place of this size; it cannot enforce the law everywhere at once\./, 'Small for a place of this size.'],
]));
/** @param {unknown} settlement @param {unknown} faction @param {string} desc @returns {string} */
const armsUnderOccupiers = (settlement, faction, desc) => (typeof desc !== 'string' || !activeCrisisTypes(/** @type {object} */ (settlement)).includes('occupied') || isMakersWords(settlement, desc) || /** @type {{ _userEdits?: { desc?: unknown } } | null | undefined} */ (faction)?._userEdits?.desc
  ? desc : ARMS_AT_WILL.reduce((out, [was, is]) => out.replace(was, is), desc));

/** D-1's reading of the description, before its words are read in the town's culture. @param {unknown} settlement
 * @param {{ isGoverning?: unknown } | null | undefined} faction @param {unknown} text @returns {string} */
function powerDescClaimShown(settlement, faction, text) {
  const desc = typeof text === 'string' ? text.replace(PATROL_BEFORE, 'Able-bodied residents who take up arms;') : '';
  if (!desc || faction?.isGoverning !== true || isMakersWords(settlement, desc)) return desc;
  const line = kindClaimLineOf(desc);
  if (!line) return desc;
  const kinds = KIND_CLAIM_LINES[line];
  const name = nameOf(/** @type {import('../rulingPower.js').RulingFaction} */ (/** @type {unknown} */ (faction))); // the one reader of a power's name (rulingPower.js :: nameOf)
  const npcs = /** @type {{ npcs?: unknown }} */ (settlement || {}).npcs;
  const three = membersByRank(Array.isArray(npcs) ? npcs : [], name).filter((c) => [1, 2, 3].includes(Number(rankIn(c, name)))).slice(0, 3);
  if (!three.length || three.some((c) => ofClaimedKind(c, kinds))) return desc;
  return desc.slice(line.length).trim();
}

/**
 * D-1's table read for a description: the claim sentence it opens with, or null. ONE reading of the claim, shared by D-1's
 * withholding (powerDescShownOf) and D-4's rank deal (castPowers.js :: rankPowers), so the two can never disagree on which
 * line claims which kind.
 * @param {unknown} desc @returns {string | null}
 */
export function kindClaimLineOf(desc) {
  const text = typeof desc === 'string' ? desc : '';
  return Object.keys(KIND_CLAIM_LINES).find((l) => text.startsWith(l)) || null;
}
/** The kinds a description's claim names (D-1's table), or null. @param {unknown} desc @returns {readonly string[] | null} */
export function claimedKindsOf(desc) {
  const line = kindClaimLineOf(desc);
  return line ? KIND_CLAIM_LINES[line] : null;
}
/**
 * A card OF the claimed kind, read by its own `category` (D-1's reading: a librarian, whose house reads arcane by the house
 * table, is not a mage). @param {unknown} card @param {readonly string[] | null} kinds @returns {boolean}
 */
export function ofClaimedKind(card, kinds) {
  return !!kinds && kinds.includes(String(/** @type {{ category?: unknown }} */ (card || {}).category));
}
/** SLIPS: the power's line in a record born before 2026-12-25 calls a militia that cannot patrol every day an armed patrol; it prints in today's words. */
const PATROL_BEFORE = /^Armed patrol of able-bodied residents;/;
import { writtenFor } from '../display/writtenWords.js'; // SAMPLE WORDS: a text written for a power is printed as written
import { ownLineShown } from '../seat/ownLineHolds.js';
import { activeCrisisTypes } from '../facts/crisisKind.js'; // ROUND 2 (force, 4)
