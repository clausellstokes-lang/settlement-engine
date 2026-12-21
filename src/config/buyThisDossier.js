/**
 * config/buyThisDossier.js: THE ONE SWITCH of the "Buy this dossier" control (CURES LOOK B 3, unit (64); the owner's word
 * of about 11:31 UTC on 2026-12-16, "Also hide the buy this dossier button", ordered by the twenty-first chair at 11:32 UTC).
 *
 * OFF for release: while it is off `components/BuyThisDossier.jsx` draws nothing, so none of its mounts (the draft's
 * Actions, a saved town's edit mode, the action band, the detail actions) shows a line for it. Its code is kept whole.
 * Nothing else of the purchase moves: a free account's "Export dossier" on its saved town's page still opens the one-time
 * unlock, and the checkout, its result page and the Terms stand. It is a constant of the code, not a flag of the flag
 * registry, so that no address and no stored setting can turn it on. The owner turns it on by this one line.
 */
export const BUY_THIS_DOSSIER_ON = false;
