/**
 * domain/display/buildersNotes.js: the notes the simulation still keeps beside a piece of news and no
 * page prints. They stay on the record because the feed compares an entry's notes to tell a repeat
 * (worldPulseFeedCuration.js); the line above them has already told what happened.
 * @enforced-by tests/domain/display/buildersNotes.test.js
 */
const BUILDERS_NOTES = Object.freeze([
  /'s strategy chooser reached for the .+ lever rather than a war move\.$/,
  /^The .+ lever presses .+: a bounded .+ nudge\.$/,
  /^Occupation count fell from \d+ to 0; the burden is no longer renewed\.$/,
]);

/** @param {ReadonlyArray<unknown>|null|undefined} notes @returns {string[]} the notes a page may print */
export function printedNotes(notes) {
  return /** @type {string[]} */ ((Array.isArray(notes) ? notes : [])
    .filter((note) => !BUILDERS_NOTES.some((left) => left.test(String(note ?? '')))));
}
