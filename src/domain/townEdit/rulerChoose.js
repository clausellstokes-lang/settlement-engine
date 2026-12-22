/**
 * domain/townEdit/rulerChoose.js: THE MAKER CHOOSES WHO RULES (R82; the owner's word of 2026-12-22: "And users can also choose which power is
 * ruling too"). ONE STEP, `choose-ruler`, `{ kind, power }`: the seat passes to a power of the settlement by the function the Realm's change of
 * rulers uses (`seat/changeOfRuler.js :: seatPassedTo`), and nothing else is new.
 *
 * WHAT MOVES: the mark; the government, laid for the new power by its own way of ruling, with its first person's title; the Elders' or the
 * Officials' own weight, which stands on the list while they hold the seat and leaves it with the seat (R-17); the reason, read again from the
 * facts. The cut of legitimacy for the ruler's place is laid again once, by the end of every step (`backsFeed.js :: stepEnd`).
 * WHAT DOES NOT: every power's own strength, every house, every person. The former ruler keeps their place in their own power.
 *
 * IT READS AS THE SETTLEMENT'S OWN FACT: no word of the record tells that the seat was passed (no mark of a rise or a fall, no former
 * government, no grudge, no recent conflict). A place of Organized Crime keeps its reader's face like any other.
 *
 * REFUSALS, the record untouched: `bad_change`; `not_an_option` (no seat on the record, the occupiers in it, a power that is not offered, or
 * the one that rules).
 * @enforced-by tests/domain/townEdit/rulerChoose.test.js
 */
import { nameOf } from '../rulingPower.js';
import { settleClergyAfterTransfer } from '../factions/clergyLines.js';
import { blocLeansOn } from '../seat/blocRows.js';
import { crownedByHand, plainHolderOf, rolesAfterTheSeat, seatPassedTo } from '../seat/changeOfRuler.js';
import { decisionOf, layGovernment, seatPowerOf } from '../seat/governmentRecord.js';
import { FOLK_WEIGHT } from '../seat/seatContest.js';
import { seatOfficeOf } from '../seat/seatOffice.js';
import { HOLDER_LINES } from '../../generators/power/seatedRoster.js';
import { dualHatHouseOf } from '../../generators/people/representatives.js';
import { GOVERNMENT_BOXES } from '../../data/governmentGrid.js';
import { boxOfSeat, choiceDelta, governmentNameFollows, layBox, openBoxesOf } from './governmentChoose.js';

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
  return listed.some((c) => c.id === plain) ? listed : [...listed, { id: plain, name: plain, line: HOLDER_LINES.folk, on: false }];
}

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
function seatAFirst(s, power) {
  const people = Array.isArray(s.npcs) ? s.npcs : [];
  if (people.some((n) => Array.isArray(n?.memberships) && n.memberships.some((/** @type {Rec} */ m) => m?.power === power && m?.rank === 1))) return;
  const row = rowsOf(s).find((f) => f.isGoverning);
  // made and not born (R90): under a crown too, the one a maker seats comes from a house of the town
  const office = seatOfficeOf(s.powerStructure);
  const hat = dualHatHouseOf(s.institutions, row, office && { ...office, crown: false });
  const card = hat && people.find((n) => n?.institution?.kind === 'house' && n.institution.key === String(hat.house.name || '') && Array.isArray(n.memberships));
  if (!card) return;
  const held = card.memberships.find((/** @type {Rec} */ m) => m?.power === power);
  if (held) held.rank = 1;
  else card.memberships.push({ power, rank: 1, share: 0, veiled: false });
}

/**
 * @param {Rec} settlement the door's copy @param {Rec} change
 * @returns {{ ok: true, settlement: Rec, delta: import('./delta.js').DeltaLine[] } | { ok: false, code: string }}
 */
function apply(settlement, change) {
  if (typeof change.power !== 'string') return { ok: false, code: 'bad_change' };
  const winner = change.power;
  if (!rulerChoicesOf(settlement).some((c) => c.id === winner && !c.on)) return { ok: false, code: 'not_an_option' };
  const before = structuredClone(settlement);
  const old = before.powerStructure.seat;
  const from = seatPowerOf(before);
  const plain = plainHolderOf(settlement.tier);
  const born = old.from === 'born';

  // the Elders or the Officials come onto the list with the seat, at their own weight
  if (!rowsOf(settlement).some((row) => nameOf(row) === winner)) {
    const weight = born ? FOLK_WEIGHT[String(settlement.tier).toLowerCase()] ?? FOLK_WEIGHT.town : 0;
    const like = rowsOf(settlement)[0] || {};
    settlement.powerStructure.factions.push({ faction: plain, category: 'government', desc: HOLDER_LINES.folk, power: weight,
      ...('rawPower' in like ? { rawPower: weight } : {}), ...('powerLabel' in like ? { powerLabel: '' } : {}) });
  }
  const own = rowsOf(settlement).find((row) => nameOf(row) === winner);
  const words = own && 'modifiers' in own ? own.modifiers : null;
  let ps = /** @type {Rec} */ (seatPassedTo(/** @type {any} */ (settlement), { winner, cause: 'appointment', tick: null, gain: 0, fallen: null }));
  // no word that the power has risen
  ps.factions = ps.factions.map((/** @type {Rec} */ row) => {
    if (nameOf(/** @type {any} */ (row)) !== winner) return { ...row };
    const { modifiers: _risen, ...rest } = row;
    return words ? { ...rest, modifiers: words } : rest;
  });
  // and they leave it with the seat (a place saved before keeps its list)
  if (born && from === plain) ps = /** @type {Rec} */ (layGovernment({ ...ps, factions: ps.factions.filter((/** @type {any} */ row) => nameOf(row) !== plain) }, /** @type {any} */ (decisionOf(ps))));
  const factions = ps.factions.map((/** @type {Rec} */ row) => ({ ...row }));
  const holder = factions.find((/** @type {Rec} */ row) => row.isGoverning);
  const labels = new Map(rowsOf(before).map((row) => [nameOf(row), row.powerLabel]));
  settleClergyAfterTransfer(factions, new Set(factions.filter((/** @type {any} */ row) => row === holder || labels.get(nameOf(row)) !== row.powerLabel)), holder);
  settlement.powerStructure = { ...ps, factions };

  settlement.npcs = /** @type {any} */ (rolesAfterTheSeat(settlement.npcs, { power: from, title: old.title ?? null }));
  seatAFirst(settlement, winner);
  // the government the seat's move rolled, in this people's own words; what a crisis says of whoever governs is carried on
  const { seat } = settlement.powerStructure;
  const box = boxOfSeat(seat, openBoxesOf(settlement)) ?? GOVERNMENT_BOXES.find((b) => b.key === seat.box);
  const said = born ? { ...old, modifiers: (old.modifiers ?? []).filter((/** @type {string} */ m) => m !== 'vacant') } : {};
  if (box) layBox(settlement, box, said, null);
  if (box?.way === 'crown') settlement.npcs = /** @type {any} */ (crownedByHand(settlement.npcs, winner));
  if (born) settlement.powerStructure.seat.why = { seat: whyFromTheFacts(settlement), way: [] };
  governmentNameFollows(settlement, String(old.name || ''), settlement.powerStructure.seat.name);
  return { ok: true, settlement, delta: choiceDelta(before, settlement, 'ruler') };
}

/** The settlement as this choice would leave it; the one handed is untouched. null where the choice is refused. @param {Rec} settlement @param {string} power @returns {Rec | null} */
export function previewRuler(settlement, power) {
  const done = apply(structuredClone(settlement), { kind: CHOOSE_RULER, power });
  return done.ok ? done.settlement : null;
}

export default { kind: CHOOSE_RULER, apply };
