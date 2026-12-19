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
  addCrisis: 'Add a crisis',
  addTrade: 'Add a trade good',
  exports: 'Exports',
  imports: 'Imports',
  atTable: 'At the table:',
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

/** The dossier page a part of the record is shown on, by the part's name and the page's own name on the bookmark; a part with
 * no page a maker can open prints nothing. */
const PART_PAGE = Object.freeze({
  economicState: 'Economics',
  economicViability: 'Outlook',
  resourceAnalysis: 'Resources',
  powerStructure: 'Power',
  'powerStructure.factions': 'Power',
  conflicts: 'Power',
  defenseProfile: 'Defense',
  availableServices: 'Services',
  settlementReason: 'Overview',
  pressureSentence: 'Overview',
  prominentRelationship: 'Relationships',
  structuralViolations: 'Outlook',
  structuralSuggestions: 'Outlook',
  stressors: 'Crisis',
  stress: 'Crisis',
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
 * Where a `left` line of the door goes: a thing that STILL STANDS after the change and now looks odd is said under "Left as
 * it was", with "still" or "stays"; a line that reports a change names the page it changed under "Changed". `thing` is
 * already named as the page prints it. The two lines about a Regenerate print nothing (the control is gone).
 * @param {string} cause @param {string} thing @param {string} town the town's name @param {string} [where] the line's `where`
 * @returns {null | { changed: string } | { left: string } | { warn: string }}
 */
export function leftPlace(cause, thing, town, where = '') {
  switch (cause) {
    case 'forge_face_at_regenerate':
    case 'larger_form_lost_at_regenerate': return null;
    // a list of services the change left empty (the domain's STATE: "a list of services left empty"): a change of Services
    case 'service_gone': return { changed: 'Services' };
    // the seat of government passed to another holder: a change of Power
    case 'seat_passed': return { changed: 'Power' };
    case 'power_without_member': return { left: `${thing} still stands, with no members.` };
    case 'membership_power_gone': return { left: `${thing} is still listed in a power that no longer stands.` };
    case 'not_taken_in': return { left: `${thing} stays and is not taken in.` };
    case 'seat_empty': return { left: `The seat of government in ${town} stays empty.` };
    case 'name_still_stands': return { left: 'Some words still name what was taken in.' };
    case 'handler_house_gone': return { left: `${thing} is still listed with an institution that is gone.` };
    case 'face_not_made': return { left: `${thing} still has no person of its own.` };
    // THE SEAM OF WEIGHT (TOWN PAGES 3): two WARNINGS (the twenty-third chair, 10:33 UTC), printed first, above the lists
    case 'not_fit': return { warn: `${countWords(Number(where))} institutions are too big for ${town}.` };
    case 'larger_hold_most': return { warn: `Institutions too big for ${town} hold most of its power.` };
    default: return { left: 'One more thing stays as it was.' };
  }
}

/** A count of institutions in words, from two (the warning is never drawn for one): Two to Nine, then "Ten or more". @param {number} n */
export const countWords = (n) => (n >= 10 ? 'Ten or more' : ['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n] || String(n));

/**
 * THE LINE FOR A REFUSAL, by its code (the door's, a kind's or the working copy's).
 * @param {string} code @param {string} town the town's name
 * @returns {string}
 */
export function refusalLine(code, town) {
  switch (code) {
    case 'institution_held': return `${town} already has this institution.`;
    case 'unknown_institution': return 'This institution is not in the Compendium.';
    case 'crisis_held': return `${town} already faces this crisis.`;
    case 'crisis_not_held': return `${town} does not face this crisis.`;
    case 'unknown_crisis': return 'This crisis is not in the Compendium.';
    case 'no_seed': return `${town} cannot be changed here.`;
    case 'good_held': return `${town} already has this trade good.`;
    case 'good_not_held': return `${town} does not have this trade good.`;
    case 'bad_good': return 'This trade good is not in the Compendium.';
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
