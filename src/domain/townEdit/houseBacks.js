/**
 * domain/townEdit/houseBacks.js: WHO A HOUSE BACKS (TOWN SECOND 4, STEP 6; the owner's word of about 03:41 UTC on 2026-12-20:
 * "The only thing I will change is one thing, per each institution per each dossier, being able to edit who they back."; the
 * chair's ruling of 11:01 UTC on 2026-12-20, point 2).
 *
 * THE CHANGE: `{ kind: 'set-backs', house, powers, at? }` writes the house's `backs` edit, the powers it stands behind as ONE
 * line in the roster's order (X-45: a house may back several powers; none is a word too, "nobody"); `{ kind: 'set-backs', house,
 * recorded: true }` lets the maker's word go, so the house backs what the town derives again. The house is named by its name
 * (D2: no id is minted on an institution), the first of the LIVE roster that carries it, as `houseBacksOf` keys it. `at` is the time
 * the page hands in (the door reads no clock); without it the edit carries no time of its own.
 *
 * The edit is the one the X-45 line has always written (`userEdits.js` :: `applyUserEdit`, the `institution` field `backs`),
 * so every reader of `houseBacksOf` follows it by itself. NOTHING ELSE OF POWER MOVES: no figure, no rank, no legitimacy.
 *
 * REFUSALS: `bad_change`, `unknown_house`, `unknown_power` (a name the roster does not carry, letter for letter),
 * `hidden_power` (a power stamped hidden, in any letter case: guard (a) of the chair's ruling, at the write), `nothing_to_change`.
 * A maker's list of whom a house backs never holds a power the town keeps hidden; the town's own hidden ties stay as the town
 * made them.
 */
import { applyUserEdit, getEditRecord, revertUserEdit } from '../userEdits.js';
import { formatBacksValue } from '../userEditLines.js';
import { nameOf } from '../rulingPower.js';
import { backsLineHoldsHidden } from '../dossier/powerSupport.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

export const SET_BACKS = 'set-backs';
const NO_TIME = '1970-01-01T00:00:00.000Z';

/** @param {unknown} v @returns {any[]} */
const list = (v) => (Array.isArray(v) ? v : []);

/**
 * @param {Record<string, any>} settlement a copy the door handed in (changed in place)
 * @param {Record<string, any>} change
 */
function apply(settlement, change) {
  const name = change.house;
  if (typeof name !== 'string' || !name) return { ok: false, code: 'bad_change' };
  // a ruined house is not the maker's to rearrange (T9's rule: a ruined house does not count): the live roster alone is searched
  const house = liveInstitutions(settlement).find((i) => i.name === name);
  if (!house) return { ok: false, code: 'unknown_house' };
  const delta = (/** @type {string} */ cause) => [{ op: 'change', thing: { kind: 'institution', name }, field: 'backs', cause }];
  if (change.recorded === true) {
    if (!getEditRecord(house, 'backs')) return { ok: false, code: 'nothing_to_change' };
    revertUserEdit(house, 'backs');
    return { ok: true, settlement, delta: delta('as_recorded') };
  }
  if (!Array.isArray(change.powers) || change.powers.some((p) => typeof p !== 'string')) return { ok: false, code: 'bad_change' };
  const roster = list(settlement.powerStructure?.factions).filter((f) => f && typeof f === 'object' && nameOf(f));
  if (backsLineHoldsHidden(settlement, formatBacksValue(change.powers))) return { ok: false, code: 'hidden_power' };
  for (const power of change.powers) {
    const row = roster.find((f) => nameOf(f) === power);
    if (!row) return { ok: false, code: 'unknown_power' };
    if (row.hidden === true) return { ok: false, code: 'hidden_power' };
  }
  const chosen = new Set(change.powers);
  const value = formatBacksValue([...new Set(roster.map((f) => nameOf(f)))].filter((n) => chosen.has(n)));
  const now = getEditRecord(house, 'backs');
  if (now && now.value === value) return { ok: false, code: 'nothing_to_change' };
  applyUserEdit(house, 'backs', value, { editedAt: typeof change.at === 'string' && change.at ? change.at : NO_TIME });
  return { ok: true, settlement, delta: delta('maker_backs') };
}

export default { kind: SET_BACKS, apply };
