/**
 * powerNameHeld.js — A POWER's NEW NAME THAT ANOTHER ENTITY ALREADY GOES BY (point 124e; the fourteenth chair's ruling 124e-10
 * (3), on the owner's word of 2026-12-02 for the same question about people: "do what you recomend").
 *
 * Every DOOR that lets the DM name a power asks this one leaf, and refuses where it answers: the store's writer
 * (`store/settlementRenameHelpers.js :: renameFactionImpl`, and the staged queue's availability before it), the library's
 * (`components/settlements/helpers.js :: withFactionRenamed` and `SettlementsPanel.applyRename`), the Workbench's rename field
 * and the library's Edit Names row (which print `powerNameHeldSentence` in place), and the event composer's "add a power" list
 * (`withoutNamesHeld`, in `components/settlement/EventComposer.jsx`). A REPLAY of a stored log never asks it: the event mutator
 * is not touched.
 *   • ANOTHER POWER's exact name: the rename would merge the two rows (the cascade renames every row of a name together);
 *   • a PERSON's exact full name: a rename to it and back could rewrite that person wherever the name is written.
 * Not held: a house's name, a fresh name, the power's own name put back. Exact, trimmed, case kept (the cascade's own compare).
 * A leaf beside the cascade (the name read through `rulingPower.js :: nameOf`, the one accessor), so the doors carry it without it.
 */
import { nameOf } from './rulingPower.js';

/**
 * @typedef {{ kind: 'power' | 'person', name: string }} HeldName
 */

/** @param {unknown} v @returns {string} */
const text = (v) => (typeof v === 'string' ? v.trim() : '');

/**
 * @param {unknown} settlement the town the power belongs to
 * @param {unknown} oldName the power's present name (its own rows are not "another power")
 * @param {unknown} newName the name asked for
 * @returns {HeldName | null}
 */
export function powerNameHeldBy(settlement, oldName, newName) {
  const name = text(newName);
  const own = text(oldName);
  if (!name || name === own || !settlement || typeof settlement !== 'object') return null;
  const s = /** @type {{ powerStructure?: { factions?: unknown }, npcs?: unknown }} */ (settlement);
  const rows = Array.isArray(s.powerStructure?.factions) ? s.powerStructure.factions : [];
  for (const row of rows) {
    const label = row && typeof row === 'object' ? text(nameOf(/** @type {import('./rulingPower.js').RulingFaction} */ (row))) : '';
    if (label && label === name) return { kind: 'power', name }; // the power's own rows never hold it: name !== own above
  }
  const people = Array.isArray(s.npcs) ? s.npcs : [];
  for (const person of people) {
    if (person && typeof person === 'object' && text(/** @type {{ name?: unknown }} */ (person).name) === name) return { kind: 'person', name };
  }
  return null;
}

/**
 * The sentence the rename's own place prints (the owner's veto list quotes it as printed).
 * @param {HeldName} held
 * @returns {string}
 */
export function powerNameHeldSentence(held) {
  return held.kind === 'power'
    ? `Another power here is already called “${held.name}”. Choose a different name: powers that share one name would be merged into one.`
    : `“${held.name}” is the name of a person here. Choose a different name, so this power is never mistaken for them.`;
}

/**
 * The event composer's "add a power" groups (`domain/factions/factionCatalog.js :: factionCompendium`, which already leaves out
 * every power present) without a name a person here goes by. A group left empty is dropped.
 * @template {{ options: Array<{ name: string }> }} G
 * @param {G[]} groups @param {unknown} settlement @returns {G[]}
 */
export function withoutNamesHeld(groups, settlement) {
  return groups.map((g) => ({ ...g, options: g.options.filter((o) => powerNameHeldBy(settlement, '', o.name)?.kind !== 'person') }))
    .filter((g) => g.options.length > 0);
}
