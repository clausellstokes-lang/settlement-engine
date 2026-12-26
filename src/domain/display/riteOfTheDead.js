/**
 * domain/display/riteOfTheDead.js: WHETHER A LINE SPEAKS OF GRAVES, for whatever chooses a line for a place that burns its dead
 * (`powerSays.js`, and the sweep). The place's own answer is `churchLinesElsewhere.js :: burnsItsDead`, handed on here.
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round1VoicesRite.test.js
 */
export { burnsItsDead, riteLineShown } from './churchLinesElsewhere.js';

/** Lines where what is buried is no person. */
const THINGS_BURIED = /burying their money|what was buried where|buried something for a friend|buried a keepsake|buried the survey|quarrel|pay to bury it/i;
const OF_GRAVES = /\b(?:bur(?:y|ied|ies|ying|ials?)|graves?|gravedigger|graveside|graveyard|gravestones?|headstones?|coffins?|cemetery)\b/i;

/** @param {string} line @returns {boolean} */
export const speaksOfGraves = (line) => OF_GRAVES.test(line) && !THINGS_BURIED.test(line);
