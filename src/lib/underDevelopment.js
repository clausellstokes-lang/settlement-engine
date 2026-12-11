/**
 * underDevelopment.js — THE DOORS: the one registry of pages that are closed while
 * their feature is being built.
 *
 * THE OWNER'S ORDER (2026-12-06, verbatim): "The map is being developed. It should
 * not work. Don't develop it. Its page should say under development in gold archaic
 * lettering that appropriate until we remove that. Same with the custom content page,
 * the share maps, and share campaign."
 *
 * Each name in CLOSED_DOORS is a page that shows the two words "Under development"
 * (components/UnderDevelopment.jsx) and nothing of its feature. Removing a name from
 * CLOSED_DOORS reopens that page and nothing else has to change: every mount asks
 * `doorClosed(name)` and renders what it rendered before when the answer is false.
 *
 * The registry is CODE. No environment variable, global, query parameter or stored
 * flag opens a door; a test opens one only by a module double of this file
 * (tests/helpers/openDoors.js).
 *
 * A leaf: it imports nothing, so any page may ask it without pulling in a feature.
 */

/** The four doors, by name. */
export const DOOR = Object.freeze({
  /** The Realm page: the views `realm` and `map`, at every width. */
  REALM: 'realm',
  /** The Compendium's custom content page (section `custom`). */
  CUSTOM_CONTENT: 'custom-content',
  /** The Gallery's Maps tab. */
  SHARE_MAPS: 'share-maps',
  /** The Gallery's Campaigns tab and a campaign's party link. */
  SHARE_CAMPAIGN: 'share-campaign',
});

/**
 * The doors closed today. Remove a name to reopen that page.
 * @type {readonly string[]}
 */
export const CLOSED_DOORS = Object.freeze([
  // Owed before this door reopens: the host's map setting (the owner's), and the chair's ruling on where a share is taken down.
  DOOR.REALM,
  // Owed before this door reopens: nothing recorded.
  DOOR.CUSTOM_CONTENT,
  // Owed before this door reopens: the map share's amend (the chair's record W-125; lane/share-2026-12-06, left unfinished at 52cb3a959d by the owner's order of 2026-12-06).
  DOOR.SHARE_MAPS,
  // Owed before this door reopens: the map share's amend (the chair's record W-125; lane/share-2026-12-06, left unfinished at 52cb3a959d by the owner's order of 2026-12-06).
  DOOR.SHARE_CAMPAIGN,
]);

/**
 * The one question: is this door closed?
 * @param {string} name  one of DOOR's values
 * @returns {boolean}
 */
export function doorClosed(name) {
  return CLOSED_DOORS.includes(name);
}
