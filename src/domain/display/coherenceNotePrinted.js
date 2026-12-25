/**
 * domain/display/coherenceNotePrinted.js: THE NOTES ON WHAT A FIGURE DOES NOT SHOW, IN PLAIN WORDS (NEW WORDS 6, rows 481 and 489 to
 * 493). The notes are written into the settlement when it is forged (generators/narrativeGenerator.js) and stay as they are stored;
 * the Overview prints each here, so that a settlement saved before reads the same words. A note of another kind is printed as it
 * stands.
 */

/** @type {ReadonlyArray<readonly [RegExp, string]>} */
const PRINTED = Object.freeze([
  [/^Settlement is under active siege\. Trade income above .+$/, 'The settlement is under siege. The trade income on the Economics page dates from before it; little or no trade gets through now.'],
  [/^Settlement is under occupation\. Stated stability .+$/, 'The settlement is under occupation. Its stability is only what the occupier shows; whether the people accept the occupier is another matter.'],
  [/^(.+) holds? (\d+)% of power in this transit hub\. .+$/, '$1 holds $2% of the power in this trading place. Part of what comes in and goes out is never declared, so more may be traded than the figures show.'],
  [/^(.+) controls? (\d+)% of power here\. Stated prosperity .+$/, '$1 holds $2% of the power here. The settlement is as prosperous as it looks, but a good part of its wealth is never taxed.'],
  [/^This settlement has a recovery narrative: .+$/, 'This settlement fell on hard times long ago and has grown again since. What it has now was rebuilt, not inherited, and the story of the bad years still shapes what people risk and what they store.'],
  [/^Economic activity flows through religious institutions, but formal governance rests with (.+?)\. Whoever controls .+$/, 'Trade and tithes pass through the hands of the faith, though the government is $1. Whoever holds the money must be reckoned with.'],
]);

/** @template T @param {T} note @returns {T | string} */
export function coherenceNotePrinted(note) {
  if (typeof note !== 'string') return note;
  const row = PRINTED.find(([was]) => was.test(note));
  return row ? note.replace(row[0], row[1]) : note;
}
