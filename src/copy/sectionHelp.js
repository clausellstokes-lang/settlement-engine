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
 * THE LINE UNDER SYSTEMS HEALTH (sheet 10, row 1138: no page says "first survey"). The document's Overview chapter prints
 * it; with the Realm closed there is nothing to say, and with it open the one true clause stands: the pulse re-judges
 * Food Security (`lib/underDevelopment.js`; N-52 point 4 (a), row X4).
 */
/** The Outlook's line under its verdict, on the page and in the PDF (row 1138 takes it off; it waits on a pinned case). */
export const FIRST_SURVEY_SENTENCE = 'Judged at the first survey.';
export const SYSTEMS_HEALTH_VINTAGE = doorClosed(DOOR.REALM) ? '' : 'Food Security is re-judged as your campaign goes on.';

/** @type {Readonly<Record<string, string>>} */
export const SECTION_HELP = Object.freeze({
  // The owner's sheet of 2026-12-21: the other sections' notes are cut; Systems health keeps its entry, which is the print's line.
  systemsHealth: SYSTEMS_HEALTH_VINTAGE,
});
