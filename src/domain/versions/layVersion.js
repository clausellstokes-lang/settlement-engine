/**
 * domain/versions/layVersion.js: A VERSION LAID OVER THE SETTLEMENT AS IT STANDS (VERSIONS, 2026-12-24).
 *
 * WHAT IS SEEN IS WHAT COMES BACK: the preview draws `layVersion`'s answer and "Restore" writes it, and there is no second one. "Undo" and
 * "Redo" lay a remembered side by the same laying (`layState`).
 *
 * FROM THE VERSION: the record, the maker's own words, the narration, the name and the size. ALWAYS TODAY'S: which settlement it is, and every
 * tie whose other half stands on another settlement (wholeState.js :: TODAYS_KEYS, and the roads made by hand). WHAT A VERSION NEVER HELD STAYS:
 * one without a narration puts today's away and deletes nothing of it, and a snapshot of the record alone leaves the maker's own words.
 *
 * Lazy: it opens the version by the one door (domain/openSettlement.js), so no first paint may import it.
 *
 * @typedef {import('./wholeState.js').Whole} Whole
 */
import { openSave } from '../openSettlement.js';
import { activateLatentPantheon } from '../worldPulse/latentPantheon.js';
import { CONFIG_HOMES, ROADS_KEY, TODAYS_KEYS, isRecord, narrationOf, unstamped } from './wholeState.js';

/** One key as `from` has it, or absent where `from` has none. @param {Record<string, any>} to @param {any} from @param {string} key */
function takeKey(to, from, key) {
  if (isRecord(from) && Object.hasOwn(from, key)) to[key] = from[key];
  else delete to[key];
}
/** A record with today's keys in the place of its own. @param {any} then @param {any} now @returns {any} */
function withTodaysKeys(then, now) {
  if (!isRecord(then)) return then;
  /** @type {Record<string, any>} */ const out = { ...unstamped(then) };
  for (const key of TODAYS_KEYS) takeKey(out, now, key);
  for (const home of CONFIG_HOMES) {
    if (!isRecord(out[home])) continue;
    if (!Object.hasOwn(out[home], ROADS_KEY) && !(isRecord(now?.[home]) && Object.hasOwn(now[home], ROADS_KEY))) continue;
    out[home] = { ...out[home] };
    takeKey(out[home], now?.[home], ROADS_KEY);
  }
  return out;
}

/** The whole state a row of the Library stands in; what is hidden in it the server alone says (store/wholeStateWrite.js). @param {any} row @returns {Whole} */
export function wholeOf(row) {
  return {
    settlement: unstamped(row.settlement),
    dossierEdits: Array.isArray(row.dossier_edits) ? row.dossier_edits : [],
    aiData: narrationOf(row.aiData),
    name: String(row.name || row.settlement?.name || ''),
    tier: row.tier ?? row.settlement?.tier ?? null,
    closed: null,
    closings: null,
    eyes: null,
  };
}

/**
 * A state laid over the settlement as it stands. A key the state does not hold (`undefined`) is left as it stands; `null` for the narration says
 * that there was none. What was hidden in it goes with it as the server said it. Null where it holds no record that can be opened.
 * @param {{ settlement: any, dossierEdits?: any[], aiData?: any, name?: string | null, tier?: string | null, closed?: string[] | null,
 *   closings?: number | null, eyes?: any, over?: any }} then
 * @param {any} row the Library's row as it stands
 * @returns {Whole | null}
 */
export function layState(then, row) {
  if (!isRecord(then?.settlement)) return null;
  const today = wholeOf(row);
  const held = narrationOf(then.aiData);
  const opened = openSave({ settlement: then.settlement, aiData: held });
  if (!isRecord(opened.settlement)) return null;
  const settlement = withTodaysKeys(opened.settlement, row.settlement);
  let aiData = then.aiData === undefined && today.aiData ? { ...today.aiData, narrativeMode: 'raw' } : null;
  if (held) aiData = { ...held, aiSettlement: withTodaysKeys(opened.aiData?.aiSettlement, today.aiData?.aiSettlement ?? row.settlement) };
  return {
    settlement,
    dossierEdits: then.dossierEdits ?? today.dossierEdits,
    aiData,
    name: String(then.name || settlement.name || today.name),
    tier: then.tier ?? settlement.tier ?? today.tier,
    closed: then.closed ?? null,
    closings: then.closings ?? null,
    eyes: then.eyes ?? null,
    over: then.over ?? null,
  };
}

/**
 * THE ONE FUNCTION: a version's copy, as the server keeps it, laid over the settlement as it stands.
 * @param {any} copy `{ name, tier, data, dossier_edits, narration, closed, closings }`, or `{ data }` alone @param {any} row @returns {Whole | null}
 */
export function layVersion(copy, row) {
  const laid = layState({
    settlement: copy?.data,
    dossierEdits: Array.isArray(copy?.dossier_edits) ? copy.dossier_edits : undefined,
    aiData: isRecord(copy?.narration) ? copy.narration : undefined,
    name: copy?.name,
    tier: copy?.tier,
    closed: Array.isArray(copy?.closed) ? copy.closed : null,
    closings: typeof copy?.closings === 'number' ? copy.closings : null,
  }, row);
  // a record from before the gods stood in it shows them once it is opened, as every opening of the settlement does
  return laid && { ...laid, settlement: activateLatentPantheon(laid.settlement) };
}
