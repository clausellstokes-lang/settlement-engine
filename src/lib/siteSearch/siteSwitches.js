/**
 * lib/siteSearch/siteSwitches.js: THE SWITCHES A PART OF A PAGE MAY WAIT FOR, as the site's search asks them.
 *
 * Nothing is switched here. Each row is a switch the site already has, under its own name, with the question that answers it now.
 * scripts/generate-site-search.mjs draws the pages with each of them open and shut, and writes beside every line of
 * `siteSections.generated.js` that comes or goes with one which way it must stand ('+purchasesOpen', '-purchasesOpen'). So a
 * hidden thing joins the search the moment its own switch opens, and no second list says what is hidden.
 */
import { DOOR, doorClosed } from '../underDevelopment.js';
import {
  creditsOpen, customContentShown, galleryMapsCampaignsShown, launchControlsShown, purchasesOpen, surveyorButtonShown,
} from '../launchGate.js';
import { compendiumOperationsShown } from '../compendiumOperationsGate.js';
import { humanCheckOn } from '../humanCheck.js';
import { engineRemoteOpen } from '../engineRemote.js';
import { CANONIZE_LINE_SHOWN, FULL_EDITOR_LINE_SHOWN, NEW_CAMPAIGN_SHOWN } from '../../config/bookmarkLines.js';
import { POWERS_PAGE_OPEN } from '../../components/townPages/powersPageOpen.js';

/** @type {Readonly<Record<string, () => boolean>>} each switch by its own name: is it open now? A door's name is `door:<name>`. */
export const SITE_SWITCHES = Object.freeze({
  purchasesOpen: () => purchasesOpen(),
  creditsOpen: () => creditsOpen(),
  launchControlsShown: () => launchControlsShown(),
  customContentShown: () => customContentShown(),
  surveyorButtonShown: () => surveyorButtonShown(),
  galleryMapsCampaignsShown: () => galleryMapsCampaignsShown(),
  compendiumOperationsShown: () => compendiumOperationsShown(),
  humanCheckOn: () => humanCheckOn(),
  engineRemoteOpen: () => engineRemoteOpen(),
  CANONIZE_LINE_SHOWN: () => CANONIZE_LINE_SHOWN,
  FULL_EDITOR_LINE_SHOWN: () => FULL_EDITOR_LINE_SHOWN,
  NEW_CAMPAIGN_SHOWN: () => NEW_CAMPAIGN_SHOWN,
  POWERS_PAGE_OPEN: () => POWERS_PAGE_OPEN,
  ...Object.fromEntries(Object.values(DOOR).map((name) => [`door:${name}`, () => !doorClosed(name)])),
});

/**
 * Does a line that waits for these switches stand now? A switch this list does not know never stands open.
 * @param {ReadonlyArray<string>} [when] '+name': only while it is open; '-name': only while it is shut
 * @returns {boolean}
 */
export function standsNow(when = []) {
  return when.every((w) => {
    const open = SITE_SWITCHES[w.slice(1)]?.() ?? false;
    return w[0] === '+' ? open : !open;
  });
}
