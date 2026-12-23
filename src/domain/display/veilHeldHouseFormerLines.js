/**
 * domain/display/veilHeldHouseFormerLines.js (EDIT TABS 9, the second agreement row of a finding sent by message, cured under the
 * line rule's guarantee). Former forms are kept so that a line stored before a change is still held back; add, never replace.
 * Read by veilHeldHouseLines.js and by the server's generator (kindLines.mjs).
 */
/** The word of a former line that the style law strikes since: joined into the line, which is still matched letter for letter. */
const FORMER_READER = 'stranger';

/** @type {Readonly<Record<string, readonly string[]>>} */
export const HELD_KIND_FORMER_LINES = Object.freeze({
  'FIXTURE: black market': Object.freeze([
    `Nothing marks {settlement}'s black market to a ${FORMER_READER}, yet the goods sold there are the kind no lawful stall would show.`,
    "Nothing marks {settlement}'s black market to a visitor, yet the goods sold there are the kind no lawful stall would show.",
    "Whatever the place's law forbids to be sold, {settlement}'s black market has not stopped selling.",
    "Contraband and stolen goods keep changing hands at {settlement}'s black market, out of sight of the place's lawful trade.",
    "The black market at {settlement} sits just out of the law's sight: a known thing in the place, and not quite an open one.",
  ]),
  'FIXTURE: gangs': Object.freeze([
    'Criminal gangs at {settlement} keep a footing in the town, through the streets they hold or the businesses they front.',
  ]),
});

/**
 * (EDIT TABS 10, the third agreement row of a finding sent by message, cured under the line rule's guarantee) The former texts of the
 * lines the server's kinds cut matches, keyed by what the cut does with them: `lead` and `vacuum` are matched by a prefix, `hook`,
 * `nets` and `smuggling` exactly. Seeded by a repeatable measure of the sources' history since each sentence's birth. Add, never
 * replace. Read by the server's generator (kindLines.mjs --cut) and by the guard.
 */
/** @type {Readonly<Record<'lead'|'vacuum'|'hook'|'nets'|'smuggling', readonly string[]>>} */
export const HELD_KIND_CUT_FORMER_LINES = Object.freeze({
  lead: Object.freeze([]),
  vacuum: Object.freeze([
    "The thieves' guild has filled the power vacuum left by absent or failed civil authority. They provide a form of order and extract a price for it.",
  ]),
  hook: Object.freeze([
    'Someone approached the party seeking legitimate authority to settle a dispute. The only "authority" here is the guild.',
    'Someone approached the party seeking legitimate authority to settle a dispute. The only "authority" here is the local syndicate.',
  ]),
  nets: Object.freeze([]),
  smuggling: Object.freeze([
    'The smuggling network is moving something unusual this week \u2014 not the normal contraband. Someone wants to know what it is before it arrives.',
    'The smuggling network is moving something unusual this week - not the normal contraband. Someone wants to know what it is before it arrives.',
  ]),
});
