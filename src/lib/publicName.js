/**
 * publicName.js: THE PERSON'S OWN PUBLIC NAME, READ AND CHANGED (MEND 2 (M)).
 *
 * The name everyone goes by (`external_name`, migration 075), read from the person's own profile, and changed by the one road
 * the server gives, `update_external_name`, whose own checks are the law: the letters and the length, the reserved names, no two
 * people alike in any case of letters, no name in the form of an account ID. The checks made here first are courtesies that spare
 * a round trip: the name's own rule (lib/routes.js), the ID's form, and the check the display name already passes (lib/civility.js).
 */
import { supabase } from './supabase.js';
import { checkCivility } from './civility.js';
import { isPublicName } from './routes.js';

/** @typedef {'taken'|'notAllowed'|'likeId'|'rule'|'failed'} PublicNameRefusal */

const ID_CODE = '(?:[2-9a-hjkmnp-tv-z]{7}|[0-9]{4,}|(?=[a-z]*[0-9])[0-9a-z]{6,8})';
const WHOLE_ID = new RegExp(`^[s5]f${ID_CODE}$`);
const ID_WITHIN = new RegExp(`(?:^|_)[s5]f_?${ID_CODE}(?:_|$)`);
/**
 * A name in the form of an account ID (SF-, seven letters and figures) or of a request's number, in any spelling a name allows. The
 * server's own rule (migration 263 :: _reads_as_an_id), asked here first. @param {string} name
 */
export function readsAsAnId(name) {
  const low = String(name || '').toLowerCase();
  return WHOLE_ID.test(low.replace(/_/g, '')) || ID_WITHIN.test(low);
}

/** The person's own public name, or null where it cannot be read. @param {string|null|undefined} userId @returns {Promise<string|null>} */
export async function readOwnPublicName(userId) {
  if (!supabase || !userId) return null;
  try {
    const { data, error } = await supabase.from('profiles').select('external_name').eq('id', userId).maybeSingle();
    return !error && data && typeof data.external_name === 'string' ? data.external_name : null;
  } catch {
    return null;
  }
}

/** Which of the page's refusals the server's own answer is. @param {unknown} error @returns {PublicNameRefusal} */
function refusalOf(error) {
  const said = String((error && /** @type {{ message?: string }} */ (error).message) || '');
  if (/name is taken/i.test(said)) return 'taken';
  if (/name is reserved/i.test(said)) return 'notAllowed';
  if (/reads as an account ID/i.test(said)) return 'likeId';
  if (/must be 3 to 24|may use only letters/i.test(said)) return 'rule';
  return 'failed';
}

/** @param {string} typed @returns {Promise<{ ok: true, name: string } | { ok: false, why: PublicNameRefusal }>} */
export async function changePublicName(typed) {
  const name = String(typed || '').trim();
  if (!isPublicName(name)) return { ok: false, why: 'rule' };
  if (readsAsAnId(name)) return { ok: false, why: 'likeId' };
  if (checkCivility(name).blocked) return { ok: false, why: 'notAllowed' };
  if (!supabase) return { ok: false, why: 'failed' };
  try {
    const { data, error } = await supabase.rpc('update_external_name', { new_name: name });
    if (error) return { ok: false, why: refusalOf(error) };
    return { ok: true, name: typeof data === 'string' && data ? data : name };
  } catch (e) {
    return { ok: false, why: refusalOf(e) };
  }
}
