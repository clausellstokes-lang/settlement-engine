/**
 * domain/townEdit/governmentChoose.js: THE MAKER CHOOSES THE GOVERNMENT (R82; the owner's word of 2026-12-22: "if a user changes
 * government type. Yes they should be able to change government type, the titles (culturally dependent) should reflect the government
 * type"). ONE STEP, `choose-government`, `{ kind, name }`: `name` is a name the power in the seat can have at this size, as the grid has it.
 *
 * WHAT MOVES: the seat's way, name, line, form and ruler's title, the verdicts of the box, and the reader's face of it (the folk's box of the
 * same way); the sentences that say the old name follow it; every power weighs what it weighs under this government (`choiceWeighed.js`: what
 * each institution owes a crown it does not owe a council). WHAT DOES NOT: who rules, any institution. The reasons
 * for the old way go: a maker's choice needs none. While a crisis's council governs, the choice is laid on the government that comes back;
 * whether one governs is told by the crises that stand and the power in the seat (`data/governmentGrid.js :: governmentOfCrisis`).
 *
 * REFUSALS, the record untouched: `bad_change`; `not_an_option` (no seat on the record, a name the grid does not leave open here, or the
 * government the seat has); `name_held_power`, `name_held_person`: another already goes by that name.
 * @enforced-by tests/domain/townEdit/governmentChoose.test.js
 */
import { sameJson } from '../../kernel/sameJson.js';
import { applyFactionRenameToSettlement } from '../factionRename.js';
import { powerNameHeldBy } from '../powerNameHeld.js';
import { decisionOf, layGovernment, seatPowerOf, withoutCrisis } from '../seat/governmentRecord.js';
import { crownedByHand, rolesAfterTheSeat } from '../seat/changeOfRuler.js';
import { defenseFactsOf } from '../defense/defenseFacts.js';
import { liveInstitutionNames } from '../facts/liveInstitutionNames.js';
import { GOVERNMENT_BOXES, boxHasTwoForms, folkBoxFor, governmentOfBox, governmentOfCrisis, gridPowerOf } from '../../data/governmentGrid.js';
import { officeTitleOfSeat } from '../../data/cultureOfficeTitles.js';
import { withSeatTitle } from '../../data/seatTitles.js';
import { peopleKeyOf } from '../../generators/people/peopleKeyOf.js';
import { activeCrisisTypes } from '../facts/crisisKind.js';
import { resolveSettlementCulture } from '../resolveCulture.js';
import { boxOfSeat } from '../seat/titleAsHeld.js';
import { seatCandidatesOf } from '../dossier/seatHolder.js';
import { weighedUnder } from './choiceWeighed.js';
import { governmentMemoryOf, wordsBack } from './seatKept.js';

export { boxOfSeat };

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('../../data/governmentGrid.js').GovernmentBox} GovernmentBox */
/** @typedef {{ id: string, name: string, title: string | null, line: string, on: boolean }} GovernmentChoice  `id` the grid's name, `name` in the ruler's form */

export const CHOOSE_GOVERNMENT = 'choose-government';

/** What the grid's names ask of a place. @param {Rec} s @returns {import('../../data/governmentGrid.js').GridFacts} */
function gridFactsHere(s) {
  const forces = defenseFactsOf(/** @type {any} */ (s));
  return {
    garrison: forces.hasGarrison, watchAlone: forces.hasWatch && !forces.hasMilitia, soldiers: forces.hasGarrison || forces.hasMercenary,
    cityState: liveInstitutionNames(s).includes('City-state government'),
  };
}

/** The ruler's sex, as their card has it; else as the seat has it. @param {Rec} s @returns {'male' | 'female' | null} */
export function rulerSexOf(s) {
  const power = seatPowerOf(s);
  const card = (Array.isArray(s.npcs) ? s.npcs : []).find((n) => Array.isArray(n?.memberships)
    && n.memberships.some((/** @type {Rec} */ m) => m?.power === power && m?.rank === 1));
  const sex = card?.gender ?? s.powerStructure.seat.sex;
  return sex === 'male' || sex === 'female' ? sex : null;
}

/**
 * The boxes the grid leaves open to a maker for the power in the seat: every name at this size, whatever its part of the roll; a name that
 * stands by a fact (a garrison, a city-state) only where the fact does. @param {Rec} s @returns {ReadonlyArray<Readonly<GovernmentBox>>}
 */
export function openBoxesOf(s) {
  const seat = s?.powerStructure?.seat;
  if (!seat) return [];
  const power = gridPowerOf(seat.kind);
  const tier = String(s.tier ?? '').toLowerCase();
  const facts = gridFactsHere(s);
  /** @param {string} of */
  const openTo = (of) => GOVERNMENT_BOXES.filter((b) => b.power === of && (b.tiers.includes(tier) || !!b.handTiers?.includes(tier))
    && !(b.fact && !facts[b.fact]) && !(b.needs && !facts[b.needs]));
  const own = openTo(power);
  return own.length ? own : openTo('folk'); // a power the grid has no row for at this size rules by the folk's ways, as a change of ruler lays it
}

/**
 * A box as this place's own government: its name in the ruler's form, its title in the word of the people here (`data/seatTitles.js`).
 * @param {Rec} s @param {Readonly<GovernmentBox>} box @param {'male' | 'female' | null} sex @returns {ReturnType<typeof governmentOfBox> & { first?: string }}
 */
function governmentHere(s, box, sex) {
  const culture = resolveSettlementCulture(s);
  return withSeatTitle(governmentOfBox(box, { sex }), box, { tier: String(s.tier ?? '').toLowerCase(), culture, people: peopleKeyOf(culture, s._seed ?? s.id), sex });
}

/** The governments a maker may choose, in the grid's own order; none where the record names no seat. @param {Rec} settlement @returns {GovernmentChoice[]} */
export function governmentChoicesOf(settlement) {
  const open = openBoxesOf(settlement);
  if (!open.length) return [];
  const sex = rulerSexOf(settlement);
  const now = boxOfSeat(settlement.powerStructure.seat, open);
  return open.map((b) => {
    const government = governmentHere(settlement, b, sex);
    return { id: b.name, name: government.name, title: officeTitleOfSeat(government, sex), line: b.line, on: b === now };
  });
}

/** The government a maker's choice is about, without a crisis's: its name and its ruler's title. @param {Rec} settlement @returns {{ name: string, title: string | null }} */
export function chosenGovernmentOf(settlement) {
  const seat = settlement.powerStructure.seat;
  return { name: String(seat.name || ''), title: officeTitleOfSeat(seat, rulerSexOf(settlement)) };
}

/**
 * LAY A BOX ON THE SEAT, written on the record handed: the one writer of both choices (who rules, and by what government). It moves no figure.
 * @param {Rec} settlement @param {Readonly<GovernmentBox>} box
 * @param {{ desc?: unknown, box?: unknown, modifier?: unknown, modifiers?: unknown }} said the seat whose words of a crisis are carried on
 * @param {import('../seat/governmentRecord.js').SeatWhy | null} why
 * @param {Readonly<GovernmentBox> | null} [face] the folk's box beside it, where the settlement remembers which it was
 */
export function layBox(settlement, box, said, why, face = null) {
  const sex = rulerSexOf(settlement);
  let ps = settlement.powerStructure;
  // A CRISIS'S GOVERNMENT IS LAID OR LIFTED BY THE CRISES THAT STAND and the power now in the seat, never by the one the seat held before
  // (R89); a crown given while the heir is not agreed has its regent
  const held = ps.seat.crisis;
  const pressed = governmentOfCrisis(activeCrisisTypes(settlement), governmentHere(settlement, box, sex), ps.seat.kind);
  const stays = !!held && held.kind === pressed?.kind;
  if (held && !stays) ps = withoutCrisis(ps);
  const decision = /** @type {import('../seat/governmentRecord.js').SeatDecision} */ (decisionOf(ps));
  const { tier } = settlement;
  // what a crisis said of whoever governs stands after the box's own line, and stays
  const was = GOVERNMENT_BOXES.find((b) => b.key === said.box && String(said.desc ?? '').startsWith(b.line));
  const tail = was ? String(said.desc).slice(was.line.length) : '';
  /** @param {Readonly<GovernmentBox>} b */
  const laid = (b) => /** @type {any} */ ({ first: null, ...governmentHere(settlement, b, sex), desc: `${b.line}${tail}`, modifier: said.modifier ?? null, modifiers: said.modifiers ?? [] });
  const folkBox = face ?? GOVERNMENT_BOXES.find((b) => b.power === 'folk' && b.way === box.way && b.name === box.name && b.tiers.includes(tier))
    ?? folkBoxFor({ tier, way: box.way, facts: gridFactsHere(settlement) });
  settlement.powerStructure = layGovernment(ps, {
    ...decision, ...laid(box), sex: boxHasTwoForms(box) ? sex : null, folk: laid(folkBox),
    crisis: !pressed ? null : stays && decision.crisis
      ? { ...decision.crisis, government: { ...decision.crisis.government, way: pressed.government.way, verdicts: pressed.government.verdicts } }
      : { kind: pressed.kind, part: 0, government: /** @type {any} */ (pressed.government) },
    why,
  });
}

/** The powers a choice took off the list, put on it or moved (SAMPLE CURES S3): the Elders leave with the seat, and every weight is shared anew. @param {Rec} before @param {Rec} after @returns {import('./delta.js').DeltaLine[]} */
function powerLinesOf(before, after) {
  const byName = (/** @type {Rec} */ s) => new Map((Array.isArray(s.powerStructure?.factions) ? s.powerStructure.factions : []).map((/** @type {Rec} */ row) => [String(row?.faction || row?.name || ''), row]));
  const [was, now] = [byName(before), byName(after)];
  const cause = 'government_chosen';
  /** @type {import('./delta.js').DeltaLine[]} */
  const lines = [];
  for (const name of new Set([...was.keys(), ...now.keys()])) {
    const [old, row] = [was.get(name), now.get(name)];
    const thing = /** @type {const} */ ({ kind: 'power', name });
    if (!old || !row) lines.push({ op: row ? 'add' : 'remove', thing, cause });
    else for (const field of new Set([...Object.keys(old), ...Object.keys(row)])) if (!sameJson(old[field], row[field])) lines.push({ op: 'change', thing, field, cause });
  }
  const order = (/** @type {Map<string, Rec>} */ m, /** @type {Map<string, Rec>} */ other) => [...m.keys()].filter((name) => other.has(name)).join('|');
  if (order(was, now) !== order(now, was)) lines.push({ op: 'change', thing: { kind: 'part', name: 'powerStructure.factions' }, field: 'order', cause });
  return lines;
}

/**
 * The parts of the record a choice moved, as the door lists them. @param {Rec} before @param {Rec} after @param {string} field
 * @param {readonly string[]} [weighed] the parts that moved with the powers' weights; any other holds the old government's name
 * @returns {import('./delta.js').DeltaLine[]}
 */
export function choiceDelta(before, after, field, weighed = []) {
  /** @type {import('./delta.js').DeltaLine[]} */
  const delta = [{ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field, cause: 'government_chosen' }, ...powerLinesOf(before, after)];
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (key !== 'powerStructure' && !sameJson(before[key], after[key])) delta.push({ op: 'change', thing: { kind: 'part', name: key }, cause: weighed.includes(key) ? 'government_chosen' : 'name_followed' });
  }
  return delta;
}

/** The sentences that say an old government's name say the new; never where a power goes by that same name. @param {Rec} s @param {string} old @param {string} name */
export function governmentNameFollows(s, old, name) {
  const rows = Array.isArray(s.powerStructure.factions) ? s.powerStructure.factions : [];
  if (old && old !== name && !rows.some((/** @type {Rec} */ r) => (r?.faction || r?.name) === old)) applyFactionRenameToSettlement(s, old, name);
}

/**
 * @param {Rec} settlement the door's copy @param {Rec} change
 * @returns {{ ok: true, settlement: Rec, delta: import('./delta.js').DeltaLine[] } | { ok: false, code: string }}
 */
function apply(settlement, change) {
  if (typeof change.name !== 'string') return { ok: false, code: 'bad_change' };
  const open = openBoxesOf(settlement);
  const box = open.find((b) => b.name === change.name);
  const old = settlement.powerStructure?.seat;
  if (!box || (box === boxOfSeat(old, open) && [box.name, box.femaleName].includes(old.name))) return { ok: false, code: 'not_an_option' };
  const sex = rulerSexOf(settlement);
  const chosen = governmentHere(settlement, box, sex);
  const held = chosen.name === old.name ? null : powerNameHeldBy(settlement, old.name, chosen.name, null);
  if (held && held.kind !== 'carried') return { ok: false, code: `name_held_${held.kind}` };

  const before = structuredClone(settlement);
  // one born to a crown keeps it under another crown
  if (box.way !== 'crown' || old.way !== 'crown') settlement.npcs = /** @type {any} */ (rolesAfterTheSeat(settlement.npcs, { power: seatPowerOf(settlement), title: old.title ?? null })); // the old office's word leaves the ruler's card
  governmentNameFollows(settlement, old.name, chosen.name); // the sentences first, as a rename of the government has them
  // a government this power had before has its reasons again, the folk's beside it, and its ruler what they were called (seatKept.js)
  const power = seatPowerOf(settlement);
  const kept = governmentMemoryOf(settlement, power, box);
  layBox(settlement, box, old, old.why ? { ...old.why, way: structuredClone(kept?.way ?? []) } : null, kept?.by.folk ? boxOfSeat(kept.by.folk, GOVERNMENT_BOXES.filter((b) => b.power === 'folk')) : null);
  if (box.way === 'crown' && old.way !== 'crown') settlement.npcs = /** @type {any} */ (crownedByHand(settlement.npcs, power));
  const holder = seatCandidatesOf(settlement)[0];
  wordsBack(settlement, kept, holder && String(holder.id) === kept?.id ? holder : null);
  const weighed = weighedUnder(before, settlement);
  return { ok: true, settlement, delta: choiceDelta(before, settlement, 'government', weighed) };
}

export default { kind: CHOOSE_GOVERNMENT, apply };
