/**
 * domain/institutions/backingBase.js: THE BASE OF AN INSTITUTION'S SUPPORT, in layers (POWER LAW, unit 4; the owner's
 * words of 2026-12-20: "In the case of town creation with a monarchy, all institutions are to give some form of support
 * to the ruling power it no matter how meager or variable, whereas a democracy institutions give to those who represent
 * them better"; "some powers that an institution may back up are conditional or temporary. Such as during a plague";
 * "there will always be a base that changes with the situation").
 *
 * A house's split over the kinds of power is read FRESH EACH TIME, in this order: ITS NATURE (the catalogue's row);
 * THE FORM OF RULE (a part owed to the seat, laid over the row, the row's own split kept in proportion on the rest);
 * THE CRISES STANDING NOW: in a place born under the law of the governments the house's own answer to them, a part moved to
 * the power the crisis calls for, or nothing (`crisisMoves.js`; the owner, 2026-12-23); in an older place a lean of every
 * house toward the kinds each crisis raises, among the open powers alone. Nothing is stored: when a crisis is lifted it is gone. AN OUTLAW HOUSE (`corruption.js :: isCriminalInstitution`, the one detector
 * the reading of support uses) owes the seat nothing and leans nowhere: its row stands as it is, under every form.
 * RULE BY REPRESENTATION WITH NO CRISIS is today's reading, the same row object.
 *
 * A READING ALONE: the making's own multipliers stay the one source of what a crisis does to influence; this leaf says
 * whom a house backs and never pushes a share. (In a place born under the law of the governments the houses' answers are the ones the
 * making wrote beside the figures.) Pure: no draw, no store, no clock.
 */

import { GOVERNMENT_FAMILY } from '../../data/governmentFamily.js';
import { currentGovernmentName } from '../../data/governmentNameAliases.js';
import {
  CRISIS_LEANS, PART_OWED, RULE_BY_GOVERNMENT_FAMILY, RULE_BY_NAME, RULING_KIND_BY_GOVERNMENT_FAMILY,
} from '../../data/backingBase.js';
import { governingFactionOf, nameOf } from '../rulingPower.js';
import { isCriminalInstitution } from '../corruption.js';
import { storedFormOf } from '../facts/powerKind.js';
import { ruleNameOf, seatOfRecord } from '../seat/seatRead.js';
import { weighedRecord } from '../seat/governmentRecord.js';
import { sharesAfterMove, standingCrises, writtenMovesOf } from './crisisMoves.js';

/** The seat's kind in a catalogue row. */
const SEAT_KIND = 'government';

/**
 * @typedef {{ family: 'above' | 'one-kind' | 'representation', kind: string | null }} RuleForm
 * @typedef {{ form: RuleForm | null, crises: string[], openKinds: ReadonlySet<string>, moves?: Map<string, import('./crisisMoves.js').HouseMove> }} BaseContext
 *   moves: each house's own answer to the crises, by its name, in a place born under the law of the governments
 * @typedef {{ crisis: string, to: string, part: number, share: number }} Moved  what a house moved: to a kind of power, or `own`, the power the crisis raised
 * @typedef {{ shares: Readonly<Record<string, number>>, weight: number, fallback?: string, moved?: Moved }} BaseRow
 */

/**
 * The form of rule a governing name stands under, or null where none of the three places it.
 * @param {unknown} name the governing row's name (an old name and a transfer's " Ascendant" read as the birth's)
 * @returns {RuleForm | null}
 */
export function ruleFormOf(name) {
  if (typeof name !== 'string' || !name.trim()) return null;
  const bare = String(currentGovernmentName(name.trim())).replace(/ Ascendant$/, '');
  const byName = /** @type {Record<string, RuleForm['family']>} */ (RULE_BY_NAME)[bare];
  const govFamily = /** @type {Record<string, string>} */ (GOVERNMENT_FAMILY)[bare];
  const family = byName || (govFamily ? /** @type {Record<string, RuleForm['family']>} */ (RULE_BY_GOVERNMENT_FAMILY)[govFamily] : undefined);
  return family ? ruleOf(family, govFamily) : null;
}

/** One of the three families of rule with the kind it is of, by the government's title family. @param {RuleForm['family']} family @param {string} govFamily @returns {RuleForm} */
const ruleOf = (family, govFamily) => ({ family, kind: family === 'one-kind' ? /** @type {Record<string, string>} */ (RULING_KIND_BY_GOVERNMENT_FAMILY)[govFamily] ?? null : null });

/**
 * The form of rule a power renamed by a maker was born under: a new name is no form, and a rename moves nobody's support. Read off its first
 * name, which the maker's record keeps; else off the title family its stored verdicts hold (`facts/powerKind.js :: SeatForm`). Null where
 * the row was never renamed.
 * @param {unknown} row the ruling row @returns {RuleForm | null}
 */
function bornRuleOf(row) {
  const stored = storedFormOf(row);
  if (!stored) return null;
  const former = /** @type {{ formerNames?: unknown }} */ (row).formerNames;
  const byFirstName = Array.isArray(former) ? ruleFormOf(former[0]) : null;
  if (byFirstName) return byFirstName;
  const family = /** @type {Record<string, RuleForm['family']>} */ (RULE_BY_GOVERNMENT_FAMILY)[String(stored.family)];
  return family ? ruleOf(family, String(stored.family)) : null;
}

/** The family of rule each kind of power stands under where its way says nothing more (the table's own families, by the stored kind). */
const RULE_BY_KIND = Object.freeze(/** @type {Record<string, RuleForm['family']>} */ ({
  noble: RULE_BY_GOVERNMENT_FAMILY.appointed, religious: RULE_BY_GOVERNMENT_FAMILY.faith, military: RULE_BY_GOVERNMENT_FAMILY.military,
  occupation: RULE_BY_GOVERNMENT_FAMILY.appointed, merchant: RULE_BY_GOVERNMENT_FAMILY.merchant, craft: RULE_BY_GOVERNMENT_FAMILY.guild,
  arcane: RULE_BY_GOVERNMENT_FAMILY.arcane, criminal: RULE_BY_GOVERNMENT_FAMILY.underboss,
}));

/**
 * The form of rule of a government decided by the ranking and the one roll: a crown and a steward rule from above; an assembly gives a
 * voice to all; an office and a council follow the family of the power that holds them, and the Elders' and the Officials' represent the
 * place, but for a headman set over it. No name is tested but that one, which the table splits by name.
 * @param {import('../seat/governmentRecord.js').SeatRecord} seat @returns {RuleForm}
 */
export function ruleFormOfSeat(seat) {
  const way = seat.crisis?.government?.way || seat.way;
  const name = seat.crisis?.government?.name || seat.name;
  if (way === 'crown' || way === 'steward') return { family: 'above', kind: null };
  if (way === 'assembly') return { family: 'representation', kind: null };
  const family = RULE_BY_KIND[seat.kind] ?? /** @type {Record<string, RuleForm['family']>} */ (RULE_BY_NAME)[name] ?? 'representation';
  return { family, kind: family === 'one-kind' ? seat.kind : null };
}

/**
 * The town's reading for the base: its form of rule, the crises standing on it, and the kinds whose leading power
 * stands openly (the kind's strongest power but the seat's own row; not hidden; never the criminal kind).
 * @param {any} record @param {(faction: any) => string} archetypeOf the reading's own kind of a power
 * @returns {BaseContext}
 */
export function baseContextOf(record, archetypeOf) {
  const settlement = weighedRecord(record); // a saved place is read as it was born
  const ruler = governingFactionOf(settlement);
  const rulerName = ruler ? nameOf(ruler) : null;
  const seat = seatOfRecord(settlement);
  const ruledByWay = seat?.from === 'born';
  const crises = standingCrises(settlement?.stress).map((e) => e.type);
  /** @type {Map<string, { power: number, open: boolean }>} */
  const leaders = new Map();
  for (const f of Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : []) {
    const name = nameOf(f);
    // an old council stands for no kind but the seat's; a power in the seat by its own weight stands for its own kind as well
    if (!name || (name === rulerName && !ruledByWay)) continue;
    const kind = archetypeOf(f);
    const power = Number(f.power) || 0;
    const cur = leaders.get(kind);
    if (!cur || power > cur.power) leaders.set(kind, { power, open: f.hidden !== true });
  }
  const openKinds = new Set([...leaders].filter(([kind, l]) => l.open && kind !== 'criminal' && kind !== SEAT_KIND).map(([kind]) => kind));
  if (!ruledByWay) return { form: bornRuleOf(ruler) ?? ruleFormOf(ruleNameOf(settlement, () => rulerName || '')), crises, openKinds };
  return { form: ruleFormOfSeat(seat), crises, openKinds, moves: writtenMovesOf(settlement.powerStructure) };
}

/**
 * THE BASE SPLIT of one house: its row's shares, the part owed to the seat by the form of rule, and in an older place the crises' leans.
 * The same object where nothing moves; else a split over the same kinds and the leaned ones, summing to one.
 * @param {Readonly<Record<string, number>>} shares the catalogue row's split, summing to one
 * @param {BaseContext} ctx @param {{ outlaw: boolean }} house
 * @returns {Readonly<Record<string, number>>}
 */
export function baseSplitOf(shares, ctx, house) {
  if (house.outlaw) return shares;
  let owed = 0;
  const form = ctx.form;
  if (form?.family === 'above') owed = (shares[SEAT_KIND] || 0) > 0 ? PART_OWED.above.near : PART_OWED.above.far;
  else if (form?.family === 'one-kind') {
    const top = Object.entries(shares).sort((x, y) => y[1] - x[1])[0]?.[0];
    owed = top === form.kind ? PART_OWED['one-kind'].own : PART_OWED['one-kind'].other;
  }
  /** @type {Record<string, number>} */
  const lean = {};
  let leaned = 0;
  for (const crisis of ctx.moves ? [] : ctx.crises) {
    const leans = /** @type {Record<string, Record<string, number>>} */ (CRISIS_LEANS)[crisis] || {};
    for (const [kind, w] of Object.entries(leans)) {
      if (!ctx.openKinds.has(kind)) continue;
      lean[kind] = (lean[kind] || 0) + w;
      leaned += w;
    }
  }
  if (owed === 0 && leaned === 0) return shares;
  const scaleLean = leaned > 1 ? 1 / leaned : 1;
  const keepLean = 1 - leaned * scaleLean;
  /** @type {Record<string, number>} */
  const out = {};
  for (const [kind, v] of Object.entries(shares)) out[kind] = v * (1 - owed) * keepLean;
  if (owed > 0) out[SEAT_KIND] = (out[SEAT_KIND] || 0) + owed * keepLean;
  for (const [kind, w] of Object.entries(lean)) out[kind] = (out[kind] || 0) + w * scaleLean;
  return Object.freeze(out);
}

/**
 * THE ONE CALL of the reading of support (`dossier/powerSupport.js :: houseBacksOf`): the place is read once, then each house's catalogue
 * row with its base split and what the house moved in a crisis; the same row where nothing moves, and null for no row.
 * @param {any} settlement @param {(faction: any) => string} archetypeOf
 * @returns {(row: BaseRow | null, inst: any) => BaseRow | null}
 */
export function baseReaderOf(settlement, archetypeOf) {
  const ctx = baseContextOf(settlement, archetypeOf);
  return (row, inst) => {
    if (!row) return row;
    const shares = baseSplitOf(row.shares, ctx, { outlaw: isCriminalInstitution(inst) });
    const move = ctx.moves?.get(String(inst?.name || ''));
    if (!move) return shares === row.shares ? row : { ...row, shares };
    const { shares: left, given } = sharesAfterMove(shares, move);
    return { ...row, shares: left, ...(given > 0 ? { moved: { crisis: move.crisis, to: move.to, part: move.part, share: given } } : {}) };
  };
}
/** One house's row by it. @param {BaseRow | null} row @param {any} settlement @param {any} inst @param {(faction: any) => string} archetypeOf @returns {BaseRow | null} */
export const baseRowOf = (row, settlement, inst, archetypeOf) => baseReaderOf(settlement, archetypeOf)(row, inst);
