/**
 * domain/display/veilHeldHouseFormerLines.js (EDIT TABS 9, the second agreement row of a finding sent by message, cured under the
 * line rule's guarantee). Former forms are kept so that a line stored before a change is still held back; add, never replace.
 * Read by veilHeldHouseLines.js and by the server's generator (kindLines.mjs).
 */
/** @type {Readonly<Record<string, readonly string[]>>} */
export const HELD_KIND_FORMER_LINES = Object.freeze({
  'FIXTURE: black market': Object.freeze([
    "Nothing marks {settlement}'s black market to a stranger, yet the goods sold there are the kind no lawful stall would show.",
    "Nothing marks {settlement}'s black market to a visitor, yet the goods sold there are the kind no lawful stall would show.",
    "Whatever the place's law forbids to be sold, {settlement}'s black market has not stopped selling.",
    "Contraband and stolen goods keep changing hands at {settlement}'s black market, out of sight of the place's lawful trade.",
    "The black market at {settlement} sits just out of the law's sight: a known thing in the place, and not quite an open one.",
  ]),
  'FIXTURE: gangs': Object.freeze([
    'Criminal gangs at {settlement} keep a footing in the town, through the streets they hold or the businesses they front.',
  ]),
});
