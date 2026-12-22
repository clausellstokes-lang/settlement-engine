/**
 * domain/institutions/houseState.js: THE STATE OF A HOUSE, as a factor on its weight among the powers
 * (POWER LAW 1, unit 1, as the chair corrected it at 14:29 UTC on 2026-12-20; the owner's words of 2026-12-20,
 * "only those institutions that are operating can contribute influence", then "Or they contribute in a greatly
 * diminished form", which point at the owner's rule of 2026-12-18 that is built already).
 *
 * ONE RULE AND NO SECOND ONE: a house the roster's test calls not live (`isLiveInstitution`) counts for nothing;
 * a live house counts as far as it works, `workingOf` under the town's conditions (`conditionsOf`) and the built
 * settings (`WEIGHT_SETTINGS`), which the owner changes by a word there and nowhere else. The factor scales a
 * house's WEIGHT alone, never its split among the powers. Pure: no draw, no store, no write.
 */

import { isLiveInstitution } from './institutionRoster.js';
import { conditionsOf, workingOf } from '../townEdit/weightWorking.js';
import { WEIGHT_SETTINGS } from '../townEdit/townWeight.js';

/**
 * A house's factor on its weight in its town: 0 when not live, else how far it works (1, a half, or 0).
 * @param {import('./institutionRoster.js').InstLike | null | undefined} inst
 * @param {unknown} town  the town record the house stands in (read only)
 * @returns {number}
 */
export function houseStateFactor(inst, town) {
  if (!isLiveInstitution(inst)) return 0;
  return workingOf(String(/** @type {{ name?: unknown }} */ (inst).name ?? ''), conditionsOf(town), WEIGHT_SETTINGS).working;
}
