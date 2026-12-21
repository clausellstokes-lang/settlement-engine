/**
 * firstHundred.js — R-29 THE FIRST HUNDRED (the founding-cohort honor roll, config source).
 *
 * WHAT IT IS
 *   A quiet acknowledgment of the first hundred people to make a home in SettlementForge:
 *   the earliest members who backed the world when it was still being built. It is a
 *   thank-you, not a leaderboard and not a product. It has NO mechanics: no seat, no
 *   license, no entitlement rides on being listed here.
 *
 * NOT THE FOUNDERS' HALL. This is a DIFFERENT thing from the thirty numbered chairs of
 *   the Founders' Hall (src/lib/foundersHall.js, /founders). A chair is GIVEN, never
 *   sold: all thirty are by invitation, each is bound to one founder permanently, and no
 *   transfer path exists — the paid, transferable license this note used to describe was
 *   the SUPERSEDED design and was abolished before it ever sold (docs/
 *   DESIGN_FOUNDERS_HALL.md §1/§4). The First Hundred is an open, unpriced
 *   acknowledgment of early members, capped at FIRST_HUNDRED_CAP.
 *
 * THE RELATIONSHIP, STATED RATHER THAN DISCOVERED (DESIGN_FOUNDERS_HALL §8 build-time
 *   check): the two lists are INDEPENDENT. A person may be on either, both, or neither;
 *   a place on this roll is not a claim on a chair, and holding a chair does not put a
 *   name here. Nothing in this file changes the chair count or implies a paid tier.
 *
 * CLAIMS-PARITY (the law): the roll is the server's (migration 230, first_hundred_roll): the
 *   first hundred accounts in the order they were made, staff left out, worked out on each read.
 *   A holder is drawn only when they chose to be shown, by their public name and image. There is
 *   no hand list and no placeholder person: the page renders the server's rows and nothing else
 *   (HUNDRED 1, the owner's order of 2026-12-21).
 *
 * PURITY / BUDGET: pure data + pure helpers, no transport, no store import. A page reads
 *   it lazily; it never touches the first-paint graph.
 */

/** The size of the founding cohort this page honors. A config fact, never a literal in copy. */
export const FIRST_HUNDRED_CAP = 100;

/**
 * @typedef {{ name: string, avatar?: string | null, mine?: boolean }} Honoree
 *   name   the public name the holder chose to be shown by (never an email or account id).
 *   avatar the picture's object name, as the server serves it, or null.
 *   mine   true on the caller's own row.
 */

/** A valid honoree has a non-empty display name (claims-parity: a real, named person). */
export function isValidHonoree(entry) {
  return !!entry && typeof entry === 'object' && typeof entry.name === 'string' && entry.name.trim().length > 0;
}

/**
 * The listed honorees, filtered to the valid + capped to FIRST_HUNDRED_CAP. The cap is a
 * hard guard: even a longer list of rows can never render past the cohort size.
 * @param {ReadonlyArray<Honoree>} [roll] the server's shown rows
 * @returns {Honoree[]}
 */
export function listedHonorees(roll = []) {
  return (Array.isArray(roll) ? roll : []).filter(isValidHonoree).slice(0, FIRST_HUNDRED_CAP);
}

/** How many names are on the roll. */
export function firstHundredCount(roll = []) {
  return listedHonorees(roll).length;
}

/**
 * How many places remain open in the cohort, from the server's count of places held.
 * @param {unknown} [taken]
 */
export function firstHundredRemaining(taken = 0) {
  const held = Number.isFinite(taken) ? Math.min(FIRST_HUNDRED_CAP, Math.max(0, Math.trunc(/** @type {number} */ (taken)))) : 0;
  return FIRST_HUNDRED_CAP - held;
}
