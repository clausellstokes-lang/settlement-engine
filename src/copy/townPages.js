/**
 * copy/townPages.js: THE WORDS OF THE ADDING PAGES (TOWN PAGES 1; the town chair's seating message of 2026-12-19, point 10).
 *
 * Every sentence the adding pages print that the fit's own words (`copy/townFit.js`) do not already give: the plus mark's
 * spoken name, the page's top row and heading, what a pick changes before Save, the lines for what a change leaves as it was,
 * and one line for each code a page can meet. A code is never printed: `refusalLine` and `leftLine` give a line for every
 * code, with one plain line for a code not named here. DRAFTS until the twenty-third chair passes them.
 */

import { SHARING } from './sharing.js';
import { formatCount } from '../domain/formatNumber.js';
import { OFF_THE_RECORD } from './offTheRecord.js';

/** THE GOVERNMENT A MAKER CHOOSES (R82), under a crisis's own. @param {string} crisis the crisis government's name */
export const comesBackLine = (crisis) => `The ${crisis} rules for now. What you choose here is the government that comes back after it.`;
/** Under "What changes": the old and the new. @param {string} was @param {string} now */
export const nowReads = (was, now) => (was ? `${was}, now ${now}` : now);

/** The page's own words. */
export const TOWN_PAGE_WORDS = Object.freeze({
  changeInstitutions: 'Change institutions',
  changeCrises: 'Change crises',
  changeTrade: 'Change trade goods',
  // THE ADDING ACTIONS IN THE BOOKMARK (TOWN SECOND 2, R1): one line each, on its own page; the page each opens keeps its heading
  actPerson: 'Add NPC',
  // THE POWERS' PAGE (the owner's words of 08:21 UTC on 2026-12-22): its line in the Power page's Actions and its heading
  actPowers: 'Change powers',
  // THE CRISIS PAGE WITH NO CRISIS (TOWN SECOND 2, R2; the owner's words of about 05:37 UTC on 2026-12-20)
  noCrisis: 'No crisis at present.',
  // THE RUMOURS TAB WITH NO RUMOUR SHOWN (the owner's words of 2026-12-21), as the crisis page with no crisis
  noRumours: 'No rumours at present.',
  // THE SETTLEMENT ITSELF AND ITS RESOURCES (the owner's orders 98 and 99 of 2026-12-24): the lines in the Overview's and the Resources page's
  // Actions and the headings of the two pages; the parts of the first, and the two states a resource may be set to
  changeSettlement: 'Change settlement',
  changeResources: 'Change resources',
  savePlaceSettlement: 'Choose what to change.',
  population: 'Population',
  terrain: 'Terrain',
  tradeRoute: 'Trade route',
  regionalThreat: 'Regional threat',
  resources: 'Resources',
  tradeGoods: 'Trade goods',
  keepResources: 'Keep the resources',
  landResources: 'Take those of the new land',
  keepResourcesTells: 'They all stay, even those the new land would not have.',
  landResourcesTells: 'They replace the resources the settlement has.',
  abundant: 'Abundant',
  depleted: 'Depleted',
  abundantTells: 'It gives one and a half times the usual.',
  abundantInSiege: 'While the siege lasts, the Resources page calls it available.',
  depletedTells: 'It gives at most a quarter of the usual, and nothing to sell.',
  exports: 'Exports',
  imports: 'Imports',
  atTable: 'At the table:',
  save: 'Save',
  // WHERE SAVE STANDS (the owner's order of 2026-12-23): one line under the heading of every page whose Save is in the bookmark
  // (townPages/SaveLine.jsx). The sentence is the same on every page; the words before it are the page's own
  savePlace: 'When you\u2019re done, press Save in the bookmark.',
  savePlaceRow: 'When you\u2019re done, press Actions, then Save.',
  savePlaceNames: 'Press a name to add or remove it.',
  savePlaceSliders: 'Move the sliders.',
  savePlaceAdd: 'Choose a role, then press Add.',
  saving: 'Saving\u2026',
  cancel: 'Cancel',
  add: 'Add',
  // THE PAGES THAT CHANGE A KIND (REMOVING 1; the owner's words of about 07:56 UTC on 2026-12-22: "replace the action from add to change,
  // and the same pages can both add and remove"): what the pressing puts in and takes out. No page says how Undo works (the owner's
  // words of about 00:06 UTC on 2026-12-23: "Remove the undo explanation here. And from any counterparts in the dossier."): the Guide does
  remove: 'Remove',
  alsoRemoved: 'Also removed',
  working: 'Working out what changes\u2026',
  // A PERSON OR A RUMOUR DELETED ON ITS OWN PAGE (REMOVING 1, (l), (m)): the question stands on the page, "No" chosen; Save does it
  deleteHead: 'Delete',
  deleteRumour: 'Are you sure you want to delete this rumour?',
  rumourGoes: 'This rumour is deleted when you save.',
  yes: 'Yes',
  no: 'No',
  // THE NAMES IN RED, said once at the head of a page's names (LISTS 1); only the middle words are in red
  inkKey: 'A black ink blot marks what {town} has, a grey one what it had.', // the owner's words of about 05:05 UTC on 2026-12-24
  redKeyBefore: ' Names ',
  redKeyRed: 'in red',
  redKeyAfter: ' would not normally be here.',
  // A TIE'S PAGE (R115; the owner's words of about 16:01 UTC on 2026-12-22: "which NPCs have what kind of relationship with who"): its second
  // part and the one line at the head of the kinds, only its middle words in red; the spoken names of the two lines under "NPCs"
  tieKind: 'Kind of tie',
  kindKeyBefore: 'Kinds ',
  kindKeyAfter: ' would not normally fit these two.',
  tieFirst: 'First NPC',
  tieSecond: 'Second NPC',
  // A CONFLICT'S PAGE, LIKE THE TIE'S (R121; the owner's words of about 18:10 UTC): the spoken names of the two lines under "Powers", and its second part
  conflictKind: 'Kind of conflict',
  conflictFirst: 'First power',
  conflictSecond: 'Second power',
  sides: 'Exports or imports', // the spoken name of the row that picks the side of trade
  nothingChosen: 'Nothing changes yet.',
  nothingElse: 'Nothing else changes.',
  nothingComesOrGoes: 'Nothing else comes or goes.', // something changes on the pages, and nothing is added or removed with it (WhatChanges.jsx)
  alsoAdded: 'Also added',
  costsMore: 'Costs more', // over the names a change makes dearer, and those it makes cheaper (WhatChanges.jsx)
  costsLess: 'Costs less',
  size: 'Size',
  coreTitle: 'Stands in almost every settlement of its size.',
  sizes: 'Sizes',
  changes: 'What changes',
  // WHAT A PERSON'S CHANGE BRINGS (WHAT CHANGES; the owner's words of 2026-12-25): the labels under "What changes" beyond those above
  newTies: 'New ties',
  endedTies: 'Ended ties',
  changedTies: 'Changed ties',
  newConflicts: 'New conflicts',
  endedConflicts: 'Ended conflicts',
  changedConflicts: 'Changed conflicts',
  sameInfluence: 'No power gains or loses influence.', // where people or conflicts move and no power's figure does
  inInstitutions: 'Institutions',
  placesInPowers: 'Places in powers',
  newNameOn: 'Also renamed on',
  governmentLabel: 'Government', powersLabel: 'Powers', rulerLabel: 'Ruler', whoRules: 'Who rules', namesHeading: 'Names', legitimacyLabel: 'Legitimacy', occupiersRule: 'The Occupiers rule while the occupation lasts.', // GOVERNMENT ONE 8: the two groups of that page, the labels the Library's Edit Names has
  powersHeading: 'The powers', // TOWN SECOND 7: the town's powers page, the Power tab's own head
  // THE RUMOURS PAGE (RUMOURS EDIT 1; the owner's words of about 21:07 UTC on 2026-12-21), its words as the last wording pass left them
  rumourHeading: 'Rumour', // the page of one rumour, from the quill beside its eye (REMOVING 1, (m))
  rumourPeople: 'NPCs',
  actRumour: 'Add rumour',
  wordsHead: 'Words', // the words of a text's own page (editKit/EditingPage.jsx)
  rumourSaid: 'What people say',
  rumourHeard: 'Heard at',
  nowhere: 'Nowhere in particular', // where a rumour is heard, while no institution is chosen
  rumourTruth: OFF_THE_RECORD, // what is so, as the page of rumours marks it
  added: 'Added',
  changed: 'Changed',
  removed: 'Removed',
  leftAsItWas: 'What is left',
  stillNamed: 'Still named', // over the names that some words still say, each with its pages; the other lines of what is left keep their own label
  leaveTitle: 'Leave this page?',
  leaveBody: 'Your changes are not saved and will be lost.',
  keep: 'Keep editing',
  editing: 'Editing', // the small line above the title of a page that edits what stands
  discard: 'Discard changes',
  // LEAVING WHILE A HIDE IS STILL OWED (the chair's words of 2026-12-21, for the owner to strike): the town is saved, the hide is not
  owedLeaveTitle: 'Leave before the power is hidden?',
  owedLeaveBody: 'Your settlement is saved, but the power you hid is not yet hidden under its new name.',
  owedStay: 'Stay',
  owedLeave: 'Leave anyway',
  customContent: 'This settlement holds custom content, so it cannot be changed here.',
  // A PERSON'S ONE PAGE (TOWN PAGES 4): the plus and the heading, the sections by name (the card's own labels where it has one)
  addPerson: 'Add NPC',
  name: 'Name',
  temperament: 'Temperament',
  flaw: 'Flaw',
  wants: 'Wants',
  secretHead: 'Secret',
  dealing: 'How they deal',
  hook: 'Hook',
  tie: 'Tie',
  tieTo: 'Tie to',
  constraint: 'Constraint',
  title: 'Title',
  role: 'Role',
  nobody: 'Nobody',
  // THE ADDING PAGES' SEARCH FIELDS (TOWN SECOND 2, STEP 2; R5 of the twenty-fourth chair's word of 06:05 UTC on 2026-12-20): the
  // label printed above, the temporary text with ONE example that typed as it stands finds a row, and the line when none is found
  findInstitution: 'Search institutions',
  findTrade: 'Search trade goods',
  searchInstitutions: 'Search this list: blacksmith',
  searchTrade: 'Search this list: salt',
  nothingFound: 'Nothing found.',
  // A NAME FOUND WHILE ONE WRITES (the owner's words of 2026-12-22, about 13:56 UTC): the line under a page's words, the list at the top of the
  // right column, its last line where more match than stand; and under a line that chooses one name, how it is found
  hashHint: 'Type # and a letter to add a name.',
  namesFound: 'Names',
  moreNames: 'Type another letter to see others.',
  typeInstitution: 'Type a letter to find an institution, or leave this empty.',
  typePerson: 'Type a letter to find an NPC.',
  typePersonOrNone: 'Type a letter to find an NPC, or leave this empty.',
  typePower: 'Type a letter to find a power.',
  typeRole: 'Type a letter to find a role, or write your own.',
  chooseName: 'Choose a name from the list.', // under a line whose name was left half typed (the owner, about 19:49 UTC on 2026-12-22)
  noInstitutionFound: 'No institution matches this search. Clear it to see the list.',
  noTradeGoodFound: 'No trade good matches this search. Clear it to see the list.',
  oldNameLeft: 'Some words still use the old name.',
  // A NEW PERSON IN THE OWNER'S ORDER (TOWN SECOND 2, STEP 3; the owner's order of 03:18 UTC on 2026-12-20): the name, the
  // affiliation (a pick, "Unaffiliated" first), the role; the die beside the name speaks the house word with the thing
  affiliation: 'Affiliation',
  unaffiliated: 'Unaffiliated',
  regenerateName: 'Regenerate name',
  regeneratePopulation: 'Regenerate population',
  // "What changes" on a person's page (TOWN PAGES 4, the twenty-third chair's (4) of 12:11 UTC): the person and the part, never its words
  wantsNow: 'Wants now',
  wantsInLife: 'Wants in life',
  regenerate: 'Regenerate', // the die's spoken name begins with the house word (TOWN SECOND 2, STEP 4)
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
  defenseProfile: 'Defence', // BRITISH SPELLING (the owner's word of about 17:00 UTC on 2026-12-19; the twenty-third chair's word of 17:25 UTC)
  availableServices: 'Services',
  settlementReason: 'Overview',
  pressureSentence: 'Overview',
  prominentRelationship: 'Overview', // its "Notable connection"; the tie itself is a row of `relationships`
  coherenceNotes: 'Overview',
  structuralViolations: 'Outlook',
  structuralSuggestions: 'Outlook',
  stressors: 'Crisis',
  stress: 'Crisis',
  history: 'History',
  institutions: 'Institutions',
  // what a change of the settlement itself works over beside them
  arrivalScene: 'Overview',
  culturalIdentity: 'Overview',
  activeConditions: 'Overview',
  isolationSupport: 'Outlook',
});

/** @param {string} part a part's name @returns {string | null} the page that shows it */
export function partPage(part) {
  return PART_PAGE[/** @type {keyof typeof PART_PAGE} */ (part)] || null;
}

/** The pages whose words can still say a removed name, beyond those above (REMOVING 1): the people's, their ties', the traditions'. The notes on a people's way of building (`culturalNotes`) stand in the book and the journal alone. */
const WORDS_PAGE = Object.freeze({ npcs: 'NPCs', relationships: 'Relationships', traditions: 'Traditions', rumours: 'Rumours', rumors: 'Rumours' });
/** @param {string} part @returns {string | null} the page whose words these are */
export const namedPage = (part) => WORDS_PAGE[/** @type {keyof typeof WORDS_PAGE} */ (part)] || partPage(part);
/**
 * WHERE A FIELD IS PRINTED THAT DOES NOT STAND ON ITS PART'S PAGE ALONE (`part.field`, the longest that fits): every hook stands on Plot hooks, a conflict and
 * a tension on Overview too, the state of order on Defence. An empty list: no page a maker opens prints it as it is stored.
 * @enforced-by tests/ui/stillNamedPages.test.jsx
 */
const HOOKS = Object.freeze(['Plot hooks']);
const NOWHERE = Object.freeze([]);
const FIELD_PAGES = Object.freeze({
  'npcs.plotHooks': HOOKS,
  'npcs.goal.long': NOWHERE,
  'npcs.personality': NOWHERE,
  'npcs.physical': NOWHERE,
  goneInstitutions: NOWHERE,
  'conflicts': Object.freeze(['Overview', 'Power']),
  'conflicts.plotHooks': HOOKS,
  'conflicts.desc': NOWHERE,
  'powerStructure.conflicts': Object.freeze(['Overview', 'Power']),
  'powerStructure.conflicts.plotHooks': HOOKS,
  'powerStructure.conflicts.desc': NOWHERE,
  'history.historicalCharacter': Object.freeze(['History', 'Overview']),
  'history.currentTensions': Object.freeze(['History', 'Overview']),
  'history.currentTensions.plotHooks': HOOKS,
  'history.historicalEvents.plotHooks': HOOKS,
  'economicState.safetyProfile': Object.freeze(['Defence']),
  'economicState.safetyProfile.compound': NOWHERE,
  'economicState.safetyProfile.economicDragDesc': NOWHERE, // Economics says it by its own reader (townPages/saidOnPages.js)
  'economicState.safetyProfile.plotHooks': HOOKS,
  'economicViability.plotHooks': HOOKS,
  // what a page composes and no part stores (townPages/saidOnPages.js)
  'said.overview': Object.freeze(['Overview']),
  'said.institutions': Object.freeze(['Institutions']),
  'said.people': Object.freeze(['NPCs']),
  'said.powers': Object.freeze(['Power']),
  'said.crises': Object.freeze(['Crisis']),
  'said.traditions': Object.freeze(['Traditions']),
  'said.history': Object.freeze(['History']),
  'said.days': Object.freeze(['Daily life']),
  'said.rumours': Object.freeze(['Rumours']),
});
/** The fields a reader of the names tells apart from their part (townEdit/namesStanding.js). */
export const FIELDS_APART = Object.freeze(Object.keys(FIELD_PAGES));
/** @param {string} place a part, or a field of FIELDS_APART @returns {readonly string[]} the pages that print its words */
export function pagesThatSay(place) {
  if (Object.hasOwn(FIELD_PAGES, place)) return FIELD_PAGES[/** @type {keyof typeof FIELD_PAGES} */ (place)];
  const page = namedPage(place);
  return page ? [page] : [];
}
/** A run of names as a reader says it. @param {string[]} names */
const runOf = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
/** A removed name that words still say (REMOVING 1). @param {string} name @param {string[]} pages */
export const stillNamedLine = (name, pages) => `${name}, on ${runOf(pages)}`;
/** The same in a maker's own words, which are never touched. @param {string} name @param {string[]} pages */
export const ownNamesLine = (name, pages) => `Your own words on ${runOf(pages)} still name ${name}.`;
/** A person's page asks it (REMOVING 1). @param {string} name */
export const deleteQuestion = (name) => `Are you sure you want to delete ${name}?`;
/** The page of a past event, a tension, a tie or a quarrel asks it (REMOVING 1, (q)); one with a name of its own by its name. */
const THIS_PART = Object.freeze({ 'remove-event': 'this event', 'remove-tension': 'this tension', 'remove-tie': 'this tie', 'remove-quarrel': 'this conflict' });
/** @param {string} kind the removal's word @param {string} [name] */
export const deletePartQuestion = (kind, name) => deleteQuestion(name || THIS_PART[/** @type {keyof typeof THIS_PART} */ (kind)] || 'this');
/** After "Yes" under "Delete": the thing by its name, else by its kind. @param {string} kind the removal's word @param {string} [name] */
export const deletedOnSaveLine = (kind, name) => {
  const thing = name || THIS_PART[/** @type {keyof typeof THIS_PART} */ (kind)] || 'this';
  return `${thing.charAt(0).toUpperCase()}${thing.slice(1)} is deleted when you save.`;
};
/** A choice that has left with an earlier one (REMOVING 1). @param {string} town */
export const goneAlready = (town) => `This is no longer in ${town}.`;
/** The people still listed in a power that is gone, one line a power (row 374). @param {string} power @param {number} n */
export const powerGoneLine = (power, n) => `Still listed in ${power}, a power that is gone: ${n} ${n === 1 ? 'NPC' : 'NPCs'}.`;
/**
 * WHAT COMES AND WHAT GOES, EACH KIND SAID ONCE (row 395; the chair, 07:20 UTC on 2026-12-24): institutions, people and crises by their names alone, then
 * the powers, the exports and the imports, the kind before its first name: "Exports: Cargo barges, Fish oil".
 */
const KINDS_SAID = Object.freeze({ power: ['Power', 'Powers'], export: ['Export', 'Exports'], import: ['Import', 'Imports'] });
/** The names of one kind in their order, the kind said before the first. @param {keyof typeof KINDS_SAID} kind @param {string[]} names @returns {string[]} */
export const kindSaid = (kind, names) => names.map((name, i) => (i ? name : `${KINDS_SAID[kind][names.length === 1 ? 0 : 1]}: ${name}`));
/** Where the names that say no kind end. @param {string[]} words @returns {number} */
export const namesEnd = (words) => { const at = words.findIndex(opensKind); return at < 0 ? words.length : at; };
const opensKind = (/** @type {string} */ words) => /^(?:Powers?|Exports?|Imports?): /.test(words);
/** The same words as lines, one a kind; where a name holds a comma of its own, a semicolon parts the names of its line. @param {string[]} words @returns {string[]} */
export function kindLines(words) {
  /** @type {string[][]} */
  const lines = [];
  for (const word of words) {
    if (lines.length && !opensKind(word)) lines[lines.length - 1].push(word); else lines.push([word]);
  }
  return lines.map((names) => names.join(names.some((name) => name.includes(',')) ? '; ' : ', '));
}
/** A person's step in "What changes": the person's name and the part's heading. @param {string} name @param {string} part */
export const personPartLine = (name, part) => `${name}: ${part}`;
/** A new person in "What changes": the name and the role. @param {string} name @param {string} role */
export const newPersonLine = (name, role) => `${name}, ${role}`;

/**
 * THE PROJECTION (TOWN SECOND 6, unit 5; the owner's words of 13:13 UTC on 2026-12-20; the chair's ruling of 16:27 UTC): what Save
 * would change among the town's powers, each a difference of the Power page's own readings. EACH PHRASE IS FOR STRIKING.
 */
export const PROJECTION_WORDS = Object.freeze({
  nothing: 'Nothing changes among the powers.',
  legitimacyRises: 'Legitimacy rises',
  legitimacyFalls: 'Legitimacy falls',
});
/** @param {string} word the page's own word @returns {string} ", now {word}", the word in lower case */
const nowWord = (word) => `, now ${String(word).toLowerCase()}`;
/** (1) @param {string} power @param {number} a @param {number} b @param {string | null} word the new word where it changes */
export const influenceLine = (power, a, b, word) => `${power}: influence from ${a} to ${b}${word ? nowWord(word) : ''}`;
/** (2) @param {string} power */
export const mostInfluenceLine = (power) => `Most influence: ${power}`;
/** (3) @param {string} power @param {'contends' | 'could' | 'none'} stand the power's stand after the change */
export const contendLine = (power, stand) => (stand === 'contends' ? `${power}: now a contender for the seat`
  : stand === 'could' ? `${power}: could now contend for the seat` : `${power}: no longer a contender for the seat`);
/** Two of the Power page's marks on the seat as a sentence says them. @type {Readonly<Record<string, string>>} */
const SEAT_SAID = Object.freeze({ Holding: 'now held', Critical: 'could now be lost' });
/** (4) @param {string} word */
export const seatRiskLine = (word) => `The seat: ${SEAT_SAID[word] ?? `now ${String(word).toLowerCase()}`}`;
/** (5) @param {string} power */
export const outranksLine = (power) => `${power}: now above the ruler`;
/** (6) @param {boolean} rises @param {string | null} word the new word where it changes */
export const legitimacyLine = (rises, word) => `${rises ? PROJECTION_WORDS.legitimacyRises : PROJECTION_WORDS.legitimacyFalls}${word ? nowWord(word) : ''}`;

/**
 * WHAT FOLLOWS FROM A CHANGE OF A PERSON (WHAT CHANGES; the owner's words of 2026-12-25: "noting that adding then introduces things like new ties for
 * NPCs and changing the forumla for the institution"). Each line is a difference of two readings of the record (townPages/followsTold.js).
 */
/** (7) @param {string} power @param {boolean} rises how the people of a power stand with one another */
export const unityLine = (power, rises) => `${power}: unity ${rises ? 'rises' : 'falls'}`;
/** Two of the settlement's own and what stands between them, where one of the two parts of it moves: the same order says the second part alone. @param {string} was @param {string} now @param {string} part the second part as it is now @param {boolean} turned the two have changed places */
export const betweenMoved = (was, now, part, turned) => nowReads(was, turned || !part ? now : part);
/** Two people and the kind of their tie. @param {string} one @param {string} other @param {string} kind */
export const tieLine = (one, other, kind) => `${one} and ${other}: ${kind || TOWN_PAGE_WORDS.tie}`;
/** Two powers and what they fight over. @param {string} one @param {string} other @param {string} issue */
export const conflictLine = (one, other, issue) => `${one} against ${other}${issue ? `: ${issue}` : ''}`;
/** Who stands for a power in a conflict now, where another did or nobody. @param {string} name @param {string} power with its article @param {string} issue as a sentence goes on with it */
export const standsNowLine = (name, power, issue) => `${name} now stands for ${power} in the conflict over ${issue}.`;
/** A conflict that ends because nobody stands at odds across its two powers any more. @param {string} one with its article @param {string} other likewise */
export const conflictEndsLine = (one, other) => `The conflict between ${one} and ${other} ends.`;
/** How many of the NPCs an institution has. @param {string} house @param {number} a @param {number} b */
export const peopleInLine = (house, a, b) => `${house}: from ${a} to ${b} ${b === 1 ? 'NPC' : 'NPCs'}`;
/** What institutions lack now, in the words of their mark ("Stopped for lack of iron"), and which they are. @param {string} words @param {string} houses */
export const lackingLine = (words, houses) => `${words}: ${houses}`;
/** The same of those that lack it no longer. @param {string} words @param {string} houses */
export const lackingNoMoreLine = (words, houses) => `No longer ${words.charAt(0).toLowerCase()}${words.slice(1)}: ${houses}`;
/** A place in a power ("first", "second", "third", or none of them). @param {string} word */
const placeWord = (word) => (word === 'member' ? 'a member' : word);
/** One person's place in one power: what comes, what moves, what goes. @param {string} power as a sentence names it @param {string | null} was @param {string | null} now */
export const placeInPower = (power, was, now) => (!was ? `${placeWord(String(now))} of ${power}` : now ? `${placeWord(was)} of ${power}, now ${placeWord(now)}` : `no longer ${placeWord(was)} of ${power}`);
/** A part of a crisis and who has it. @param {string} part @param {string} was @param {string} now */
export const partInCrisisLine = (part, was, now) => `${part}: ${nowReads(was, now || 'nobody')}`;
/** An institution a crisis turns on, and who holds it. @param {string} house @param {string} was @param {string} now */
export const heldInCrisisLine = (house, was, now) => (was ? partInCrisisLine(house, `held by ${was}`, now) : `${house}: held by ${now}`);

/** WHY A LAND OR A ROUTE IS IN RED (the owner's orders 98 and 99): what the forge does not give a land, or a route. */
const ON_LAND = Object.freeze({ coastal: 'on the coast', desert: 'in a desert', forest: 'in a forest', hills: 'in the hills', mountain: 'in the mountains', plains: 'on farmland', riverside: 'in a river valley' });
const ON_ROUTE = Object.freeze({ crossroads: 'at a crossroads', isolated: 'in an isolated settlement', mountain_pass: 'at a mountain pass', port: 'at a port', river: 'on a river route', road: 'on a road' });
/** @param {string} terrain */
export const notInLandLine = (terrain) => `Not normally found ${ON_LAND[/** @type {keyof typeof ON_LAND} */ (terrain)] || 'here'}.`;
/** @param {string} route */
export const notOnRouteLine = (route) => `Not normally found ${ON_ROUTE[/** @type {keyof typeof ON_ROUTE} */ (route)] || 'here'}.`;

/** THE BOUNDS OF A SIZE (the owner's order 126 of 2026-12-24), read from the forge's own table. @param {string} size the size's name as printed @param {{ min: number, max: number }} bounds */
export const peopleOfSizeLine = (size, { min, max }) => `A ${size.toLowerCase()} has ${formatCount(min)} to ${formatCount(max)} people.`;

/** WHAT A TRADE GOOD'S NAME TELLS on "Change trade goods": of one the settlement has, and of one it has not and could. @param {string} town @param {'export' | 'import' | undefined} side @param {boolean} held */
export const goodTells = (town, side, held) => (side === 'import' ? (held ? `${town} imports it.` : `${town} has a use for it.`) : held ? `${town} exports it.` : `${town} could export it.`);

/** A NAME BEHIND THE GREY AS SPOKEN: what the settlement had and will not have. @param {string} name */
export const hadSpoken = (name) => `${name}, what it had`;
/** A NAME IN RED AS SPOKEN: the colour's meaning in words (LISTS 1). @param {string} name */
export const notForgedSpoken = (name) => `${name}, not normally here`;
/** Under "What changes", only while a name in red is chosen (LISTS 1). @param {string} town */
export const mayStopLine = (town) => `Parts of ${town} may stop adding up.`;

// A good in a sentence of its own under "Left as it was", as a reader would say it (LISTS 1)
/** @param {string} label an export's printed name @returns {string} */
export const exportLine = (label) => `${label} as an export`;
/** @param {string} label an import's printed name @returns {string} */
export const importLine = (label) => `${label} as an import`;

/** The parts of a record whose sentences a page prints. */
const SENTENCE_PARTS = /^(?:npcs|history|relationships|conflicts|powerStructure|arrivalScene|settlementReason|pressureSentence|prominentRelationship|dmNotes)\b/;

/**
 * Where a `left` line of the door goes: a thing that STILL STANDS after the change and now looks odd is said under "Left as
 * it was" as THE THING AND WHAT IT LACKS, WITH NO VERB (REMOVING 1, (u)), so that a name of many ("Merchant guilds") reads as well as a name
 * of one; what is said of the settlement itself is a sentence. A line that reports a change names the page it changed under "Changed".
 * `thing` is already named as the page prints it. The two lines about a Regenerate print nothing (the control is gone).
 * @param {string} cause @param {string} thing @param {string} town the town's name @param {string} [where] the line's `where`
 * @returns {null | { changed: string } | { removed: string } | { left: string } | { gone: string } | { warn: string }}
 */
export function leftPlace(cause, thing, town, where = '') {
  switch (cause) {
    case 'forge_face_at_regenerate':
    case 'larger_form_lost_at_regenerate': return null;
    // a list of services the change left empty (the domain's STATE: "a list of services left empty"): a change of Services
    case 'service_gone': return { changed: 'Services' };
    // the seat of government passed to another holder: a change of Power
    case 'seat_passed': return { changed: 'Power' };
    case 'power_without_member': return { left: `${thing}, with no members` };
    // the people listed in one power that is gone are one line, by the power (row 374)
    case 'membership_power_gone': return where ? { gone: where } : { left: `${thing}, listed in a power that is gone` };
    case 'not_taken_in': return { left: `${thing}, not taken in` };
    case 'seat_empty': return { left: `The seat of government in ${town} is left empty.` };
    case 'name_still_stands': return { left: 'Some words still mention what was taken in.' };
    // WHAT A REMOVAL LEAVES (REMOVING 1, (c)): where the names still stand is told by the page itself (`stillNamedLine`)
    case 'still_names':
    case 'makers_words_name_removed':
    case 'history_names_removed':
    case 'income_still_names':
    case 'words_name_removed': return null;
    // WHAT AN ADD LEAVES, told since the same page adds
    case 'not_in_income': return { left: `${thing}, which brings in no income` };
    case 'folded_under': return { left: `${thing}, listed under another name of the same good` };
    case 'beyond_cap': return { left: `${thing}, not shown on Economics` };
    case 'lever_lost': return { changed: 'Crisis' };
    case 'no_member': return { left: `${thing}, with no members` };
    case 'no_face': return { left: `${thing}, now without an NPC` };
    case 'power_faces_not_made': return null; // a power with nobody in it is told by "with no members"
    case 'placeless': return { left: `${thing}, now with no institution` };
    case 'stand_in_left': return { left: `${thing}, though the crisis is over` };
    case 'handler_none': return { left: `${thing}, who still answers to someone in secret, with nobody between them` };
    case 'secret_empty': return { left: `${thing}, now with no secret` };
    // a want the maker chose, which fits its person no more, stands as it was chosen; one of the forge's that found no other is told by the page itself
    case 'goal_unfit': return where ? { left: `${thing}, with the want you chose` } : null;
    case 'role_empty': return { left: 'One role in the crisis stays empty.' };
    case 'lever_empty': return { left: `${where.slice(where.indexOf(':') + 1)}, still counted in the crisis, with nobody to speak for it` };
    case 'no_market': return { left: `${town} is left with no market.` };
    case 'no_civic_seat': return { left: `${town} is left with no house of government.` };
    case 'history_held': return { left: `The past events of ${town} stay.` };
    case 'not_redealt': return { left: `The other NPCs of ${town} stay.` };
    case 'words_name_gone': return { left: thing ? `Some words on ${thing} still mention what you removed.` : 'Some words still mention what you removed.' };
    case 'words_name_ended': return { left: thing ? `Some words on ${thing} still mention what is gone.` : 'Some words still mention what is gone.' }; // a conflict that ended by itself (peaceEnds.js): nobody removed it
    case 'makers_words_on_removed': return { removed: `Your own words on ${thing || 'it'}` };
    case 'hide_on_removed': return { left: `What you hid of ${thing} stays hidden.` };
    case 'maker_mark_on_removed': return { left: /^(?:_userEdits|userCanon)\b/.test(where) ? `Your own words on ${thing} stay as you wrote them.` : `What you hid of ${thing} stays hidden.` };
    case 'handler_house_gone': return null; // the change took the hidden allegiance off the card: the page that changed tells it
    case 'face_not_made': return { left: `${thing}, still without an NPC` };
    // THE SEAM OF WEIGHT (TOWN PAGES 3): two WARNINGS (the twenty-third chair, 10:33 UTC), printed first, above the lists
    case 'not_fit': return { warn: `${countWords(Number(where))} institutions are too big for ${town}.` };
    case 'larger_hold_most': return { warn: `Institutions too big for ${town} hold most of its power.` };
    // a new name, where a sentence of the page keeps the old one (row 405): one whose name two things share, or a surname alone. What links to the
    // thing has taken the new name (R119), the narration too; a label of the engine's or a receipt of the forge is no sentence of the page
    case 'still_names_old':
    case 'history_names_old': return SENTENCE_PARTS.test(where) ? { left: TOWN_PAGE_WORDS.oldNameLeft } : null;
    case 'neighbour_contacts_name_old':
    case 'neighbour_links_name_old': return { left: TOWN_PAGE_WORDS.oldNameLeft };
    default: return null;
  }
}

/** A count of institutions in words, from two (the warning is never drawn for one): Two to Nine, then "Ten or more". @param {number} n */
export const countWords = (n) => (n >= 10 ? 'Ten or more' : ['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n] || String(n));

/**
 * THE LINE FOR A REFUSAL, by its code (the door's, a kind's or the working copy's).
 * @param {string} code @param {string} town the town's name @param {unknown} [detail] the refusal's detail (a name's longest length)
 * @returns {string}
 */
export function refusalLine(code, town, detail) {
  switch (code) {
    // A PERSON (TOWN PAGES 4): the codes of add-person and set-person-attribute
    case 'unknown_role': return 'This role cannot be used. Choose another.';
    case 'name_refused': return 'This name cannot be used. Choose another.';
    case 'name_taken': return `An NPC in ${town} already has this name. Choose another.`;
    case 'name_too_long': return `A name can be at most ${typeof detail === 'number' ? detail : 60} characters.`;
    case 'bad_name': return 'This name contains an invisible character. Type it again.';
    case 'name_empty': return 'Enter a name.';
    case 'page_unavailable': return 'This page could not be shown. Reload it.';
    case 'unknown_house': return `This institution is no longer in ${town}.`;
    case 'unknown_entry': return goneAlready(town);
    case 'unknown_person': return `This NPC is no longer in ${town}.`;
    case 'unknown_rumour': return `This rumour is no longer in ${town}.`;
    case 'not_an_option': return 'This no longer fits. Choose another.';
    // A POWER'S NAME (TOWN SECOND 7): the codes of rename-powers beyond a person's
    case 'name_held_power': return `A power in ${town} already has this name. Choose another.`;
    case 'name_held_person': return `An NPC in ${town} already has this name. Choose another.`;
    case 'name_held_institution':
    case 'name_held_quarter':
    case 'name_held_town':
    case 'name_held_text':
    case 'name_held_carried': return `This name is already used in ${town}. Choose another.`;
    case 'unknown_power': return `This power is no longer in ${town}.`;
    case 'shared_details': return `${typeof detail === 'string' && detail ? detail : 'This power'} cannot be renamed while one of its details is hidden or shown on its own.`;
    case 'hides_not_carried': return 'A hidden power could not be kept hidden under its new name. Nothing was saved. Try again.';
    case 'hides_owed': return 'Saved. A hidden power is not yet hidden under its new name. Press \u201cSave\u201d again to finish.';
    // THE MAKER'S OWN WORDS ((PT), the twenty-third chair's words passed at 17:25 UTC on 2026-12-19)
    case 'words_too_long': return `These words can be at most ${typeof detail === 'number' ? detail : 30} characters.`;
    case 'words_refused': return 'These words cannot be used. Choose others.';
    case 'bad_words': return 'These words contain an invisible character. Type them again.';
    case 'no_option': return 'Nothing else fits here.';
    case 'unknown_attribute':
    case 'unknown_part':
    case 'never_offered':
    case 'engine_worked':
    case 'not_built': return 'This cannot be changed here.';
    case 'institution_held': return `${town} already has this institution.`;
    case 'unknown_institution': return 'This institution is not in the Compendium.';
    case 'crisis_held': return `${town} already faces this crisis.`;
    case 'crisis_not_held': return `${town} does not face this crisis.`;
    case 'unknown_crisis': return 'This crisis is not in the Compendium.';
    case 'no_seed': return `${town} cannot be changed here.`;
    case 'good_held': return `${town} already has this trade good.`;
    case 'good_not_held': return `${town} does not have this trade good.`;
    case 'bad_good': return 'This trade good is not in the Compendium.';
    // THE SETTLEMENT ITSELF AND ITS RESOURCES (the owner's orders 98 and 99): the codes of townEdit/placeFit.js
    case 'bad_population':
    case 'bad_place': return 'This cannot be chosen here. Choose another.';
    case 'bad_resource': return 'This resource is not in the Compendium.';
    case 'nothing_changed': return TOWN_PAGE_WORDS.nothingChosen;
    case 'custom_content_held': return TOWN_PAGE_WORDS.customContent;
    case 'canon_locked': return `${town} is canon and cannot be changed here.`;
    case 'saved_town_moved': return `${town} was changed somewhere else. Press \u201cCancel\u201d, then open this page again.`;
    case 'edit_open': return 'Another page is open with changes you have not saved. Save or cancel it first.';
    case 'no_save':
    case 'no_settlement': return 'Save this settlement to the Library first.';
    case 'save_refused':
    case 'save_failed': return 'This was not saved. Try again.';
    // A REMOVED RUMOUR STILL SHOWN (RUMOURS EDIT 2; the chair's words of 2026-12-21): its showing not taken back; the press refused
    case 'take_back_failed': return 'The rumour is deleted, but readers may still see it. Try again.';
    case 'press_failed': return SHARING.updateFailed;
    // A CHANGE THE SERVER DID NOT ANSWER (EDIT SERVICE; the chair's words of 2026-12-23): the codes of lib/townChangeRefusal.js
    case 'server_busy': return 'Too many changes were made. Wait a while, then press it again.';
    case 'server_unreached': return 'This was not changed. Check your connection, then try again.';
    // `detail`: whether anything is chosen that "Save" would keep
    case 'server_version': return `SettlementForge was updated. ${detail ? 'Press \u201cSave\u201d to keep what you have, then reload the page.' : 'Reload the page.'}`;
    case 'signed_out':
    case 'session_superseded': return 'You are signed out. Sign in, then try again.';
    case 'account_inactive': return 'Account not active. The settlement is unchanged. If this is wrong, write to Support.';
    case 'settlement_too_large': return 'This settlement is too large to change here. Trying again meets the same limit.';
    default: return 'This was not changed. Try again.';
  }
}
