/**
 * config/bookmarkLines.js: TWO SWITCHES OF THE BOOKMARK'S ACTIONS (EDIT PAGE 6, unit (A); the owner's words of about 04:49 UTC
 * on 2026-12-19, ordered by the twenty-third chair at 04:58 UTC), AND ONE OF THE LIBRARY'S (the owner's words of 2026-12-24).
 * Each is closed for release, follows no other switch, and is a constant of the code, not a flag of the flag registry, so that
 * no address and no stored setting can open it. The owner opens one by its one line.
 *
 * CANONIZE_LINE_SHOWN ("Gide the canonize for campaign but to"): while closed, no control whose words are the line
 * `detail.canonizeCta` is drawn (`settlement/NextActionRail.jsx :: computeItems`, the one source of the bookmark's box and of
 * its docked row; the Library's card and, since MEND 2 (H), its Select bar). Nothing else of a town's standing changes: no handler, gate or stored value is touched.
 *
 * FULL_EDITOR_LINE_SHOWN ("Why is there an edit and full editor button? That's highly redundant"): while closed, the paid
 * editor's line "Full editor" is drawn for no one (`organic/DossierRail.jsx`, `organic/editModeVerbs.jsx`). Nothing of the
 * gate changes: who may edit, the purchase's window and every check stay; only the line is not drawn. While the paid editor's
 * mode is on, its line "Stop Editing" is still drawn.
 *
 * NEW_CAMPAIGN_SHOWN ("Hide new campaign link"): while closed, the Library draws neither the link "New campaign" nor its field
 * (`settlements/NewCampaign.jsx`), and nothing the product prints sends a reader to it: the Select bar's "Add to campaign"
 * stands only where the account has a campaign, the Guide has no entry on making one (`HowToUse.jsx`), Create asks for one only
 * where there is one (`generate/PlaceInRegionCard.jsx`), and where the plans sell "Campaigns" the line wears the mark "Under
 * development" (`pricing/closedLines.js`, `pricing/PricingBands.jsx`). Nothing else of a campaign changes: the store, the
 * campaigns that exist, their folders.
 */
import { purchasesOpen } from '../lib/launchGate.js';

export const CANONIZE_LINE_SHOWN = false;
export const FULL_EDITOR_LINE_SHOWN = false;
export const NEW_CAMPAIGN_SHOWN = false;

/**
 * "EXPORT DOSSIER" IN THE BOOKMARK (the owner's order of 2026-12-25: "the export dossier needs to be hidden from all bookmarks").
 * No bookmark draws the line, in the box or in the docked row, on a draft, a saved, a shared or a sample settlement, for any reader, the
 * staff included (`organic/DossierRail.jsx`, `organic/DraftActions.jsx`). It follows the one switch of launch and no other: the PDF is
 * what a plan is bought for, so the line returns by itself, unchanged, on the day purchases open.
 */
export const exportLineShown = () => purchasesOpen();
