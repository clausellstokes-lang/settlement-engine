/**
 * people/allegiance.js — THE HIDDEN ALLEGIANCE: corruption as a card's secret loyalty to the town's
 * criminal powers, with ONE handler each (the allegiance train, car 1, ALLEGIANCE-CAR1, 2026-11-08;
 * the design docs/allegiance/ALLEGIANCE_DESIGN_2026-11-08.md §1.2–§1.5, §2 A2 / A4, §3.1; the
 * chair's rulings J-1 to J-10 in docs/allegiance/ALLEGIANCE_RULINGS_2026-11-08.md).
 *
 * THE OWNER (2026-11-08, verbatim): "this new structure also replaces the compromised tag as it
 * relates to criminals. Instead of saying compromised. An NPC simply has an allegiance to the
 * thieves guild … only certain personality types that are not already in a criminal institution
 * can become compromised. Keep that but now randomly (scaling to criminal slider and activity and
 * organized crime etc), randomly choose amongst the NPC and/or legitimate business to have this
 * hidden allegiance rather than a compromised tag." The governing principle: "plausibility with
 * confidence, not predictability" — a weighted roll, invariants as checks, a receipt per outcome.
 *
 * ONE FIELD, ONE READER (J-1). A card born with a hidden allegiance carries
 *   allegiance: { power, house, vector, via, handler, share, veiled: true, covert: true }
 * and a clean card carries none. `allegianceOf` is the ONE reader; `hiddenMembershipOf` its
 * membership-shaped view for the readers that loop memberships. `power` is set whenever the town
 * holds a criminal power (J-1's condition), so the guild's push (car 2) and patronage (car 3) read it.
 *
 * THE ROLL (A2, `dealAllegiances`), at the coherence seam between the memberships' landing and the
 * rank deal (generators/people/castPowers.js :: landMemberships → here → rankPowers), each card on its
 * own keyed fork `people-allegiance::<card id>` (removing a card never moves another's roll, I-13):
 *   gate (§1.3, I-4) — a corruptible flaw (corruption.js :: npcCorruptibleFlaw), NOT a criminal face
 *     (a crim-house face, or a criminal power's minted face: an OPEN member, the handler pool, J-3), and
 *     a criminal house WITH A FACE on the roster (J-4: no crim house on the roster, no allegiance);
 *   chance — corruption.js :: spawnCorruptionChance(climate, organizedCrime × ALLEGIANCE_TUNING.organizedCrime)
 *     (the organized-crime term added inside the clamp, J-5);
 *   the house — a roster criminal house drawn on the card's fork (today's pick, uniform);
 *   the vector — corruptionVectorForFlaw, unchanged (fanaticism stays the simulation's, J-6);
 *   `via` — draw-free from the card's own house (§1.4): office · front · retainer;
 *   the goal rewrite the retired corruptionPass did is KEPT verbatim until car 4 replaces it: its table is here
 *   (CORRUPT_SHORT_GOAL), its draw-free application at the seam (narrativeGenerator.js :: enrichNpcCoherence), so this
 *   domain module imports nothing from src/generators (tests/build/domainGeneratorsBoundary.test.js).
 *
 * THE HANDLERS (A4, `assignHandlers`), after the rank deal, DRAW-FREE (J-10), so a save's migration
 * and a birth pick the same handler: agents by standing (best rank, importance, roster order) dealt
 * in order to handlers (the criminal power's second, third, other members, then the crim-house faces
 * by house weight, the boss last and only when no one else can); the deal goes round the pool (J-10 amended).
 *
 * Pure apart from the keyed draws; no clock, no Math.random.
 */
import {
  corruptionVectorForFlaw, isCriminalInstitution, npcCorruptibleFlaw,
  readCorruptionClimate, spawnCorruptionChance,
} from '../corruption.js';
import { backingRowFor } from '../../data/institutionBacking.js';
import { familyOfInstitution, frontClassOfInstitution } from '../../data/institutionalCatalog.js';
import { governingFactionOf, nameOf } from '../rulingPower.js';
import { membershipsOf } from './membership.js';
import { seatPowerStandsApart } from '../seat/seatRead.js';

/** @typedef {Record<string, unknown>} Rec */
/**
 * @typedef {'greed' | 'hunger_for_status' | 'fear' | 'forbidden_patron' | 'fanaticism'} AllegianceVector
 * @typedef {'office' | 'front' | 'retainer'} AllegianceVia
 * @typedef {{ power: string | null, house: string, vector: AllegianceVector, via: AllegianceVia,
 *   handler: string | null, share: number, veiled: true, covert: true }} Allegiance
 */

/** The keyed fork family the allegiance roll draws under (declared in the fork census). */
export const ALLEGIANCE_FORK_LABEL = 'people-allegiance';

/**
 * THE DIALS of the hidden allegiance (§3.1; a DRAFT row in tests/lint/.tuning-register.json until
 * the owner signs the estate). Units: organizedCrime probability · organizedFull points ·
 * powerBonus fraction01 · share share · frontWeight multiplier.
 */
export const ALLEGIANCE_TUNING = Object.freeze({
  /** organized crime's weight on the birth chance, added inside the spawn clamp (J-5); 0.10 → 0.05 by
   *  ALLEGIANCE-CAR3's measured band (towns with no criminal power within ±3 points of the base, §5) */
  organizedCrime: 0.05,
  /** the summed criminal-house backing weight at which organized crime reads 1 */
  organizedFull: 8,
  /** organized crime's step when an independent criminal power stands */
  powerBonus: 0.25,
  /** the allegiance's weight for patronage and the push (outside the open shares' sum) */
  share: 0.15,
  /** a PRIME front's roll weight — RESERVED (J-8): 1 does not weight car 1's roll */
  frontWeight: 1,
  /** a weight-0 criminal house's backing weight in the organized-crime sum (the design's "0 → 0.5") */
  weightZeroHouse: 0.5,
  /** the boss joins the handlers' round only when every other handler would otherwise carry more than this
   *  many agents (J-10's boss-last, its fallback sense; the chair's ruling of 2026-11-08, ALLEGIANCE-CAR3) */
  bossJoinsAbove: 4,
});

export const ALLEGIANCE_VECTORS = Object.freeze(['greed', 'hunger_for_status', 'fear', 'forbidden_patron', 'fanaticism']);
export const ALLEGIANCE_VIAS = Object.freeze(['office', 'front', 'retainer']);
/** The shelves whose houses are OFFICES: an office is corrupted, not used as a front (§1.4). */
export const OFFICE_SHELVES = Object.freeze(['Government', 'Defense', 'Religious', 'Magic', 'Infrastructure']);

/**
 * The compromised short goal by vector — MOVED VERBATIM from the retired steps/corruptionPass.js
 * (`CORRUPT_SHORT_GOAL`), kept until car 4's goal families replace it (the brief §4.4).
 */
export const CORRUPT_SHORT_GOAL = Object.freeze({
  greed: 'Skim what passes through their hands and call it a fee.',
  hunger_for_status: 'Trade quiet favours upward, buying a seat above their station.',
  fear: 'Stay useful to the wrong people so they stay breathing.',
  forbidden_patron: 'Answer, in secret, to a patron no one is meant to know.',
  fanaticism: 'Bend every rule for the cause, and call it devotion.',
});

const IMPORTANCE_ORDER = Object.freeze(['pillar', 'key', 'notable', 'minor']);

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v : '');
/** @param {unknown} v @returns {unknown[]} */
const arr = (v) => (Array.isArray(v) ? v : []);
/** @param {number} x @returns {number} */
const n01 = (x) => (Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : 0);

/**
 * THE ONE READER (J-1): the card's hidden allegiance, or null — for a card born clean, a card with no
 * `allegiance`, or a malformed record (no house, or a vector or `via` outside the vocabulary).
 * @param {unknown} card @returns {Allegiance | null}
 */
export function allegianceOf(card) {
  const a = rec(rec(card).allegiance);
  const house = str(a.house);
  const vector = str(a.vector);
  // a DM's foreign leash (IMPOSE_CORRUPTION's beneficiary, W-DOCTRINE-3b §6) names no local house
  const leashed = !!a.leash && typeof a.leash === 'object';
  if ((!house && !leashed) || !ALLEGIANCE_VECTORS.includes(vector)) return null;
  const via = str(a.via);
  return /** @type {Allegiance} */ ({
    ...a,
    power: str(a.power) || null,
    house,
    vector,
    via: ALLEGIANCE_VIAS.includes(via) ? via : 'retainer',
    handler: a.handler == null ? null : String(a.handler),
    share: typeof a.share === 'number' && Number.isFinite(a.share) ? a.share : ALLEGIANCE_TUNING.share,
    veiled: true,
    covert: true,
  });
}

/**
 * The allegiance as a membership-shaped row, so patronage and the push read memberships and the
 * allegiance through one loop: `{ power, rank: null, share, hidden: true }`, or null when the card
 * holds no allegiance or its allegiance names no power.
 * @param {unknown} card @returns {{ power: string, rank: null, share: number, hidden: true } | null}
 */
export function hiddenMembershipOf(card) {
  const a = allegianceOf(card);
  if (!a || !a.power) return null;
  return { power: a.power, rank: null, share: a.share, hidden: true };
}

/**
 * A power that is criminal: `category === 'criminal'`, or a name containing "thie" — the test
 * `factionDynamics.js :: computeCriminalCaptureState` uses (the design §0's definition).
 * @param {unknown} power @returns {boolean}
 */
export function isCriminalPower(power) {
  const p = rec(power);
  return str(p.category).toLowerCase() === 'criminal' || /thie/i.test(nameOf(p) || '');
}

/** @param {unknown} settlement @returns {Rec[]} */
const institutionsOf = (settlement) => arr(rec(settlement).institutions).map(rec);
/** @param {unknown} settlement @returns {Rec[]} */
const powersOf = (settlement) => arr(rec(rec(settlement).powerStructure).factions).map(rec);

/** The roster's criminal houses, in roster order. @param {unknown} settlement @returns {Rec[]} */
export function criminalHousesOf(settlement) {
  return institutionsOf(settlement).filter((inst) => isCriminalInstitution(/** @type {import('../settlement.schema.js').SimInstitution} */ (inst)));
}

/**
 * The town's criminal powers, the INDEPENDENT ones (not governing) first, each group by strength
 * descending then roster order.
 * @param {unknown} settlement @returns {Rec[]}
 */
export function criminalPowersOf(settlement) {
  const governing = nameOf(governingFactionOf(/** @type {import('../rulingPower.js').RulingPowerSettlement} */ (/** @type {unknown} */ (settlement))));
  return powersOf(settlement)
    .map((p, at) => ({ p, at }))
    .filter(({ p }) => isCriminalPower(p))
    .sort((x, y) => (Number(nameOf(x.p) === governing) - Number(nameOf(y.p) === governing))
      || (Number(y.p.power) || 0) - (Number(x.p.power) || 0) || (x.at - y.at))
    .map(({ p }) => p);
}

/**
 * FAITH-CURE AR-28 (the fifteenth chair's ruling of 2026-12-05, 01:20 UTC; vetoable by the owner): A HANDLER IS NOT NAMED WHERE
 * THAT PERSON LEADS OR SITS IN ANOTHER (INDEPENDENT) CRIMINAL POWER OF THE TOWN. The birth deal (`allegiance.js :: handlerPoolOf`, its
 * crim-house-face tail) can hand one network's agents to a face who heads or sits in a rival network ("Uaxachuitz: The Black
 * Circle · handled by Luchtan Coh", the Thieves' Guild's own leader); the record keeps that handler, untouched in this
 * release. Every DM line that prints a handler reads it through this ONE reader: the DM view's ruling three ("through"),
 * its "who answers to whom" tree ("handled by") and its fronts ("handled by"), and the person card's DM line ("through").
 * The test reads the record only (the handler's memberships against the town's criminal powers); no words are added.
 * Pure, draw-free. Here, beside the allegiance's other readers, so every print site (patronage.js's DM view, the person card) reads
 * it from the module it already imports. Since D-2 the birth deal (assignHandlers) admits by the same test; this reader
 * stays the belt for a town saved before it.
 * @param {unknown} settlement
 * @returns {(guild: unknown, handler: unknown) => boolean} true where the handler may be named for an allegiance to `guild`
 */
export function handlerNameableOf(settlement) {
  // the town's INDEPENDENT criminal powers: a criminal governing power is not a rival network (the ruled counts, 9 and 46
  // towns, are exactly these; a handler who sits in their own network and in a criminal seat is named, as before)
  const governing = nameOf(governingFactionOf(/** @type {import('../rulingPower.js').RulingPowerSettlement} */ (/** @type {unknown} */ (settlement))));
  // a criminal power that holds the seat by its own weight is a network of its own; an old council that was bought is not
  const seatIsOwn = seatPowerStandsApart(settlement);
  const criminal = new Set(criminalPowersOf(settlement).map((p) => nameOf(p)).filter((n) => n && (seatIsOwn || n !== governing)));
  return (guild, handler) => !membershipsOf(handler).some((m) => m.power && m.power !== guild && criminal.has(m.power));
}

/**
 * ORGANIZED CRIME (J-5): organization, not volume — the summed backing weight of the roster's criminal
 * houses (institutionBacking.js :: backingRowFor(name).weight, a weight-0 house 0.5) over
 * `organizedFull`, plus `powerBonus` when an independent criminal power stands, clamped to [0, 1].
 * Draw-free.
 * @param {unknown} settlement @returns {number}
 */
export function organizedCrimeOf(settlement) {
  const T = ALLEGIANCE_TUNING;
  const weights = criminalHousesOf(settlement).map((inst) => {
    const row = backingRowFor(str(inst.name));
    const w = row && typeof row.weight === 'number' ? row.weight : 1;
    return w === 0 ? T.weightZeroHouse : w;
  });
  const sum = weights.reduce((s, w) => s + w, 0);
  const governing = nameOf(governingFactionOf(/** @type {import('../rulingPower.js').RulingPowerSettlement} */ (/** @type {unknown} */ (settlement))));
  const independent = criminalPowersOf(settlement).some((p) => seatPowerStandsApart(settlement) || nameOf(p) !== governing);
  return n01(n01(sum / T.organizedFull) + (independent ? T.powerBonus : 0));
}

/** @param {Rec[]} houses @returns {Map<string, Rec>} */
const byName = (houses) => new Map(houses.map((h) => [str(h.name), h]));

/**
 * A CRIMINAL FACE: an OPEN member of the underworld — the face of a roster criminal house, or a
 * criminal power's minted face. Never an agent (J-3); the handler pool.
 * @param {unknown} card @param {Map<string, Rec>} crimHouses @param {Set<string>} crimPowers
 * @returns {boolean}
 */
export function isCriminalFace(card, crimHouses, crimPowers) {
  const inst = rec(rec(card).institution);
  if (inst.kind === 'house') return crimHouses.has(str(inst.key));
  if (inst.kind === 'power') return crimPowers.has(str(inst.key));
  return false;
}

/**
 * `via` (§1.4), draw-free from the card's own house: OFFICE for a house on an office shelf, the seat
 * or a minted face; FRONT for a front-capable family (the catalog's `front` mark, J-7); RETAINER else.
 * @param {unknown} card @param {Map<string, Rec>} houseByName @returns {AllegianceVia}
 */
export function viaOf(card, houseByName) {
  const inst = rec(rec(card).institution);
  if (inst.kind !== 'house') return 'office';
  const house = houseByName.get(str(inst.key)) || { name: str(inst.key) };
  const family = familyOfInstitution(house);
  if (family && OFFICE_SHELVES.includes(family.shelf)) return 'office';
  if (frontClassOfInstitution(house)) return 'front';
  return 'retainer';
}

/**
 * The receipts the deal leaves for the record's trace, keyed by the settlement object the seam ran
 * over; the assembly step records them through `recordTrace` (its deterministic clock) and takes them.
 * @type {WeakMap<object, Rec[]>}
 */
const RECEIPTS = new WeakMap();

/**
 * Take (and forget) the allegiance receipts the seam left for `settlement`.
 * @param {unknown} settlement @returns {Rec[]}
 */
export function takeAllegianceReceipts(settlement) {
  if (!settlement || typeof settlement !== 'object') return [];
  const out = RECEIPTS.get(settlement) || [];
  RECEIPTS.delete(settlement);
  return out;
}

/**
 * The draw surface the deal reads from the seam's stream (a kernel PRNG): a keyed child, a chance, a pick.
 * @typedef {{ fork: (label: string) => DealStream, chance: (p: number) => boolean, pick: (xs: string[]) => unknown }} DealStream
 */

/** How a secret begins that says the criminals pay its holder. */
const PAYROLL_SECRET = /^On the payroll of the (?:thieves|criminal|local underworld)/;

/** Whether a card's own secret says the criminals pay it. @param {unknown} card @returns {boolean} */
const onCriminalPayroll = (card) => PAYROLL_SECRET.test(str(rec(rec(card).secret).what));

/**
 * WHOEVER THE CRIMINALS PAY IS THEIR AGENT, so where a criminal house with a face stands the payroll secret goes from a card that
 * cannot be one: no flaw that can be bought, or an open place among the criminals already. Where no such house stands nothing is
 * refused. @param {Rec} settlement @param {Rec[]} cards @returns {(card: Rec) => boolean} true for a card whose secret must go
 */
export function payrollMisfitOf(settlement, cards) {
  const houses = byName(criminalHousesOf(settlement));
  if (!cards.some((card) => rec(rec(card).institution).kind === 'house' && houses.has(str(rec(rec(card).institution).key)))) return () => false;
  const powers = new Set(criminalPowersOf(settlement).map((p) => nameOf(p)).filter(Boolean));
  const openlyTheirs = (/** @type {Rec} */ card) => isCriminalFace(card, houses, powers) || membershipsOf(card).some((m) => powers.has(m.power));
  return (card) => onCriminalPayroll(card) && (!npcCorruptibleFlaw(/** @type {any} */ (card)) || openlyTheirs(card));
}

/**
 * A2 — THE DEAL. Writes `allegiance` (no handler yet) onto the cards the roll turns (the seam rewrites
 * their short goal from CORRUPT_SHORT_GOAL, as the retired pass did), and returns the receipts' working rows (completed by
 * `assignHandlers`). A card already holding a well-formed allegiance (a held DM card) keeps it and
 * draws nothing. Mutates the cards in place.
 *
 * @param {Rec} settlement the settlement-shaped object at the coherence seam
 * @param {Rec[]} cards the cast, memberships landed (rank null)
 * @param {DealStream | null} rng the seam's stream; null deals nothing
 * @returns {Array<{ card: Rec, flaw: string, p: number, organized: number, climate: Rec }>}
 */
export function dealAllegiances(settlement, cards, rng) {
  /** @type {Array<{ card: Rec, flaw: string, p: number, organized: number, climate: Rec }>} */
  const dealt = [];
  if (!rng || typeof rng.fork !== 'function' || !Array.isArray(cards) || !cards.length) return dealt;
  const crimHouses = criminalHousesOf(settlement);
  const crimHouseNames = new Map(crimHouses.map((h) => [str(h.name), h]));
  const crimPowerNames = new Set(criminalPowersOf(settlement).map((p) => nameOf(p)).filter(Boolean));
  // J-4 (and I-2's precondition): a criminal house WITH A FACE stands on the roster, so every agent has
  // a possible handler (a crim-house face is never an agent, J-3)
  const faced = cards.filter((c) => rec(rec(c).institution).kind === 'house' && crimHouseNames.has(str(rec(rec(c).institution).key)));
  if (!faced.length) return dealt;
  const houseByName = byName(institutionsOf(settlement));
  const climate = readCorruptionClimate(/** @type {import('../settlement.schema.js').SimSettlement} */ (/** @type {unknown} */ ({ institutions: settlement.institutions, economicState: settlement.economicState })));
  const organized = organizedCrimeOf(settlement);
  const p = spawnCorruptionChance(climate, organized * ALLEGIANCE_TUNING.organizedCrime);
  const housePool = crimHouses.map((h) => str(h.name)).filter(Boolean);
  const family = rng.fork(ALLEGIANCE_FORK_LABEL);
  cards.forEach((card) => {
    if (!card || card.id == null) return;
    if (allegianceOf(card)) return;
    const flaw = npcCorruptibleFlaw(/** @type {import('../settlement.schema.js').SimNpc} */ (/** @type {unknown} */ (card)));
    if (!flaw) return;
    if (isCriminalFace(card, crimHouseNames, crimPowerNames)) return;
    const fork = family.fork(String(card.id));
    if (!onCriminalPayroll(card) && !fork.chance(p)) return; // whoever is on their payroll is their agent, by no chance
    const house = /** @type {string} */ (fork.pick(housePool));
    const vector = /** @type {AllegianceVector} */ (corruptionVectorForFlaw(flaw));
    const power = allegiancePowerFor(cards, house, settlement);
    if (power && membershipsOf(card).some((m) => m.power === power)) return; // nobody is a secret agent of a power they openly belong to
    card.allegiance = {
      power,
      house,
      vector,
      via: viaOf(card, houseByName),
      handler: null,
      share: ALLEGIANCE_TUNING.share,
      veiled: true,
      covert: true,
    };
    dealt.push({ card, flaw, p, organized, climate: /** @type {Rec} */ (/** @type {unknown} */ (climate)) });
  });
  return dealt;
}

/**
 * The criminal power an allegiance to `house` names (J-1's condition: set whenever the town holds a
 * criminal power): the criminal power the house's own face holds its largest share in, else the
 * strongest independent criminal power, else the governing criminal power; null where none stands.
 * @param {Rec[]} cards @param {string} house @param {unknown} settlement @returns {string | null}
 */
export function allegiancePowerFor(cards, house, settlement) {
  const crimPowers = criminalPowersOf(settlement);
  if (!crimPowers.length) return null;
  const names = new Set(crimPowers.map((p) => nameOf(p)));
  const face = cards.find((c) => rec(rec(c).institution).kind === 'house' && str(rec(rec(c).institution).key) === house);
  const own = membershipsOf(face)
    .filter((m) => names.has(m.power))
    .sort((a, b) => (Number(b.share) || 0) - (Number(a.share) || 0))[0];
  return own ? own.power : (nameOf(crimPowers[0]) || null);
}

/** @param {unknown} card @returns {number} the card's best rank in any power, 4 for none */
const bestRank = (card) => membershipsOf(card).reduce((acc, m) => (Number.isInteger(m.rank) && /** @type {number} */ (m.rank) < acc ? /** @type {number} */ (m.rank) : acc), 4);
/** @param {unknown} card @returns {number} */
const importanceKey = (card) => { const i = IMPORTANCE_ORDER.indexOf(str(rec(card).importance)); return i < 0 ? IMPORTANCE_ORDER.length : i; };

/**
 * The handler pool of a criminal power or house, in dealing order (§1.5, J-10): the power's rank 2,
 * rank 3, its other members (roster order), then the crim-house faces by house weight descending
 * (roster order) — the boss (the power's rank 1) last and only when no one else can: when the pool holds
 * no one else, or (given `agentCount`) when every other handler would otherwise carry more than
 * `ALLEGIANCE_TUNING.bossJoinsAbove` agents (the chair's ruling, ALLEGIANCE-CAR3). Never a card holding an
 * allegiance.
 * @param {Rec[]} cards @param {string | null} power @param {Map<string, Rec>} crimHouses
 * @param {number} [agentCount] the agents the pool is to handle (omitted: the boss joins only an empty pool)
 * @param {(card: Rec) => boolean} [admits] FAITH-CURE D-2: who may handle for this pool (assignHandlers passes the
 *   AR-28 test: never the leader or a member of ANOTHER independent criminal power of the town); omitted, everyone
 * @returns {Rec[]}
 */
export function handlerPoolOf(cards, power, crimHouses, agentCount = 0, admits = () => true) {
  const free = cards.filter((c) => c && c.id != null && !allegianceOf(c) && admits(c));
  /** @type {Rec[]} */
  const order = [];
  /** @type {Rec | null} */
  let boss = null;
  if (power) {
    const members = free
      .map((card, at) => ({ card, at, m: membershipsOf(card).find((x) => x.power === power) }))
      .filter((x) => x.m);
    const rankOf = (/** @type {{ m: { rank?: unknown } | undefined }} */ x) => (Number.isInteger(x.m?.rank) ? /** @type {number} */ (x.m?.rank) : 4);
    boss = members.find((x) => rankOf(x) === 1)?.card || null;
    members.filter((x) => rankOf(x) !== 1)
      .sort((a, b) => (rankOf(a) - rankOf(b)) || (a.at - b.at))
      .forEach((x) => order.push(x.card));
  }
  const weightOf = (/** @type {Rec} */ c) => {
    const row = backingRowFor(str(rec(c.institution).key));
    return row && typeof row.weight === 'number' ? row.weight : 0;
  };
  free
    .map((card, at) => ({ card, at }))
    .filter(({ card }) => rec(card.institution).kind === 'house' && crimHouses.has(str(rec(card.institution).key)))
    .sort((a, b) => (weightOf(b.card) - weightOf(a.card)) || (a.at - b.at))
    .forEach(({ card }) => { if (!order.includes(card) && card !== boss) order.push(card); });
  if (!order.length) return boss ? [boss] : [];
  if (boss && Math.ceil(agentCount / order.length) > ALLEGIANCE_TUNING.bossJoinsAbove) order.push(boss);
  return order;
}

/**
 * A4 — THE HANDLERS, DRAW-FREE (J-10). Every allegiance on the cast whose handler is unset (or names
 * no card on the roster) is dealt one: per pool (the allegiance's power, else the houses), the agents
 * by standing — best rank (1 < 2 < 3 < none), importance (pillar > key > notable > minor), roster
 * order — go in order to the pool's handlers; when agents outnumber handlers the deal goes ROUND
 * the pool again (J-10 AMENDED BY CAUSE, the chair's ruling of 2026-11-08 on ALLEGIANCE-CAR3's band
 * census: "the remainder to the last" piled ten agents on one handler beside five with one each, which
 * fails the owner's law of plausibility), so no handler of a pool carries more than
 * ceil(agents / handlers). Returns the cards it dealt a handler to. Mutates `allegiance.handler` in place.
 * @param {Rec[]} cards @param {unknown} settlement @returns {Rec[]}
 */
export function assignHandlers(cards, settlement) {
  if (!Array.isArray(cards)) return [];
  const ids = new Set(cards.map((c) => (c && c.id != null ? String(c.id) : null)).filter(Boolean));
  const unhandled = cards
    .map((card, at) => ({ card, at, a: allegianceOf(card) }))
    .filter((x) => x.a && !(x.a.handler && ids.has(x.a.handler) && x.a.handler !== String(x.card.id)));
  // BAR6-PEOPLE (LAW 10, 10a; BRIEF-BAR6 fact (c); vetoable by the owner): NOBODY ANSWERS TO A POWER WHOSE SEAT HE HOLDS. The
  // deal (A2) runs before the ranks (A3), so a card dealt an allegiance to a criminal power could be seated its first: "The
  // head of Corrupt Council answers to Corrupt Council" (C179090, C179117, C179288). Here, after the ranks, an allegiance
  // still to be handled whose power the card heads (rank 1) is withdrawn: the head IS the power, no agent of it. Draw-free;
  // a held card whose handler stands is not touched (it is not among these).
  const agents = unhandled.filter((x) => {
    if (!(x.a?.power && membershipsOf(x.card).some((m) => m.power === x.a?.power && m.rank === 1))) return true;
    delete x.card.allegiance;
    return false;
  });
  if (!agents.length) return [];
  const crimHouses = byName(criminalHousesOf(settlement));
  // FAITH-CURE D-2 (the owner's word of 2026-12-05, "fix those 10 before the release"; the birth root of AR-28): a power's
  // pool admits no one who leads or sits in ANOTHER independent criminal power of the town (handlerNameableOf, the DM
  // view's reader, which stays as the belt for saved towns). The houses' pool names no power and is dealt as before.
  const nameable = handlerNameableOf(settlement);
  /** @type {Map<string, typeof agents>} */
  const pools = new Map();
  for (const x of agents) {
    const key = x.a?.power ? `power:${x.a.power}` : 'houses';
    if (!pools.has(key)) pools.set(key, []);
    /** @type {typeof agents} */ (pools.get(key)).push(x);
  }
  /** @type {Rec[]} */
  const dealt = [];
  for (const [key, group] of pools) {
    const power = key.startsWith('power:') ? key.slice(6) : null;
    const handlers = handlerPoolOf(cards, power, crimHouses, group.length, power ? (c) => nameable(power, c) : undefined);
    if (!handlers.length) continue;
    group.sort((x, y) => (bestRank(x.card) - bestRank(y.card)) || (importanceKey(x.card) - importanceKey(y.card)) || (x.at - y.at));
    group.forEach((x, i) => {
      const handler = handlers[i % handlers.length];
      rec(x.card.allegiance).handler = String(handler.id);
      dealt.push(x.card);
    });
    if (key === 'houses') ownHandlersOfTheSwap(group, handlers);
  }
  return dealt;
}

/**
 * BAR8 K-PEOPLE (LAW 14 rule 14b; the chair's ruling BR13; vetoable by the owner): THE SWAP IS UNDONE. Where the houses'
 * pool (allegiances that name no criminal power: the page prints each house's network apart) deals one agent of house A
 * to a face of house B and one agent of B to a face of A, the round of the deal has crossed two networks that each had
 * their own people to hand (C6183: house A's network handled ONLY by B's people, and B's ONLY by A's). The two agents
 * exchange handlers, so each house's network is handled by its own people; every handler keeps the number of agents
 * the deal gave it (the bound ceil(agents / handlers) holds). THE SWAP ONLY: a pair is exchanged only where neither
 * house's network has any of its own people among its handlers, so a network handled one way by another house's face
 * (`.cross`, the deal's design, the owner's question) is not touched. Draw-free; the first such pair in dealing order
 * is exchanged first, until none is left.
 * @param {Array<{ card: Rec }>} group the pool's agents, in dealing order @param {Rec[]} handlers the pool's handlers
 */
function ownHandlersOfTheSwap(group, handlers) {
  const byId = new Map(handlers.map((h) => [String(h.id), h]));
  const houseOfHandler = (/** @type {{ card: Rec }} */ x) => str(rec(rec(byId.get(str(rec(x.card.allegiance).handler))).institution).key);
  const houseOfAgent = (/** @type {{ card: Rec }} */ x) => str(rec(x.card.allegiance).house);
  const ownHandled = (/** @type {string} */ house) => group.some((z) => houseOfAgent(z) === house && houseOfHandler(z) === house);
  for (let changed = true; changed;) {
    changed = false;
    for (const x of group) {
      const a = houseOfAgent(x); const b = houseOfHandler(x);
      if (!a || !b || a === b || ownHandled(a) || ownHandled(b)) continue;
      const y = group.find((z) => z !== x && houseOfAgent(z) === b && houseOfHandler(z) === a);
      if (!y) continue;
      const hx = rec(x.card.allegiance).handler;
      rec(x.card.allegiance).handler = rec(y.card.allegiance).handler;
      rec(y.card.allegiance).handler = hx;
      changed = true;
    }
  }
}

/**
 * The receipt per dealt allegiance (the retired pass's trace, plus the house, the handler, the `via`
 * mark and the chance's terms), left for the assembly step's `recordTrace` under the step label
 * `people-allegiance` (domain/edit/tracePartition.js :: TRACE_SUBJECTS).
 * @param {unknown} settlement the settlement object the seam ran over (the receipts' key)
 * @param {Array<{ card: Rec, flaw: string, p: number, organized: number, climate: Rec }>} dealt
 * @returns {Rec[]}
 */
export function leaveAllegianceReceipts(settlement, dealt) {
  const traces = dealt.filter(({ card }) => allegianceOf(card)).map(({ card, flaw, p }) => { // BAR6-PEOPLE (10a): a withdrawn allegiance leaves no receipt
    const a = /** @type {Allegiance} */ (allegianceOf(card));
    const handlerId = a.handler;
    return {
      targetType: 'npc',
      targetId: String(card.id || card.name || 'npc'),
      step: ALLEGIANCE_FORK_LABEL,
      result: 'allegiance',
      causes: [
        { source: 'allegiance.gate', effect: 'eligible',
          reason: `A corruptible ${flaw} flaw, not a criminal face, and a criminal house with a face on the roster (${a.house}).` },
        { source: `flaw.${flaw}`, effect: `allegiance vector: ${a.vector}`, reason: `A ${flaw} flaw gave the guild its opening.` },
        { source: 'corruption.climate', effect: `onset chance ${p.toFixed(3)}`,
          reason: 'The climate\'s crime and the backing of its criminal houses set the chance, inside the climate\'s own floor and ceiling.' },
        { source: `via.${a.via}`, effect: `brings the guild ${a.via === 'office' ? 'protection and decisions' : a.via === 'front' ? 'a place for the money and the goods' : 'information and small favours'}`,
          reason: `Read from the card's own house.` },
      ],
      downstreamEffects: [
        { target: a.house, effect: 'gains a hidden ally' },
        ...(a.power ? [{ target: a.power, effect: 'holds a hidden allegiance', reason: 'The allegiance runs to the town\'s criminal power.' }] : []),
        ...(handlerId ? [{ target: handlerId, effect: 'handles the agent', reason: 'One handler per allegiance, dealt by standing.' }] : []),
      ],
    };
  });
  if (settlement && typeof settlement === 'object' && traces.length) RECEIPTS.set(settlement, traces);
  return traces;
}
