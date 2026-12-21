/**
 * domain/institutions/backingBase.js: THE BASE OF AN INSTITUTION'S SUPPORT, in layers (POWER LAW, unit 4; the owner's
 * words of 2026-12-20: "In the case of town creation with a monarchy, all institutions are to give some form of support
 * to the ruling power it no matter how meager or variable, whereas a democracy institutions give to those who represent
 * them better"; "some powers that an institution may back up are conditional or temporary. Such as during a plague";
 * "there will always be a base that changes with the situation").
 *
 * A house's split over the kinds of power is read FRESH EACH TIME, in this order: ITS NATURE (the catalogue's row);
 * THE FORM OF RULE (a part owed to the seat, laid over the row, the row's own split kept in proportion on the rest);
 * THE CRISES STANDING NOW (a lean toward the kinds each crisis raises, among the open powers alone). Nothing is stored:
 * when a crisis is lifted its lean is gone. AN OUTLAW HOUSE (`corruption.js :: isCriminalInstitution`, the one detector
 * the reading of support uses) owes the seat nothing and leans nowhere: its row stands as it is, under every form.
 * RULE BY REPRESENTATION WITH NO CRISIS is today's reading, the same row object.
 *
 * A READING ALONE: the making's own multipliers stay the one source of what a crisis does to influence; this leaf says
 * whom a house backs and never pushes a share. Pure: no draw, no store, no clock.
 */

import { GOVERNMENT_FAMILY } from '../../data/cultureOfficeTitles.js';
import { currentGovernmentName } from '../../data/governmentNameAliases.js';
import {
  CRISIS_LEANS, PART_OWED, RULE_BY_GOVERNMENT_FAMILY, RULE_BY_NAME, RULING_KIND_BY_GOVERNMENT_FAMILY,
} from '../../data/backingBase.js';
import { governingFactionOf, nameOf } from '../rulingPower.js';
import { isCriminalInstitution } from '../corruption.js';

/** The seat's kind in a catalogue row. */
const SEAT_KIND = 'government';

/**
 * @typedef {{ family: 'above' | 'one-kind' | 'representation', kind: string | null }} RuleForm
 * @typedef {{ form: RuleForm | null, crises: string[], openKinds: ReadonlySet<string> }} BaseContext
 * @typedef {{ shares: Readonly<Record<string, number>>, weight: number, fallback?: string }} BaseRow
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
  if (!family) return null;
  const kind = family === 'one-kind' ? /** @type {Record<string, string>} */ (RULING_KIND_BY_GOVERNMENT_FAMILY)[govFamily] ?? null : null;
  return { family, kind };
}

/**
 * The town's reading for the base: its form of rule, the crises standing on it, and the kinds whose leading power
 * stands openly (the kind's strongest power but the seat's own row; not hidden; never the criminal kind).
 * @param {any} settlement @param {(faction: any) => string} archetypeOf the reading's own kind of a power
 * @returns {BaseContext}
 */
export function baseContextOf(settlement, archetypeOf) {
  const ruler = governingFactionOf(settlement);
  const rulerName = ruler ? nameOf(ruler) : null;
  const stress = settlement?.stress;
  const crises = (Array.isArray(stress) ? stress : stress ? [stress] : []).map((e) => e?.type).filter((t) => typeof t === 'string');
  /** @type {Map<string, { power: number, open: boolean }>} */
  const leaders = new Map();
  for (const f of Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : []) {
    const name = nameOf(f);
    if (!name || name === rulerName) continue;
    const kind = archetypeOf(f);
    const power = Number(f.power) || 0;
    const cur = leaders.get(kind);
    if (!cur || power > cur.power) leaders.set(kind, { power, open: f.hidden !== true });
  }
  const openKinds = new Set([...leaders].filter(([kind, l]) => l.open && kind !== 'criminal' && kind !== SEAT_KIND).map(([kind]) => kind));
  return { form: ruleFormOf(rulerName), crises, openKinds };
}

/**
 * THE BASE SPLIT of one house: its row's shares, the part owed to the seat by the form of rule, the crises' leans.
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
  for (const crisis of ctx.crises) {
    for (const [kind, w] of Object.entries(/** @type {Record<string, Record<string, number>>} */ (CRISIS_LEANS)[crisis] || {})) {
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
 * THE ONE CALL of the reading of support (`dossier/powerSupport.js :: houseBacksOf`): a catalogue row with its base
 * split; the same row where nothing moves, and null for no row.
 * @template {BaseRow | null | undefined} R
 * @param {R} row @param {any} settlement @param {any} inst @param {(faction: any) => string} archetypeOf
 * @returns {R}
 */
export function baseRowOf(row, settlement, inst, archetypeOf) {
  if (!row) return row;
  const shares = baseSplitOf(row.shares, baseContextOf(settlement, archetypeOf), { outlaw: isCriminalInstitution(inst) });
  return shares === row.shares ? row : /** @type {R} */ ({ ...row, shares });
}
