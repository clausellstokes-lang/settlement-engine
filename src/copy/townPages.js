/**
 * copy/townPages.js: THE WORDS OF THE ADDING PAGES (TOWN PAGES 1; the town chair's seating message of 2026-12-19, point 10).
 *
 * Every sentence the adding pages print that the fit's own words (`copy/townFit.js`) do not already give: the plus mark's
 * spoken name, the page's top row and heading, what a pick changes before Save, the lines for what a change leaves as it was,
 * and one line for each code a page can meet. A code is never printed: `refusalLine` and `leftLine` give a line for every
 * code, with one plain line for a code not named here. DRAFTS until the twenty-third chair passes them.
 */

/** The page's own words. */
export const TOWN_PAGE_WORDS = Object.freeze({
  addInstitution: 'Add an institution',
  adding: 'Adding',
  save: 'Save',
  saving: 'Saving\u2026',
  cancel: 'Cancel',
  add: 'Add',
  size: 'Size',
  core: 'Core',
  coreTitle: 'Always appears at this size.',
  sizes: 'Sizes',
  changes: 'What changes',
  added: 'Added',
  changed: 'Changed',
  removed: 'Removed',
  leftAsItWas: 'Left as it was',
  leaveTitle: 'Leave this edit?',
  leaveBody: 'This edit is not saved and will be lost.',
  keep: 'Keep editing',
  discard: 'Discard and go back',
  customContent: 'This settlement holds custom content, so nothing can be added to it here.',
});

/** The dossier's page a part of the record is shown on, by the part's name; a part with no page is not listed. */
const PART_PAGE = Object.freeze({
  economicState: 'Economics',
  economicViability: 'Viability',
  resourceAnalysis: 'Resources',
  powerStructure: 'Power',
  'powerStructure.factions': 'Power',
  conflicts: 'Power',
  defenseProfile: 'Defense',
  availableServices: 'Services',
  spatialLayout: 'Map',
  settlementReason: 'Overview',
  pressureSentence: 'Overview',
  prominentRelationship: 'Relationships',
  structuralViolations: 'Viability',
  structuralSuggestions: 'Viability',
  config: 'Settings',
  _config: 'Settings',
  stressors: 'Crises',
  stress: 'Crises',
  history: 'History',
  institutions: 'Institutions',
});

/** @param {string} part a part's name @returns {string | null} the page that shows it */
export function partPage(part) {
  return PART_PAGE[/** @type {keyof typeof PART_PAGE} */ (part)] || null;
}

/** @param {string} label an export's label @returns {string} */
export const exportLine = (label) => `Export: ${label}`;
/** @param {string} label an import's label @returns {string} */
export const importLine = (label) => `Import: ${label}`;

/**
 * A LINE FOR WHAT A CHANGE LEAVES AS IT WAS (a `left` line of the door), `thing` already named as the page prints it.
 * The two lines about a Regenerate are not printed (the control is gone): null.
 * @param {string} cause @param {string} thing @param {string} town the town's name
 * @returns {string | null}
 */
export function leftLine(cause, thing, town) {
  switch (cause) {
    case 'forge_face_at_regenerate':
    case 'larger_form_lost_at_regenerate': return null;
    case 'power_without_member': return `${thing} has no members.`;
    case 'membership_power_gone': return `${thing} is still listed in a power that no longer stands.`;
    case 'not_taken_in': return `${thing} stays and is not taken in.`;
    case 'seat_passed': return `The seat of government passes to a new holder in ${thing}.`;
    case 'seat_empty': return `The seat of government in ${town} stands empty.`;
    case 'service_gone': return 'Some services are no longer offered.';
    case 'name_still_stands': return 'Some words still name what was taken in.';
    case 'handler_house_gone': return `${thing} worked for an institution that is gone.`;
    case 'face_not_made': return `No person was made for ${thing}.`;
    default: return 'One more thing is left as it was.';
  }
}

/**
 * THE LINE FOR A REFUSAL, by its code (the door's, a kind's or the working copy's).
 * @param {string} code @param {string} town the town's name
 * @returns {string}
 */
export function refusalLine(code, town) {
  switch (code) {
    case 'institution_held': return `${town} already has this institution.`;
    case 'unknown_institution': return 'This institution is not in the Compendium.';
    case 'custom_content_held': return TOWN_PAGE_WORDS.customContent;
    case 'canon_locked': return `${town} is canon and cannot be changed here.`;
    case 'saved_town_moved': return `${town} was changed somewhere else. Cancel and open it again.`;
    case 'edit_open': return 'Another edit is open. Save or cancel it first.';
    case 'no_save':
    case 'no_settlement': return 'Save this settlement to the Library first.';
    case 'save_refused':
    case 'save_failed': return 'Could not save this. Try again.';
    default: return 'Could not add this. Try again.';
  }
}
