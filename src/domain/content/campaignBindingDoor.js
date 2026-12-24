/**
 * domain/content/campaignBindingDoor.js: THE CHECK OF WHAT A CAMPAIGN IS BOUND TO, BROUGHT BY THE FIRST ROAD THAT READS A CAMPAIGN.
 *
 * The library of campaigns (`lib/campaigns.js`) stands on the site's first page, for the store sends and deletes through it. The check of a
 * campaign's content binding is large, and only a road that READS a campaign needs it, so that road brings it: it imports
 * `campaignBindingCheck.js`, which lays the check here. A campaign with a binding that is read before the check is here is refused with a
 * reason of its own, never let in unchecked. This file imports nothing, so the check may import it.
 *
 * @enforced-by tests/lib/campaignBindingDoor.test.js
 */

/** @typedef {{ admitBinding: (value: unknown) => any, admitHistory: (value: unknown) => any }} BindingCheck */

const REFUSED = Object.freeze({ ok: false, reason: 'campaign_content_check_not_loaded' });
/** @type {BindingCheck} */
const CLOSED = Object.freeze({ admitBinding: () => REFUSED, admitHistory: () => REFUSED });
/** @type {BindingCheck} */
let laid = CLOSED;

/** The check comes in with its file. @param {BindingCheck} check */
export const layCampaignBindingCheck = (check) => { laid = check; };
/** The check, or one that refuses everything until it is here. @returns {BindingCheck} */
export const campaignBindingCheck = () => laid;
