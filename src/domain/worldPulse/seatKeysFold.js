/**
 * domain/worldPulse/seatKeysFold.js: A REALM's STORED KEYS FOLLOW A FOLDED COUNCIL (GOVERNMENT ONE 12). The Realm keeps what a power
 * did under a key made of its name: a faction's state, the ledger of two powers, the ladder of a power's people, the blocs. When a
 * saved settlement's old council leaves the list of powers (`seat/foldSeat.js`), the power in the seat carries the council's name among
 * its `formerNames`; here every key of that name is read as the power's.
 *
 * Where the power had an entry of its own beside the council's, its own stands and the council's goes: what a power did is not added
 * to what its office did. Run at the head of each advance, once a key is moved there is none left to move, and a Realm with no such
 * key is handed back by reference. Pure: no draw, no clock.
 * @enforced-by tests/domain/worldPulse/seatKeysFold.test.js
 */
import { getSpatialLedger, setSpatialLedger } from '../spatial/distanceRead.js';
import { seatOfRecord } from '../seat/seatRead.js';
import { governingFactionOf, nameOf } from '../rulingPower.js';
import { ladderFactionKey } from './npcLadderFactionMembership.js';
import { factionPairKey } from './factionPairLedger.js';
import { stablePart } from './stablePart.js';

/** @typedef {Record<string, unknown>} Bag */
/** @param {unknown} value @returns {Bag} */
const bag = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? /** @type {Bag} */ (value) : {});

/** Every string of `value` that is exactly a key of `names`, as its new name; the same reference where none is. @param {unknown} value @param {ReadonlyMap<string, string>} names @returns {unknown} */
function renamed(value, names) {
  if (typeof value === 'string') return names.get(value) ?? value;
  if (Array.isArray(value)) {
    const next = value.map((each) => renamed(each, names));
    if (next.every((each, i) => each === value[i])) return value;
    return next.every((each) => typeof each === 'string') ? [...new Set(next)] : next;
  }
  if (!value || typeof value !== 'object') return value;
  let moved = false;
  /** @type {Bag} */
  const out = {};
  for (const [key, each] of Object.entries(value)) {
    out[key] = renamed(each, names);
    if (out[key] !== each) moved = true;
  }
  return moved ? out : value;
}

/** A map's entries with their keys moved: an entry under an old key takes the new one where nothing stands there yet. @param {Bag} map @param {(key: string) => string | null} move null: the entry goes @param {(value: unknown) => unknown} read @returns {Bag} */
function rekeyed(map, move, read) {
  let moved = false;
  /** @type {Bag} */
  const out = {};
  for (const [key, value] of Object.entries(map)) {
    const to = move(key);
    if (to === key) { out[key] = read(value); if (out[key] !== value) moved = true; } else moved = true;
  }
  for (const [key, value] of Object.entries(map)) {
    const to = move(key);
    if (to && to !== key && !Object.hasOwn(out, to)) out[to] = read(value);
  }
  return moved ? out : map;
}

/**
 * @template {object} W
 * @param {W} worldState @param {{ settlements?: ReadonlyArray<{ id?: unknown, settlement?: unknown }> } | null | undefined} snapshot
 * @returns {W}
 */
export function withSeatKeysFolded(worldState, snapshot) {
  /** @type {Bag} */
  let next = /** @type {Bag} */ (worldState);
  for (const item of snapshot?.settlements || []) {
    const settlement = /** @type {import('../rulingPower.js').RulingPowerSettlement | null} */ (item?.settlement || null);
    if (seatOfRecord(settlement)?.from !== 'folded') continue;
    const row = governingFactionOf(settlement);
    const now = nameOf(row);
    const former = /** @type {{ formerNames?: unknown }} */ (row || {}).formerNames;
    const standing = new Set((settlement?.powerStructure?.factions || []).map(nameOf));
    const olds = (Array.isArray(former) ? former : []).filter((name) => typeof name === 'string' && name && name !== now && !standing.has(name));
    if (!row || !now || !olds.length) continue;
    const sid = String(item.id ?? '');
    const id = `${sid}:${stablePart(/** @type {{ id?: unknown }} */ (row).id || now)}`;
    const key = ladderFactionKey(/** @type {Parameters<typeof ladderFactionKey>[0]} */ (row));
    /** @type {Map<string, string>} */
    const names = new Map(olds.flatMap((name) => [
      [name, now], [`${sid}:${stablePart(name)}`, id], [ladderFactionKey({ faction: name }), key], [stablePart(name), stablePart(now)],
    ]));
    const read = (/** @type {unknown} */ value) => renamed(value, names);
    const move = (/** @type {string} */ k) => names.get(k) ?? k;

    const states = rekeyed(bag(next.factionStates), move, (value) => (String(bag(value).settlementId) === sid ? read(value) : value));
    const pairs = rekeyed(bag(next.factionPairStates), (k) => {
      const ends = k.split('|');
      if (ends.length !== 2 || !ends.some((end) => names.has(end))) return k;
      const [a, b] = ends.map(move);
      return a === b ? null : factionPairKey(a, b); // the quarrel of a power with its own council
    }, (value) => value);
    const read2 = Object.fromEntries(Object.entries(pairs).map(([k, value]) => [k, k.split('|').includes(id) ? read(value) : value]));
    const blocs = bag(next.politicsLedgers);
    const bloc = Object.hasOwn(blocs, sid) ? read(blocs[sid]) : undefined;
    const ladder = bag(getSpatialLedger(/** @type {never} */ (next), 'npcLadder'));
    const record = bag(ladder[sid]);
    const rungs = rekeyed(bag(record.factions), move, read);

    if (states !== next.factionStates && next.factionStates) next = { ...next, factionStates: states };
    if (next.factionPairStates && Object.keys(read2).some((k) => read2[k] !== bag(next.factionPairStates)[k])) next = { ...next, factionPairStates: read2 };
    else if (next.factionPairStates && Object.keys(read2).length !== Object.keys(bag(next.factionPairStates)).length) next = { ...next, factionPairStates: read2 };
    if (bloc !== undefined && bloc !== blocs[sid]) next = { ...next, politicsLedgers: { ...blocs, [sid]: bloc } };
    if (record.factions && rungs !== record.factions) next = /** @type {Bag} */ (setSpatialLedger(/** @type {never} */ (next), 'npcLadder', { ...ladder, [sid]: { ...record, factions: rungs } }));
  }
  return /** @type {W} */ (next);
}
