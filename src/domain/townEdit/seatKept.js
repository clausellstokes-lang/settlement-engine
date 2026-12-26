/**
 * domain/townEdit/seatKept.js: WHO HELD THE SEAT HOLDS IT AGAIN WHEN IT COMES BACK TO THEIR POWER (COHERENCE, 2026-12-24).
 *
 * A maker chooses another ruler and later the first one again, or the Occupiers come and go. The same person rules then, by the same
 * government and for the same reasons for its way; and the Elders or the Officials, who are on the list only while they hold the seat,
 * weigh what they weighed. No roll: what a birth decided is given back, never decided anew.
 *
 * THE MEMORY is `townPlaces.seats`, one entry for each power the seat left by a change, laid at the step's end (placesAnew.js). No reader
 * is given `townPlaces`. An entry gives back only what still holds: the person while they live here and the maker has put nobody else
 * first, the government while the grid leaves it open here, the figures as they stood where the others stand as they were left, else the
 * power's own part of the whole. A power that is given another government and later the first one again has a memory of the same kind,
 * `townPlaces.governments`, one entry for each government that had something to give back: what its ruler was called, and why it was so.
 * @enforced-by tests/domain/townEdit/seatKept.test.js
 */
import { sameJson as same } from '../../kernel/sameJson.js';
import { seatCandidatesOf } from '../dossier/seatHolder.js';
import { isVeiledPower } from '../people/cardVeil.js';
import { nameOf } from '../rulingPower.js';
import { ownWordIn } from '../seat/changeOfRuler.js';
import { decisionOf, layGovernment, seatPowerOf } from '../seat/governmentRecord.js';

/** @typedef {Record<string, any>} Rec */
/**
 * @typedef {Object} SeatMemory
 * @property {string} power
 * @property {string | null} id   who held the seat
 * @property {{ at: number, share: number }} place   their place in the power: where it stood among theirs, and its share
 * @property {boolean} own        they stood for the power itself, and for no house
 * @property {{ role: string, title: string } | null} words   what they were called, where the seat was their only work
 * @property {boolean} wore       their role was the office's word
 * @property {Rec} [house]        the institution they kept for the lord, where the step made them the lord (`changeOfRuler.js :: crownedByHand`)
 * @property {{ box: string, name: string, folk: { box: string, name: string } | null }} by   the government, by its key and its name in the grid, and the folk's beside it
 * @property {Rec[]} way          the reasons for its way
 * @property {true} [born]       this power held the seat at the birth
 * @property {{ parties: string[], issue: string }[]} [quarrels]   the conflicts that stood when the seat left it, and those that waited then, each by its two powers and its issue (peaceEnds.js :: raisedUnderAnother)
 * @property {{ at: number, was: number[], left: number[], raw: number | null } | null} weighs   for a power that left the list: its place there, every figure before and after it left, its own weight
 */

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const rowsOf = (/** @type {Rec} */ s) => list(s?.powerStructure?.factions);
const figuresOf = (/** @type {Rec[]} */ rows) => rows.map((row) => Number(row.power) || 0);
const boxNamed = (/** @type {Rec} */ government) => ({ box: String(government.box ?? ''), name: String(government.name ?? '') });
const placeIn = (/** @type {Rec} */ p, /** @type {string} */ power) => list(p?.memberships).find((m) => m.power === power);

/** What the settlement remembers of a government a power had before its maker gave it another; null where there is nothing. @param {Rec} s @param {string} power @param {{ key: string, name: string, femaleName?: string }} box @returns {SeatMemory | null} */
export const governmentMemoryOf = (s, power, box) => list(s?.townPlaces?.governments).find((entry) => entry.power === power && entry.by?.box === box.key && [box.name, box.femaleName].includes(entry.by.name)) ?? null;

/** What the settlement remembers of a power that held the seat; null where it never lost it by a change. @param {Rec} s @param {string} power @returns {SeatMemory | null} */
export const seatMemoryOf = (s, power) => list(s?.townPlaces?.seats).find((entry) => entry.power === power) ?? null;

/**
 * The power of the one who ruled at the birth, while the seat is another's: they keep their place in it and follow no other ruler, whomever
 * their institution serves now. Everybody else stands as at a birth under who rules. @param {Rec} s @param {Rec} person @returns {string | null}
 */
export const ownPowerOfDeposed = (s, person) => list(s?.townPlaces?.seats)
  .find((entry) => entry.born && entry.id === String(person?.id) && entry.power !== seatPowerOf(/** @type {any} */ (s)) && placeIn(person, entry.power))?.power ?? null;

/**
 * The memory of the seat a step took from a power, or of the government it took from the power that still rules, laid on the record the step
 * leaves. An occupation's seat is not remembered: the Occupiers leave the settlement with it.
 * @param {Rec} before the record at the step's start @param {Rec} s the record at its end, its `townPlaces` written
 */
export function rememberSeat(before, s) {
  const seat = before?.powerStructure?.seat;
  const power = seat ? seatPowerOf(/** @type {any} */ (before)) : '';
  if (!power || !s?.powerStructure?.seat || seat.kind === 'occupation') return;
  const rulesOn = seatPowerOf(/** @type {any} */ (s)) === power;
  if (rulesOn && same(boxNamed(s.powerStructure.seat), boxNamed(seat))) return;
  const [then, now] = [before, s].map(rowsOf);
  const at = then.findIndex((row) => nameOf(row) === power);
  const holder = /** @type {Rec | undefined} */ (seatCandidatesOf(/** @type {any} */ (before))[0]);
  const held = holder && list(holder.memberships);
  const mine = held?.findIndex((m) => m.power === power) ?? -1;
  const after = holder && list(s.npcs).find((p) => p.id === holder.id);
  /** @type {SeatMemory} */
  const entry = {
    power, id: mine >= 0 && after ? String(holder.id) : null, // one who left the settlement in the same step is not remembered
    place: { at: Math.max(0, mine), share: Number(held?.[mine]?.share) || 0 },
    own: !!after && holder.institution?.kind === 'power' && holder.institution.key === power,
    words: after && after.title !== holder.title ? { role: String(holder.role ?? ''), title: String(holder.title ?? '') } : null,
    wore: !!after && !!seat.title && holder.role === seat.title && holder.title !== holder.role,
    ...(holder?.institution?.kind === 'house' && after?.institution?.kind === 'power' && after.institution.key === power ? { house: structuredClone(holder.institution) } : {}),
    by: { ...boxNamed(seat), folk: seat.folk ? boxNamed(seat.folk) : null },
    way: structuredClone(list(before.townPlaces?.reasons ?? seat.why?.way)),
    weighs: at < 0 || now.some((row) => nameOf(row) === power) ? null
      : { at, was: figuresOf(then), left: figuresOf(now), raw: Number.isFinite(then[at].rawPower) ? then[at].rawPower : null },
  };
  const kept = s.townPlaces ?? {};
  if (!rulesOn) {
    const seats = list(kept.seats);
    const born = !seats.length || seats.some((e) => e.power === power && e.born); // the first seat a change took was the birth's
    // those that stood, and those that waited then: for the end of a crisis, or for a power that was away (crisisQuarrels.js, peaceEnds.js)
    const { crisisQuarrels, goneQuarrels } = before.townPlaces ?? {};
    const quarrels = [...list(before.conflicts ?? before.powerStructure.conflicts), ...list(crisisQuarrels).flatMap((m) => list(m.was)), ...list(goneQuarrels).map((m) => m.was)].map((c) => ({ parties: structuredClone(c.parties), issue: c.issue }));
    s.townPlaces = { ...kept, seats: [...seats.filter((e) => e.power !== power), { ...entry, ...(born ? { born } : {}), quarrels }] };
  }
  else if (entry.way.length || entry.words || entry.wore) {
    s.townPlaces = { ...kept, governments: [...list(kept.governments).filter((e) => e.power !== power || !same(e.by, entry.by)), entry] };
  }
}

/** A person who leaves the settlement leaves its memory too: the seat goes back without them. @param {Rec} s written in place @param {string} id */
export function forgetPerson(s, id) {
  for (const key of ['seats', 'governments']) {
    if (!list(s?.townPlaces?.[key]).some((entry) => entry.id === id)) continue;
    s.townPlaces = { ...s.townPlaces, [key]: list(s.townPlaces[key]).map((entry) => (entry.id === id ? { ...entry, id: null, words: null, wore: false, own: false } : entry)) };
  }
}

/**
 * The one who held the seat is first in the power again, with the place they had. @param {Rec} s written in place
 * @param {SeatMemory | null} kept @returns {Rec | null} the person; null where the memory names nobody who can take it
 */
export function holderBack(s, kept) {
  const people = list(s.npcs);
  const person = kept?.id ? people.find((p) => String(p.id) === kept.id && !p.ousted) : null;
  if (!kept || !person || people.some((p) => p !== person && (p.handPlaces ?? []).includes(kept.power) && placeIn(p, kept.power)?.rank === 1)) return null;
  const { power } = kept;
  const veiled = rowsOf(s).some((row) => nameOf(row) === power && isVeiledPower(row));
  if (kept.own && person.institution && person.institution.key !== power) return null; // they have found other work since
  if (kept.own && !person.institution) person.institution = { kind: 'power', key: power, family: null, title: kept.words?.title ?? person.title, veiled };
  const held = list(person.memberships);
  if (!placeIn(person, power)) held.splice(kept.place.at, 0, { power, rank: 1, share: kept.place.share, veiled });
  person.memberships = held.map((m) => (m.power === power ? { ...m, rank: 1 } : m));
  // whoever was first in between stands by the one sum again, at the step's end
  for (const p of people) if (p !== person && placeIn(p, power)?.rank === 1) p.memberships = list(p.memberships).map((m) => (m.power === power ? { ...m, rank: null } : m));
  return person;
}

/** What the seat's holder was called, given back with it, where the seat's leaving had taken it from them. @param {Rec} s written in place @param {SeatMemory | null} kept @param {Rec | null} holder who took the seat again */
export function wordsBack(s, kept, holder) {
  const person = holder && list(s.npcs).find((p) => p.id === holder.id);
  if (!kept || !person) return;
  const title = s.powerStructure?.seat?.title;
  const { house } = kept; // the house they kept is theirs again, where it still stands and they have found no other work since
  if (house && person.institution?.kind === 'power' && person.institution.key === kept.power && list(s.institutions).some((i) => i.name === house.key)) person.institution = structuredClone(house);
  if (kept.words && person.title === ownWordIn(kept.power)) Object.assign(person, kept.words);
  else if (kept.wore && title && person.role === person.title) person.role = title;
}

/**
 * The list with a power on it again that had left it with the seat: in its place, and every figure as it stood where the others stand as
 * they were left; else its own part of the whole, the others sharing the rest as they stand.
 * @param {Rec} ps the powers, the seat laid @param {SeatMemory | null} kept @param {number[]} stood the figures before it came back @returns {Rec}
 */
export function weighedAgain(ps, kept, stood) {
  const rows = list(ps.factions);
  const mine = kept?.weighs ? rows.find((row) => nameOf(row) === kept.power) : null;
  if (!kept?.weighs || !mine) return ps;
  const { at, was, left, raw } = kept.weighs;
  const others = rows.filter((row) => row !== mine);
  const sum = figuresOf(others).reduce((a, b) => a + b, 0);
  const part = was[at] / was.reduce((a, b) => a + b, 0);
  if (!(sum > 0) || !(part > 0) || !(part < 1)) return ps;
  const figure = same(stood, left) && others.length === was.length - 1 ? (/** @type {number} */ i) => was[i < at ? i : i + 1] : (/** @type {number} */ i) => ((Number(others[i].power) || 0) / sum) * (1 - part) * 100;
  const next = others.map((row, i) => ({ ...row, power: figure(i) }));
  next.splice(at, 0, { ...mine, power: part * 100, ...(raw !== null && 'rawPower' in mine ? { rawPower: raw } : {}) });
  return layGovernment(/** @type {any} */ ({ ...ps, factions: next }), /** @type {any} */ (decisionOf(/** @type {any} */ (ps))));
}
