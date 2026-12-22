/**
 * domain/townEdit/governmentChoose.js: THE MAKER CHOOSES THE GOVERNMENT (R82; the owner's word of 2026-12-22: "if a user changes
 * government type. Yes they should be able to change government type, the titles (culturally dependent) should reflect the government
 * type"). ONE STEP, `choose-government`, `{ kind, name }`: `name` is a name the power in the seat can have at this size, as the grid has it.
 *
 * WHAT MOVES: the seat's way, name, line, form and ruler's title, the verdicts of the box, and the reader's face of it (the folk's box of the
 * same way); the sentences that say the old name follow it. WHAT DOES NOT: who rules, any power's figure, any institution. The reasons
 * for the old way go: a maker's choice needs none. While a crisis's council governs, the choice is laid on the government that comes back;
 * a regent stands over a crown alone, so a regency ends with the crown it stood for.
 *
 * REFUSALS, the record untouched: `bad_change`; `not_an_option` (no seat on the record, a name the grid does not leave open here, or the
 * government the seat has); `name_held_power`, `name_held_person`: another already goes by that name.
 * @enforced-by tests/domain/townEdit/governmentChoose.test.js
 */
import { applyFactionRenameToSettlement } from '../factionRename.js';
import { powerNameHeldBy } from '../powerNameHeld.js';
import { decisionOf, layGovernment, withoutCrisis } from '../seat/governmentRecord.js';
import { defenseFactsOf } from '../defense/defenseFacts.js';
import { liveInstitutionNames } from '../facts/liveInstitutionNames.js';
import { GOVERNMENT_BOXES, boxHasTwoForms, folkBoxFor, governmentOfBox, governmentOfCrisis, gridPowerOf } from '../../data/governmentGrid.js';
import { officeTitleOfSeat } from '../../data/cultureOfficeTitles.js';
import { seatTitleOf } from '../../data/seatTitles.js';
import { NAME_FORM_ROWS } from '../../data/people/nameFormRows.js';
import { peopleOfTown } from '../../generators/people/nameMaker.js';
import { resolveSettlementCulture } from '../resolveCulture.js';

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
function rulerSexOf(s) {
  const ps = s.powerStructure;
  const card = (Array.isArray(s.npcs) ? s.npcs : []).find((n) => Array.isArray(n?.memberships)
    && n.memberships.some((/** @type {Rec} */ m) => m?.power === ps.governingName && m?.rank === 1));
  const sex = card?.gender ?? ps.seat.sex;
  return sex === 'male' || sex === 'female' ? sex : null;
}

/**
 * The boxes the grid leaves open to a maker for the power in the seat: every name at this size, whatever its part of the roll; a name that
 * stands by a fact (a garrison, a city-state) only where the fact does. @param {Rec} s @returns {ReadonlyArray<Readonly<GovernmentBox>>}
 */
function openBoxesOf(s) {
  const seat = s?.powerStructure?.seat;
  if (!seat) return [];
  const power = gridPowerOf(seat.kind);
  const tier = String(s.tier ?? '').toLowerCase();
  const facts = gridFactsHere(s);
  return GOVERNMENT_BOXES.filter((b) => b.power === power && (b.tiers.includes(tier) || !!b.handTiers?.includes(tier))
    && !(b.fact && !facts[b.fact]) && !(b.needs && !facts[b.needs]));
}

/** The box the seat has: by its name; where a maker named it, by its line, or as the one box of its key. @param {Rec} seat @param {ReadonlyArray<Readonly<GovernmentBox>>} open */
function boxOfSeat(seat, open) {
  const own = open.filter((b) => b.key === seat.box);
  return own.find((b) => b.name === seat.name || b.femaleName === seat.name)
    ?? own.find((b) => String(seat.desc ?? '').startsWith(b.line)) ?? (own.length === 1 ? own[0] : null);
}

/**
 * A box as this place's own government: its name in the ruler's form, its title in the word of the people here (`data/seatTitles.js`).
 * @param {Rec} s @param {Readonly<GovernmentBox>} box @param {'male' | 'female' | null} sex
 */
function governmentHere(s, box, sex) {
  const government = governmentOfBox(box, { sex });
  const culture = resolveSettlementCulture(s);
  const word = seatTitleOf(box, { tier: String(s.tier ?? '').toLowerCase(), culture, people: peopleOfTown(culture ? NAME_FORM_ROWS[culture] : undefined, s._seed ?? s.id), sex });
  return government.title === null ? { ...government, first: word } : { ...government, title: word };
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
  // the old name's sentences follow first, as its rename has them; never where a power goes by that same name
  const rows = Array.isArray(settlement.powerStructure.factions) ? settlement.powerStructure.factions : [];
  if (old.name && old.name !== chosen.name && !rows.some((/** @type {Rec} */ r) => (r?.faction || r?.name) === old.name)) applyFactionRenameToSettlement(settlement, old.name, chosen.name);

  let ps = settlement.powerStructure;
  const crisis = ps.seat.crisis;
  const pressed = crisis ? governmentOfCrisis([crisis.kind], chosen) : null;
  if (crisis && !pressed) ps = withoutCrisis(ps);
  const decision = /** @type {import('../seat/governmentRecord.js').SeatDecision} */ (decisionOf(ps));
  const { tier } = settlement;
  // what a crisis said of whoever governs stands after the box's own line, and stays
  const was = GOVERNMENT_BOXES.find((b) => b.key === old.box && String(old.desc ?? '').startsWith(b.line));
  const tail = was ? String(old.desc).slice(was.line.length) : '';
  /** @param {Readonly<GovernmentBox>} b */
  const laid = (b) => ({ first: null, ...governmentHere(settlement, b, sex), desc: `${b.line}${tail}`, modifier: old.modifier ?? null, modifiers: old.modifiers ?? [] });
  const folkBox = GOVERNMENT_BOXES.find((b) => b.power === 'folk' && b.way === box.way && b.name === box.name && b.tiers.includes(tier))
    ?? folkBoxFor({ tier, way: box.way, facts: gridFactsHere(settlement) });
  settlement.powerStructure = layGovernment(ps, {
    ...decision, ...laid(box), sex: boxHasTwoForms(box) ? sex : null, folk: laid(folkBox),
    crisis: decision.crisis && pressed ? { ...decision.crisis, government: { ...decision.crisis.government, way: pressed.government.way, verdicts: pressed.government.verdicts } } : null,
    why: decision.why ? { ...decision.why, way: [] } : null,
  });

  /** @type {import('./delta.js').DeltaLine[]} */
  const delta = [{ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field: 'government', cause: 'government_chosen' }];
  for (const key of Object.keys(settlement)) {
    if (key !== 'powerStructure' && JSON.stringify(before[key]) !== JSON.stringify(settlement[key])) delta.push({ op: 'change', thing: { kind: 'part', name: key }, cause: 'name_followed' });
  }
  return { ok: true, settlement, delta };
}

/** The town as this choice would leave it, for a page to tell what changes; the town handed is untouched. null where the choice is refused. @param {Rec} settlement @param {string} name @returns {Rec | null} */
export function previewGovernment(settlement, name) {
  const done = apply(structuredClone(settlement), { kind: CHOOSE_GOVERNMENT, name });
  return done.ok ? done.settlement : null;
}

export default { kind: CHOOSE_GOVERNMENT, apply };
