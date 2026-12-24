/**
 * generators/people/standing.js: WHERE EVERYBODY STANDS IN A POWER, and what follows it (the owner's word of 2026-12-24: "a person's
 * rank in a power is worked out from what their institution gives, its loyalty, competing interests and ties").
 *
 * THE SUM, for a member of the power P whose institution has the landed share s(P) in it:
 *   standing = given x loyalty x interests x ties
 *   given      what the institution gives the power (its share times its weight), with the criminals' push on a person in their pay
 *   loyalty    three quarters off, at most, for an institution whose largest share is another power's
 *   interests  three quarters off, at most, for an institution that also backs a power P stands in conflict with, the nearer the two shares
 *              the more; the same in both
 *   ties       a third up or down, at most, by the person's own ties with the other members of P, for one who has at least two more friends
 *              than foes there, or two more foes than friends: a single friendship or quarrel moves nobody
 *
 * ABOVE THE SUM stand four things alone: whoever holds the seat is first in the ruling power, a crisis's power keeps its speaker, a
 * noble house its lord, and a place the maker gave by hand stays. NOBODY LEADS TWO POWERS: they lead the one their institution gives
 * more to and stand behind the next person in the other; a power that has nobody else has no first.
 *
 * ONE FUNCTION (`settleStanding`) does it at a birth, when the people are made again and after every change of a settlement. It reads the
 * record alone and draws nothing: between equals a key of the settlement and the person, which no name of a power stands in, so a power
 * that is renamed moves nobody. The same record gives the same places.
 * @enforced-by tests/generators/people/standing.test.js
 */
import { fnv1a32 } from '../../kernel/proseHash.js';
import { backingRowFor } from '../../data/institutionBacking.js';
import { backingArchetypeOf } from '../../domain/dossier/powerSupport.js';
import { familyOfInstitution } from '../../data/institutionalCatalog.js';
import { faceOfTitle } from '../../data/holderTitleForms.js';
import { claimedKindsOf } from '../../domain/dossier/powerStrata.js';
import { governingFactionOf, nameOf } from '../../domain/rulingPower.js';
import { isCriminalPower } from '../../domain/people/allegiance.js';
import { isVeiledPower } from '../../domain/people/cardVeil.js';
import { isSeatVacant } from '../../domain/people/seatKeeper.js';
import { stressPowerRowOf } from '../../domain/people/stressPowerFaces.js';
import { RUNG_KEYS, rungBandsForTier } from '../../domain/density/densityRungs.js';
import { seatOfficeOf } from '../../domain/seat/seatOffice.js';
import { STRESS_ECONOMIC_EFFECTS } from '../../data/npcData.js';
import { seatTheClaimedKind } from './councilOfTheKind.js';
import { RELATIONSHIP_STRENGTHS } from './ties.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {{ card: Rec, m: Rec, at: number, share: number, weight: number | null, gives: number, standing: number, key: number }} Standing */

/** THE DIALS of the sum. Units: `ranks` places; the rest parts of a whole. */
export const STANDING_TUNING = Object.freeze({
  /** how many places a power has */
  ranks: 3,
  /** what a house of no weight counts for */
  weightZeroHouse: 0.5,
  /** the most a loyalty elsewhere takes off */
  loyalty: 3 / 4,
  /** the most a competing interest takes off */
  interests: 3 / 4,
  /** the most the ties move, up or down */
  ties: 1 / 3,
  /** how many more friends than foes, or foes than friends, it takes before the ties count */
  tiesFrom: 2,
  /** the sum of ties at which they count in full */
  tiesFull: 2,
});

/**
 * THE SIGN OF EACH KIND OF TIE, one table: 1 the two trust each other, 0 neither, -1 they do not. The unity of a power reads the same.
 * @type {Readonly<Record<string, 1 | 0 | -1>>}
 */
export const TIE_SIGNS = Object.freeze({
  econ_crim_blur: 0, econ_crim_exploitation: -1, mil_crim_corruption: 1, mil_crim_suppression: -1, econ_mil_contract: 0,
  rel_mil_crusader: 1, rel_crim_fraud: 1, mag_crim_market: 0, gov_econ_dependence: 0, gov_mil_friction: -1,
  peer_rivalry: -1, mentor_legacy: 1, mutual_leverage: 0, wary_alliance: 1, genuine_respect: 1, old_debt: 0, family_complication: 0,
  bitter_history: -1,
  patron_favour: 1, elder_counsel: 1, shared_calling: 1, shared_allegiance: 1, precedence_rivals: -1, long_acquaintance: 1,
  conscience_counsel: 1, money_on_account: 0, secret_between: 0,
});

const KIND_KEYS = Object.keys(STRESS_ECONOMIC_EFFECTS);
const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const placesOf = (/** @type {Rec} */ card) => list(card?.memberships);
const placeIn = (/** @type {Rec} */ card, /** @type {string} */ power) => placesOf(card).find((m) => m.power === power) ?? null;
const clamp = (/** @type {number} */ x) => Math.max(-1, Math.min(1, x));

/** The kind of a tie, by its stored key; an older row that stored none, by its printed label. @param {Rec} tie @returns {string | null} */
export const kindKeyOf = (tie) => (Object.hasOwn(TIE_SIGNS, String(tie?.archetypeKey)) ? String(tie.archetypeKey)
  : KIND_KEYS.find((key) => /** @type {Rec} */ (STRESS_ECONOMIC_EFFECTS)[key].label === tie?.typeName) ?? null);

/**
 * What one tie counts for: its kind's sign times its strength's rung (a third, two thirds, one). A tie no reader sees counts nothing.
 * @param {Rec} tie @returns {number}
 */
export function tieWorth(tie) {
  const key = tie?.covert === true ? null : kindKeyOf(tie);
  if (!key || !TIE_SIGNS[key]) return 0;
  const rungs = /** @type {Record<string, readonly string[]>} */ (RELATIONSHIP_STRENGTHS)[/** @type {Rec} */ (STRESS_ECONOMIC_EFFECTS)[key].type] || RELATIONSHIP_STRENGTHS.respect;
  return (TIE_SIGNS[key] * (Math.max(0, rungs.indexOf(tie.strength)) + 1)) / rungs.length;
}

/** The part a loyalty elsewhere leaves. @param {number} share @param {number} largest @returns {number} */
export const loyaltyOf = (share, largest) => (largest > 0 ? 1 - STANDING_TUNING.loyalty * (1 - Math.min(1, share / largest)) : 1);

/** Do two powers of the record stand in conflict? @param {Rec} settlement @returns {(a: string, b: string) => boolean} */
function conflictsOf(settlement) {
  const key = (/** @type {string} */ a, /** @type {string} */ b) => [a, b].sort().join('\u0000');
  const pairs = new Set(list(settlement?.conflicts ?? settlement?.powerStructure?.conflicts)
    .filter((c) => Array.isArray(c.parties) && c.parties.length === 2).map((c) => key(String(c.parties[0]), String(c.parties[1]))));
  return (a, b) => pairs.has(key(a, b));
}

/** The part competing interests leave. @param {ReadonlyArray<Rec>} places the person's, with their shares @param {string} power @param {(a: string, b: string) => boolean} opposed @returns {number} */
export function interestsOf(places, power, opposed) {
  const mine = Number(places.find((m) => m.power === power)?.share) || 0;
  let most = 0;
  for (const other of places) {
    const share = Number(other.share) || 0;
    if (other.power === power || !(share > 0) || !(mine > 0) || !opposed(power, String(other.power))) continue;
    most = Math.max(most, Math.min(mine, share) / Math.max(mine, share));
  }
  return 1 - STANDING_TUNING.interests * most;
}

/** The part a person's own ties make. @param {ReadonlyArray<number>} worths what each tie with a member counts for @returns {number} */
export function tiesPart(worths) {
  const more = worths.reduce((acc, worth) => acc + Math.sign(worth), 0);
  const sum = worths.reduce((acc, worth) => acc + worth, 0);
  return Math.abs(more) < STANDING_TUNING.tiesFrom ? 1 : 1 + STANDING_TUNING.ties * clamp(sum / STANDING_TUNING.tiesFull);
}

/** What a person's institution weighs: null for one who stands for a power itself. @param {Rec} card @returns {number | null} */
function weightOf(card) {
  const inst = card?.institution;
  if (inst?.kind === 'power') return null;
  return inst?.key ? backingRowFor(inst.key)?.weight ?? 1 : 1;
}
/**
 * What a member's institution gives a power: its landed share times its weight, a half for a house of no weight, one for a minted face.
 * @param {number} share @param {number | null} weight null for a minted face
 */
export const givenBy = (share, weight) => share * (weight === null ? 1 : weight === 0 ? STANDING_TUNING.weightZeroHouse : weight);

/**
 * The members of every power, each with the sum they stand by; the best first.
 * @param {Rec} settlement @param {Rec[]} people @param {ReadonlyArray<Rec>} ties @param {{ givenAlone?: boolean }} [opts] `givenAlone`: before the ties are made, by what the institutions give
 * @returns {Map<string, Standing[]>}
 */
export function standingsOf(settlement, people, ties, { givenAlone = false } = {}) {
  const factions = list(settlement?.powerStructure?.factions);
  const names = factions.map((f) => String(nameOf(/** @type {any} */ (f)) || '')).filter(Boolean);
  const criminal = new Set(factions.filter((f) => isCriminalPower(f)).map((f) => String(nameOf(/** @type {any} */ (f)))));
  const listed = new Set(names);
  const opposed = conflictsOf(settlement);
  const seed = String(settlement?._seed ?? '');
  /** @type {Map<string, Array<[string, number]>>} each person's ties: to whom, and what each is worth */
  const held = new Map();
  if (!givenAlone) {
    for (const tie of ties) {
      const worth = tieWorth(tie);
      if (!worth || tie.from == null || tie.to == null || tie.from === tie.to) continue;
      for (const [who, other] of [[tie.from, tie.to], [tie.to, tie.from]]) held.set(String(who), [...(held.get(String(who)) ?? []), [String(other), worth]]);
    }
  }
  const byId = new Map(people.map((card) => [String(card?.id), card]));
  /** @type {Map<string, Standing[]>} */
  const out = new Map(names.map((name) => [name, []]));
  people.forEach((card, at) => {
    if (!card || card.ousted) return;
    const places = placesOf(card);
    const weight = weightOf(card);
    const largest = places.reduce((most, m) => Math.max(most, Number(m.share) || 0), 0);
    // the push holds while the criminal power it comes from stands in the settlement
    const paid = card.allegiance;
    const push = paid && (!paid.power || listed.has(String(paid.power))) ? Math.max(1, Number(paid.guildPush) || 1) : 1;
    const key = fnv1a32(`standing::${seed}::${String(card.id)}`);
    for (const m of places) {
      const line = out.get(String(m.power));
      if (!line) continue;
      const share = Number(m.share) || 0;
      const gives = givenBy(share, weight) * (criminal.has(String(m.power)) ? 1 : push);
      let standing = gives;
      if (!givenAlone) {
        const worths = (held.get(String(card.id)) ?? []).filter(([other]) => placeIn(/** @type {Rec} */ (byId.get(other)), String(m.power))).map(([, worth]) => worth);
        standing *= loyaltyOf(share, largest) * interestsOf(places, String(m.power), opposed) * tiesPart(worths);
      }
      line.push({ card, m, at, share, weight, gives, standing, key });
    }
  });
  for (const line of out.values()) line.sort((x, y) => (y.standing - x.standing) || (x.key - y.key));
  return out;
}

/** The lord's own houses, whose face heads a noble house where its largest share lands on it. */
export const LANDED_FAMILIES = Object.freeze(["Lord's steward", "Lord's reeve", 'Royal seat']);
/** @param {Rec} card @returns {boolean} */
const isLanded = (card) => card?.institution?.kind === 'house' && LANDED_FAMILIES.includes(String(familyOfInstitution({ name: card.institution.key })?.key || ''));
/** Is this power, of all the person's, the one their institution gives most to? @param {Rec} card @param {string} power */
const givesMostTo = (card, power) => homePlaceOf(card)?.power === power;

/**
 * A person's HOME: the power their institution gives most to (the first of the highest shares, in the order they landed), or null.
 * @param {Rec | null | undefined} card @returns {Rec | null}
 */
export function homePlaceOf(card) {
  return placesOf(/** @type {Rec} */ (card)).filter((m) => typeof m.power === 'string')
    .reduce((/** @type {Rec | null} */ best, m) => (best === null || (Number(m.share) || 0) > (Number(best.share) || 0) ? m : best), null);
}

/** Is the row that rules the office alone, the power behind it unstored (a record of an older law, its seat filled)? @param {Rec} settlement */
export const isOfficeApart = (settlement) => !settlement?.powerStructure?.seat && !isSeatVacant(settlement);

/** The categories of the people of the power in the seat, by the seat's own kind. */
const KINDS_OF_SEAT = Object.freeze(/** @type {Record<string, readonly string[]>} */ ({ arcane: ['magic'], merchant: ['economy'], military: ['military'], religious: ['religious'], craft: ['economy', 'crafts'] }));

/**
 * WHO IS FIRST BY WHAT THEY ARE: the holder of the seat, a place given by hand, the one who stands for a power, a crisis's speaker, a
 * noble house's lord. Nobody is held twice. In a record of an older law, which stores no seat, the row that rules is the office and not
 * a power, and the power behind it is read from the first place of whoever holds it (seat/holderOfSeat.js): they lead that one too, and no other;
 * never a power the crisis itself brought, which nobody speaks for who leads elsewhere.
 * @param {Rec} settlement @param {Map<string, Standing[]>} lines @param {boolean} [birth] the first places, before anybody has one
 * @returns {Map<string, Standing>} by power
 */
function heldFirsts(settlement, lines, birth = false) {
  const factions = list(settlement?.powerStructure?.factions);
  const governing = String(nameOf(/** @type {any} */ (governingFactionOf(/** @type {any} */ (settlement)))) || '');
  /** @type {Map<string, Standing>} */
  const held = new Map();
  const taken = new Set();
  const hold = (/** @type {string} */ power, /** @type {Standing | undefined} */ who) => {
    if (!who || held.has(power) || taken.has(who.card)) return;
    held.set(power, who);
    taken.add(who.card);
  };
  const inOrder = (/** @type {string} */ power) => [...(lines.get(power) ?? [])].sort((x, y) => x.at - y.at);
  const byHand = (/** @type {string} */ power) => inOrder(power).find(({ card, m }) => m.rank === 1 && (card.handPlaces ?? []).includes(power));
  // whoever holds the seat; where it stands empty, the one who stands best in the power that rules
  hold(governing, byHand(governing) ?? inOrder(governing).find(({ m }) => m.rank === 1) ?? lines.get(governing)?.[0]);
  const holder = isOfficeApart(settlement) ? held.get(governing)?.card : null;
  if (holder) {
    const home = homePlaceOf(holder)?.power;
    const own = placesOf(holder).find((m) => m.power !== governing && m.rank === 1)?.power ?? (birth && lines.get(home)?.[0].card === holder ? home : null);
    const brought = own && stressPowerRowOf(settlement, factions.find((f) => nameOf(/** @type {any} */ (f)) === own));
    if (own && own !== governing && (!brought || brought.appointed || brought.claimant)) { taken.delete(holder); hold(own, lines.get(own)?.find(({ card }) => card === holder)); }
    taken.add(holder);
  }
  for (const power of lines.keys()) hold(power, byHand(power));
  for (const f of factions) {
    const power = String(nameOf(/** @type {any} */ (f)) || '');
    if (!power || power === governing) continue;
    const row = stressPowerRowOf(settlement, f);
    const members = inOrder(power).filter(({ card }) => !taken.has(card));
    hold(power, members.find(({ card }) => card.institution?.kind === 'power' && card.institution.key === power));
    if (row) {
      if (row.ofTheLine?.length) hold(power, members.find(({ card }) => row.ofTheLine.includes(String(faceOfTitle(card) ?? ''))));
      hold(power, members.find(({ m }) => m.rank === 1 && !(Number(m.share) > 0))); // the speaker a crisis found in another house
    }
  }
  // the lord's own steward, reeve or monarch heads the noble house, but never while keeping an empty seat for another
  const keeper = isSeatVacant(settlement) ? held.get(governing)?.card : null;
  for (const f of factions) {
    const power = String(nameOf(/** @type {any} */ (f)) || '');
    if (!power || power === governing || backingArchetypeOf(/** @type {any} */ (f)) !== 'noble' || isVeiledPower(f) || stressPowerRowOf(settlement, f)?.claimant === true) continue;
    hold(power, inOrder(power).find(({ card }) => card !== keeper && !taken.has(card) && isLanded(card) && givesMostTo(card, power)));
  }
  return held;
}

/**
 * THE FIRST OF EACH POWER THAT IS LEFT, nobody first in two: each power asks its members from the best down, and a person asked by two keeps
 * the one their institution gives more to (then the one they stand better in, then the one that landed first).
 * @param {Map<string, Standing[]>} lines @param {Map<string, Standing>} held @returns {Map<string, Standing>}
 */
function firstsOf(lines, held) {
  const firsts = new Map(held);
  const taken = new Set([...held.values()].map(({ card }) => card));
  /** @type {Map<Rec, [string, Standing]>} */
  const leads = new Map();
  const asked = new Map([...lines.keys()].map((power) => [power, 0]));
  const open = [...lines.keys()].filter((power) => !held.has(power));
  const placed = (/** @type {Standing} */ s) => placesOf(s.card).indexOf(s.m);
  const likes = (/** @type {Standing} */ x, /** @type {Standing} */ y) => (x.share - y.share) || (x.standing - y.standing) || (placed(y) - placed(x));
  while (open.length) {
    const power = /** @type {string} */ (open.pop());
    const line = /** @type {Standing[]} */ (lines.get(power));
    for (let at = /** @type {number} */ (asked.get(power)); at < line.length; at += 1) {
      asked.set(power, at + 1);
      const who = line[at];
      if (taken.has(who.card)) continue;
      const now = leads.get(who.card);
      if (now && likes(who, now[1]) <= 0) continue;
      leads.set(who.card, [power, who]);
      if (now) open.push(now[0]);
      break;
    }
  }
  for (const [power, who] of leads.values()) firsts.set(power, who);
  return firsts;
}

/**
 * THE PLACES, written on the cards (each moved card's `memberships` is a new list). A keeper of an empty seat first leaves the parties a
 * succession brings, which would have them claim what they keep for another.
 * @param {Rec} settlement @param {Rec[]} people @param {ReadonlyArray<Rec>} ties @param {{ givenAlone?: boolean }} [opts]
 * @returns {Set<string>} the ids of those whose place moved
 */
export function layPlaces(settlement, people, ties, opts = {}) {
  /** @type {Set<string>} */
  const moved = new Set();
  const factions = list(settlement?.powerStructure?.factions);
  const governing = String(nameOf(/** @type {any} */ (governingFactionOf(/** @type {any} */ (settlement)))) || '');
  let lines = standingsOf(settlement, people, ties, opts);
  let held = heldFirsts(settlement, lines, opts.givenAlone);
  const claims = isSeatVacant(settlement) ? new Set(factions.filter((f) => stressPowerRowOf(settlement, f)?.stress === 'succession_void').map((f) => nameOf(/** @type {any} */ (f)))) : new Set();
  const keeper = held.get(governing)?.card;
  if (keeper && placesOf(keeper).some((m) => claims.has(m.power))) {
    keeper.memberships = placesOf(keeper).filter((m) => !claims.has(m.power));
    moved.add(String(keeper.id));
    lines = standingsOf(settlement, people, ties, opts);
    held = heldFirsts(settlement, lines, opts.givenAlone);
  }
  const firsts = firstsOf(lines, held);
  /** @type {Map<Rec, Map<string, number | null>>} */
  const ranks = new Map();
  const row = factions.find((f) => nameOf(/** @type {any} */ (f)) === governing) ?? null;
  const office = seatOfficeOf(settlement?.powerStructure);
  for (const [power, line] of lines) {
    const first = firsts.get(power);
    const rest = line.filter((s) => s !== first);
    // the places given by hand stand where they were given; the others fill what is left in their order
    /** @type {Array<Standing | undefined>} */
    const seats = [first, undefined, undefined].slice(0, STANDING_TUNING.ranks);
    for (const s of [...rest]) {
      const at = Number(s.m.rank) - 1;
      if (!(s.card.handPlaces ?? []).includes(power) || !(at > 0) || at >= seats.length || seats[at]) continue;
      seats[at] = s;
      rest.splice(rest.indexOf(s), 1);
    }
    const byHand = seats.some((s, i) => i > 0 && s);
    for (let i = 1; i < seats.length; i += 1) if (!seats[i]) seats[i] = rest.shift();
    if (power === governing && row && first && !byHand && !opts.givenAlone) {
      // a council of one kind of member seats its own kind, after the places (councilOfTheKind.js)
      const claimed = office ? KINDS_OF_SEAT[/** @type {string} */ (office.kind)] || null : claimedKindsOf(row.desc);
      const three = /** @type {Standing[]} */ (seats.filter(Boolean));
      seatTheClaimedKind(three, rest, claimed, 1);
      three.forEach((s, i) => { seats[i] = s; });
    }
    for (const s of line) {
      const at = seats.indexOf(s);
      if (!ranks.has(s.card)) ranks.set(s.card, new Map());
      /** @type {Map<string, number | null>} */ (ranks.get(s.card)).set(power, at < 0 ? null : at + 1);
    }
  }
  for (const [card, of] of ranks) {
    if (placesOf(card).every((m) => !of.has(m.power) || (m.rank ?? null) === of.get(m.power))) continue;
    card.memberships = placesOf(card).map((m) => (of.has(m.power) ? { ...m, rank: of.get(m.power) } : m));
    moved.add(String(card.id));
  }
  return moved;
}

/**
 * THE BAND a place gives: a person's best place in any power at the settlement's head, middle or lowest band; `minor` for one with none.
 * @param {Rec} card @param {unknown} tier @returns {string}
 */
export function importanceOf(card, tier) {
  const best = placesOf(card).reduce((acc, m) => (Number.isInteger(m.rank) && (acc === null || m.rank < acc) ? m.rank : acc), /** @type {number | null} */ (null));
  return best === null ? 'minor' : /** @type {Record<string, string>} */ (rungBandsForTier(String(tier || 'town')))[RUNG_KEYS[best - 1]];
}
