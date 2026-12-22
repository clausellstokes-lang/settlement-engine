/**
 * domain/seat/changeOfRuler.js: THE SEAT PASSES TO ANOTHER POWER, on a record whose government stands apart from its powers
 * (GOVERNMENT ONE 12). `rulingPower.js :: transferRulingPower` is the one door; it hands a record with a `powerStructure.seat` here
 * and keeps its own road for a record that was never folded.
 *
 * WHAT MOVES: the mark, from one power's row to the other's; on a saved settlement, whose office still has a share, that part with it.
 * Where the ranking decided the seat no figure moves: a power's figure is its own strength, in the seat or out of it. No row is renamed, none is copied, no
 * council is put back among the powers, and no power is written as the power behind a government. The power that lost the seat keeps
 * its row, its own weight and its own ties.
 *
 * THE WAY IS ROLLED ONCE (R-14): a new holder rolls how it rules out of its own row of the grid, with no leaning, on a stream the
 * settlement's seed and the change itself name (`wayOfRuling.js :: rollWayOnce`), never on the pulse's own, so no other draw of the
 * Realm moves. The answer is stored on the seat; an undo and a replay read it. A holder that comes back after an occupation rolls
 * nothing: the seat it had is laid again.
 *
 * THE ELDERS OR THE OFFICIALS stand on the list while they hold the seat (R-17): where the ranking decided the seat they come onto it at
 * their own weight and leave it when another power takes it. Under an occupation their row stays, for the seat goes back to them.
 *
 * Pure: no clock, no store, no draw but that one keyed stream.
 * @enforced-by tests/domain/worldPulse/newHolderRollsOnce.test.js
 */
import { boxFor, folkBoxFor, governmentOfBox } from '../../data/governmentGrid.js';
import { decisionOf, layGovernment, withoutCrisis, withStandingBack } from './governmentRecord.js';
import { ownKindOf } from './seatTable.js';
import { rollWayOnce } from './wayOfRuling.js';
import { blocLeansOn } from './blocRows.js';
import { FOLK_WEIGHT } from './seatContest.js';

/** @typedef {import('./governmentRecord.js').SeatedPowerStructure} SeatedPowerStructure */
/** @typedef {import('./governmentRecord.js').SeatDecision} SeatDecision */
/** @typedef {import('./governmentRecord.js').PowerRow & { modifiers?: string[] }} Row */
/** @typedef {{ name?: unknown, role?: unknown, title?: unknown, gender?: unknown, ousted?: unknown, memberships?: Array<{ power?: unknown, rank?: unknown }> }} Card */
/** @typedef {{ powerStructure?: SeatedPowerStructure | null, tier?: string, npcs?: unknown, _seed?: unknown, id?: unknown, name?: unknown }} SeatedTown */

/** The plain name of who holds a place that no other power holds. @param {unknown} tier @returns {'Elders' | 'Officials'} */
export function plainHolderOf(tier) {
  return ['thorp', 'hamlet', 'village'].includes(String(tier ?? '').toLowerCase()) ? 'Elders' : 'Officials';
}
/** The occupiers as a power of the town. */
export const OCCUPIERS = 'The Occupiers';

/** @param {Row | null | undefined} row */
const nameOf = (row) => String(row?.faction || row?.name || '').trim();
/** @param {unknown} value */
const figure = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : 0);
/** @param {unknown} value */
const partOf = (value) => Math.max(0, Math.min(1, figure(value)));

/**
 * The power a change of ruler names: its row; the seat's own standing power under an occupation; or the plain name of the place, which
 * may always be given back to its own people. null where the town holds no such power.
 * @param {SeatedTown} town @param {string} name @returns {Row | null}
 */
export function namedPowerOf(town, name) {
  const target = String(name || '').trim().toLowerCase();
  const rows = /** @type {Row[]} */ (town.powerStructure?.factions || []);
  const row = target ? rows.find((f) => nameOf(f).toLowerCase() === target) : null;
  if (row) return row;
  const back = town.powerStructure?.seat?.standing?.power;
  if (back && back.toLowerCase() === target) return { faction: back, power: 0 };
  const plain = plainHolderOf(town.tier);
  return target === plain.toLowerCase() ? { faction: plain, power: 0, desc: '', category: 'government' } : null;
}

/**
 * The power that takes the seat where this one rises. A bloc or a movement never holds a seat the ranking decided (R-7): it rises for the
 * power it leans on, the strongest of that kind that stands. null where none stands, or where the town knows no such power. On a saved
 * town every row rises for itself, as it did.
 * @param {SeatedTown} town @param {string} name @returns {string | null}
 */
export function risingPowerOf(town, name) {
  const named = namedPowerOf(town, name);
  const seat = town.powerStructure?.seat;
  const at = { occupied: !!seat?.standing };
  const kind = seat?.from === 'born' ? blocLeansOn(named, at) : null;
  if (!named || !kind) return named ? nameOf(named) : null;
  if (kind === 'occupation') return OCCUPIERS;
  if (kind === 'government') return plainHolderOf(town.tier);
  const behind = (town.powerStructure?.factions || []).filter((f) => !blocLeansOn(f, at) && (f.isGoverning ? seat?.kind : ownKindOf(f)) === kind);
  return nameOf(behind.sort((a, b) => figure(b.power) - figure(a.power))[0]) || null;
}

/** The first of a power: the card that stands at rank 1 in it and has not been put out. @param {unknown} npcs @param {string} power @returns {Card | null} */
function firstOf(npcs, power) {
  return (Array.isArray(npcs) ? /** @type {Card[]} */ (npcs) : [])
    .find((n) => !!n && !n.ousted && Array.isArray(n.memberships) && n.memberships.some((m) => m?.power === power && m?.rank === 1)) || null;
}

/** The box of a new holder: rolled once out of its own row; the folk's of that way where the grid has no row for it at this size.
 * @param {{ kind: string, tier: string, seed: string, at: string }} from */
function rolledBoxOf(from) {
  const rolled = rollWayOnce(from);
  const box = rolled ? boxFor({ ...from, way: rolled.way, share: rolled.share }) : null;
  return { box: box ?? folkBoxFor({ tier: from.tier, way: rolled?.way }), sex: rolled?.sex ?? null };
}

/**
 * The structure with the seat passed to `winner`, and nothing else of the record decided: legitimacy, stability and the news are the
 * door's.
 * @param {SeatedTown} town
 * @param {{ winner: string, cause: string, tick: number | null, gain: number, fallen: string | null }} change
 *   gain: the points the winner's own weight rises by; fallen: the word the deposed power's row takes, or null for none
 * @returns {SeatedPowerStructure}
 */
export function seatPassedTo(town, { winner, cause, tick, gain, fallen }) {
  const ps = /** @type {SeatedPowerStructure} */ (town.powerStructure);
  const was = /** @type {SeatDecision} */ (decisionOf(ps));
  const rows = /** @type {Row[]} */ (ps.factions || []);
  const found = rows.find((f) => nameOf(f) === winner) || null;
  const tier = String(town.tier || '');
  const plain = was.from === 'born' ? plainHolderOf(tier) : null;
  const named = /** @type {Row} */ (found || { ...namedPowerOf(town, winner), ...(winner === plain ? folkFiguresOf(tier, rows[0]) : {}) });
  const marked = /** @type {Row} */ (rows.find((f) => nameOf(f) === was.power));

  // the row's own words: the winner rises, the deposed power keeps what it is and says that it fell
  const risen = { ...named, power: Math.max(0, Math.min(100, Math.round(figure(named.power) + gain))), modifiers: [...(named.modifiers || []), 'ascendant'] };
  const readied = rows.map((f) => (f === found ? risen : f === marked
    ? { ...f, ...(fallen ? { modifiers: [...(f.modifiers || []), fallen] } : {}), legitimacyCrisis: false, crisisNote: null } : f));
  const roster = { ...ps, factions: found ? readied : [...readied, risen] };

  const back = was.standing;
  if (back && back.power === winner) return withoutOccupiers(withStandingBack(roster));

  // the office and a standing crisis keep the points they had: their parts are taken anew of the winner's row
  const office = figure(marked?.power) * partOf(was.officePart);
  const kind = winner === OCCUPIERS ? 'occupation' : ownKindOf(risen);
  // a crisis council is the government a coup overthrows and a conquest ends; it stands through a vote or an appointment
  const crisis = kind === 'occupation' || cause === 'coup' ? null : was.crisis;
  const pressed = figure(marked?.power) * partOf(crisis?.part);
  const whole = risen.power + office + pressed;
  const seed = String(town._seed ?? town.id ?? town.name ?? '');
  const at = [cause, tick ?? 'now', winner, (/** @type {{ previousGovernments?: unknown[] }} */ (ps).previousGovernments || []).length].join('.');
  const { box, sex } = rolledBoxOf({ kind, tier, seed, at });
  // a title of two forms is the ruler's own: the first of the power, where the record holds one
  const ruler = firstOf(town.npcs, winner)?.gender;
  const wears = ruler === 'male' || ruler === 'female' ? ruler : 'male';
  const government = /** @type {import('./governmentRecord.js').Government} */ ({ ...governmentOfBox(box, { sex: sex ? (ruler ? wears : sex) : null }) });
  const { standing: _standing, ...kept } = was;
  const passed = layGovernment(roster, {
    ...kept, ...government, modifiers: [cause === 'coup' ? 'seized_power' : cause],
    power: winner, kind, sex: sex ? (ruler ? wears : sex) : null,
    officePart: whole > 0 ? office / whole : was.officePart,
    crisis: crisis ? { ...crisis, part: whole > 0 ? pressed / whole : 0 } : null,
    // under an occupation the town keeps whom it goes back to; a second occupier does not make the first one the town's own
    standing: kind !== 'occupation' ? null : was.standing ?? {
      power: was.power, kind: was.kind, sex: was.sex, officePart: standingPartOf(was),
      government: { way: was.way, box: was.box, name: was.name, title: was.title, desc: was.desc, modifier: was.modifier, modifiers: was.modifiers, verdicts: was.verdicts },
    },
    folk: /** @type {import('./governmentRecord.js').Government} */ ({ ...governmentOfBox(folkBoxFor({ tier, way: box.way })) }),
    why: null, vacant: false,
  });
  if (was.power !== plain || kind === 'occupation') return passed;
  return layGovernment({ ...passed, factions: (passed.factions || []).filter((f) => nameOf(f) !== plain) }, /** @type {SeatDecision} */ (decisionOf(passed)));
}

/** The Elders' or the Officials' own weight, by the keys the other rows have. @param {string} tier @param {Row | undefined} like @returns {Partial<Row>} */
function folkFiguresOf(tier, like) {
  const power = FOLK_WEIGHT[tier.toLowerCase()] ?? FOLK_WEIGHT.town;
  return { power, ...(like && 'rawPower' in like ? { rawPower: power } : {}), ...(like && 'powerLabel' in like ? { powerLabel: '' } : {}) };
}

/** The occupiers' row leaves with the occupation, and the rest are brought to the whole again. @param {SeatedPowerStructure} ps @returns {SeatedPowerStructure} */
function withoutOccupiers(ps) {
  const decision = decisionOf(ps);
  const left = /** @type {Row[]} */ (ps.factions || []).filter((f) => f.isGoverning || !(f.modifiers || []).includes('occupier'));
  return decision && left.length !== (ps.factions || []).length ? layGovernment({ ...ps, factions: left }, decision) : ps;
}

/**
 * A crisis of the town has ended (`crisisLifecycle.js`): the government it raised leaves with it and the standing one is back; an
 * occupation gives the seat back to whom it was taken from. No roll in either. The same structure where the seat holds nothing of it.
 * @param {SeatedPowerStructure} ps @param {ReadonlyArray<string>} ended the types of the crisis that ended
 * @param {ReadonlyArray<string>} standing the types that still stand @returns {SeatedPowerStructure}
 */
export function seatAfterCrisis(ps, ended, standing) {
  const seat = ps?.seat;
  if (!seat) return ps;
  if (seat.crisis && ended.includes(seat.crisis.kind) && !standing.includes(seat.crisis.kind)) return withoutCrisis(ps);
  const occupied = ['occupied', 'occupation'];
  if (seat.standing && ended.some((type) => occupied.includes(type)) && !standing.some((type) => occupied.includes(type))) return withoutOccupiers(withStandingBack(ps));
  return ps;
}

/** The office's part of the standing seat once no crisis weighs on it. @param {SeatDecision} was @returns {number} */
function standingPartOf(was) {
  const left = 1 - partOf(was.crisis?.part);
  return left > 0 ? Math.min(1, partOf(was.officePart) / left) : 0;
}

/**
 * The person of the seat after a change: the deposed first who wore the office's own word as their role takes back their own (the
 * word is the government's, and it has gone); every other card stands. The same list where no one wore it.
 * @param {unknown} npcs @param {{ power: string, title: string | null }} was @returns {unknown}
 */
export function rolesAfterTheSeat(npcs, was) {
  const first = was.title ? firstOf(npcs, was.power) : null;
  if (!first || first.role !== was.title || !first.title || first.title === first.role) return npcs;
  return /** @type {Card[]} */ (npcs).map((n) => (n === first ? { ...n, role: n.title } : n));
}
