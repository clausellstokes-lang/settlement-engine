/**
 * domain/display/npcInteriorityRead.js — INTERIORITY-LITE (DESIGN_VISION_WAVE V-24c).
 *
 * A PURE derived "disposition & wants" projection per named NPC, composed ENTIRELY from state
 * that already exists — goals and traits (player-safe), plus, for the DM, bonds,
 * grudges, and credibility drawn from the engine sidecar. It is a READ-MODEL, never new state:
 * the DM sees who wants what and how they are disposed; the engine stores NOTHING new. (This is
 * the ratified honest form of the old "inner lives" seed — a full inner-life simulation would
 * violate the world-only / simplicity boundary; this composes a display projection instead.)
 *
 * SECRETS-SEAM-SAFE: the DM-truth block (bonds / grudges / credibility / covert marks) is gated
 * behind `includeGroundTruth`. A non-DM audience receives ONLY the player-safe disposition &
 * wants — never a covert mark, a hidden bond, or a private grudge. Callers on a shared/gallery
 * surface pass includeGroundTruth=false (or omit it — it defaults to hidden, fail-closed).
 *
 * PRESENTATION ONLY. Pure; no store, no rng, no wall clock; ZERO persisted writes (it only
 * reads); inert-not-crash on absent/garbage inputs; every list codepoint-stable. Lazy display
 * leaf — byte-inert to the engine and its goldens.
 *
 * ── ⛔ LT39 car 5: THE LADDER LEDGER IS KEYED BY SETTLEMENT, AND THIS FILE DID NOT KNOW IT ─
 * `standingsOf` below used to read `ladder.npcs[nid]` — one level short. The engine's own
 * writer persists `spatialLedgers.npcLadder` as `{ [settlementId]: LadderRecord }`, and a
 * LadderRecord is `{ factions, npcs, contests?, seatTransitions? }`
 * (npcLadderKernel.appendNpcLadderSeatTransition and its PERSIST fold; every engine reader —
 * warSeatBooks `ladder[actorId].npcs[rulerId]`, treatySuccession `ladder[settlementId]`,
 * thirdPartyRansom, regenIdentityFold — walks that shape). So against a REAL world the DM
 * bonds/grudges block resolved nothing at all. Its unit test did not catch it because the
 * fixture had been written to the READER'S assumption rather than to the WRITER'S shape, which
 * is the assertion-that-cannot-fail family: the arm was green and the block was dead.
 *
 * The reader now walks the settlement records, and still accepts the flat `{ npcs: … }` shape so
 * the legacy fixture and any hand-made ledger keep resolving. NOTHING RENDERED DIFFERENTLY THE
 * DAY THIS LANDED: `npcComponents.jsx` calls `npcInteriority({ npc })` with no worldState and no
 * includeGroundTruth, so the whole DM block was unmounted anyway — the repair is what makes the
 * new trail below able to find anything, and it is recorded rather than slipped in.
 */

import { compareCodepoint } from '../deterministicSort.js';
import { getSpatialLedger, hasSpatialLedger } from '../spatial/distanceRead.js';
import { strongestBond, bondedPeersAbove } from '../worldPulse/npcLadderState.js';
import { npcCredibilityScoreOf, hasNpcCredibilityLedger } from '../worldPulse/npcCredibility.js';
import { wantOnPrices } from './wantOnPrices.js';
import { waresBroughtBy } from '../supply/goodsTownInputs.js';
import { houseWordsPrinted } from './printedNames.js';
import { allegianceOf, handlerNameableOf } from '../people/allegiance.js'; // ALLEGIANCE-CAR1: the hidden allegiance's one reader (J-1); FAITH-CURE D-3b: AR-28's belt
import { cardRowShown } from '../people/cardPlaceShown.js';
import { crisisOf } from '../facts/crisisKind.js'; import { lineUnderOccupiers } from '../people/linesOfVolunteers.js';

// ⛔ NO STANDING WORD FROM `influence` (PAGE-1 CARD, F4, 2026-11-20). "commanding", "established" and "marginal" were
// the stored `influence` band in words, and that band is a keyword misread at birth (npcGenerator.js:59-76; 88.6% of the
// chair's 300 towns' cards "marginal"). A person's standing is the record's fact: domain/display/cardStandingRead.js.

/** @param {unknown} v @returns {boolean} */
function nonEmpty(v) { return typeof v === 'string' && v.trim().length > 0; }

/** @param {unknown} v @returns {Record<string, unknown>} */
function asRecord(v) {
  return v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Record<string, unknown>} */ (v) : {};
}

/** @param {unknown} v @returns {number|null} */
function weekOrNull(v) {
  return Number.isFinite(v) ? Math.max(0, Math.floor(Number(v))) : null;
}

/**
 * THE LADDER RECORDS in a persisted ledger, in codepoint order of their settlement key.
 *
 * TWO SHAPES ARE ADMITTED, DELIBERATELY. The engine persists
 * `{ [settlementId]: { factions, npcs, contests?, seatTransitions? } }`; a hand-made or legacy
 * ledger may carry the record FLAT (`{ npcs: … }`) with no settlement key above it. A record is
 * recognised by carrying any of the record's own sub-keys, so neither shape has to be declared
 * by the caller.
 * @param {unknown} ledger
 * @returns {Array<Record<string, unknown>>}
 */
function ladderRecordsOf(ledger) {
  const root = asRecord(ledger);
  const isRecord = (/** @type {Record<string, unknown>} */ r) => (
    'npcs' in r || 'factions' in r || 'contests' in r || 'seatTransitions' in r
  );
  if (isRecord(root)) return [root];
  return Object.keys(root).sort(compareCodepoint).map((k) => asRecord(root[k])).filter(isRecord);
}

/** First non-empty string among the candidates (unwrapping a { short } goal object). Pure.
 *  @param {...unknown} vals @returns {string|null} */
function firstText(...vals) {
  for (const v of vals) {
    if (nonEmpty(v)) return /** @type {string} */ (v).trim();
    if (v && typeof v === 'object' && nonEmpty(/** @type {{ short?: unknown }} */ (v).short)) {
      return String(/** @type {{ short: unknown }} */ (v).short).trim();
    }
  }
  return null;
}

/** Dedupe (case-insensitive) while preserving first-seen order. @param {(string|null)[]} xs @returns {string[]} */
function dedupe(xs) {
  const seen = new Set();
  /** @type {string[]} */
  const out = [];
  for (const x of xs) {
    if (!nonEmpty(x)) continue;
    const k = /** @type {string} */ (x).toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(/** @type {string} */ (x));
  }
  return out;
}

/** A credibility band word from a signed score (0 = neutral). Pure. @param {number} score @returns {string} */
export function npcCredibilityWord(score) {
  const s = typeof score === 'number' && Number.isFinite(score) ? score : 0;
  if (s >= 4) return 'trusted';
  if (s <= -4) return 'doubted';
  return 'even';
}

/**
 * ⭐ THE NPC TRAIL (LT39 car 5) — "who this NPC betrayed", from the archive that already
 * holds the answer and had no reader outside the engine.
 *
 * npcStates carry NO history array at all (npcAgency.ensureNpcStates), which is exactly what
 * the roadmap means by "NPCs have a thinner trail". SO NO TRAIL IS MINTED HERE. What IS
 * persisted is the LADDER'S: `contests` (a head-to-head goal contest, with its opened week,
 * its resolved week, its outcome and the nid that lost) and `seatTransitions` (a real
 * governing-seat change, with its cause and its tick). Both were read by the engine alone
 * — treatySuccession walks seatTransitions and nothing walks contests — so a DM could never
 * see the dated record of a rivalry the simulation had been keeping all along.
 *
 * DATED AND SIDED. A contest row says which side this NPC stood on and, once resolved,
 * whether it lost; a seat row says whether the NPC took the seat or left it. An UNRESOLVED
 * contest is reported as still open rather than given an ending the record does not have.
 *
 * ⛔ NO LADDER KEY REACHES A READER. A ladder nid is the composite `<settlementId>:<npc id
 * or slug>`, which is an engine key, not a name. The caller may hand in `resolveNpcName` (the
 * settlement's own persisted `npcLadder` mirror already pairs npcId with name); when it
 * resolves nothing the sentence simply says "a rival" or "another" and the raw nid stays on
 * the row as `otherNid` for a surface that CAN resolve it. Printing the key was never an
 * option.
 *
 * Deterministic: oldest first by week, then by the row's own stable id. Pure; reads only.
 * @param {Array<Record<string, unknown>>} records  the ladder records (see ladderRecordsOf)
 * @param {string} nid
 * @param {(nid: string) => (string|null)} resolveNpcName
 * @returns {Array<{ week: number|null, kind: 'contest'|'seat', text: string, id: string, otherNid: string|null }>}
 */
function ladderTrailOf(records, nid, resolveNpcName) {
  const nameOf = (/** @type {unknown} */ other) => {
    if (!nonEmpty(other)) return null;
    const resolved = resolveNpcName(String(other));
    return nonEmpty(resolved) ? String(resolved).trim() : null;
  };
  /** @type {Array<{ week: number|null, kind: 'contest'|'seat', text: string, id: string, otherNid: string|null }>} */
  const rows = [];
  for (const record of records) {
    const contests = asRecord(record.contests);
    for (const key of Object.keys(contests).sort(compareCodepoint)) {
      const c = asRecord(contests[key]);
      const a = asRecord(c.a);
      const b = asRecord(c.b);
      const mine = String(a.nid) === nid ? a : String(b.nid) === nid ? b : null;
      if (!mine) continue;
      const rivalNid = mine === a ? b.nid : a.nid;
      const rivalName = nameOf(rivalNid);
      const opposed = c.kind === 'opposed';
      const resolved = weekOrNull(c.resolvedWeek);
      const lost = nonEmpty(c.loserNid) && String(c.loserNid) === nid;
      const id = nonEmpty(c.id) ? String(c.id) : key;
      const opening = opposed
        ? `Contested ${rivalName || 'a rival'}`
        : `Pushed the same end as ${rivalName || 'another'}`;
      const ending = resolved == null
        ? ', and it is not settled yet'
        : lost ? ', and lost' : ', and did not lose';
      rows.push({
        week: weekOrNull(c.openedWeek),
        kind: 'contest',
        id: `contest:${id}`,
        otherNid: nonEmpty(rivalNid) ? String(rivalNid) : null,
        text: `${opening}${ending}.`,
      });
    }
    const transitions = Array.isArray(record.seatTransitions) ? record.seatTransitions : [];
    for (const raw of transitions) {
      const t = asRecord(raw);
      const took = String(t.toRulerId) === nid;
      const left = String(t.fromRulerId) === nid;
      if (!took && !left) continue;
      const cause = nonEmpty(t.cause) ? String(t.cause).replace(/_/g, ' ') : 'a change nobody recorded a reason for';
      const other = took ? t.fromRulerId : t.toRulerId;
      const otherName = nameOf(other);
      const counterpart = otherName
        ? `${took ? 'from' : 'to'} ${otherName}`
        : nonEmpty(other)
          ? `${took ? 'from whoever held it before' : 'to whoever holds it now'}`
          : (took ? 'from a vacant seat' : 'and the seat stood empty');
      rows.push({
        week: weekOrNull(t.tick),
        kind: 'seat',
        id: `seat:${nonEmpty(t.id) ? String(t.id) : `${t.tick}:${t.cause}`}`,
        otherNid: nonEmpty(other) ? String(other) : null,
        text: `${took ? 'Took the governing seat' : 'Left the governing seat'} ${counterpart} (${cause}).`,
      });
    }
  }
  return rows.sort((x, y) => (x.week ?? -1) - (y.week ?? -1) || compareCodepoint(x.id, y.id));
}

/**
 * The DM-truth relational block for one NPC, read from the engine sidecar. Bonds/grudges/
 * credibility live in worldState.spatialLedgers (npcLadder / npcCredibility) — DM truth by
 * construction (the display mirror deliberately drops them). Returns null when there is no
 * sidecar or no record for `nid`. Pure; read-only.
 * @param {unknown} worldState @param {string} nid @param {number} tick
 * @param {(nid: string) => (string|null)} resolveNpcName
 * @returns {{ bonds: Array<{ nid: string, kind: string, sev: number }>, grudges: Array<{ nid: string, kind: string, sev: number }>, credibility: { score: number, band: string } | null, trail?: Array<{ week: number|null, kind: 'contest'|'seat', text: string, id: string, otherNid: string|null }> } | null}
 */
function relationalGroundTruth(worldState, nid, tick, resolveNpcName) {
  if (!nid) return null;
  const ws = /** @type {Record<string, unknown>} */ (worldState);
  /** @type {Array<{ nid: string, kind: string, sev: number }>} */
  let bonds = [];
  /** @type {Array<{ nid: string, kind: string, sev: number }>} */
  let grudges = [];
  /** @type {Array<{ week: number|null, kind: 'contest'|'seat', text: string, id: string, otherNid: string|null }>} */
  let trail = [];
  if (hasSpatialLedger(ws, 'npcLadder')) {
    const records = ladderRecordsOf(getSpatialLedger(ws, 'npcLadder'));
    const st = /** @type {import('../worldPulse/npcLadderKernel.js').LadderStanding|null} */ (
      records.map((r) => asRecord(r.npcs)[nid]).find(Boolean) || null);
    trail = ladderTrailOf(records, nid, resolveNpcName);
    if (st) {
      const strongest = strongestBond(st);
      // The full bonded set (strongest-first); strongestBond is the headline, kept in the list.
      bonds = bondedPeersAbove(st, 0);
      if (strongest && !bonds.length) bonds = [strongest];
      const g = /** @type {Record<string, { sev?: number, kind?: string }>} */ (/** @type {{ grudges?: unknown }} */ (st).grudges || {});
      grudges = Object.keys(g).sort(compareCodepoint).map((to) => ({
        nid: to, kind: typeof g[to]?.kind === 'string' ? String(g[to].kind) : 'grudge',
        sev: typeof g[to]?.sev === 'number' && Number.isFinite(g[to].sev) ? Number(g[to].sev) : 0,
      }));
    }
  }
  /** @type {{ score: number, band: string } | null} */
  let credibility = null;
  if (hasNpcCredibilityLedger(ws)) {
    const score = npcCredibilityScoreOf(ws, nid, Number(tick) || 0);
    if (typeof score === 'number' && Number.isFinite(score) && score !== 0) {
      credibility = { score, band: npcCredibilityWord(score) };
    }
  }
  if (!bonds.length && !grudges.length && !credibility && !trail.length) return null;
  return { bonds, grudges, credibility, ...(trail.length ? { trail } : {}) };
}

/**
 * The "disposition & wants" projection for ONE named NPC. Player-safe by default; the DM-truth
 * block is added only when includeGroundTruth is true (secrets-seam-safe). Returns null when the
 * NPC yields nothing to show. Pure; read-only; inert on garbage.
 * @param {Object} args
 * @param {Record<string, unknown>} args.npc  the display NPC object
 * @param {unknown} [args.worldState]  the engine sidecar source (DM-truth bonds/grudges/credibility)
 * @param {string} [args.nid]  the NPC's ladder id (needed for the sidecar reads)
 * @param {number} [args.tick]  current tick (credibility decay)
 * @param {boolean} [args.includeGroundTruth]  DM view ⇒ true (covert + relational truth)
 * @param {(nid: string) => (string|null)} [args.resolveNpcName]  ladder nid → a person's NAME, so
 *   the trail never prints an engine key; unresolved ⇒ the sentence names nobody
 * @returns {{ present: boolean, wants: string[], disposition: string[], groundTruth?: Record<string, unknown> } | null}
 */
export function npcInteriority({
  npc, worldState, nid, tick = 0, includeGroundTruth = false, resolveNpcName = () => null,
} = /** @type {never} */ ({})) {
  const n = npc && typeof npc === 'object' ? /** @type {Record<string, unknown>} */ (npc) : null;
  if (!n) return null;
  const p = /** @type {Record<string, unknown>} */ (n.personality && typeof n.personality === 'object' && !Array.isArray(n.personality) ? n.personality : {});

  // WANTS (player-safe): the NPC's visible ambition — its goal, ambition, and ideal.
  const wants = dedupe([
    firstText(n.goal, n.goals),
    firstText(p.ambition, p.ambitions, n.ambition, n.ambitions),
    firstText(p.ideal, p.ideals, n.ideal, n.ideals),
  ]);

  // DISPOSITION (player-safe): the NPC's visible stance — temperament, loyalty, fear. No standing word rides here or
  // anywhere in this read-model (PAGE-1 CARD, F4): the card's Standing row is cardStandingRead.js's fact.
  const disposition = dedupe([
    firstText(p.dominant, n.temperament),
    firstText(n.loyalty, n.loyalties),
    firstText(n.fear, n.fears),
  ]);

  /** @type {{ present: boolean, wants: string[], disposition: string[], groundTruth?: Record<string, unknown> }} */
  const out = { present: wants.length > 0 || disposition.length > 0, wants, disposition };

  if (includeGroundTruth) {
    // COVERT / DM-only marks (never surfaced to a non-DM audience): the compromise stance + the
    // gm secret, plus the relational truth (bonds / grudges / credibility) from the sidecar.
    const compromised = allegianceOf(n) ? 'compromised' : (n.ousted ? 'exposed' : null); // ALLEGIANCE-CAR1: the hidden allegiance (allegianceOf)
    const secretRaw = typeof n.secret === 'string' ? n.secret : firstText(/** @type {{ what?: unknown }} */ (n.secret || {}).what);
    const relational = relationalGroundTruth(worldState, String(nid || ''), tick, resolveNpcName);
    /** @type {Record<string, unknown>} */
    const gt = {};
    if (compromised) gt.compromised = compromised;
    if (nonEmpty(secretRaw)) gt.secret = /** @type {string} */ (secretRaw).trim();
    if (relational) Object.assign(gt, relational);
    if (Object.keys(gt).length) { out.groundTruth = gt; out.present = true; }
  }

  return out.present ? out : null;
}

/**
 * FAITH-CURE D-3b (the fifteenth chair's ruling of 2026-12-05 on D-3; vetoable by the owner): A SAVED TOWN'S GOAL LINE OF A
 * CROSSED PAIR IS WITHHELD WHERE AR-28'S BELT WITHHOLDS THE PAIR. A town saved before D-2 can hold an agent whose stored
 * handler leads or sits in another independent criminal power (allegiance.js :: handlerNameableOf, the belt's own test,
 * read here: no second copy of the rule). The ALLEGIANCE goal lines of that pair restate the handling as a network claim
 * ("Keep Daksha Nair paid well enough to stay loyal to the Thieves' Guild.", said by the Black Circle's leader), so each
 * half (short or long) of the pair's own lines is withheld: on the agent's card the line that names the crossed handler,
 * and on the handler's card the line that names that agent (read by the names the lines print). The other half stands; the tie is left; no prose
 * is rewritten; the record is untouched. A town born after D-2 holds no such pair, so the reader hands every card back
 * as it is (the same object). Every print site of a person's goal reads the person through this one function.
 * A CHANGE OF THE SETTLEMENT KEEPS ITS PEOPLE as they are stored, so a want to buy a good "while the price is still fair" is
 * said over here on the prices of the day, as the forge says it at a birth (wantOnPrices.js).
 * @template T
 * @param {unknown} settlement @param {T} npc
 * @returns {T} the card itself, or a copy whose crossed goal halves read '', or whose want is said on the prices
 */
export function npcGoalShownOf(settlement, npc) {
  const card = /** @type {Record<string, unknown> | null} */ (npc && typeof npc === 'object' ? npc : null);
  const goal = card && card.goal && typeof card.goal === 'object' ? /** @type {Record<string, unknown>} */ (card.goal) : null;
  if (!goal) return npc;
  const withheld = crossedGoalHalvesOf(settlement).get(String(card?.id ?? ''));
  const short = houseWordsPrinted(wantOnPrices(/** @type {string} */ (asOccupiersLeaveIt(card, ['goal.short', 'goal'], cardRowShown(card, settlement).want, settlement)), settlement)); // with the place and the limit of the same row
  const long = houseWordsPrinted(wantOnPrices(goal.long, settlement));
  if (!withheld?.size && short === goal.short && long === goal.long) return npc;
  /** @type {Record<string, unknown>} */
  const shown = { ...goal, short, ...(long === goal.long ? {} : { long }) };
  for (const k of withheld ?? []) shown[k] = '';
  return /** @type {T} */ ({ ...card, goal: shown });
}

/** The constraints that name a good which must be bought in, and the half of a position that does (data/npcStructureVariants.js); beside today's words the older ones, which a saved settlement still holds. */
const BUYS_IN = /^Must (?:still )?buy in (.+?)(?:(?:, and that comes first,)? before any repair or relief|(?: like everyone else,)? at prices set somewhere else)\.$/;
const HOLDS_AND_BUYS_IN = /(?:(?<=^Holds the seat while money is short),? and (.+?)) must still be bought in(?: at whatever it costs)?\./;
/** Whether a line of the imports still brings what a sentence names. @param {string} good @param {unknown} settlement */
function comesIn(good, settlement) {
  const imports = asRecord(asRecord(settlement).economicState).primaryImports;
  if (!Array.isArray(imports)) return true;
  const plain = (/** @type {unknown} */ v) => String(v ?? '').replace(/\s*\([^)]*\)/g, '').trim().toLowerCase();
  const wares = waresBroughtBy(good);
  return imports.some((label) => plain(label) === plain(good) || waresBroughtBy(String(label)).some((w) => wares.includes(w)));
}

/** What a place is said to live on, and the words of the income lines that are of it where they are not its own. */
const LIVES_ON = /\bin a place that lives on what it gets for its (.+?)(?=\.$)/;
const INCOME_WORDS = Object.freeze(/** @type {Record<string, string>} */ ({ grain: 'harvest', flour: 'harvest', bread: 'harvest', fish: 'maritime', cloth: 'textile', wool: 'textile', timber: 'wood', stone: 'quarry', ale: 'brew', gold: 'metal', silver: 'metal', tools: 'metal', weapons: 'metal', herbs: 'apothecary', remedies: 'apothecary', potions: 'alchemy' }));
/** A place lives on a good where the first line of its income is of that good, and elsewhere it sells it (round 2 of 2026-12-25, again-place.md class 7). @param {string} line @param {unknown} settlement */
function livesOnOrSells(line, settlement) {
  const good = LIVES_ON.exec(line)?.[1];
  const incomes = good ? asRecord(asRecord(settlement).economicState).incomeSources : null;
  if (!good || !Array.isArray(incomes) || !incomes.length) return line;
  const first = String(asRecord([...incomes].sort((a, b) => (Number(asRecord(b).percentage) || 0) - (Number(asRecord(a).percentage) || 0))[0]).source ?? '').toLowerCase();
  const leads = good.toLowerCase().split(/[^a-z]+/).some((word) => word.length > 2 && (first.includes(word) || (Object.hasOwn(INCOME_WORDS, word) && first.includes(INCOME_WORDS[word]))));
  return leads ? line : line.replace(LIVES_ON, 'in a place that sells $1');
}

/**
 * A person's position and constraint on the imports of the day: people stay as they are stored, and once nothing brings a good in any more no card says
 * that it must be bought in. The constraint goes; of the position the half that names the good.
 * The position is read beside the rest of the record as well (`people/cardPlaceShown.js`), and the constraint with it: a settlement saved before holds places that its powers or its ties deny.
 * @template T @param {unknown} settlement @param {T} npc @returns {T} the card itself where nothing is left out
 */
export function npcOnImportsOf(settlement, npc) {
  const card = /** @type {Record<string, unknown> | null} */ (npc && typeof npc === 'object' ? npc : null);
  const stored = card?.structuralPosition;
  const row = cardRowShown(card, settlement);
  const place = /** @type {string} */ (asOccupiersLeaveIt(card, ['structuralPosition'], row.place, settlement));
  const constraint = asOccupiersLeaveIt(card, ['activeConstraint'], row.limit, settlement);
  const position = typeof stored === 'string' ? livesOnOrSells(place, settlement) : stored;
  const half = typeof position === 'string' ? HOLDS_AND_BUYS_IN.exec(position) : null;
  const whole = typeof constraint === 'string' ? BUYS_IN.exec(constraint) : null;
  /** @type {Record<string, unknown>} */
  const over = {};
  if (position !== stored) over.structuralPosition = position;
  if (constraint !== card?.activeConstraint) over.activeConstraint = constraint;
  if (half && !comesIn(half[1], settlement)) over.structuralPosition = String(position).replace(HOLDS_AND_BUYS_IN, '.');
  if (whole && !comesIn(whole[1], settlement)) over.activeConstraint = '';
  // ROUND 2 (force, 4): the traitor's stake in a siege names defenders, whom an occupied place has not
  const secret = /** @type {{ stakes?: unknown } | null | undefined} */ (card?.secret);
  if (typeof secret?.stakes === 'string' && DEFENDERS_KILL.test(secret.stakes) && crisisOf(asRecord(settlement)).has('occupied') && !Object.hasOwn(asRecord(card?._userEdits), 'secret.stakes')) over.secret = { ...secret, stakes: secret.stakes.replace(DEFENDERS_KILL, 'they would be killed on the spot if it were known') };
  return Object.keys(over).length ? /** @type {T} */ ({ ...card, ...over }) : npc;
}
/** A line of the card as occupiers leave it (ROUND 2, force, 4), asked for the page alone: the birth writes the row without it. What a maker wrote stays. @param {Record<string, unknown> | null} card @param {string[]} fields @param {unknown} line @param {unknown} settlement @returns {unknown} */
const asOccupiersLeaveIt = (card, fields, line, settlement) => (fields.some((k) => Object.hasOwn(asRecord(card?._userEdits), k)) ? line : lineUnderOccupiers(line, settlement));
const DEFENDERS_KILL = /\bthe defenders would kill them on the spot if they knew\b/;

/** @type {WeakMap<object, Map<string, Set<'short' | 'long'>>>} */
const CROSSED_GOALS = new WeakMap();
/** A card as the crossed-pair read sees it: its id, its name and its goal's two printed halves. @typedef {{ id?: unknown, name?: unknown, goal?: Record<string, unknown> | null }} GoalCard */
/**
 * Per card id, the goal halves of a crossed pair (D-3b), computed once per settlement object.
 * @param {unknown} settlement @returns {Map<string, Set<'short' | 'long'>>}
 */
function crossedGoalHalvesOf(settlement) {
  if (!settlement || typeof settlement !== 'object') return new Map();
  const memo = CROSSED_GOALS.get(settlement);
  if (memo) return memo;
  /** @type {Map<string, Set<'short' | 'long'>>} */
  const out = new Map();
  const listed = /** @type {{ npcs?: unknown }} */ (settlement).npcs;
  const npcs = /** @type {GoalCard[]} */ (Array.isArray(listed) ? listed : []);
  const byId = new Map(npcs.filter((c) => c && c.id != null).map((c) => [String(c.id), c]));
  const nameable = handlerNameableOf(settlement);
  const mark = (/** @type {string} */ id, /** @type {'short' | 'long'} */ k) => { if (!out.has(id)) out.set(id, new Set()); /** @type {Set<'short' | 'long'>} */ (out.get(id)).add(k); };
  for (const agent of npcs) {
    const a = allegianceOf(agent);
    const handler = a?.handler ? byId.get(a.handler) : null;
    if (!a || !handler || nameable(a.power || a.house, handler)) continue;
    const agentId = String(agent.id), handlerId = String(handler.id);
    for (const k of /** @type {const} */ (['short', 'long'])) {
      // the agent's line that names its crossed handler, and the handler's line that names that agent: the pair's own
      // ALLEGIANCE lines (the serve/escape lines that name only the agent's power or front are true of its allegiance and
      // stand). Read by the names the lines print, so no field of the goal's intent is read here.
      if (String(agent.goal?.[k] || '').includes(String(handler.name || '\u0000'))) mark(agentId, k);
      if (String(handler.goal?.[k] || '').includes(String(agent.name || '\u0000'))) mark(handlerId, k);
    }
  }
  CROSSED_GOALS.set(settlement, out);
  return out;
}
