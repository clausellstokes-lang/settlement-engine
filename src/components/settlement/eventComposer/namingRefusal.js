/**
 * eventComposer/namingRefusal.js — POINT 124d, CUT-3 (K12-S22 (3), K12-S23). The composer's two AUTHORING doors (Apply; the
 * batch cart's Apply) and the Surveyor's applied proposal ask here before an event that names a NEW person (ADD_NPC;
 * ASSIGN_NPC_TO_ROLE to a name no card holds) reaches the store: the domain's check (`domain/events/namingGuard.js`), worded
 * once (`components/edit/nameTakenLine.js :: namingTakenLine`). Never in the mutator, which also replays stored logs. Imported
 * by lazy components only (no first-paint module reaches it), so the check is synchronous and the doors keep their timing.
 */
import { eventsNamingCollision } from '../../../domain/events/namingGuard.js';
import { namingTakenLine } from '../../edit/nameTakenLine.js';

/**
 * @param {unknown} settlement the record as it stands @param {any[]} events the authored events, in order
 * @returns {string | null} the refusal's line, or null where every event may go on
 */
export function namingRefusalLine(settlement, events) {
  const refused = eventsNamingCollision(settlement, events);
  return refused ? namingTakenLine(refused.collision) : null;
}

/**
 * An authoring door's Apply, guarded: the refusal's line handed to `refuse` (the door's own box) and nothing applied, or `go()`.
 * @template T @param {unknown} settlement @param {any[]} events @param {(line: string) => T} refuse @param {() => T} go
 * @returns {T}
 */
export function withNamingGuard(settlement, events, refuse, go) {
  const line = namingRefusalLine(settlement, events);
  return line ? refuse(line) : go();
}
