/**
 * domain/townEdit/placeChange.js: THE PLACE'S KINDS (the owner's orders 98 and 99 of 2026-12-24).
 *
 * THE CHANGES: `{ kind: 'change-place', size?, population?, terrain?, route?, threat?, resources?: 'keep' | 'land' }` and
 * `{ kind: 'change-resource', key, state: 'none' | 'there' | 'abundant' | 'depleted' }`. Refused with `bad_population`, `bad_place`,
 * `bad_resource` (a value outside the lists and limits of placeFit.js), `nothing_changed`, `no_seed`, `custom_content_held`, and the
 * door's own. What does not go together is never refused: the page says it in red, and the Outlook page as it says it today.
 *
 * WHAT IT DOES:
 *   1. writes the change into the settings, where a birth would have put it (placeSettings.js): the size and a number of people of that size, and the
 *      resources stay as they are unless the maker takes those of the new land;
 *   2. works the settlement over twice by the simulator's own functions (houseWorking.js :: workTown), over the same institutions, the
 *      same people, the same crises and the same seat, once over the record and once over the changed one, and takes only the units the
 *      two workings differ on (`takeUnits`): the goods, the food, the income, the powers, the defence, the services, what the place wants
 *      for, why it is here, how one arrives, how it eats;
 *   3. tells every line again that names the land, the road, the size, the number of people or a resource and is no longer true
 *      (placeWords.js).
 *   4. calls a power that goes by another name at the new size (the Manor, the Gentry, the Nobility; the Elders, the Officials) by that
 *      name, through the whole record: it is the same power, so its people, its ties, its words and its rule stay with it. One its maker
 *      named goes by that name at every size (makersNames.js).
 *   5. marks the houses that stand in a place too small for them as their maker's choice (`keptAtSize`).
 * WHAT STAYS: the institutions, the people, the crises and the past, row for row. Listed by code: part `history` `history_held`; a
 * power no person is a member of, a membership whose power is gone (houseLines.js :: powersLeft).
 */
import { sameJson } from '../../kernel/sameJson.js';
import { holdsCustomContent, SETTLED_KEYS, takeUnits, WORKED_PARTS, workTown } from './houseWorking.js';
import { powersLeft } from './houseLines.js';
import { getEditedPaths } from '../userEdits.js';
import { applyFactionRenameToSettlement } from '../factionRename.js';
import { calledOtherwiseAt } from '../seat/majorPowers.js';
import { heldSeatOf } from './heldSeat.js';
import { housesToldForSize } from './houseKept.js';
import { tensionsOfToday } from './crisisTensions.js';
import { CHANGE_PLACE, CHANGE_RESOURCE, PLACE_FIELDS, placeFault, placeOf, resourceFault, resourceStateOf } from './placeFit.js';
import { asAtFirst, linesBetween, PLACE_WAS, withTheWayBack } from './firstPlace.js';
import { INSTITUTION_TIERS } from '../../data/institutionalCatalog.js';
import { institutionSizes } from './institutionSizes.js';
import { tellAtItsSize } from './placeWords.js';
import { SETTINGS_HOMES, writePlace, writeResource } from './placeSettings.js';

/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */
/** @typedef {Record<string, any>} Rec */
/** @typedef {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[], asItWas?: boolean, renamed?: Array<[string, string]> } | { ok: false, code: string }} Answer */

/** The parts a place's working may move. */
const PLACE_PARTS = Object.freeze([...WORKED_PARTS, 'arrivalScene', 'pressureSentence', 'prominentRelationship', 'activeConditions', 'culturalIdentity', 'isolationSupport']);
/** What the change reads of a working beyond them. */
const PLACE_READS = Object.freeze([...PLACE_PARTS, 'institutions', 'history']);

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.map(rec) : []);

/** @param {string} size */
const rankOf = (size) => INSTITUTION_TIERS.indexOf(/** @type {typeof INSTITUTION_TIERS[number]} */ (size));

/**
 * THE HOUSES A MAKER KEEPS IN A PLACE TOO SMALL FOR THEM STAND BY THEIR CHOICE (round 2, class 9): marked as one forced at Create above its size is
 * (`outOfTier`, `nativeTier`: the check then says it as a choice and Outlook prints it), and unmarked where the place is large enough again. One that
 * stood above its size before the change is as it was; what a maker forced or added keeps its own mark.
 * @param {Rec[]} houses @param {string} was the size @param {string} now @returns {Rec[]}
 */
function keptAtSize(houses, was, now) {
  if (was === now) return houses;
  return houses.map((house) => {
    const { smallest = null } = institutionSizes(String(house.name)) ?? {};
    if (!smallest || house.forcedByToggle === true || house.isCustom) return house;
    if (house.outOfTier === true && rankOf(String(house.nativeTier)) <= rankOf(now)) { const { outOfTier: _mark, nativeTier: _size, ...stands } = house; return stands; }
    return !house.outOfTier && rankOf(smallest) > rankOf(now) && rankOf(smallest) <= rankOf(was) ? { ...house, outOfTier: true, nativeTier: smallest } : house;
  });
}

/** What the maker changed, and what followed of it. */
const SETTLED = new Set(['tier', 'population', ...SETTINGS_HOMES]);
/** The door's lines of the change. @param {Rec} before @param {Rec} after @returns {DeltaLine[]} */
const linesOf = (before, after) => linesBetween(before, after, (part) => (SETTLED.has(part) ? 'place_changed' : 'place_worked'));

/** What the maker wrote on the settlement's own lines (its arrival, why it is here) stands. @param {Rec} before @param {Rec} settlement */
function makersOwnStay(before, settlement) {
  for (const path of getEditedPaths(before)) {
    const [part] = path.split('.');
    if (Object.hasOwn(before, part) && PLACE_PARTS.includes(part) && !sameJson(before[part], settlement[part])) settlement[part] = before[part];
  }
}

/**
 * The settlement worked over once its settings hold the change.
 * @param {Rec} settlement the record, written in place @param {Rec} saved the record as it was saved, the unity of the powers' people included
 * @param {(changed: Rec) => void} write lays the change on a copy of the record's own homes
 * @returns {Answer}
 */
function workedOver(settlement, saved, write) {
  if (settlement._seed == null && settlement.id == null) return { ok: false, code: 'no_seed' };
  if (holdsCustomContent(settlement)) return { ok: false, code: 'custom_content_held' };
  // how the settlement lives where no road reaches it is asked again for the new place: the working holds what the record holds
  const { isolationSupport: _held, ...changed } = settlement;
  write(changed);
  // changed back to its first place, it is the settlement as it was
  const asItWas = saved._config && !changed._config?.[PLACE_WAS] ? asAtFirst(saved) : null;
  if (asItWas && asItWas !== saved) return { ok: true, settlement: asItWas, delta: linesOf(saved, asItWas), left: [], asItWas: true };
  const roster = Array.isArray(settlement.institutions) ? settlement.institutions : [];
  const opts = { holdSeat: heldSeatOf(settlement), reads: PLACE_READS };
  const first = workTown(settlement, roster, opts);
  const kept = keptAtSize(list(roster), String(settlement.tier), String(changed.tier ?? settlement.tier));
  const second = workTown(changed, kept, opts);
  const { parts } = takeUnits(settlement, first, second, first, PLACE_PARTS);

  const before = structuredClone(settlement);
  for (const [part, value] of Object.entries(parts)) settlement[part] = value;
  for (const key of ['tier', 'population', ...SETTINGS_HOMES]) if (Object.hasOwn(changed, key)) settlement[key] = changed[key];
  for (const key of SETTLED_KEYS) if (!sameJson(rec(first.config)[key], rec(second.config)[key])) settlement.config = { ...settlement.config, [key]: rec(second.config)[key] };
  settlement.institutions = kept.map((inst) => {
    const [a, b] = [first, second].map((w) => list(w.institutions).find((i) => i.name === inst.name)?.desc);
    if (a === undefined || b === undefined || sameJson(a, b) || sameJson(inst.desc, b)) return inst;
    return { ...inst, desc: b };
  });
  const troubles = [true, false].map((add) => tensionsOfToday(settlement, first, second, '', add));
  tellAtItsSize(settlement, before.tier);
  housesToldForSize(before, settlement);
  makersOwnStay(before, settlement);
  const renamed = calledOtherwiseAt(settlement, settlement.tier);
  for (const [name, now] of renamed) { applyFactionRenameToSettlement(settlement, name, now); quarrelsRenamed(settlement, name, now); } // and what a crisis kept of the conflicts (crisisQuarrels.js)
  const today = (/** @type {unknown} */ name) => renamed.find(([was]) => was === name)?.[1] ?? name;
  const known = new Set(powersLeft(before).map((l) => JSON.stringify({ ...l, thing: l.thing.kind === 'power' ? { ...l.thing, name: today(l.thing.name) } : l.thing, ...(l.where ? { where: today(l.where) } : {}) })));
  // the way back is laid at the step's end (`atTheEnd`), so its home is named here
  const delta = [...linesOf(before, settlement).filter((l) => !(l.thing.name === '_config' && l.field === PLACE_WAS)), { op: /** @type {'change'} */ ('change'), thing: { kind: 'part', name: '_config' }, field: PLACE_WAS, cause: 'place_changed' }];
  /** @type {LeftLine[]} */
  const left = [];
  if (!sameJson(first.history, second.history)) left.push({ thing: { kind: 'part', name: 'history' }, cause: 'history_held' });
  left.push(...powersLeft(settlement).filter((l) => !known.has(JSON.stringify(l))), ...troubles.flatMap((t) => t.left));
  return { ok: true, settlement, delta, left, ...(renamed.length ? { renamed } : {}) };
}

/** @param {Rec} settlement @param {Rec} asked @param {Rec} [saved] @returns {Answer} */
function applyPlace(settlement, asked, saved = settlement) {
  const was = /** @type {Rec} */ (placeOf(settlement));
  // its own size with its own people is no change, also where the Realm has carried the number past the size's bounds
  const { size, population, ...rest } = asked;
  const change = size === was.size && population === was.population ? rest : asked;
  const fault = placeFault(change);
  if (fault) return { ok: false, code: fault };
  const moves = (/** @type {string} */ part) => change[part] !== undefined && change[part] !== was[part];
  // the size and the number of people are one part: where either moves, both are laid
  const people = moves('size') || moves('population');
  const to = Object.fromEntries(PLACE_FIELDS.filter((part) => (part === 'size' || part === 'population' ? people : moves(part))).map((part) => [part, change[part]]));
  if (!Object.keys(to).length) return { ok: false, code: 'nothing_changed' };
  return workedOver(settlement, saved, (changed) => writePlace(changed, to, change.resources === 'land' ? 'land' : 'keep'));
}

/** @param {Rec} settlement @param {Rec} change @param {Rec} [saved] @returns {Answer} */
function applyResource(settlement, change, saved = settlement) {
  const fault = resourceFault(change);
  if (fault) return { ok: false, code: fault };
  if (resourceStateOf(settlement.config, change.key) === change.state) return { ok: false, code: 'nothing_changed' };
  return workedOver(settlement, saved, (changed) => writeResource(changed, change.key, change.state));
}

export const changePlace = { kind: CHANGE_PLACE, apply: applyPlace, atTheEnd: withTheWayBack };
export const changeResource = { kind: CHANGE_RESOURCE, apply: applyResource, atTheEnd: withTheWayBack };
import { quarrelsRenamed } from './crisisQuarrels.js'; // the one line of the conflicts' lane here; at the end, so no cited line moves
