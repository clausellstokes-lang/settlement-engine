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
 * `{ kind: 'set-backs', house, split, at? }` (TOWN SECOND 5) carries the sliders' split and stores the maker's push on the town's
 * own reckoning of the house (`applySplit` below).
 *
 * REFUSALS: `bad_change`, `unknown_house`, `unknown_power` (a name the roster does not carry, letter for letter),
 * `hidden_power` (a power stamped hidden, in any letter case: guard (a) of the chair's ruling, at the write), `nothing_to_change`.
 * A maker's list of whom a house backs never holds a power the town keeps hidden; the town's own hidden ties stay as the town
 * made them.
 */
import { applyUserEdit, getEditRecord, revertUserEdit } from '../userEdits.js';
import { formatBacksPush, formatBacksValue } from '../userEditLines.js';
import { nameOf } from '../rulingPower.js';
import { backsLineHoldsHidden, houseBackPointsOf } from '../dossier/powerSupport.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { withPowersNamed } from './pushedPowers.js';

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
  if (change.split !== undefined) return applySplit(settlement, house, change, delta);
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

/**
 * THE SPLIT THE SLIDERS SET (TOWN SECOND 5, unit 2): `split` is each listed power with its whole share, `[name, share]`, adding up to
 * one hundred (a listed power left out is at nought). The push stored is that split less the base points as the base stands at this
 * save (`houseBackPointsOf`); the base is never stored, and a split equal to it stores no push (a line the house held is let go).
 * A major power that does not stand may be named too (`pushedPowers.js`): the push is reckoned over the list as the step's end will have
 * it, with that power's row in it.
 * @param {Record<string, any>} settlement @param {Record<string, any>} house @param {Record<string, any>} change
 * @param {(cause: string) => unknown[]} delta
 */
function applySplit(settlement, house, change, delta) {
  const pairs = change.split;
  if (!Array.isArray(pairs) || pairs.some((p) => !Array.isArray(p) || p.length !== 2 || typeof p[0] !== 'string'
    || !Number.isInteger(p[1]) || p[1] < 0 || p[1] > 100)) return { ok: false, code: 'bad_change' };
  if (new Set(pairs.map((p) => p[0].toLowerCase())).size !== pairs.length) return { ok: false, code: 'bad_change' };
  if (pairs.reduce((acc, p) => acc + p[1], 0) !== 100) return { ok: false, code: 'bad_change' };
  if (backsLineHoldsHidden(settlement, formatBacksValue(pairs.map((p) => p[0])))) return { ok: false, code: 'hidden_power' };
  const shares = new Map(pairs.map((p) => [p[0], p[1]]));
  const points = houseBackPointsOf(withPowersNamed(settlement, new Set(pairs.filter((p) => p[1] > 0).map((p) => p[0].toLowerCase()))), house.name);
  if (!points) return { ok: false, code: 'unknown_house' };
  const every = houseBackPointsOf(withPowersNamed(settlement, new Set(pairs.map((p) => p[0].toLowerCase()))), house.name)?.listed || [];
  for (const name of shares.keys()) if (!every.includes(name)) return { ok: false, code: 'unknown_power' };
  const push = points.listed.map((n, i) => /** @type {[string, number]} */ ([n, (shares.get(n) || 0) - points.base[i]]));
  const value = formatBacksPush(push);
  const now = getEditRecord(house, 'backs');
  if (!value) {
    if (!now) return { ok: false, code: 'nothing_to_change' };
    revertUserEdit(house, 'backs');
    return { ok: true, settlement, delta: delta('maker_backs') };
  }
  if (now && now.value === value) return { ok: false, code: 'nothing_to_change' };
  applyUserEdit(house, 'backs', value, { editedAt: typeof change.at === 'string' && change.at ? change.at : NO_TIME });
  return { ok: true, settlement, delta: delta('maker_backs') };
}

export default { kind: SET_BACKS, apply };
