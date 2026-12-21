/**
 * copy/sectionHelp.js — THE ? PILLS' WORDS (the owner, 2026-11-02 UTC, X-42).
 *
 * The owner: "the little circle with the ? inside that one a mouse covers over it It explained
 * what the section does and what the information to glean from them is. These are not going to
 * the tabs but into the sections headers within the pages … The descriptions are only for
 * generic descriptions nothing specific to the settlement … at most 1 to 2 sentences per pill
 * … only the bare minimum of pills needed." And: "The pills need to be in simple direct
 * language … don't make it meta."
 *
 * So: one generic line per section, plain words, nothing about the page itself, nothing about
 * any one settlement, no number. tests/copy/sectionHelp.test.js holds every entry to that
 * (two sentences at most, no digit, no em dash, no word for the page or the tab) and to being
 * worn by exactly one header. A leaf: its one import is the doors' registry, itself a leaf
 * with no imports, so an eager surface may read it.
 */
import { DOOR, doorClosed } from '../lib/underDevelopment.js';

/**
 * THE VINTAGE SENTENCE the Systems Health pill carries as its second sentence (the G5
 * vintage law, X-8: the first survey is named once per page). The document's Overview
 * chapter prints the same words as its caption, so the two stay the byte-for-byte twins
 * tests/components/g5FirstSurveyPdfTwins.test.js pins.
 *
 * THE DOORS (lib/underDevelopment.js; the nineteenth chair's ruling N-52 point 4 (a), row X4): no
 * event the table applies moves the Food Security word, the pulse alone does, so while the Realm
 * is closed the sentence promises no re-judging. Both faces read this one constant, so the door's
 * opening brings today's sentence back to the pill and the document with no other change.
 */
const VINTAGE_OPEN = 'Judged at the first survey · Food Security is re-judged as your campaign goes on.';
/** The first-survey sentence alone: the pill's with the Realm closed, and the Outlook's own label on the page and in the PDF
 *  (one caption, one home: the chair's ruling of 2026-12-21 on the sameness census). */
export const FIRST_SURVEY_SENTENCE = `${VINTAGE_OPEN.split(' · ')[0]}.`;
export const SYSTEMS_HEALTH_VINTAGE = doorClosed(DOOR.REALM) ? FIRST_SURVEY_SENTENCE : VINTAGE_OPEN;

/** @type {Readonly<Record<string, string>>} */
export const SECTION_HELP = Object.freeze({
  // The owner's sheet of 2026-12-21: the other sections' notes are cut; Systems health keeps its "?".
  systemsHealth: SYSTEMS_HEALTH_VINTAGE,
});
