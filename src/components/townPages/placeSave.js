import { asOneChange, rememberChange, rowOfSave, writeLine } from '../../store/lastChange.js';
import { cancelTownEdit, saveTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { PLACE_FIELDS, placeOf, resourceStateOf } from '../../domain/townEdit/placeFit.js';
import { EVENTS, track } from '../../lib/analytics.js';
import { noteStood } from '../../store/stoodBefore.js';
import { tellBroken } from '../../lib/brokenDossier.js';

/**
 * townPages/placeSave.js: ONE SAVE OF "CHANGE SETTLEMENT" (the owner's orders 98 and 99 of 2026-12-24). The place goes by the working copy's
 * Save; the new name goes the road every new name of a settlement goes (`renameSettlement`, and the maker's words beside the record after it), as
 * the dossier's own heading does. Both are one change: one "Undo", one entry of the Chronicle. And what such a Save is counted by.
 */

/** @typedef {() => any} Get @typedef {(fn: (draft: any) => void) => void} Set_ */

/** @param {Get} get @param {unknown} saveId @param {string} after @returns {Promise<{ before: string, after: string, under: any } | null>} */
async function rename(get, saveId, after) {
  const under = rowOfSave(get(), saveId)?.settlement;
  const before = String(under?.name || '');
  /** @type {Promise<unknown>} */
  let landing = Promise.resolve(true);
  let waits = () => false;
  get().renameSettlement(saveId, after, (/** @type {Promise<unknown>} */ told, /** @type {() => boolean} */ held) => { landing = told; waits = held || waits; });
  if (await landing.catch(() => false)) return before ? { before, after, under } : null;
  if (before && waits()) writeLine(get, saveId, [{ road: 'name', before, after }]); // it lands when the connection is back
  return null;
}

/**
 * @param {Get} get @param {Set_} set @param {string} saveId @param {string | null} name the settlement's new name, null where it keeps its own
 * @returns {Promise<{ ok: true } | { ok: false, code: string }>}
 */
export function savePlace(get, set, saveId, name) {
  noteStood(get, saveId);
  return asOneChange(async () => {
    /** @type {Awaited<ReturnType<typeof rename>>} */
    let named = null;
    const call = async () => { named = name ? await rename(get, saveId, name) : null; return named && { before: named.before, after: named.after }; };
    if (get()[TOWN_EDIT_KEY]?.steps?.length) {
      const result = await saveTownEdit(get, set, name ? { rename: call } : {});
      if (!result.ok) return result;
    } else {
      cancelTownEdit(get, set);
      const halves = await call();
      if (halves) rememberChange(get, set, saveId, { road: 'name', ...halves });
    }
    const landed = /** @type {Awaited<ReturnType<typeof rename>>} */ (named);
    if (landed) await (await import('../editKit/namesFollow.js')).wordsFollowTheTown(get, set, saveId, landed.under, landed.before, landed.after)
      .catch((/** @type {unknown} */ error) => { tellBroken('edit.save', error, landed.under?._seed, ['after']); }); // both halves have landed: what follows them makes neither unsaved
    return { ok: true };
  });
}

/** A Save counted: which parts it touched, and what was chosen, by codes. Never throws. @param {any} before @param {ReadonlyArray<any>} changes @param {boolean} [renamed] */
export function countPlace(before, changes, renamed = false) {
  try {
    const was = placeOf(before);
    /** @type {Record<string, any>} */
    const said = { parts: renamed ? ['name'] : [] };
    const more = (/** @type {string} */ list, /** @type {string} */ key) => { said[list] = [...(said[list] || []), key]; };
    for (const c of changes) {
      if (c.kind === 'change-place') {
        for (const part of PLACE_FIELDS) if (c[part] !== undefined && c[part] !== was[part]) { said.parts.push(part); if (part !== 'population') said[part] = c[part]; }
        if (c.resources === 'land') said.parts.push('resources');
      } else if (c.kind === 'change-resource') {
        if (!said.parts.includes('resources')) said.parts.push('resources');
        const stood = resourceStateOf(before?.config, c.key);
        if (c.state === 'none') more('removed', c.key);
        else { if (stood === 'none') more('added', c.key); if (c.state !== 'there') more(c.state, c.key); }
      }
    }
    if (said.parts.length) track(EVENTS.PLACE_CHANGED, said);
  } catch { /* counting never stands in a Save's way */ }
}
