/**
 * doorSites/siteSearch.js: the search of the whole site (/search, 2026-12-25). It marks a result whose place stands under a closed door, and
 * asks each door itself, so that a line which comes or goes with one is found only while it stands.
 */
import { DOOR } from '../../../src/lib/underDevelopment.js';

export const DOOR_SITES = Object.freeze([
  { file: 'src/components/search/SearchPage.jsx', doors: Object.values(DOOR), cure: 'marked', what: 'a result under a closed door bears the mark' },
  { file: 'src/lib/siteSearch/siteSwitches.js', doors: Object.values(DOOR), cure: 'withheld', what: 'a line that waits for a door is not found while it is closed' },
]);
