/**
 * domain/events/namingGuard.js — POINT 124d, CUT-3 (K12-S22 (3), K12-S23: the fourteenth chair's rulings of 02:42 and 02:50 UTC
 * on 2026-12-02). An EVENT a DM authors that gives a NEW person a name (ADD_NPC; ASSIGN_NPC_TO_ROLE to a name no card holds) is
 * refused AT AUTHORING when the name is one another entity of the town already goes by (`personRename.js ::
 * personNamingCollision`, the rename guard with the new person standing in the town). NEVER in the mutator: `mutateEntities.js`
 * also REPLAYS stored logs (undo, rerun, rerun-keys), and a refusal there would drop a person an existing campaign holds. Every
 * caller that AUTHORS such an event asks here first: the event composer's Apply and its batch cart, and the canon-event command
 * (the Surveyor's applied proposal). Lazy: reached only by dynamic import. Pure.
 */
import { personNamingCollision } from '../personRename.js';
import { findNpc, labelFromTarget } from './mutateHelpers.js';

/**
 * The name an event would give a NEW person, exactly as the mutator writes it (`mutateEntities.js :: addNpc`,
 * `assignNpcMutation`), or '' where the event names no new person.
 * @param {any} settlement @param {any} event @returns {string}
 */
export function newPersonNameOf(settlement, event) {
  if (!event || typeof event !== 'object') return '';
  if (event.type === 'ADD_NPC') return String(labelFromTarget(event.targetId) || event.payload?.name || '');
  if (event.type === 'ASSIGN_NPC_TO_ROLE' && settlement && !findNpc(settlement, event.targetId)) return String(labelFromTarget(event.targetId) || '');
  return '';
}

/**
 * Each event of an authored list, in order, against the record as the earlier ones leave it (a new person an earlier event names
 * stands in the town for the later ones): the first that would name a new person into a collision, or null.
 * @param {any} settlement @param {any[]} events
 * @returns {{ index: number, collision: NonNullable<ReturnType<typeof personNamingCollision>> } | null}
 */
export function eventsNamingCollision(settlement, events) {
  let rec = settlement && typeof settlement === 'object' ? settlement : {};
  for (const [index, event] of (Array.isArray(events) ? events : []).entries()) {
    const name = newPersonNameOf(rec, event);
    if (!name) continue;
    const collision = personNamingCollision(rec, name);
    if (collision) return { index, collision };
    rec = { ...rec, npcs: [...(Array.isArray(rec.npcs) ? rec.npcs : []), { name }] };
  }
  return null;
}
