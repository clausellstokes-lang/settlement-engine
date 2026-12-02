/**
 * components/edit/personNameRefusal.js — POINT 124d, CUT-3 (K12-S21, K12-S22, K12-S23): A REFUSED PERSON's NAME AT THE DOORS a DM
 * drives, in ONE module (one lazy chunk; first paint pays one preload entry for it, never one per helper):
 *   - THE ONE WORDING of the refusal, for every door that says it (the card editor's refusal box and add-person errand, the
 *     Library's "Edit names" row, the event composer's box and batch cart, the Surveyor's veto): what the new name already names,
 *     a stored name (`held`: whose kind) or a printed form of another entity (whose name). The refusal itself is the domain's
 *     (`domain/personRename.js :: personRenameCollision`, `personNamingCollision`); this only words it.
 *   - AN EVENT a DM authors that gives a NEW person a name (ADD_NPC; ASSIGN_NPC_TO_ROLE to a name no card holds), refused AT
 *     AUTHORING by `personNamingCollision`: every caller that AUTHORS such an event asks here first (`withNamingGuard`): the event
 *     composer's Apply and its batch cart, the Surveyor's applied proposal. NEVER in the mutator: `events/mutateEntities.js` also
 *     REPLAYS stored logs (undo, rerun, rerun-keys), and a refusal there would drop a person an existing campaign holds.
 * Pure: no store, no clock.
 */
import { t } from '../../copy/index.js';
import { personNamingCollision } from '../../domain/personRename.js';
import { findNpc, labelFromTarget } from '../../domain/events/mutateHelpers.js';

/** the words for whom a held name names, by the domain's `kind` (each key spelled whole, for the copy-key walker) @param {string} kind */
const whoOf = (kind) => ({
  person: () => t('edit.dialog.nameHolder.person'), institution: () => t('edit.dialog.nameHolder.institution'),
  power: () => t('edit.dialog.nameHolder.power'), quarter: () => t('edit.dialog.nameHolder.quarter'), town: () => t('edit.dialog.nameHolder.town'),
}[kind] || (() => t('edit.dialog.nameHolder.person')))();

/**
 * A refused RENAME, worded.
 * @param {{ name: string, held: boolean, holder: string, kind: string, readsAs?: boolean }} collision the domain's refusal
 * @param {string} field what the door calls the field ("Name" on a card; "the name" in a row)
 * @returns {string}
 */
export function nameTakenLine(collision, field) {
  if (collision.readsAs) return t('edit.dialog.refusalNameReadsAs', { name: collision.name, holder: collision.holder, field });
  if (collision.kind === 'text') return t('edit.dialog.refusalNameText', { name: collision.name, field });
  return collision.held
    ? t('edit.dialog.refusalNameHeld', { name: collision.name, who: whoOf(collision.kind), field })
    : t('edit.dialog.refusalNameForm', { name: collision.name, holder: collision.holder, field });
}

/**
 * A refused NAMING (a new person), worded.
 * @param {{ name: string, held: boolean, holder: string, kind: string, readsAs?: boolean }} collision @returns {string}
 */
export function namingTakenLine(collision) {
  if (collision.readsAs) return t('edit.dialog.namingRefusedReadsAs', { name: collision.name, holder: collision.holder });
  if (collision.kind === 'text') return t('edit.dialog.namingRefusedText', { name: collision.name });
  return collision.held
    ? t('edit.dialog.namingRefusedHeld', { name: collision.name, who: whoOf(collision.kind) })
    : t('edit.dialog.namingRefusedForm', { name: collision.name, holder: collision.holder });
}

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
 * @param {any} settlement @param {any[]} events @param {any} [copies] the save's AI copy (K12-S26: the town's text)
 * @returns {{ index: number, collision: NonNullable<ReturnType<typeof personNamingCollision>> } | null}
 */
export function eventsNamingCollision(settlement, events, copies = null) {
  let rec = settlement && typeof settlement === 'object' ? settlement : {};
  for (const [index, event] of (Array.isArray(events) ? events : []).entries()) {
    const name = newPersonNameOf(rec, event);
    if (!name) continue;
    const collision = personNamingCollision(rec, name, copies);
    if (collision) return { index, collision };
    rec = { ...rec, npcs: [...(Array.isArray(rec.npcs) ? rec.npcs : []), { name }] };
  }
  return null;
}

/**
 * An authoring door's Apply, guarded: where the events would name a new person into a collision, `refuse` is handed the domain's
 * refusal (the door words it: `namingTakenLine` above) and nothing is applied; else `go()`.
 * @template T @param {any} settlement @param {any[]} events
 * @param {(collision: NonNullable<ReturnType<typeof personNamingCollision>>) => T} refuse @param {() => T} go
 * @param {any} [copies] the save's AI copy (the store's state holds it)
 * @returns {T}
 */
export function withNamingGuard(settlement, events, refuse, go, copies = null) {
  const refused = eventsNamingCollision(settlement, events, copies);
  return refused ? refuse(refused.collision) : go();
}
