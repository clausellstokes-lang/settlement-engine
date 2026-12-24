/**
 * store/campaignLines.js: WHAT A CAMPAIGN'S OWN CHANGE LEAVES IN THE CHRONICLES OF ITS SETTLEMENTS (CHRONICLE 2): a new name, a deletion. One entry in
 * each settlement that stood in it, by the campaign's name as it is printed.
 */
import { realmNameOf } from '../domain/display/realmName.js';
import { lineAfter } from './lineAfter.js';

/** Does this settlement stand in it? Two ids are one by their text, as the memberships are read. @param {any} campaign @param {unknown} settlementId */
export const holds = (campaign, settlementId) => (campaign?.settlementIds || []).some((/** @type {unknown} */ id) => String(id) === String(settlementId));

/**
 * @param {() => any} get @param {any} before the campaign as it stood; nothing where there was none
 * @param {(name: string, now: string) => import('./lineAfter.js').Act | null} actOf its name before and now; null: nothing to tell
 * @param {unknown} [landed] the change's own write, where it is waited for
 */
export function tellMembers(get, before, actOf, landed = true) {
  if (!before) return;
  const act = actOf(realmNameOf(before), realmNameOf((get().campaigns || []).find((/** @type {any} */ c) => String(c.id) === String(before.id))));
  if (act) for (const id of before.settlementIds || []) lineAfter(landed, get, id, act);
}
