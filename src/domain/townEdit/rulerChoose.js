/**
 * domain/townEdit/rulerChoose.js: THE MAKER CHOOSES WHO RULES (R82; the owner's word of 2026-12-22: "And users can also choose which power is
 * ruling too"). ONE STEP, `choose-ruler`, `{ kind, power }`: the seat passes to a power of the settlement by the function the Realm's change of
 * rulers uses (`seat/changeOfRuler.js :: seatPassedTo`), and nothing else is new.
 *
 * WHAT MOVES: the mark; the government, laid for the new power by its own way of ruling, with its first person's title; the Elders' or the
 * Officials' own weight, which stands on the list while they hold the seat and leaves it with the seat (R-17); the reason, read again from the
 * facts. The cut of legitimacy for the ruler's place is laid again once, by the end of every step (`backsFeed.js :: stepEnd`). A power that held
 * the seat before has its own ruler, government and weight back (`seatKept.js`): nothing of it is rolled anew.
 * Every power weighs what it weighs under this ruler (`choiceWeighed.js`), and the people of the government's own institutions (the mint, the
 * courthouse) stand for whoever rules, as at a birth, at the step's end (placesAnew.js). WHAT DOES NOT: every institution, every other person's
 * power. The former ruler stays in their own power, in the place the one sum gives them.
 *
 * IT READS AS THE SETTLEMENT'S OWN FACT: no word of the record tells that the seat was passed (no mark of a rise or a fall, no former
 * government, no grudge, no recent conflict). A place of Organized Crime keeps its reader's face like any other.
 *
 * REFUSALS, the record untouched: `bad_change`; `not_an_option` (no seat on the record, the occupiers in it, a power that is not offered, or
 * the one that rules).
 * @enforced-by tests/domain/townEdit/rulerChoose.test.js
 */
import { nameOf } from '../rulingPower.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { settleClergyAfterTransfer } from '../factions/clergyLines.js';
import { blocLeansOn } from '../seat/blocRows.js';
import { crownedByHand, isPlainHolder, plainHolderOf, rolesAfterTheSeat, seatPassedTo } from '../seat/changeOfRuler.js';
import { seatPowerOf } from '../seat/governmentRecord.js';
import { seatOfficeOf } from '../seat/seatOffice.js';
import { HOLDER_LINES } from '../../generators/power/seatedRoster.js';
import { dualHatHouseOf } from '../../generators/people/representatives.js';
import { GOVERNMENT_BOXES } from '../../data/governmentGrid.js';
import { applyFactionRenameToSettlement } from '../factionRename.js';
import { boxOfSeat, choiceDelta, governmentNameFollows, layBox, openBoxesOf } from './governmentChoose.js';
import { namesAway, standsAgain } from './makersNames.js';
import { holderBack, seatMemoryOf, weighedAgain, wordsBack } from './seatKept.js';
import { weighedUnder } from './choiceWeighed.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {{ id: string, name: string, line: string, on: boolean }} RulerChoice */

export const CHOOSE_RULER = 'choose-ruler';

/** @param {Rec} s @returns {Rec[]} */
const rowsOf = (s) => (Array.isArray(s?.powerStructure?.factions) ? s.powerStructure.factions.filter(Boolean) : []);
/** The rows that are powers: a bloc or a movement leans on one and never holds the seat. @param {Rec} s @returns {Rec[]} */
const powersOf = (s) => rowsOf(s).filter((row) => row.isGoverning || !blocLeansOn(row));

/** Do the occupiers hold the seat? No other power is offered while they do. @param {Rec} settlement @returns {boolean} */
export const occupiersRule = (settlement) => settlement?.powerStructure?.seat?.kind === 'occupation';

/** The powers a maker may seat, the settlement's own and the Elders or the Officials, in the list's order. @param {Rec} settlement @returns {RulerChoice[]} */
export function rulerChoicesOf(settlement) {
  if (!settlement?.powerStructure?.seat || occupiersRule(settlement)) return [];
  const plain = plainHolderOf(settlement.tier);
  const listed = powersOf(settlement).map((row) => ({ id: nameOf(row), name: nameOf(row), line: String(row.desc || ''), on: row.isGoverning === true }));
  if (rowsOf(settlement).some((row) => isPlainHolder(row, plain))) return listed;
  const { own, row } = folkAway(settlement) ?? { own: plain, row: /** @type {Rec} */ ({}) };
  return [...listed, { id: own, name: own, line: String(row.desc ?? HOLDER_LINES.folk), on: false }];
}

/** The Elders or the Officials as their maker left them, while they are away; undefined where nobody changed them. @param {Rec} settlement */
const folkAway = (settlement) => namesAway(settlement).find((name) => name.forge === plainHolderOf(settlement.tier));

/**
 * WHY THIS POWER HOLDS THE SEAT, from the facts as they stand: nobody else is here; nobody is stronger; another is as strong; or a stronger
 * power stands beside it, and the place trusts the ruler all the same, or is used to them.
 * @param {Rec} s @returns {import('../seat/seatContest.js').SeatWhyKey}
 */
function whyFromTheFacts(s) {
  const powers = powersOf(s);
  const mine = Number(powers.find((row) => row.isGoverning)?.power) || 0;
  const others = powers.filter((row) => !row.isGoverning).map((row) => Number(row.power) || 0);
  if (!others.length) return 'alone';
  const most = Math.max(...others);
  if (mine >= most) return mine > most ? 'strongest' : 'old_order';
  return s.powerStructure.publicLegitimacy?.isApproved ? 'good_name' : 'old_order_over';
}

/** The first person of the power, where it has none yet: the face of the house its leader comes from, as at a birth. @param {Rec} s @param {string} power */
export function seatAFirst(s, power) {
  const people = Array.isArray(s.npcs) ? s.npcs : [];
  if (people.some((n) => Array.isArray(n?.memberships) && n.memberships.some((/** @type {Rec} */ m) => m?.power === power && m?.rank === 1))) return;
  const row = rowsOf(s).find((f) => nameOf(f) === power);
  // made and not born (R90): under a crown too, the one a maker seats comes from a standing house of the town
  const office = row?.isGoverning ? seatOfficeOf(s.powerStructure) : null;
  const hat = dualHatHouseOf(liveInstitutions(s), row, office && { ...office, crown: false });
  const card = hat && people.find((n) => n?.institution?.kind === 'house' && n.institution.key === String(hat.house.name || '') && Array.isArray(n.memberships));
  if (!card) return;
  const held = card.memberships.find((/** @type {Rec} */ m) => m?.power === power);
  if (held) held.rank = 1;
  else card.memberships.push({ power, rank: 1, share: 0, veiled: false });
}

/**
 * The seat passed to another power, with its government, its title and the people's words, and no power weighed under it yet.
 * @param {Rec} settlement written in place @param {string} winner @returns {{ before: Rec, old: Rec, born: boolean, way: any[] }} `way`: the reasons of a government the power had before
 */
function seated(settlement, winner) {
  const before = structuredClone(settlement);
  const away = folkAway(settlement);
  if (away?.own === winner) { // they take the seat by the forge's name for them, and stand again as their maker left them
    applyFactionRenameToSettlement(settlement, away.own, away.forge);
    delete settlement.townPlaces.powers;
    const done = seated(settlement, away.forge);
    standsAgain(settlement, away);
    settlement.townPlaces = { ...settlement.townPlaces, powers: before.townPlaces.powers };
    return { ...done, before };
  }
  const old = before.powerStructure.seat;
  const from = seatPowerOf(before);
  const plain = plainHolderOf(settlement.tier);
  const born = old.from === 'born';
  // who held this seat until it left them, by which government, and what the Elders or the Officials weighed then
  const kept = seatMemoryOf(settlement, winner);

  const own = rowsOf(settlement).find((row) => nameOf(row) === winner);
  const words = own && 'modifiers' in own ? own.modifiers : null;
  let ps = weighedAgain(seatPassedTo(/** @type {any} */ (settlement), { winner, cause: 'appointment', tick: null, gain: 0, fallen: null }), kept, rowsOf(before).map((row) => Number(row.power) || 0));
  // no word that the power has risen
  ps.factions = ps.factions.map((/** @type {Rec} */ row) => {
    if (nameOf(/** @type {any} */ (row)) !== winner) return { ...row };
    const { modifiers: _risen, ...rest } = row;
    return words ? { ...rest, modifiers: words } : rest;
  });
  const factions = ps.factions.map((/** @type {Rec} */ row) => ({ ...row, ...(nameOf(/** @type {any} */ (row)) === plain && !row.desc ? { desc: HOLDER_LINES.folk } : {}) }));
  const holder = factions.find((/** @type {Rec} */ row) => row.isGoverning);
  const labels = new Map(rowsOf(before).map((row) => [nameOf(row), row.powerLabel]));
  settleClergyAfterTransfer(factions, new Set(factions.filter((/** @type {any} */ row) => row === holder || labels.get(nameOf(row)) !== row.powerLabel)), holder);
  settlement.powerStructure = { ...ps, factions };

  settlement.npcs = /** @type {any} */ (rolesAfterTheSeat(settlement.npcs, { power: from, title: old.title ?? null }));
  const again = holderBack(settlement, kept);
  seatAFirst(settlement, winner);
  // the government this power had, or the one the seat's move rolled, in this people's own words; what a crisis says of whoever governs is carried on
  const { seat } = settlement.powerStructure;
  const open = openBoxesOf(settlement);
  const back = kept && boxOfSeat(kept.by, open);
  const box = back ?? boxOfSeat(seat, open) ?? GOVERNMENT_BOXES.find((b) => b.key === seat.box);
  const said = born ? { ...old, modifiers: (old.modifiers ?? []).filter((/** @type {string} */ m) => m !== 'vacant') } : {};
  if (box) layBox(settlement, box, said, null, back && kept.by.folk ? boxOfSeat(kept.by.folk, GOVERNMENT_BOXES.filter((b) => b.power === 'folk')) : null);
  if (box?.way === 'crown') settlement.npcs = /** @type {any} */ (crownedByHand(settlement.npcs, winner));
  wordsBack(settlement, kept, again);
  return { before, old, born, way: back ? kept?.way ?? [] : [] };
}

/**
 * The settlement with another power in its seat, read before the choice is worked: which governments that power can have. No power weighs anew in it,
 * and it is never saved. @param {Rec} settlement @param {string} power @returns {Rec}
 */
export function withRulerSeated(settlement, power) {
  const s = structuredClone(settlement);
  if (rulerChoicesOf(s).some((c) => c.id === power && !c.on)) seated(s, power);
  return s;
}

/**
 * @param {Rec} settlement the door's copy @param {Rec} change
 * @returns {{ ok: true, settlement: Rec, delta: import('./delta.js').DeltaLine[] } | { ok: false, code: string }}
 */
function apply(settlement, change) {
  if (typeof change.power !== 'string') return { ok: false, code: 'bad_change' };
  if (!rulerChoicesOf(settlement).some((c) => c.id === change.power && !c.on)) return { ok: false, code: 'not_an_option' };
  const { before, old, born, way } = seated(settlement, change.power);
  const weighed = weighedUnder(before, settlement);
  if (born) settlement.powerStructure.seat.why = { seat: whyFromTheFacts(settlement), way: structuredClone(way) };
  governmentNameFollows(settlement, String(old.name || ''), settlement.powerStructure.seat.name);
  return { ok: true, settlement, delta: choiceDelta(before, settlement, 'ruler', weighed) };
}

export default { kind: CHOOSE_RULER, apply };
