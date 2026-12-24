/**
 * people/castPowers.js — THE POWERS' PEOPLE: every card's memberships from the backing
 * catalogue, the `other` powers' minted faces, and each power's first, second and third (the
 * people car, PEOPLE-1 CAST, 2026-11-07; the chair's rulings R-P3, R-P4, R-P5 in
 * docs/chair/2026-11-07/PEOPLE-RULINGS-2026-11-07.md §1).
 *
 * THE OWNER'S CHARTER (ODQ §934.105): "weighted rolls with a floor depending on which institution
 * and that institution's importance to the faction/power … those 3 chosen NPCs are applied to
 * powers as the first second and third most influential. Still each NPC according to their
 * institution, belongs to one or more powers now."
 *
 * MEMBERSHIPS. A card belongs to every power its house has a LANDED share in
 * (domain/dossier/powerSupport.js :: houseBacksOf — the X-45 arithmetic unchanged: a house's
 * shares sum to one, land on the leading power of each archetype, lapse or fall back, never
 * double count), after the doubled niches are dealt (R-P3, `dealDoubledNiches`, beside it). A
 * `default` landing (share 0: the house answers to the seat at no weight) is not a membership;
 * the three `noPower` houses have none (R-P1 e). The minted seat (step 2) belongs to the
 * governing power whole. Each membership: `{ power, rank: 1 | 2 | 3 | null, share }`.
 *
 * THE `other` MINT (R-P4). A power with NO ARCHETYPE ROW in the backing catalogue — the
 * stress-born `other` powers (Revolt Leadership, the Creditor's Representative, …) and the
 * archetypes no share can name (an Occupation Authority) — mints one face from its stressor
 * under its title (people/mintTitles.js), `institution: { kind: 'power', … }`, a member of that
 * power whole and its first, drawn on its own keyed fork (`people-powers::mint::<power slug>`).
 * The governing power is never minted here: its face is the seat. Recruiting from the
 * default-share faces is refused.
 *
 * THE THREE (R-P5). Within each power its members stand in the order of what their institutions give
 * it (the owner's order of 2026-12-23; no draw): landed share × house weight (0.5 for weight 0; a
 * minted face 1), a hidden agent's times the guild's push, a key only between equals. Two floors
 * stand above it: FLOOR 1 — the governing power's first is the
 * seat's face; FLOOR 2 — a non-governing power's first, and the governing power's second, is
 * the highest-weight member house whose LARGEST share lands on the power (ties by share, then
 * roster order). Up to three; a power ranks the faces it has — three, two, one, none. No
 * borrowing, no padding, no fabricated citizen (R-P5: the small places are short of people, and
 * that is the truth of a thorp).
 *
 * Runs at the coherence seam (narrativeGenerator.js :: enrichNpcCoherence), which both full
 * assembly and NPC section-regen run, AFTER the power roster is final (the density law's resize
 * at assembly) and BEFORE the shim derives the two legacy fields from the ranks. Deterministic:
 * the same roster, powers and stream give the same memberships and ranks.
 */

import { fnv1a32 } from '../../kernel/proseHash.js';
import { slugify } from '../../kernel/slugify.js';
import { backingArchetypeOf, dealDoubledNiches, houseOwnBacksOf, RULER_KINDS } from '../../domain/dossier/powerSupport.js';
import { backingRowFor } from '../../data/institutionBacking.js';
import { BACKING_ARCHETYPES } from '../../data/institutionBacking.js';
import { resolveGenerationWorldLaw } from '../generationContext.js';
import { deriveTradeCommodity } from '../tradeCommodity.js';
import { governingFactionOf, nameOf } from '../../domain/rulingPower.js';
import { FACE_SEAT, faceOfInstitution, familyOfInstitution, isFabricInstitution, isNoPowerInstitution } from '../../data/institutionalCatalog.js';
import { hookPoolFor, POWER_BANDS, seatPoolFor } from './poolMap.js';
import { powerBandOfRole } from '../npcGenerator.js';
import { drawCardHooks, dualHatHouseOf, HOOKS_FORK_LABEL, houseKindOf, mintPowerFace, officeTitleFor, onStream, seatHouseOf, SEAT_CARD_ID } from './representatives.js';
import { OTHER_CARD_PREFIX, otherMintRowFor, seatMintTitleFor } from './mintTitles.js';
import { titleForHolder } from '../../data/holderTitleForms.js'; import { FACES_127 } from '../../data/officeHolderForms.js'; // TAIL-TITLES K-C; CULTURE-TRUE 127 (127-35): 127's faces, one keyed list
import { CLAIMANT_FACE, HOUSELESS_CRIMINAL_FACE } from '../../data/stressPowerFaces.js';
import { stressPowerRowOf } from '../../domain/people/stressPowerFaces.js';
import { isHideableHouse, isVeiledPower, veiledCardIdFor } from '../../domain/people/cardVeil.js';
import { veiledEpithetFor } from '../npcDisplayNames.js';
import { RUNG_KEYS, rungBandsForTier } from '../../domain/density/densityRungs.js';
import { temperamentYieldsToSecret } from '../../data/npcData.js'; // BAR6-PEOPLE (10e-temper)
import { allegianceOf, isCriminalPower, organizedCrimeOf } from '../../domain/people/allegiance.js';
import { isSeatVacant } from '../../domain/people/seatKeeper.js';
import { crimeFactionNameOf, crimeSignalOf, withTownsOwnUnderworld } from '../../domain/crimeSignal.js';
import { coupContenders } from '../../domain/rulingPowerCoup.js';

/** The keyed fork the late mints draw under (declared in the fork census). */
export const POWERS_FORK_LABEL = 'people-powers';
/** The one `other` mint's id prefix (owned by people/mintTitles.js; the mint is born in representatives.js). */
export { OTHER_CARD_PREFIX };
/** How many a power ranks (R-P5: "up to three"). */
/**
 * THE DIALS of the powers' people (R-P5), a tuning table so the register names them (DRAFT rows in
 * tests/lint/.tuning-register.json until the owner signs the estate): the three ranks a power
 * seats, and what a weight-0 house counts for in their order (the brief: "0.5 for weight 0").
 */
export const CAST_POWERS_TUNING = Object.freeze({ RANKS: 3, WEIGHT_ZERO_HOUSE: 0.5 });
export const RANKS = CAST_POWERS_TUNING.RANKS;

/**
 * A NOBLE POWER IS FACED BY A NOBLE (COHERENCE-POWERS-6, item 1; the chair's ruling of 2026-11-13, standing, vetoable by the
 * owner): a noble power that does not govern is faced by the head of a LANDED HOUSE on the roster where there is one, and
 * otherwise by a lord of that body, minted and named (`CLAIMANT_FACE`'s row, "the lord"), who is styled a claimant only
 * where the power itself claims. `landedFamilies`: the lord's own houses of the catalogue (the steward's family, which is
 * the lord's appointee in a town and the noble governor above; the lord's reeve; the royal seat); its face heads the body
 * where the house's LARGEST loyalty lands on it (the governor of Noble Families; never the monarch, whose largest loyalty is
 * the government's). `standingBand`: the band of influence the body's face reads at, at least, from the body's standing as
 * the Power tab prints it (`powerLabel`); never lowered. Pure data, no draw.
 */
export const NOBLE_BODY_FACE = Object.freeze({
  landedFamilies: Object.freeze(["Lord's steward", "Lord's reeve", 'Royal seat']),
  standingBand: Object.freeze({ Dominant: 'high', Strong: 'high', Significant: 'moderate', Minor: 'moderate', Suppressed: 'low' }),
});

/**
 * THE GUILD'S PUSH (the allegiance train, car 2, ALLEGIANCE-CAR2, 2026-11-08; the design §3.2, the
 * chair's J-11). The owner (2026-11-08, verbatim): "if a legitimate business has ties with the thieves
 * guild and scaling with the thieves guild influence abd strenght abd amount or quality of organized
 * crime, they would try to push that individual to higher ranks within their respective powers. It may
 * not get them to the top three to be a face it it may that simply depends on the ranks after the maths."
 * A multiplier on what a hidden agent's house gives each of its LEGITIMATE powers, a sum with a final clamp
 * (corruption.js's pressure-cap style):
 *   push = clamp(1 + strength·n01(criminalStrength ÷ strengthFull) + organized·organizedCrime, 1, max)
 * `criminalStrength` the points of `allegiance.power` (0 where the allegiance names no criminal power),
 * `organizedCrime` domain/people/allegiance.js :: organizedCrimeOf. The floors sort on raw house weight
 * and never read it (J-11): only the weighted ranks move. DRAFT rows in tests/lint/.tuning-register.json
 * until the owner signs the estate. Units: strength multiplier · strengthFull points · organized
 * multiplier · max multiplier.
 */
export const GUILD_PUSH_TUNING = Object.freeze({
  /** the criminal power's pull, at full strength */
  strength: 0.6,
  /** the criminal power's strength (points of 100) at which its pull is full */
  strengthFull: 30,
  /** organized crime's pull */
  organized: 0.4,
  /** the cap on the push (the same cap as corruption.js's pressure) */
  max: 2.0,
});

/** @param {number} x @returns {number} */
const n01 = (x) => (Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : 0);

/**
 * The guild's push on one card (the design §3.2): 1 for a card with no hidden allegiance; else the
 * clamped sum. Pure and per card (I-13: removing a card never moves another card's push).
 * @param {unknown} card @param {Record<string, any>} settlement
 * @param {{ organized?: number, tuning?: typeof GUILD_PUSH_TUNING }} [opts] `organized` precomputed per town
 * @returns {number}
 */
export function guildPushOf(card, settlement, opts = {}) {
  const a = allegianceOf(card);
  if (!a) return 1;
  const T = opts.tuning || GUILD_PUSH_TUNING;
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  const crim = a.power ? factions.find((f) => nameOf(f) === a.power) : null;
  const criminalStrength = crim ? Number(crim.power) || 0 : 0;
  const organized = typeof opts.organized === 'number' ? opts.organized : organizedCrimeOf(settlement);
  const raw = 1 + T.strength * n01(criminalStrength / T.strengthFull) + T.organized * n01(organized);
  return Math.max(1, Math.min(T.max, raw));
}

const powerSlug = (name) => slugify(name, { sep: '_', max: 60, fallback: 'power', empty: 'power' });
const round4 = (x) => Math.round(x * 10000) / 10000;

/**
 * What a member's institution gives a power: landed share × house weight, 0.5 for a weight-0 house, 1 for a
 * minted face (R-P5).
 * @param {number} share @param {number | null} weight null for a minted face
 */
export function givenBy(share, weight) {
  const w = weight === null ? 1 : (weight === 0 ? CAST_POWERS_TUNING.WEIGHT_ZERO_HOUSE : weight);
  return share * w;
}

/**
 * @typedef {{ power: string, rank: 1 | 2 | 3 | null, share: number }} Membership
 * @typedef {{ card: Record<string, any>, share: number, weight: number | null, largest: boolean, at: number }} Member
 */

/**
 * THE POWERS' PEOPLE. Mutates the cards' `memberships` and `importance`, returns the cast (the
 * `other` mints are born with it in representatives.js; a power born after the population step is
 * minted here, appended, each tied to the seat).
 *
 * ALLEGIANCE-CAR1 (2026-11-08, the allegiance design §2, A1 / A3): the deal is TWO halves so the
 * hidden allegiance (A2, domain/people/allegiance.js :: dealAllegiances) is dealt between them —
 * `landMemberships` (A1: the memberships, rank null, and the `other` mints) then `rankPowers` (A3:
 * the three per power and the importance band). This wrapper runs them back to back, byte-identical
 * to the one function it was: every fork is minted in `landMemberships`, in the same order.
 *
 * @param {Record<string, any>} settlement the settlement-shaped object at the coherence seam
 *   (tier, institutions, powerStructure, economicState, config, _userEdits for the DM's `backs`)
 * @param {Array<Record<string, any>>} cards the cast as born (step 2)
 * @param {{ fork: (label: string) => any } | null} rng the seam's stream (the late mints'; the ranks take none)
 * @param {unknown} [seed] the record's `_seed`, the salt of a veiled mint's opaque id (FIX-PUBLIC-VEIL)
 * @returns {Array<Record<string, any>>}
 */
export function assignCastPowers(settlement, cards, rng, seed = settlement?._seed ?? null) {
  const landed = landMemberships(settlement, cards, rng, seed);
  return landed.plan ? rankPowers(settlement, landed) : landed.all;
}

/**
 * @typedef {{ powers: string[], members: Map<string, Member[]>, governing: string | null,
 *   seatKey: string | null }} RankPlan
 * @typedef {{ all: Array<Record<string, any>>, plan: RankPlan | null }} Landed
 */

/**
 * THE ROSTER'S SECRETS AS A LATE MINT'S DRAW REFUSES THEM (TAIL-CLOSE-SECRET-1): a line is held when the roster holds it OR
 * holds the form it will carry — a late face's secret is rewritten after its draw to name no thieves' guild the town lacks
 * (`crimeSignal.js :: withTownsOwnUnderworld`), so the draw's refusal (`npcGenerator.js`: `has`, then `add`) answers for
 * that form. Draw-free: the refusal falls through its pool in seed order with no further roll.
 * @extends {Set<string>}
 */
class CarriedSecrets extends Set {
  /** @param {Iterable<string>} lines @param {(text: string) => string} carry */
  constructor(lines, carry) {
    super(lines);
    /** @type {(text: string) => string} */
    this.carry = carry;
  }

  /** @param {string} text @returns {boolean} */
  has(text) { return super.has(text) || super.has(this.carry(text)); }
}

/**
 * A1 — LAND: every card's memberships (rank null) from the backing catalogue, the minted seat's,
 * and the `other` mints (R-P3, R-P4). Mints every fork of `people-powers` (mint, hooks) in
 * the order the one function minted them. `plan` is null where nothing ranks (no power, no cast).
 *
 * @param {Record<string, any>} settlement @param {Array<Record<string, any>>} cards
 * @param {{ fork: (label: string) => any } | null} rng @param {unknown} [seed]
 * @param {string | null} [sent] the ruling power, where it came after the birth and sends its own officer (`mintedFaceOf`); a birth names none
 * @returns {Landed}
 */
export function landMemberships(settlement, cards, rng, seed = settlement?._seed ?? null, sent = null) {
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  const institutions = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  const powers = factions.map((f) => nameOf(f)).filter(Boolean);
  if (!powers.length || !Array.isArray(cards)) return { all: cards, plan: null };
  const powerSet = new Set(powers);
  /** @type {Set<string>} the powers a membership may not name publicly (domain/people/cardVeil.js) */
  // COHERENCE-POWERS-3 (F5): a clandestine power of the stress table (its `veiled` row) is veiled for EVERY member, by
  // whichever path the member is dealt — a house's share as much as the face the rule seats
  const veiledPowers = new Set(factions.filter((f) => isVeiledPower(f) || stressPowerRowOf(settlement, f)?.veiled === true).map((f) => nameOf(f)));
  const governing = nameOf(governingFactionOf(settlement)) || null;
  const stream = rng && typeof rng.fork === 'function' ? rng.fork(POWERS_FORK_LABEL) : null;
  // ONE mint per label (the fork census counts every stream minted): the two families are forked
  // once here and keyed per power below, never re-forked inside a loop.
  const mintStream = stream ? stream.fork('mint') : null;
  // the minted faces' ONE hook each (PEOPLE-3 HOOKS): `people-powers::people-hooks::<card id>`
  const hookStream = stream ? stream.fork(HOOKS_FORK_LABEL) : null;
  const byHouse = dealDoubledNiches(settlement, houseOwnBacksOf(settlement)); // who is a member: the houses' own rows, before the base and any push
  const houseByName = new Map(institutions.map((inst) => [String(inst?.name || ''), inst]));
  const seat = seatHouseOf(institutions, seatOfficeOf(settlement?.powerStructure));
  const seatKey = seat ? String(seat.house.name || '') : null;

  /** @type {Map<string, Member[]>} power -> its members, in cast order */
  const members = new Map(powers.map((p) => [p, []]));
  /** @param {Record<string, any>} card @param {string} power @param {number} share @param {number | null} weight @param {boolean} largest @param {number} at */
  const join = (card, power, share, weight, largest, at) => {
    if (!powerSet.has(power)) return;
    // FIX-PUBLIC-VEIL (the chair's ruling: the same law per entry): each membership carries the veil bit
    // of THAT power at birth — a membership in a hidden or criminal power is never published.
    card.memberships.push({ power, rank: null, share: round4(share), veiled: veiledPowers.has(power) });
    members.get(power).push({ card, share, weight, largest, at });
  };

  // ── Memberships from the backing catalogue (and the minted seat's) ──────────────────────
  cards.forEach((card, at) => {
    if (!card || !card.institution) return;
    card.memberships = [];
    if (card.institution.kind === 'power') {
      // a minted face (the seat of R-P2, an `other` power's of R-P4): its power's, whole
      if (card.institution.key && powerSet.has(card.institution.key)) join(card, card.institution.key, 1, null, true, at);
      return;
    }
    const house = houseByName.get(String(card.institution.key || ''));
    if (!house || isNoPowerInstitution(house)) return;
    const landed = (byHouse.get(String(house.name || '')) || []).filter((b) => b.share > 0);
    landed.forEach((b, i) => join(card, b.faction, b.share, b.weight, i === 0, at));
  });

  // ── The `other` mint (R-P4) ──────────────────────────────────────────────────────────────
  // Minted HERE, where the powers are FINAL (the assembly's replay thins and adds powers after the
  // population step), under the title table and on its own keyed fork (`people-powers::mint::<slug>`).
  // Its tie to the seat is drawn by the ONE tie writer (MERGE-234, the chair's ruling of 10:4x UTC:
  // people/ties.js :: drawTies forces the seat as an `other` mint's target on `people-ties::<card id>`;
  // the `…::tie` fork that drew it here through the retired pair generator is retired).
  const lateMints = [];
  const config = settlement?.config || {};
  const economicState = settlement?.economicState || {};
  const existingIds = new Set(cards.map((c) => c?.id));
  // FIX-PUBLIC-VEIL (the second seat): a hidden or criminal power's face is born with the opaque id
  // of people/cardVeil.js (salted by the record's seed), so its slug never names the power publicly.
  const mintIdOf = (/** @type {Record<string, unknown>} */ f) => (isVeiledPower(f)
    ? veiledCardIdFor(seed, `power_${powerSlug(nameOf(f))}`)
    : `${OTHER_CARD_PREFIX}${powerSlug(nameOf(f))}`);
  // COHERENCE-POWERS item 3 (the chair's ruling of 2026-11-12): two more powers mint their one face. An APPOINTED
  // stress power (the occupation authority) is the occupier's man, whatever house lands on it (one hat); a criminal
  // power no house of its own stands behind (a small place's protection operation) has its master, veiled.
  // COHERENCE-POWERS-3 (F4): a power is housed only where a house's face has joined it above (a share dealt to a house
  // with no face, or to one that backs no power, puts no one on the page)
  const housed = (/** @type {string} */ name) => (members.get(name) || []).some((m) => m.card?.institution?.kind === 'house');
  // COHERENCE-POWERS-4 (F3): a claimant power is faced by the claimant in person, minted as the occupier's man is;
  // COHERENCE-POWERS-5 (N4): unless a member already of its line stands (`ofTheLine`), who faces it instead
  const mintsBySent = (/** @type {Record<string, unknown>} */ f) => stressPowerRowOf(settlement, f)?.appointed === true
    || (stressPowerRowOf(settlement, f)?.claimant === true && !lineMemberOf(stressPowerRowOf(settlement, f), members.get(nameOf(f)) || []))
    || (isCriminalPower(f) && !housed(nameOf(f)));
  const sentFaced = factions.filter((f) => {
    const name = nameOf(f);
    return name && (name !== governing || name === sent) && (name === governing || !BACKING_ARCHETYPES.includes(backingArchetypeOf(f)) || mintsBySent(f))
      && !existingIds.has(mintIdOf(f)) && stressPowerRowOf(settlement, f)?.veiled !== true; // R123: a power that works in secret names no speaker
  });
  // COHERENCE-POWERS-6 (item 1): a noble body with no landed house's head among its members mints its lord, AFTER every
  // other mint (the hook registry and the names the earlier mints read are as before)
  // COHERENCE-POWERS-6 (item 2): in a vacancy the keeper's house heads no body that contests the seat
  const keeperKey = keeperHouseKeyOf(settlement, institutions, governing, seatKey);
  const contending = keeperKey ? contendersOf(settlement) : new Set();
  const lordless = factions.filter((f) => isNobleBody(settlement, f, governing) && !sentFaced.includes(f)
    && !existingIds.has(mintIdOf(f)) && !landedMemberOf(members.get(nameOf(f)) || [], contending.has(nameOf(f)) ? keeperKey : null));
  const unfaced = [...sentFaced, ...lordless];
  if (unfaced.length) {
    const tier = String(settlement?.tier || 'town');
    const culture = String(config.culture || 'germanic');
    const worldLaw = resolveGenerationWorldLaw(null, config);
    // THE ONE REGISTRY (MERGE-234, the chair's ruling of 10:4x UTC: one writer per fact): the roster's
    // texts so far, read by the mint's body (no goal, secret, tell or speech repeated) and by the hook
    // draw below (no line the roster holds) — the mint draws NO hook of its own.
    // the crime signal (one home) and the roster's crime faction as mergeNPCLists reads it, for the minted secrets
    const crime = { signal: crimeSignalOf({ seats: factions, estate: institutions }), faction: crimeFactionNameOf(factions) }; // the crime home's reader (TAIL-CLOSE-SRC-4)
    const hookRegistry = {
      titles: new Set(cards.flatMap((c) => c?.plotHooks || [])),
      themes: new Set(),
      tells: new Set(cards.map((c) => c?.personality?.tell).filter(Boolean)),
      speech: new Set(cards.map((c) => c?.personality?.speech).filter(Boolean)),
      features: new Set(cards.map((c) => c?.physical?.feature).filter(Boolean)),
      goals: new Set(cards.map((c) => c?.goal?.short).filter(Boolean)),
      // TAIL-CLOSE-SECRET-1: a line is held in the form a late face will CARRY (the rewrite below, after the draw)
      secrets: new CarriedSecrets(cards.map((c) => c?.secret?.what).filter(Boolean), (text) => withTownsOwnUnderworld(text, crime.signal, crime.faction)),
    };
    const mintCtx = { tier, culture, config, economicState, powerStructure: settlement?.powerStructure, institutions, hookRegistry, worldLaw };
    // the pipeline's own npcConfig, as the birth seam spells it, for the hook draw's templates
    const npcConfig = {
      ...config,
      _tradeCommodity: deriveTradeCommodity(economicState, { firstWordFallback: true }),
      _dominantFaction: factions[0]?.faction || null,
      _government: settlement?.powerStructure?.government ?? null, // MERGE-CAR: CENSUS-4d (R-V) — the goal draw reads the ruler kind the record already has (generateNPCs' npcConfig carries it; the car's birth seams now do too)
      _prosperity: economicState?.prosperity || null,
    };
    /** @type {Map<string, string>} minted card id → the person hook's pool */
    const mintHookPools = new Map(); const office = seatOfficeOf(settlement?.powerStructure); /* NAME FORMS BUILD 2 (unit 4), one line so no cited line moves: the town's names so far, and each noble mint's own seat past the governing power's and any the town bears, in the mints' order (N-20 point 6 (b)) */ const govSeat = governingSeatOf(culture, office ? office.government : governing, undefined, seed); /* N-43, find 2: every seam of one birth keys its seats by the record's seed */ const townNames = townNameLedger([...cards, ...lateMints], govSeat ? [govSeat] : []); const nobleMint = (/** @type {any} */ f) => stressPowerRowOf(settlement, f)?.claimant === true || lordless.includes(f); const mintSeats = seatsFor(culture, unfaced.filter(nobleMint).map((f) => nameOf(f)), undefined, townNames.heldSeats, seed);
    unfaced.forEach((f) => {
      const name = nameOf(f);
      const id = mintIdOf(f);
      existingIds.add(id);
      const row = name === governing ? { ...seatPoolFor(tier), title: seatMintTitleFor(name, office).title } // the officer the ruling power sent, titled as the birth's seat is
        : stressPowerRowOf(settlement, f)?.claimant === true || lordless.includes(f) ? CLAIMANT_FACE
        : isCriminalPower(f) && otherMintRowFor(name).fallback ? HOUSELESS_CRIMINAL_FACE : otherMintRowFor(name);
      const naming = { id, houseKey: null, veiled: isVeiledPower(f), noblePower: nobleMint(f) ? name : null, seat: nobleMint(f) ? mintSeats.get(name) ?? null : null, lordSeat: lordSeatOf(governing, govSeat, office), townName: settlement?.name ?? null, takenNames: townNames.takenNames, takenGivens: townNames.takenGivens, heldSeats: townNames.heldSeats, birth: seed }; const draw = () => mintPowerFace(row, mintCtx, { hook: false, naming }); // NAME FORMS BUILD 2: the maker's reading
      const card = mintStream ? onStream(mintStream.fork(powerSlug(name)), draw) : draw();
      // COHERENCE-POWERS-7 (leftover 1): a late face's secret names no thieves' guild the town lacks (the rule
      // mergeNPCLists runs on the roster's cards; crimeSignal.js :: withTownsOwnUnderworld), after the draw
      if (card.secret && typeof card.secret === 'object') {
        card.secret = { ...card.secret, what: withTownsOwnUnderworld(card.secret.what, crime.signal, crime.faction) };
        if (card.secret.what) hookRegistry.secrets.add(String(card.secret.what).trim()); // TAIL-CLOSE-SECRET-1: the carried text is held too
      }
      card.id = id;
      card.title = titleForHolder(row.title, card.gender); // TAIL-TITLES K-C: the holder's form, after the draw
      card.role = Object.hasOwn(FACES_127, String(row.title)) ? row.title : card.title; // M-1b: the role IS the title (the face stays on `institution.title`); 127-35: a 127 face's role keeps the face word, as on the line
      // FIX-PUBLIC-VEIL: the veil bit at birth — a hidden power's mint (the stress infiltrator) or a criminal one's
      card.institution = { kind: 'power', key: name, family: null, title: row.title, veiled: isVeiledPower(f) };
      card.memberships = [];
      // a name a card already bears takes the mint's TITLE as its qualifier — the MINT's name moves,
      // never an existing card's (the population step's ties store the names they were drawn with)
      const taken = new Set([...cards, ...lateMints].map((c) => String(c?.name || '').trim().toLowerCase()));
      if (taken.has(String(card.name || '').trim().toLowerCase())) {
        // FIX-PUBLIC-VEIL (the chair's ruling, finding (b)): a hidden or criminal power's face never takes its
        // title as the qualifier; born after its namesake, it is "the Younger" (npcDisplayNames.js's epithets)
        const base = String(card.name).trim();
        if (isVeiledPower(f)) {
          let epithet = veiledEpithetFor(1, 2);
          for (let n = 2; taken.has(`${base} ${epithet}`.toLowerCase()); n += 1) epithet = veiledEpithetFor(n + 1, n + 2);
          card.name = `${base} ${epithet}`;
        } else card.name = `${base} (${card.title})`; // TAIL-TITLES K-C: the title it bears
      }
      lateMints.push(card); townNames.add(card.name);
      // the hook's pool from the mint's EFFECTIVE category (no title-table row is `magic`, so no swap here)
      mintHookPools.set(id, hookPoolFor(row.title, null, { category: row.category }).pool);
      join(card, name, 1, null, true, cards.length + lateMints.length - 1);
    });
    // ONE HOOK PER SEAM-MINTED CARD (PEOPLE-3 HOOKS, composed by MERGE-234): lane 3's writer, in mint
    // order, each on its own per-card fork of lane 3's family (`people-powers::people-hooks::<card id>`),
    // so a mint's hook stream is its card's whenever it was minted. Idempotent: a card already holding
    // its one hook is skipped.
    const unhooked = lateMints.filter((card) => !(Array.isArray(card.plotHooks) && card.plotHooks.length));
    drawCardHooks(unhooked, (card) => mintHookPools.get(card.id) || 'other', hookStream, npcConfig, hookRegistry, { worldLaw, institutions, tier });
  }
  const all = lateMints.length ? [...cards, ...lateMints] : cards;
  return { all, plan: { powers, members, governing, seatKey } };
}

/**
 * THE ONE FACE OF A POWER THAT RISES AFTER THE BIRTH (R123; domain/townEdit/houseCrisis.js): the face the mint above gives it over
 * the town as it stands, its membership landed and its rank not dealt; null where the birth mints that power none. A power that
 * rules by a crisis (the Occupiers) has its officer, with the seat's title. Reads
 * copies: nobody already made is touched.
 * @param {Record<string, any>} settlement @param {string} power its name @param {any} rng the newcomer's own stream
 * @returns {Record<string, any> | null}
 */
export function mintedFaceOf(settlement, power, rng) {
  const cards = structuredClone(Array.isArray(settlement?.npcs) ? settlement.npcs : []);
  return landMemberships(settlement, cards, rng, settlement?._seed ?? null, power).all.slice(cards.length).find((card) => card.institution.key === power) ?? null;
}

/**
 * A3 — RANK: each power's first, second and third (R-P5) under FLOOR 1 and FLOOR 2, then the
 * importance band from the best rank. Reads the plan `landMemberships` returned; draws only on the
 * `ranks` fork it minted.
 *
 * @param {Record<string, any>} settlement @param {Landed} landed
 * @returns {Array<Record<string, any>>}
 */
export function rankPowers(settlement, landed, pushTuning = GUILD_PUSH_TUNING) {
  const { all, plan } = landed;
  // BAR6-PEOPLE (LAW 10 rule 10e-temper; vetoable by the owner): every secret of the cast is settled by now (the title's
  // lines at birth, the overlay at this seam's head, the mints in `landMemberships`), so here, once, over the whole cast and
  // before anything reads a rank: a temperament its own secret denies yields (npcData.js :: temperamentYieldsToSecret). No draw.
  if (Array.isArray(all)) for (const card of all) temperamentYieldsToSecret(card);
  if (!plan) return all;
  const { powers, members, governing, seatKey } = plan;
  // THE GUILD'S PUSH (car 2, A3): read once per town; a criminal power's own deal is never pushed
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  const criminalPowers = new Set(factions.filter((f) => isCriminalPower(f)).map((f) => nameOf(f)));
  const organized = organizedCrimeOf(settlement);
  /** @type {Map<Record<string, any>, number>} */
  const pushes = new Map();
  const pushOf = (/** @type {Record<string, any>} */ card) => {
    if (!pushes.has(card)) pushes.set(card, guildPushOf(card, settlement, { organized, tuning: pushTuning }));
    return /** @type {number} */ (pushes.get(card));
  };
  const institutions = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  const tier = String(settlement?.tier || 'town');
  const rulerRow = governing ? factions.find((f) => nameOf(f) === governing) || null : null;
  const office = seatOfficeOf(settlement?.powerStructure);
  const rulerKind = rulerRow ? office?.kind || backingArchetypeOf(rulerRow) : null;
  // ── The three (R-P5), per power ──────────────────────────────────────────────────────────
  for (const power of powers) {
    const pool = members.get(power);
    const isGoverning = power === governing;
    // the dual-hat leader holds the office whatever its house backs, so a governing power with no member
    // of its own still seats its leader (a hamlet's elders, whose houses back no power)
    const hat = isGoverning && rulerRow ? dualHatHouseOf(institutions, rulerRow, office) : null;
    if (!pool.length && !hat) continue;
    /** @type {Member[]} */
    const chosen = [];
    const remaining = [...pool];
    const take = (member) => { if (!member) return; chosen.push(member); remaining.splice(remaining.indexOf(member), 1); };
    // FLOOR 1 — the seat first (the governing power's): the seat house's face, or the minted seat;
    // and an `other` power's own minted face first (R-P4: the mint IS its person)
    if (isGoverning) {
      // THE DUAL HAT (COHERENCE-POWERS): where the government does not send its own man, its first is the
      // face of the house the leader comes from (representatives.js :: dualHatHouseOf), a member of the
      // governing power whatever its house backs, carrying the office's title in its `role` (its `title`
      // stays its house's). Else the seat as before: the seat house's face, or the minted seat.
      const leader = hat ? memberOrJoin(String(hat.house.name || ''), power, pool, remaining, all) : null;
      if (leader) {
        take(leader);
        // a record that names its seat gives the title itself: an office's is written, a crown's never, and a body gives none (GOVERNMENT ONE 7)
        if (!office) leader.card.role = officeTitleFor(power, tier);
        else if (office.title && !office.crown) leader.card.role = office.title;
        raiseToOfficeBand(leader.card, seatPoolFor(tier).role); // COHERENCE-POWERS-5 (N2): the higher of the two hats, no draw
      } else {
        take(remaining.find((m) => (seatKey ? m.card.institution?.key === seatKey && m.card.institution?.kind === 'house' : m.card.id === SEAT_CARD_ID)));
      }
    } else {
      take(remaining.find((m) => m.card.institution?.kind === 'power' && m.card.institution?.key === power));
      // COHERENCE-POWERS-5 (N4): a claimant's party with no mint is faced by its member of the line
      if (!chosen.length) take(lineMemberOf(stressPowerRowOf(settlement, factions.find((f) => nameOf(f) === power)), remaining));
      // COHERENCE-POWERS-6 (item 1): a noble body is faced by its landed house's head
      if (!chosen.length && isNobleBody(settlement, factions.find((f) => nameOf(f) === power), governing)) take(landedMemberOf(remaining));
    }
    // FLOOR 2, THE RULER'S KIND (COHERENCE-POWERS): a ruler of a kind whose first is not of its kind (a
    // government that sent its own man) seats the heaviest house of its kind among its members second
    const kinMember = isGoverning && RULER_KINDS.includes(rulerKind) && !chosen.some((m) => memberKindOf(m) === rulerKind)
      ? remaining.filter((m) => m.weight !== null && memberKindOf(m) === rulerKind && !m.card.institution?.veiled)
        .sort((x, y) => (y.weight - x.weight) || (y.share - x.share) || (x.at - y.at))[0]
      : null;
    if (kinMember && chosen.length < RANKS) take(kinMember);
    // FLOOR 2 — the power's own landmark: the highest-weight house whose largest share lands here
    if (chosen.length < RANKS && !kinMember) {
      const landmark = remaining
        .filter((m) => m.largest && m.weight !== null)
        .sort((x, y) => (y.weight - x.weight) || (y.share - x.share) || (x.at - y.at))[0];
      take(landmark);
    }
    const floored = chosen.length; // FAITH-CURE D-4 (b), the floor fix: the seats the floors gave, which the pass below never takes
    // THE PLACES LEFT go by what each member's institution gives this power, an agent's times the guild's push in a legitimate
    // power (the floors above sorted on raw house weight and never read it): who gives more stands higher. Between equals a key.
    const pushed = !criminalPowers.has(power);
    const line = remaining.map((m) => ({ m, gives: givenBy(m.share, m.weight) * (pushed ? pushOf(m.card) : 1), lot: fnv1a32(`${settlement?._seed ?? ''}::${power}::${m.card.id}`) }))
      .sort((x, y) => (y.gives - x.gives) || (x.lot - y.lot));
    for (const { m } of line.slice(0, RANKS - chosen.length)) take(m);
    // FAITH-CURE D-4 (b) (the owner's word of 2026-12-05, "fix those 10 before the release"; the chair's ruling (b); vetoable
    // by the owner): a governing power whose line claims ONE kind (D-1's table, powerStrata.js :: claimedKindsOf) and whose
    // three, seated as above, hold fewer than two of that kind takes its own members of the kind into its other-kind seats
    // (never a seat a floor gave: castPowers I-5, a law; the chair's floor ruling). The pass is councilOfTheKind.js ::
    // seatTheClaimedKind (its own module, so a reader counts what it did: the chair's U-ARM ruling). Here, before a rank is
    // written and before the importance band below reads it, so every later draw is made from these seats.
    seatTheClaimedKind(chosen, remaining, isGoverning && rulerRow ? (office ? KINDS_OF_SEAT[office.kind] || null : claimedKindsOf(rulerRow.desc)) : null, floored);
    chosen.forEach((m, i) => {
      const membership = m.card.memberships.find((x) => x.power === power);
      if (membership) membership.rank = /** @type {1 | 2 | 3} */ (i + 1);
    });
  }

  seatStressPowers(settlement, all, members);
  settleCrisisLeaders(settlement, all);
  keeperLeavesTheClaim(settlement, all);
  keeperLeavesTheContest(settlement, all);
  nobleFacesAtStanding(settlement, all, governing);

  // ── THE IMPORTANCE BAND, from the rank ──────────────────────────────────────────────────
  // The retired rung roll expressed itself through `importance` on EVERY figure (densityRungs.js:
  // "ROLLED RUNGS EXPRESS THROUGH NOTABILITY PLACEMENT" — the ladder, the notability dot and
  // every simulation ledger keyed on eligible members read it through `inferImportance`, whose
  // role regex otherwise reads a Mayor as minor). The rank is the rung now: a card's best rank
  // across its powers places it at the tier's head, middle or lowest band (the same signed table
  // the roll read, densityBands.js untouched); a member ranked nowhere, or a face of no power, is
  // `minor`. Draw-free; the rung ROLE field is not written (M-5: it is unread).
  const bands = rungBandsForTier(String(settlement?.tier || 'town'));
  for (const card of all) {
    if (!card || !Array.isArray(card.memberships)) continue;
    const best = card.memberships.reduce((acc, m) => (Number.isInteger(m?.rank) && (acc === null || m.rank < acc) ? m.rank : acc), null);
    card.importance = best === null ? 'minor' : bands[RUNG_KEYS[best - 1]];
  }
  for (const card of all) yearsForOffice(card);
  return all;
}

/**
 * A CLAIMANT'S PARTY'S MEMBER OF THE LINE (COHERENCE-POWERS-5, N4): the first member, in cast order, whose face bears one of
 * the row's `ofTheLine` titles; null for a row without them or where none stands.
 * @param {{ ofTheLine?: ReadonlyArray<string> } | null | undefined} row @param {Member[]} pool @returns {Member | null}
 */
function lineMemberOf(row, pool) {
  const titles = row?.ofTheLine;
  if (!titles?.length) return null;
  return [...pool].sort((x, y) => x.at - y.at).find((m) => titles.includes(String(m.card?.title || ''))) || null;
}

/**
 * THE POWER A STRESS BRINGS WITH NO ONE ON THE PAGE (COHERENCE-POWERS item 3; the chair's ruling of 2026-11-12, the rule
 * in data/stressPowerFaces.js). A power of the table that the deal left with no member takes, as its first, the face of
 * (0) the heaviest house of the town it sits in by its nature, else (a) of the stress's own cast's houses — in each
 * case the next house where that face already leads another power — joined at share 0 (the face keeps its own powers,
 * as the dual hat's leader does). Where none stands, the power keeps no one and the page prints its declared line (b). A
 * claimant (COHERENCE-POWERS-5, N4: the old families' body too), like the appointed, has its mint. Draw-free. A
 * clandestine power's membership is veiled.
 * @param {Record<string, any>} settlement @param {Array<Record<string, any>>} all @param {Map<string, Member[]>} members
 */
function seatStressPowers(settlement, all, members) {
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  const institutions = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  const leads = (/** @type {Record<string, any>} */ card) => (card.memberships || []).some((m) => m.rank === 1);
  /** @param {(house: Record<string, any>) => boolean} fits */
  const faceFrom = (fits) => institutions
    .map((house, at) => ({ house, at, weight: backingRowFor(house?.name)?.weight ?? 1 }))
    .filter(({ house }) => house && !isFabricInstitution(house) && !isHideableHouse(house)
      && typeof faceOfInstitution(house) === 'string' && faceOfInstitution(house) !== FACE_SEAT && fits(house))
    .sort((x, y) => (y.weight - x.weight) || (x.at - y.at))
    .map(({ house }) => all.find((c) => c?.institution?.kind === 'house' && c.institution.key === house.name && Array.isArray(c.memberships)))
    .find((card) => card && !leads(card)) || null;
  for (const f of factions) {
    const power = nameOf(f);
    const row = stressPowerRowOf(settlement, f);
    if (!row || row.appointed || row.claimant || (members.get(power) || []).length) continue;
    const byHouse = row.house ? faceFrom((house) => (row.house.kinds || []).includes(String(houseKindOf(house)))
      || !!row.house.names?.test(String(house.name || ''))) : null;
    const card = byHouse || (row.cast ? faceFrom((house) => /** @type {RegExp} */ (row.cast).test(String(house.name || ''))) : null);
    if (card) card.memberships.push({ power, rank: 1, share: 0, veiled: row.veiled === true || isVeiledPower(f) });
  }
}

/**
 * A CRISIS'S POWER IS NEVER LED BY A PERSON WHO LEADS ANOTHER POWER (COHERENCE-POWERS-3, F6; REVIEW-POWERS F6): by
 * whichever path that person was dealt (a house's share as much as the face seatStressPowers seats), the first of a power
 * of the stress table who is first of another power gives the first rung to the next of the power's members who leads
 * none (ranks re-dealt in their order); where no such member stands, the power keeps no one and the page prints its
 * declared line (data/stressPowerFaces.js). An appointed power (the occupier's man) is minted and never shared. Draw-free.
 * @param {Record<string, any>} settlement @param {Array<Record<string, any>>} all
 */
function settleCrisisLeaders(settlement, all) {
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  /** @param {Record<string, any>} card @param {string} power */
  const leadsElsewhere = (card, power) => (card.memberships || []).some((m) => m.rank === 1 && m.power !== power);
  for (const f of factions) {
    const power = nameOf(f);
    const row = stressPowerRowOf(settlement, f);
    if (!row || row.appointed || row.claimant) continue;
    const members = all.filter((c) => Array.isArray(c?.memberships) && c.memberships.some((m) => m.power === power));
    const own = (/** @type {Record<string, any>} */ c) => c.memberships.find((m) => m.power === power);
    const first = members.find((c) => own(c).rank === 1);
    if (!first || !leadsElsewhere(first, power)) continue;
    const ranked = [...members.filter((c) => Number.isInteger(own(c).rank)).sort((a, b) => own(a).rank - own(b).rank),
      ...members.filter((c) => !Number.isInteger(own(c).rank))];
    const next = ranked.find((c) => c !== first && !leadsElsewhere(c, power));
    if (!next) {
      first.memberships = first.memberships.filter((m) => m.power !== power);
      continue;
    }
    [next, ...ranked.filter((c) => c !== next)].forEach((c, i) => { own(c).rank = i < RANKS ? i + 1 : null; });
  }
}

/**
 * THE HIGHER OF THE TWO HATS (COHERENCE-POWERS-5, N2; REVIEW-POWERS-2 at e86d069be): the dual-hat leader's influence is
 * never below the office's. The office's band is the one the seat's own face draws through at the town's size (the tier's
 * seat role, poolMap.js :: seatPoolFor: an Elder in a thorp or hamlet, a Mayor or Governor above). The house's draw stands
 * where its band is the office's or above; else the card takes the office's band and keeps its draw's place within it
 * (the same offset from the band's floor, clamped to the band), so NO stream draws again. Mutates `influence` and `power`.
 * Draw-free and idempotent.
 * @param {Record<string, any>} card @param {string} officeRole the role the office's own face draws through
 */
export function raiseToOfficeBand(card, officeRole) {
  raiseToBand(card, powerBandOfRole(officeRole));
}

/**
 * The same raise to a named band (COHERENCE-POWERS-6, item 1: a noble body's face at its standing). Draw-free, idempotent.
 * @param {Record<string, any>} card @param {string} band 'low' | 'moderate' | 'high'
 */
export function raiseToBand(card, band) {
  const office = POWER_BANDS[/** @type {keyof typeof POWER_BANDS} */ (band)];
  const own = POWER_BANDS[/** @type {keyof typeof POWER_BANDS} */ (String(card?.influence || ''))];
  if (!office) return;
  if (!card || !own || own.order >= office.order) return;
  const offset = Math.max(0, Math.min(office.span - 1, (Number(card.power) || own.floor) - own.floor));
  card.influence = office.level;
  card.power = office.floor + offset;
}

/**
 * THE KEEPER OF AN EMPTY SEAT SITS IN NO CLAIMANT'S PARTY (COHERENCE-POWERS-5, N4; REVIEW-POWERS-2 at e86d069be): where a
 * succession leaves the seat empty (seatKeeper.js :: isSeatVacant), the governing power's first keeps it meanwhile; any
 * membership that card holds in a power the succession pushes (data/stressPowerFaces.js: the claimants and the old
 * families' body) is dropped, and that power's ranks are re-dealt in their order (the ranked first, the unranked after,
 * in cast order), as settleCrisisLeaders re-deals. Draw-free.
 * @param {Record<string, any>} settlement @param {Array<Record<string, any>>} all
 */
function keeperLeavesTheClaim(settlement, all) {
  if (!isSeatVacant(settlement)) return;
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  const governing = nameOf(governingFactionOf(settlement));
  const keeper = all.find((c) => Array.isArray(c?.memberships) && c.memberships.some((m) => m.power === governing && m.rank === 1));
  if (!keeper) return;
  const claims = new Set(factions.filter((f) => stressPowerRowOf(settlement, f)?.stress === 'succession_void').map((f) => nameOf(f)));
  const left = keeper.memberships.filter((m) => claims.has(m.power)).map((m) => m.power);
  if (!left.length) return;
  keeper.memberships = keeper.memberships.filter((m) => !claims.has(m.power));
  for (const power of left) {
    const own = (/** @type {Record<string, any>} */ c) => c.memberships.find((m) => m.power === power);
    const members = all.filter((c) => Array.isArray(c?.memberships) && c.memberships.some((m) => m.power === power));
    [...members.filter((c) => Number.isInteger(own(c).rank)).sort((a, b) => own(a).rank - own(b).rank),
      ...members.filter((c) => !Number.isInteger(own(c).rank))].forEach((c, i) => { own(c).rank = i < RANKS ? i + 1 : null; });
  }
}

/**
 * A NOBLE BODY (COHERENCE-POWERS-6, item 1): a noble power of the roster that does not govern and is not veiled; a claimant
 * row's power is the claimants' rule's (its mint or its member of the line).
 * @param {Record<string, any>} settlement @param {Record<string, any> | undefined} f @param {string | null} governing
 * @returns {boolean}
 */
function isNobleBody(settlement, f, governing) {
  const name = f ? nameOf(/** @type {any} */ (f)) : '';
  return !!name && name !== governing && backingArchetypeOf(/** @type {any} */ (f)) === 'noble' && !isVeiledPower(f)
    && stressPowerRowOf(settlement, f)?.claimant !== true;
}

/**
 * The head of a landed house among a noble body's members: the face of one of the lord's own houses
 * (NOBLE_BODY_FACE.landedFamilies) whose largest loyalty lands on the body; null where none stands.
 * @param {Member[]} pool @param {string | null} [exceptKey] a house whose face may not head it (the keeper's, item 2)
 * @returns {Member | null}
 */
function landedMemberOf(pool, exceptKey = null) {
  return [...pool].sort((x, y) => x.at - y.at).find((m) => m.largest && m.card?.institution?.kind === 'house'
    && (exceptKey === null || m.card.institution.key !== exceptKey)
    && NOBLE_BODY_FACE.landedFamilies.includes(String(familyOfInstitution({ name: m.card.institution.key })?.key || ''))) || null;
}

/**
 * THE FACE OF A NOBLE BODY READS AT THE BODY'S STANDING; A MINTED CLAIMANT AT THE SEAT IT CLAIMS (COHERENCE-POWERS-6, item 1;
 * the chair's ruling of 2026-11-13): a noble body's first is raised to the band its standing gives (NOBLE_BODY_FACE.standingBand,
 * from the `powerLabel` the Power tab prints), and a minted claimant (a claimant row's minted face) to the band of the seat
 * it claims (the tier's seat role, poolMap.js :: seatPoolFor), never lowered (raiseToBand: no stream draws again).
 * @param {Record<string, any>} settlement @param {Array<Record<string, any>>} all @param {string | null} governing
 */
function nobleFacesAtStanding(settlement, all, governing) {
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  const tier = String(settlement?.tier || 'town');
  for (const f of factions) {
    const power = nameOf(f);
    const first = all.find((c) => Array.isArray(c?.memberships) && c.memberships.some((m) => m.power === power && m.rank === 1));
    if (!first) continue;
    const minted = first.institution?.kind === 'power' && first.institution?.key === power;
    if (minted && stressPowerRowOf(settlement, f)?.claimant === true) raiseToOfficeBand(first, seatPoolFor(tier).role);
    else if (isNobleBody(settlement, f, governing)) raiseToBand(first, NOBLE_BODY_FACE.standingBand[String(f.powerLabel || '')] || 'low');
  }
}

/**
 * The powers the Power tab prints as contesting the seat (rulingPowerCoup.js :: coupContenders, the challengers; read from
 * the roster alone). @param {Record<string, any>} settlement @returns {Set<string>}
 */
function contendersOf(settlement) {
  return new Set(coupContenders(/** @type {any} */ (settlement)).challengers.map((c) => c.name).filter(Boolean));
}

/**
 * The house of the card that will keep an empty seat (the governing power's FLOOR 1: the dual hat's house, else the seat's
 * house), or null where the seat is held or the keeper is a minted seat. Read at the land, before the ranks (item 2).
 * @param {Record<string, any>} settlement @param {Array<Record<string, any>>} institutions @param {string | null} governing
 * @param {string | null} seatKey @returns {string | null}
 */
function keeperHouseKeyOf(settlement, institutions, governing, seatKey) {
  if (!governing || !isSeatVacant(settlement)) return null;
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  const rulerRow = factions.find((f) => nameOf(f) === governing) || null;
  const hat = rulerRow ? dualHatHouseOf(institutions, rulerRow, seatOfficeOf(settlement?.powerStructure)) : null;
  return hat ? String(hat.house.name || '') || null : seatKey;
}

/**
 * THE KEEPER OF AN EMPTY SEAT HEADS NO CONTENDER (COHERENCE-POWERS-6, item 2; the chair's ruling of 2026-11-13, vetoable by
 * the owner; the same rule as keeperLeavesTheClaim, one step on): where a succession leaves the seat empty, the keeper (the
 * governing power's first) who is first of a power the Power tab prints as contesting the seat gives that rung to the
 * contender's own next person: the keeper stays a member, unranked, and the others' ranks are re-dealt in their order (the
 * ranked first, the unranked after, in cast order). A noble body that contests is faced by its lord, minted at the land
 * (item 1). Where no other member stands (none on the lane's corpora), the keeper keeps the rung. Draw-free.
 * @param {Record<string, any>} settlement @param {Array<Record<string, any>>} all
 */
function keeperLeavesTheContest(settlement, all) {
  // under the grid's law the one in the seat, or its keeper, heads no other power at all (domain/seat/rulerOfOnePower.js)
  if (settlement?.powerStructure?.seat?.from === 'born') { rulerLeavesOtherFirsts(settlement, all); return; }
  if (!isSeatVacant(settlement)) return;
  const governing = nameOf(governingFactionOf(settlement));
  const keeper = all.find((c) => Array.isArray(c?.memberships) && c.memberships.some((m) => m.power === governing && m.rank === 1));
  if (!keeper) return;
  const contending = contendersOf(settlement);
  for (const held of keeper.memberships.filter((m) => m.rank === 1 && m.power !== governing && contending.has(m.power))) {
    const power = held.power;
    const own = (/** @type {Record<string, any>} */ c) => c.memberships.find((m) => m.power === power);
    const others = all.filter((c) => c !== keeper && Array.isArray(c?.memberships) && c.memberships.some((m) => m.power === power));
    if (!others.length) continue;
    held.rank = null;
    [...others.filter((c) => Number.isInteger(own(c).rank)).sort((a, b) => own(a).rank - own(b).rank),
      ...others.filter((c) => !Number.isInteger(own(c).rank))].forEach((c, i) => { own(c).rank = i < RANKS ? i + 1 : null; });
  }
}

/** A member's house kind (representatives.js :: houseKindOf); null for a minted face. @param {Member} m */
function memberKindOf(m) {
  return m.card.institution?.kind === 'house' ? houseKindOf({ name: m.card.institution.key }) : null;
}

/**
 * The member of `power` whose card is the face of `houseKey`; where the house lands elsewhere (its
 * share is another power's, or the DM's word names another), the face JOINS the power at share 0 —
 * the dual hat: the office is held whatever the house backs (COHERENCE-POWERS). Null where the house
 * has no face on the cast.
 * @param {string} houseKey @param {string} power @param {Member[]} pool @param {Member[]} remaining
 * @param {Array<Record<string, any>>} all
 * @returns {Member | null}
 */
function memberOrJoin(houseKey, power, pool, remaining, all) {
  const isFace = (/** @type {any} */ c) => c?.institution?.kind === 'house' && c.institution.key === houseKey;
  const held = remaining.find((m) => isFace(m.card));
  if (held) return held;
  const at = all.findIndex(isFace);
  if (at < 0 || !Array.isArray(all[at].memberships)) return null;
  const card = all[at];
  card.memberships.push({ power, rank: null, share: 0, veiled: false });
  const member = { card, share: 0, weight: backingRowFor(houseKey)?.weight ?? 1, largest: false, at };
  pool.push(member);
  remaining.push(member);
  return member;
}
import { claimedKindsOf } from '../../domain/dossier/powerStrata.js'; // FAITH-CURE D-4: D-1's one reading of the claim; at the end, so no cited line moves
import { seatTheClaimedKind } from './councilOfTheKind.js'; // FAITH-CURE D-4: the pass, counted by its reader (U-ARM)
import { governingSeatOf, lordSeatOf, seatsFor, townNameLedger } from './nameMaker.js'; // NAME FORMS BUILD 2 (unit 4): the town's names and the noble mints' seats; at the end, so no cited line moves
import { rulerLeavesOtherFirsts } from '../../domain/seat/rulerOfOnePower.js'; import { seatOfficeOf } from '../../domain/seat/seatOffice.js'; // GOVERNMENT ONE 7; at the end, so no cited line moves
/** The categories of the people of the power in the seat, by the seat's own kind (the claim a council's line made for it: powerStrata.js :: KIND_CLAIM_LINES). */
const KINDS_OF_SEAT = Object.freeze(/** @type {Record<string, readonly string[]>} */ ({ arcane: ['magic'], merchant: ['economy'], military: ['military'], religious: ['religious'], craft: ['economy', 'crafts'] }));
import { ruledByTheGrid } from '../../domain/seat/seatLaw.js'; // the function below; at the end, so no cited line moves
import { yearsForOffice } from './yearsForOffice.js';

/**
 * A MINTED LORD READS AT THE SETTLED STANDING OF HIS POWER (the chair's ruling of 15:01 UTC on 2026-12-22; the grid's law alone): the rule
 * of weight moves the powers' shares on the final record, after the ranks were dealt, so the lord minted for a noble body is read
 * once more against the standing it now prints. That lord's weight alone, and never lowered (`raiseToBand`). Draw-free, idempotent.
 * @param {Record<string, any>} settlement the final record
 */
export function mintedLordsAtStanding(settlement) {
  if (!ruledByTheGrid(settlement)) return;
  const governing = nameOf(governingFactionOf(settlement));
  for (const f of settlement?.powerStructure?.factions || []) {
    if (!isNobleBody(settlement, f, governing)) continue;
    const power = nameOf(f);
    const lord = (settlement.npcs || []).find((/** @type {any} */ c) => c?.institution?.kind === 'power' && c.institution.key === power
      && Array.isArray(c.memberships) && c.memberships.some((/** @type {any} */ m) => m.power === power && m.rank === 1));
    if (lord) raiseToBand(lord, NOBLE_BODY_FACE.standingBand[/** @type {keyof typeof NOBLE_BODY_FACE.standingBand} */ (String(f.powerLabel || ''))] || 'low');
  }
}
