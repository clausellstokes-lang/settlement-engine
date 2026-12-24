/**
 * people/representatives.js — THE REPRESENTATIVE GENERATOR: one face per face-bearing house, the
 * seat minted where no house carries it (the people car, PEOPLE-1 CAST, 2026-11-07).
 *
 * THE OWNER'S CHARTER (ODQ §934.105, quoted in docs/chair/2026-11-07/PEOPLE-RULINGS-2026-11-07.md
 * §0): "for every appropriate institution, we generate one NPC … I think just one person per
 * institution. They act as the face. We are not building all the citizens of a settlement. That's
 * too granular and the DM can do that work themselves. We are simply making representatives."
 *
 * WHAT IT DOES. Given the roster (the institution rows the settlement carries) and the powers, in
 * ROSTER ORDER, it births one card per house whose registry face is a title
 * (src/data/institutionalCatalog.js :: faceOfInstitution — R-P1), the SEAT's face where no
 * Government-shelf house rolls (the hall or palace's face titled from the governing power, R-P1 c;
 * MINTED from the governing power where no hall rolls either, R-P2), each card drawn on its own
 * keyed fork of the caller's stream (`<stream>::people-faces::<card id>`, so a card's person does
 * not move when another house joins the roster), its body today's NPC record
 * (npcGenerator.js :: generateSingleNPC: name, gender, role, category, personality, physical,
 * goal, secret, plotHooks, influence, power, presentation — every field the surfaces read) PLUS
 *   institution   { kind: 'house' | 'power', key, family, title }
 *   title         the face's title ("the miller"; the seat's from the mint table)
 *   memberships   [] here; the powers' people (people/castPowers.js, step 3) fill it
 * and an id STABLE across regeneration of the same roster: derived from the house's key, never
 * from an array index (`npc_<house slug>`, `npc_seat` for the minted seat).
 *
 * THE POOLS (M-4, no new prose): the role and category a card draws its pools through come from
 * people/poolMap.js — title + shelf → role + category; the seat (housed or minted) takes the
 * tier's seat role so domain/dossier/seatHolder.js finds it as it finds today's.
 *
 * WHAT IT RETIRES FROM BIRTH. The named-NPC roster of npcGenerator.js :: generateNPCs (the tier's
 * mandatory roles, the guild figure, the weighted fills) and the density law's named-roster seams
 * (applyDensityLaw.js :: rollNamedMass at the population step and disperseNamedRoster's rungs at
 * the coherence seam) are no longer called at birth; the powers' count, flags, bands and
 * succession clocks from the same law STAY (resizePoliticalRoster, conserveSeatPower).
 * src/domain/density/densityBands.js is untouched (M-5, signed).
 *
 * Draws: each card's draws land on its own fork; this module takes no draw on the caller's stream
 * itself (a fork is a derivation, not a draw). The display-name pass is draw-free.
 */

import { PERSON_HOOKS_BY_TITLE } from '../../data/personHooksByTitle.js';
import { slugify } from '../../kernel/slugify.js';
import { clearActiveRng, getActiveRng, setActiveRng } from '../../kernel/rngContext.js';
import {
  FACE_SEAT, faceOfInstitution, familyOfInstitution, isFabricInstitution,
} from '../../data/institutionalCatalog.js';
import { backingRowFor } from '../../data/institutionBacking.js';
import { governingFactionOf, nameOf } from '../../domain/rulingPower.js';
import { drawPersonHook, generateSingleNPC } from '../npcGenerator.js';
import { governingSeatOf, lordSeatOf, townNameLedger } from './nameMaker.js'; import { NOBLE_GOVERNING_POWERS, NOBLE_HOUSES } from '../../data/people/nameFormRows.js'; // NAME FORMS BUILD 2 (unit 4)
import { NPC_FACTION_LOYALTY, NPC_HOOK_SIBLINGS } from '../../data/npcData.js';
import { lineText, resolveDeclared, resolveSibling } from '../../domain/facts/drawDeclared.js';
import { birthFactsOf, factsOf } from '../../domain/facts/factsOf.js';
import { deriveTradeCommodity } from '../tradeCommodity.js';
import { resolveGenerationWorldLaw } from '../generationContext.js';
import { disambiguateNPCDisplayNames } from '../npcDisplayNames.js';
import { hookPoolFor, poolFor, seatPoolFor, settleTitleLines } from './poolMap.js';

import { resolveGenerationContentProfile } from '../../domain/generationContentProfile.js';
import { seatMintTitleFor } from './mintTitles.js';
import { titleForHolder } from '../../data/holderTitleForms.js'; import { FACES_127 } from '../../data/officeHolderForms.js'; // TAIL-TITLES K-C; CULTURE-TRUE 127 (127-35): 127's faces, one keyed list
import { CIVIC_OFFICE_BY_SIZE, OFFICE_TITLES } from '../../data/officeTitles.js';
import { storedFormOf } from '../../domain/facts/powerKind.js'; // R2: a renamed seat's stored form
import { backingArchetypeOf, RULER_KINDS } from '../../domain/dossier/powerSupport.js';
import { isHideableHouse, isVeiledPower, veiledCardIdFor } from '../../domain/people/cardVeil.js';

/** The keyed fork every card is drawn under (declared in the fork census). */
export const FACES_FORK_LABEL = 'people-faces';
/**
 * The keyed fork every card's ONE hook is drawn under (PEOPLE-3 HOOKS; declared in the fork
 * census): `people-hooks::<card id>`, minted once per birth seam and keyed per card, drawn in
 * roster order after the cards, so a card's own body (people-faces) is not moved by its hook.
 */
export const HOOKS_FORK_LABEL = 'people-hooks';
/** The minted seat's stable id. */
export const SEAT_CARD_ID = 'npc_seat';
/**
 * The Government-shelf house that is NOT a seat house: the crier announces, he does not sit
 * (PEOPLE-0 §0 fact 2 measured the seat houses "the Government shelf, crier excluded").
 */
const NOT_A_SEAT_HOUSE = Object.freeze(['Town crier']);
/**
 * ONE PERSON, ONE FACE (the revised census at 68851cdd4, M-1b): a row that is the old faction ROLE
 * as an institution yields to the house whose person it names — the village's 'Priest (resident)'
 * row is a face only where no 'Parish church' row (the Access-to-parish-church family) is on the
 * roster; where the church rolls, the row says only that the church's priest is resident.
 * Keyed by the yielding family -> the family it yields to.
 */
export const YIELDS_TO = Object.freeze({ 'Priest (resident)': 'Access to parish church' });

/**
 * THE `other` MINT's card (R-P4), drawn here — the one file whose two `generateSingleNPC` call sites
 * the observed-shape register reads with the transient config spelled inline — for the seam
 * (castPowers.js), which decides WHICH powers are minted once the powers are final.
 * @param {{ role: string, titleKey: string, category: string }} row the title table's row
 * @param {{ tier: string, culture: string, config: Record<string, any>, economicState: Record<string, any> | null | undefined,
 *   powerStructure: { factions?: Array<{ faction?: string }>, government?: unknown } | null | undefined, institutions: RosterRow[],
 *   hookRegistry: Record<string, Set<string>>, worldLaw: any }} ctx
 * @param {{ hook?: boolean, naming?: Record<string, unknown> }} [options] `{ hook: false }`: the seam draws the card's one hook itself; `naming`, what the name's maker reads (NAME FORMS BUILD 2)
 *   (lane 3's `drawCardHooks`; MERGE-234, one writer per fact)
 */
export function mintPowerFace(row, ctx, options = {}) {
  const npcConfig = {
    ...ctx.config,
    _tradeCommodity: deriveTradeCommodity(ctx.economicState || {}, { firstWordFallback: true }),
    _dominantFaction: ctx.powerStructure?.factions?.[0]?.faction || null,
    _government: ctx.powerStructure?.government ?? null, // MERGE-CAR: CENSUS-4d (R-V) — the goal draw reads the ruler kind the record already has (generateNPCs' npcConfig carries it; the car's birth seams now do too)
    _prosperity: ctx.economicState?.prosperity || null,
  };
  return generateSingleNPC(row.role, row.titleKey, row.category, ctx.culture, ctx.tier, npcConfig, ctx.institutions, ctx.hookRegistry, ctx.worldLaw, options);
}

/** @typedef {{ name?: string, isCustom?: boolean, source?: string }} RosterRow */
/** @typedef {{ kind: 'house' | 'power', key: string, family: string | null, title: string, veiled: boolean }} CardInstitution */

/** The house of a crown. */
const ROYAL_SEAT = 'Royal seat';

/**
 * The house that carries the SEAT on this roster, or null where none does (the mint's case):
 * the highest-weight Government-shelf house with a titled face (the steward beside the headman),
 * else the first hall or palace (a `'seat'` face) in roster order.
 * A CROWN'S OWN HOUSE IS THE ROYAL SEAT ALONE (R90): one born to rule comes from no office of the town, so where none stands the ruler's
 * face is minted from the power, and the town's own offices keep their people.
 * @param {RosterRow[]} institutions
 * @param {import('../../domain/seat/seatOffice.js').SeatOffice | null} [office] what the record's seat gives, where it names one
 * @returns {{ index: number, house: RosterRow, kind: 'government' | 'hall' } | null}
 */
export function seatHouseOf(institutions, office = null) {
  const royal = !!office?.crown && !office.vacant;
  const rows = Array.isArray(institutions) ? institutions : [];
  /** @type {{ index: number, house: RosterRow, weight: number } | null} */
  let government = null;
  let hall = null;
  rows.forEach((house, index) => {
    if (!house || isFabricInstitution(house)) return;
    const face = faceOfInstitution(house);
    const family = familyOfInstitution(house);
    if (royal && family?.key !== ROYAL_SEAT) return;
    if (face === FACE_SEAT) { if (!hall) hall = { index, house, kind: /** @type {const} */ ('hall') }; return; }
    if (!face || !family || family.shelf !== 'Government' || NOT_A_SEAT_HOUSE.includes(family.key)) return;
    const weight = backingRowFor(house.name)?.weight ?? 1;
    if (!government || weight > government.weight) government = { index, house, weight };
  });
  if (government) return { index: government.index, house: government.house, kind: 'government' };
  return hall;
}

/**
 * THE GOVERNMENTS THAT SEND THEIR OWN MAN (COHERENCE-POWERS; the chair's ruling of 2026-11-11, 23:22
 * UTC, on the owner's word "unless appointed by an appropriate government type"): a government whose own
 * name says its leader is sent. Its leader is the seat as before (the office's face, or the minted seat),
 * with no house in the town; every other government's leader wears the dual hat (`dualHatHouseOf`).
 */
export const APPOINTED_GOVERNMENTS = Object.freeze([
  'Feudal Stewardship', 'Feudal Appointee', 'Noble Governorship', 'Ducal Governorship', 'Royal Authority',
  'Noble Regency', 'Foreign Stewardship', 'Foreign Administration', 'Occupation Authority', 'Martial Administration',
]);
/** The kinds of house a civic government's leader comes from: the town's trades and its landed houses. */
const CIVIC_HOUSE_KINDS = Object.freeze(['craft', 'merchant', 'noble']);

/**
 * A house's KIND for the dual hat: the largest share of its backing row; 'government' for a
 * Government-shelf house or a hall (the offices), null for a house the catalogue does not place.
 * @param {RosterRow} house @returns {string | null}
 */
export function houseKindOf(house) {
  if (faceOfInstitution(house) === FACE_SEAT || familyOfInstitution(house)?.shelf === 'Government') return 'government';
  const row = backingRowFor(house?.name);
  if (!row) return null;
  return Object.entries(row.shares).sort((x, y) => y[1] - x[1])[0][0];
}

/**
 * Does the roster hold an open, face-bearing house of `kind` — a house a ruler of that kind could come from
 * (the candidates `dualHatHouseOf` draws, COHERENCE-POWERS 2B: a council of a kind is drawn only where one stands)?
 * @param {RosterRow[]} institutions @param {string} kind @returns {boolean}
 */
export function hasHouseOfKind(institutions, kind) {
  return (Array.isArray(institutions) ? institutions : []).some((house) => {
    if (!house || isFabricInstitution(house) || isHideableHouse(house)) return false;
    const face = faceOfInstitution(house);
    return typeof face === 'string' && face !== FACE_SEAT && houseKindOf(house) === kind;
  });
}

/**
 * The roster's houses that bear a face of their own (the cast's house cards: not the fabric, not a hall, not a
 * family that yields to a faced one, YIELDS_TO), by roster name. Pure over the roster (COHERENCE-POWERS 2B: the
 * fold asks which powers the deal would leave with no one).
 * @param {RosterRow[]} institutions @returns {Set<string>}
 */
export function faceBearingHouseNames(institutions) {
  const rows = (Array.isArray(institutions) ? institutions : [])
    .filter((house) => house && !isFabricInstitution(house) && typeof faceOfInstitution(house) === 'string' && faceOfInstitution(house) !== FACE_SEAT);
  const families = new Set(rows.map((house) => familyOfInstitution(house)?.key).filter(Boolean));
  return new Set(rows.filter((house) => {
    const family = familyOfInstitution(house);
    return !(family && YIELDS_TO[family.key] && families.has(YIELDS_TO[family.key]));
  }).map((house) => String(house.name || '')).filter(Boolean));
}

/**
 * THE DUAL HAT (COHERENCE-POWERS, the owner's word of 2026-11-11: "whoever leads teh town, in any type
 * of government is wearing a dual hat (where appropraite) they come from an institution, and are elevated
 * yet still tied to an institution"): the house the governing power's leader comes from, or null where
 * the government sends its own man (APPOINTED_GOVERNMENTS), rules in the dark (a criminal ruler: the
 * veil), or the town has no such house. A ruler of a kind takes the heaviest face-bearing house of that
 * kind; a civic ruler, the heaviest of the town's trades and landed houses, and where none stands, the heaviest
 * open house the town has of any other kind (the chair's ruling of 2026-11-12, item 1 (ii): a small place whose
 * one house is a charter hall is led from it, never by the office in a vacuum). Ties by roster order; a
 * hideable house never leads. Reads the roster and the governing power only, so the birth step and the
 * coherence seam answer alike.
 * @param {RosterRow[]} institutions @param {unknown} governing the governing power's row
 * @param {import('../../domain/seat/seatOffice.js').SeatOffice | null} [office] what the record's seat gives, where it names one (GOVERNMENT ONE 7): its way and
 *   its kind answer, and no name is read
 * @returns {{ index: number, house: RosterRow } | null}
 */
export function dualHatHouseOf(institutions, governing, office = null) {
  const name = nameOf(/** @type {any} */ (governing));
  // R2 (the chair's ruling (4) of 20:17 UTC on 2026-11-29): a renamed seat answers by its stored form's family (the appointed
  // family is APPOINTED_GOVERNMENTS exactly), never by its new name
  const stored = storedFormOf(governing);
  const appointed = office ? office.sendsItsOwn : stored ? stored.family === 'appointed' : APPOINTED_GOVERNMENTS.includes(name);
  // R90: one who wears a crown is born to it, and comes from no house of the town; an empty crown's regent is chosen, as an office is
  if (!name || appointed || isVeiledPower(governing) || (office?.crown && !office.vacant)) return null;
  const arch = office ? office.kind : backingArchetypeOf(/** @type {any} */ (governing));
  if (arch === 'criminal') return null;
  const kinds = RULER_KINDS.includes(arch) ? [arch] : CIVIC_HOUSE_KINDS;
  const rows = Array.isArray(institutions) ? institutions : [];
  /** @param {(kind: string) => boolean} fits @returns {{ index: number, house: RosterRow } | null} */
  const heaviest = (fits) => {
    /** @type {{ index: number, house: RosterRow, weight: number } | null} */
    let best = null;
    rows.forEach((house, index) => {
      if (!house || isFabricInstitution(house) || isHideableHouse(house)) return;
      const face = faceOfInstitution(house);
      if (typeof face !== 'string' || face === FACE_SEAT) return;
      if (!fits(String(houseKindOf(house)))) return;
      const weight = backingRowFor(house.name)?.weight ?? 1;
      if (!best || weight > best.weight) best = { index, house, weight };
    });
    return best ? { index: best.index, house: best.house } : null;
  };
  const own = heaviest((kind) => kinds.includes(kind));
  if (own || RULER_KINDS.includes(arch)) return own;
  return heaviest((kind) => kind !== 'government' && kind !== 'null');
}

/**
 * THE SEAT'S FACE THE DUAL HAT FOLDED (COHERENCE-POWERS-3, F1): 1 where a house of the town leads (`dualHatHouseOf`)
 * and the cast carries no face of the seat's own (one person, one face: the leader holds the office), else 0. The
 * density law's seat ceiling reads the cast's size as the town's political mass; before the dual hat the office and the
 * house it is held from were two cards, and they are two in that count still, so a small place keeps the power the
 * fold of one face into another would cut. A cast that carries its seat's own face (a save from before the dual hat, a
 * held roster) folded nothing. Pure over the record.
 * @param {{ institutions?: unknown, powerStructure?: unknown, npcs?: unknown }} settlement
 * @returns {0 | 1}
 */
export function seatFacesFoldedByDualHat(settlement) {
  const institutions = /** @type {RosterRow[]} */ (Array.isArray(settlement?.institutions) ? settlement.institutions : []);
  const governing = governingFactionOf(/** @type {any} */ (settlement));
  if (!governing || !dualHatHouseOf(institutions, governing, seatOfficeOf(settlement.powerStructure))) return 0;
  const seat = seatHouseOf(institutions, seatOfficeOf(settlement.powerStructure));
  const seatKey = seat ? String(seat.house?.name || '') : '';
  const cards = Array.isArray(settlement?.npcs) ? settlement.npcs : [];
  const facesSeat = cards.some((card) => card?.id === SEAT_CARD_ID
    || (!!seatKey && card?.institution?.kind === 'house' && card.institution.key === seatKey));
  return facesSeat ? 0 : 1;
}

// COHERENCE-POWERS-3 (F10): the office-title table moved verbatim to data/officeTitles.js (one source; the card's
// honorific row reads it too), re-exported here for its importers
export { OFFICE_TITLES } from '../../data/officeTitles.js';

/** @param {string} government @param {string} tier @returns {string} */
export function officeTitleFor(government, tier) {
  return OFFICE_TITLES[currentGovernmentName(government)] || CIVIC_OFFICE_BY_SIZE[tier] || 'Mayor'; // CULTURE-TRUE 127 (U6b): an old name reads as the new
}

/**
 * A card's stable id from its house: the roster name's slug (the same name at every regeneration
 * of the same roster), suffixed only where the roster carries the name twice. A veiled house's face
 * (`veil` given) takes the opaque form of people/cardVeil.js :: veiledCardIdFor instead.
 * @param {string} name @param {Set<string>} taken @param {{ seed: unknown } | null} [veil]
 */
function cardIdFor(name, taken, veil = null) {
  const slug = slugify(name, { sep: '_', max: 60, fallback: 'house', empty: 'house' });
  // FIX-PUBLIC-VEIL (the second seat): a veiled house's face is born with an opaque id, so the slug
  // never names the house on a public payload; the loop below is the uniqueness guard for both forms.
  const base = veil ? veiledCardIdFor(veil.seed, slug) : `npc_${slug}`;
  let id = base;
  for (let n = 2; taken.has(id); n += 1) id = `${base}_${n}`;
  taken.add(id);
  return id;
}

/**
 * Run `draw` with `stream` as the ambient stream, restoring the caller's.
 * @template T @param {any} stream @param {() => T} draw @returns {T}
 */
export function onStream(stream, draw) {
  const previous = setActiveRng(stream);
  try { return draw(); } finally { clearActiveRng(previous); }
}

/**
 * THE PERSON HOOK, ONE PER CARD (PEOPLE-3 HOOKS, 2026-11-07; the owner: "one plot hook per NPC
 * rather than multiple"). Each card in the order given draws exactly one line from the hook pool
 * its face is keyed to, on `stream.fork(<card id>)`, refusing a text the roster already holds
 * (the shared registry); the card's `plotHooks` becomes that one line.
 * @param {Array<Record<string, any>>} cards
 * @param {(card: Record<string, any>) => string} poolOf the card's hook pool (poolMap.js :: hookPoolFor)
 * @param {{ fork: (label: string) => any } | null} stream the birth seam's `people-hooks` stream; ambient when null
 * @param {Record<string, any>} config @param {any} hookRegistry
 * @param {HookPlace} place the world law, the roster and the tier the hook lines' declarations read (MERGE-CAR)
 */
export function drawCardHooks(cards, poolOf, stream, config, hookRegistry, place) {
  /** @type {Set<string>} the lines the roster holds so far (the registry's titles, when threaded) */
  const held = hookRegistry?.titles instanceof Set ? hookRegistry.titles : new Set();
  for (const card of cards) {
    const pool = poolOf(card);
    const before = new Set(held);
    const draw = () => drawPersonHook(pool, config, hookRegistry, place);
    let line = stream ? onStream(stream.fork(String(card.id)), draw) : draw();
    // THE POOL RAN DRY (a city holds more faces of one kind than its pool has lines): the line
    // drawn is one the roster already holds, so the next unheld line is taken, DRAW-FREE, from
    // the card's own pool, then the other pools in `dryPoolWalk`'s order, each in authored order
    // from an offset keyed by the card's id. Where every one is held, the repeat stands (the
    // writing wave's W7 HOOKS authors by title; the lane's record counts them).
    if (before.has(String(line).trim())) {
      // W7 HOOKS (WAVE-RULINGS item 15): the card's TITLE pool is walked first, then the category walk.
      // TAIL-TIES-2, the chair's ruling (T7): the walk reads the crisis the draw read (`birthFactsOf`'s config stress)
      const spare = spareHookLine([titlePoolName(card.title), ...dryPoolWalk(pool)], before, String(card.id), Array.isArray(config?.stressTypes) ? { ...place, stress: config.stressTypes.map((/** @type {unknown} */ type) => ({ type })) } : place);
      if (spare !== null) line = spare;
    }
    held.add(String(line).trim());
    card.plotHooks = [line];
  }
}

/**
 * The pools a card whose own pool ran dry walks, in order: its own, then the portable pools whose
 * lines fit any keeper (`other`, the small settlement's, economy, government), then the
 * specialist ones (criminal, military, religious) — a repeated line on one page is the worse
 * fault (the soak's X-50). The MAGIC pool is walked by a magic face alone: its lines speak of
 * spells and wards, which the world law forbids where magic does not work (measured: walking it
 * put 27 settlements of the soak 1,000 on the receipt's `world_law_magic` check).
 * @param {string} own @returns {string[]}
 */
export function dryPoolWalk(own) {
  return [...new Set([own, 'other', 'small_settlement', 'economy', 'government', 'criminal', 'military', 'religious'])];
}

/**
 * THE TITLE POOL (W7 HOOKS, 2026-11-07; WAVE-RULINGS item 15): a dry-pool walk names a card's own
 * title pool as `title:<title>`; `spareHookLine` resolves it from data/personHooksByTitle.js. A title
 * with no authored pool resolves to an empty pool and the walk moves on to the category pools.
 * @param {unknown} title @returns {string}
 */
export function titlePoolName(title) {
  return `title:${String(title || '').trim().toLowerCase()}`;
}

/** @param {string} name @returns {ReadonlyArray<string | Readonly<{ text: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string> }>> | null} the title pool's lines, or null for a category pool */
function titlePoolLines(name) {
  if (!name.startsWith('title:')) return null;
  return PERSON_HOOKS_BY_TITLE[name.slice('title:'.length)] || [];
}

/** A stable non-negative integer from a string (FNV-1a): a walk's offset, no stream read. @param {string} key */
export function hookOffsetOf(key) {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i += 1) { h ^= key.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h;
}

/**
 * Where a card's hook lines are drawn: the world law (its port kind), the roster and the tier — the
 * facts the census's declared rows read (MERGE-CAR).
 * @typedef {{ worldLaw?: { portKind?: 'none'|'maritime'|'river' | null } | null, institutions?: unknown[], tier?: string, stress?: unknown[] }} HookPlace
 */

/**
 * The first line of `pools` (in order; each walked in authored order from the key's offset) that
 * `held` does not hold and `accept` admits; null when none. Draw-free. MERGE-CAR, composed with the
 * rung-2 landing's pool census: a row is a line or a declared `{ text, needs }` (CENSUS-3e), so a
 * row whose `needs` the place's facts refuse is skipped (MERGE-R2's ruling 2: the held set and the
 * declarations refuse together), and the wet line resolves through its declared sibling set
 * (`NPC_HOOK_SIBLINGS`, the F5 inland twin dissolved into its table by CENSUS-1c).
 *
 * ⚡ ONE READING OF EACH FACT PER WALK (GEN-SPEED cure 3, C′, the chair's ruling (a), 2026-11-10).
 * Every row's `resolveDeclared` used to build a NEW `factsOf` and re-read its facts (`guardPresence`
 * re-partitions the whole roster), so a walk read the same answer once per row: on the wizard's
 * heaviest request 350 of a walk's 406 `guardPresence` reads repeated. The walk now builds ONE facts
 * object and reads it through `rememberedFacts`, a memo created here and dropped when the call
 * returns. `factsOf` itself still remembers nothing. EXACT because nothing the facts read is written
 * while the walk runs: the record is the `{ institutions, tier }` literal built here, the roster
 * array and its rows and the world law's port kind are the caller's and are only read, the loop is
 * synchronous, and the only foreign code it calls is `accept` (below). Pinned, not only argued:
 * `tests/generators/spareHookLineFactsWork.test.js` walks a deep-frozen place and roster and gets
 * the lines of the unfrozen walk, so a write would throw instead of going stale.
 *
 * @param {string[]} pools @param {Set<string>} held @param {string} key
 * @param {HookPlace} [place]
 * @param {(line: string) => boolean} [accept] a PURE test of a candidate line's text. It MUST NOT
 *   write to the place, its roster or any roster row (the walk's remembered facts depend on it).
 *   The two callers today hold: `drawCardHooks` (the default, `() => true`) and
 *   `personHooks.js :: truePersonHooks` (`isTrue`, a check of the text against facts computed
 *   before the walk); the frozen-walk pin covers both shapes.
 * @returns {string | null}
 */
export function spareHookLine(pools, held, key, place = {}, accept = () => true) {
  const institutions = Array.isArray(place?.institutions) ? place.institutions : [];
  const once = rememberedFacts(factsOf({ institutions, tier: place?.tier, stress: place?.stress }, { waterKind: place?.worldLaw?.portKind })); // TAIL-TIES-2 (T7): the place's crisis
  const facts = () => once;
  for (const name of [...new Set(pools)]) {
    const pool = /** @type {unknown[]} */ (titlePoolLines(name) ?? NPC_FACTION_LOYALTY[/** @type {keyof typeof NPC_FACTION_LOYALTY} */ (name)] ?? []);
    const start = pool.length ? hookOffsetOf(key) % pool.length : 0;
    for (let i = 0; i < pool.length; i += 1) {
      const row = pool[(start + i) % pool.length];
      const admitted = resolveDeclared(row, { facts, poolId: 'npcData:NPC_FACTION_LOYALTY', surface: 'npcs' }).line;
      if (admitted == null) continue;
      const line = /** @type {string} */ (resolveSibling(lineText(admitted), NPC_HOOK_SIBLINGS, { facts, poolId: 'npcData:NPC_HOOK_SIBLINGS', surface: 'npcs', drawKind: 'T' }));
      if (!held.has(String(line).trim()) && accept(line)) return line;
    }
  }
  return null;
}

/**
 * A facts object read through a memo: each property is read from `live` at most once, on first
 * use, and the same value is answered after. The memo is the returned object itself, so it lives
 * exactly as long as the caller holds it (`spareHookLine` holds it for one walk). A property whose
 * value is a function (`hasInstitution`, `hasOtherNpc`) is remembered as that function, whose
 * calls still read the record live. Frozen, like `factsOf`'s own answer.
 * @template {object} F @param {F} live @returns {F}
 */
function rememberedFacts(live) {
  /** @type {Map<string, unknown>} */
  const seen = new Map();
  /** @type {Record<string, unknown>} */
  const out = {};
  for (const key of Object.keys(live)) {
    Object.defineProperty(out, key, {
      enumerable: true,
      get() {
        if (!seen.has(key)) seen.set(key, /** @type {Record<string, unknown>} */ (live)[key]);
        return seen.get(key);
      },
    });
  }
  return /** @type {F} */ (Object.freeze(out));
}

/**
 * THE CAST: one card per face-bearing house in roster order, the seat always faced.
 *
 * @param {{ tier?: string, institutions?: RosterRow[], powerStructure?: { factions?: Array<Record<string, unknown>>, government?: unknown } | null,
 *   economicState?: Record<string, any> | null, _seed?: unknown, _kept?: Array<{ name?: unknown }> }} settlement the roster and the powers as they
 *   stand, and the record's seed (the salt of a veiled face's opaque id)
 * @param {string} culture
 * @param {Record<string, any>} config the effective config (stress, priorities, the world law's inputs)
 * @param {unknown} generationContext
 * @param {{ fork: (label: string) => any } | null} [rng] the caller's stream; the ambient stream when omitted. [heldDealing] (128-S12): on a reroll, the kept people's "How they deal" lines (Set<string>); a birth passes none
 * @returns {Array<Record<string, any>>} the cards, roster order, display names disambiguated
 */
export function generateRepresentatives(settlement, culture = 'germanic', config = {}, generationContext = null, rng = null, /** @type {Set<string> | null} */ heldDealing = null) {
  const root = rng || getActiveRng();
  if (!root || typeof root.fork !== 'function') throw new Error('representatives: no stream to draw the cast on');
  const tier = String(settlement?.tier || 'town');
  const institutions = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  const powerStructure = settlement?.powerStructure || null;
  // FIX-PUBLIC-VEIL (the second seat): the record's seed salts a veiled face's opaque id. It rides the
  // first argument (never the config, whose seed-keyed pickers it would move): the population step
  // and the section regen pass `_seed`.
  const veil = { seed: settlement?._seed ?? null }; const heldTitleRows = heldDealing instanceof Set ? new Set(heldDealing) : null; // 128-S12: on a reroll, the kept people's lines; each face's title row adds its own. A birth passes none.
  const economicState = settlement?.economicState || {};
  const worldLaw = resolveGenerationWorldLaw(generationContext, config);
  const faces = root.fork(FACES_FORK_LABEL);
  const governing = governingFactionOf(/** @type {any} */ ({ powerStructure }));
  const governingName = nameOf(governing) || null;
  const office = seatOfficeOf(powerStructure);
  const seat = seatHouseOf(institutions, office);
  const hat = governingName ? dualHatHouseOf(institutions, governing, office) : null;
  // The same config context generateNPCs handed every figure: the goal and secret pools read the
  // trade commodity, the dominant power and the prosperity through it.
  const npcConfig = {
    ...config,
    _tradeCommodity: deriveTradeCommodity(economicState, { firstWordFallback: true }),
    _dominantFaction: powerStructure?.factions?.[0]?.faction || null,
    _government: powerStructure?.government ?? null, // MERGE-CAR: CENSUS-4d (R-V) — the goal draw reads the ruler kind the record already has (generateNPCs' npcConfig carries it; the car's birth seams now do too)
    _prosperity: economicState?.prosperity || null,
  };
  // The settlement-scoped anti-repetition registry (see generateNPCs): one loyalty string, one
  // beat, one tell, one speech pattern, one goal, one secret per roster.
  const hookRegistry = { titles: new Set(), themes: new Set(), tells: new Set(), speech: new Set(), features: new Set(), goals: new Set(), secrets: new Set() };
  // COHERENCE-POWERS-7: the town as a title line's declaration reads it (the water home through the world law's port kind;
  // the content settings' governed topics), and the secrets the roster holds so far
  const titleTown = { facts: birthFactsOf({ institutions, config, tier }, worldLaw), boundaries: resolveGenerationContentProfile(config).boundaries, held: hookRegistry.secrets };
  const taken = new Set();
  /** @type {Array<Record<string, any>>} */
  const cards = [];
  // the face-bearing families on this roster, for the yield rule
  const facedFamilies = new Set(institutions
    .filter((house) => house && !isFabricInstitution(house) && typeof faceOfInstitution(house) === 'string' && faceOfInstitution(house) !== FACE_SEAT)
    .map((house) => familyOfInstitution(house)?.key)
    .filter(Boolean));

  /**
   * @param {string} id @param {{ role: string, category: string, titleKey: string }} pool
   * @param {string} title @param {CardInstitution} institution @param {string} hookPool
   */
  // the world law: where magic does not function, a `magic`-category pool (the alchemist, the fortune teller) draws
  // its body and hooks from the mundane `other` pools, as today's generator kept such roles mundane (allowsRole)
  const magicFunctions = typeof worldLaw?.magicFunctions === 'function' ? worldLaw.magicFunctions() : true;
  /** @type {Map<string, string>} card id → the person hook's pool (poolMap.js :: hookPoolFor) */
  const hookPools = new Map();
  // NAME FORMS BUILD 2 (unit 4): the town's names as drawn, and the governing power's seat, for the maker's rule (nameMaker.js)
  const govSeat = governingSeatOf(String(culture), office ? office.government : governingName, undefined, veil.seed); /* N-43, find 2: the seat keyed by the birth as well */ const townNames = townNameLedger(settlement?._kept || [], govSeat ? [govSeat] : []); // `_kept`: the people a reroll keeps; nobody new takes the name of one of them (a birth keeps none)
  const birth = (id, pool, title, institution, hookPool, seatCard = false) => {
    const category = pool.category === 'magic' && !magicFunctions ? 'other' : pool.category;
    const noble = !!governingName && (seatCard || NOBLE_HOUSES.includes(institution.key)) && (office ? office.kind === 'noble' : NOBLE_GOVERNING_POWERS.includes(governingName));
    const naming = { id, houseKey: institution.kind === 'house' ? institution.key : null, veiled: !!institution.veiled, noblePower: noble ? governingName : null, seat: noble ? govSeat : null, lordSeat: lordSeatOf(governingName, govSeat, office), /* NAME FORMS B 1: the town's lord's kindred */
      takenNames: townNames.takenNames, takenGivens: townNames.takenGivens, heldSeats: townNames.heldSeats, birth: veil.seed, heldTown: config.customName };
    const card = onStream(faces.fork(id), () => generateSingleNPC(
      pool.role, pool.titleKey, category, culture, tier, npcConfig, institutions, hookRegistry, worldLaw, { hook: false, title, heldDealing: heldTitleRows, naming, ...(office?.sex && (seatCard || (hat && institution.key === String(hat.house.name || ''))) ? { sex: office.sex } : {}) }, // ITEM 15 (ALLEGIANCE-CAR4): the face's title keys its secret and presentation (poolMap.js :: titleLinesFor)
    ));
    townNames.add(card.name);
    // MERGE-234 (the chair's ruling of 10:4x UTC): a magic-swapped face draws its hook from the pool its
    // EFFECTIVE category maps to after the swap (`other` has its own loyalty list, so no further fallback)
    hookPools.set(id, category !== pool.category ? hookPoolFor(title, null, { category }).pool : hookPool);
    settleTitleLines(card, title, titleTown); // COHERENCE-POWERS-7: a title line the town makes false takes its next admitted line, draw-free
    card.id = id;
    card.title = title;
    // M-1b (the owner, 07:1x UTC): the faction roles dissolve — a representative's ROLE is its
    // institution's title; the pool's role was only the key the card's pools were drawn through.
    card.role = title;
    card.institution = institution;
    card.memberships = [];
    cards.push(card);
  };

  institutions.forEach((house, index) => {
    if (!house || isFabricInstitution(house)) return;
    const face = faceOfInstitution(house);
    if (!face) return;
    const family = familyOfInstitution(house);
    if (family && YIELDS_TO[family.key] && facedFamilies.has(YIELDS_TO[family.key])) return;
    const key = String(house.name || '');
    const isSeat = seat !== null && seat.index === index;
    // ONE PERSON, ONE FACE (COHERENCE-POWERS, the chair's ruling of 2026-11-11, cure (i)): where a house leads
    // (the dual hat), the seat's house bears no face of its own — its face IS the leader, as the hall's is the
    // seat's (R-P1 (c)); the readers that find a house's face by key fall back to the seat holder
    if (isSeat && hat) return;
    if (face === FACE_SEAT) {
      // R-P1 (c): the hall is the seat's building. Where a Government-shelf house rolls, no face;
      // where none does, the hall IS the seat's house and its face is the seat, titled from the
      // governing power.
      if (!isSeat) return;
      const { title } = seatMintTitleFor(governingName || '', office);
      birth(cardIdFor(key, taken, isHideableHouse(house) ? veil : null), seatPoolFor(tier), title, { kind: 'house', key, family: family?.key ?? null, title, veiled: isHideableHouse(house) },
        hookPoolFor(title, null, { seat: true }).pool, true);
      return;
    }
    const pool = isSeat ? seatPoolFor(tier) : poolFor(face, family?.shelf ?? null);
    // FIX-PUBLIC-VEIL (the chair's ruling, shape (a)): the veil bit stamped at birth from the ONE predicate
    // (domain/people/cardVeil.js): a hideable house's face is never named on a public card.
    birth(cardIdFor(key, taken, isHideableHouse(house) ? veil : null), pool, face, { kind: 'house', key, family: family?.key ?? null, title: face, veiled: isHideableHouse(house) },
      hookPoolFor(face, family?.shelf ?? null, { seat: isSeat }).pool, isSeat);
  });

  // R-P2: no seat house and no hall — the seat's face is minted from the governing power; but where the
  // leader wears the dual hat (a house of the town leads, COHERENCE-POWERS), no seat is minted.
  if (!seat && governingName && !hat) {
    const { title } = seatMintTitleFor(governingName, office);
    taken.add(SEAT_CARD_ID);
    birth(SEAT_CARD_ID, seatPoolFor(tier), title, { kind: 'power', key: governingName, family: null, title, veiled: isVeiledPower(governing) },
      hookPoolFor(title, null, { seat: true }).pool, true);
  }

  // R-P4: the `other` powers' faces are minted at the coherence seam (castPowers.js), where the
  // POWERS ARE FINAL — the assembly's replay thins and adds powers after this step (a thorp's
  // Newcomers' Settlement is gone by the record; a stress faction arrives), so a mint here faced
  // powers the record does not carry (measured: 'minted other' 4 -> 109 a tier). Each seam mint is
  // tied to the seat so the social graph reaches it.
  // ONE HOOK PER CARD (PEOPLE-3 HOOKS), in roster order, each on its own keyed fork.
  drawCardHooks(cards, (card) => hookPools.get(card.id) || 'other', root.fork(HOOKS_FORK_LABEL), npcConfig, hookRegistry, { worldLaw, institutions, tier });
  // TAIL-TITLES K-C: the face's word in its holder's drawn form, after every draw the face keys; the role with it (M-1b:
  // role and title stay one word); `institution.title` keeps the face (data/holderTitleForms.js :: faceOfRole)
  // CULTURE-TRUE 127 (the fourteenth chair's 127-35): a 127 face's ROLE keeps the face word, as on the line (a rule reads it: a kept
  // person's reroll slot); her TITLE takes the form, and the print door prints it (officeHolderForms.js :: officeAsHeld)
  for (const card of cards) { const t = titleForHolder(card.title, card.gender); if (t !== card.title) { const face = card.institution?.title; card.title = t; if (card.role === face && !Object.hasOwn(FACES_127, String(face))) card.role = t; } }

  // Draw-free: a name shared by two cards takes a role qualifier, never a second draw.
  return disambiguateNPCDisplayNames(cards);
}

import { currentGovernmentName } from '../../data/governmentNameAliases.js'; // CULTURE-TRUE 127 (U6b): the one alias table
import { seatOfficeOf } from '../../domain/seat/seatOffice.js'; // GOVERNMENT ONE 7; at the end of the file, so no cited line moves
