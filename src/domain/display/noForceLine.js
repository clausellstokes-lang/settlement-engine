/**
 * domain/display/noForceLine.js — THE DEFENSE TAB'S LINE FOR A PLACE WITH NO ORGANIZED FORCE, FOR EVERY SURFACE
 * (TAIL-EXPORTS-PDF batch 1, the chair's ruling E1 of 2026-11-14).
 *
 * The Defense tab prints it inline (`DefenseTab.jsx`, `!hasAnyForce`); the PDF printed a line of its own, "No organized
 * defensive force. Defense relies on armed citizens." (240 of the census's 720 towns), beside a chapter headline that
 * said "no one under arms". The tab's words live here; the PDF prints them, and its headline says "no organized force".
 * The tab's switch to this leaf is the DEFECON group's (it holds DefenseTab.jsx).
 */

import { crisisOf } from '../facts/crisisKind.js';
import { defenceOf } from '../facts/defence.js';

/** The tab's two halves: the bold lead, and the rest. */
export const NO_FORCE_LEAD = 'No organized force.';
export const NO_FORCE_REST = 'Armed citizens are the only defence.';

/**
 * Whether the line is said of this place. Under an occupation it is not: the arms in the place are the occupiers' (ROUND 2, force, 4); nor where
 * a hired company stands, whose hall has no card among the forces.
 * @param {unknown} record the settlement as the page is handed it @returns {boolean}
 */
export const noForceLineSaid = (record) => !crisisOf(/** @type {Parameters<typeof crisisOf>[0]} */ (record)).has('occupied')
  && !defenceOf(/** @type {Parameters<typeof defenceOf>[0]} */ (record)).mercenary;
