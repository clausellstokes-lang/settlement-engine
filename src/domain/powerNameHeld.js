/**
 * powerNameHeld.js — A POWER's NEW NAME THAT ANOTHER ENTITY ALREADY GOES BY (point 124e; the fourteenth chair's rulings 124e-10
 * (3), 124e-12 (2) and 124e-13, on the owner's word of 2026-12-02 for the same question about people: "do what you recomend").
 *
 * Every DOOR that lets the DM name a power asks this one leaf, and refuses where it answers: the store's writer
 * (`store/settlementRenameHelpers.js :: renameFactionImpl`, and the staged queue's availability before it), the library's
 * (`components/settlements/helpers.js :: withFactionRenamed` and `SettlementsPanel.applyRename`), the Workbench's rename field
 * and the library's Edit Names row (which print `powerNameHeldSentence` in place), and the event composer's "add a power" list
 * (`withoutNamesHeld`, in `components/settlement/EventComposer.jsx`). A REPLAY of a stored log never asks it: the event mutator
 * is not touched.
 *   • ANOTHER POWER's exact name: the rename would merge the two rows (the cascade renames every row of a name together);
 *   • a PERSON's exact full name, or that name in another case (124e-17: the narrative server folds people and powers together);
 *   • a name an IDENTITY RULE folds into another power's (124e-17: `IDENTITY_KEYS`, case, spacing, punctuation), which is
 *     refused as that power, named as it is written;
 *   • A NAME THE CASCADE WOULD HIT INSIDE ANOTHER ENTITY's NAME (124e-12 (2)): the matcher the cascade would run for the new
 *     name, as an old name on the power's next rename (`powerNameMatch.js :: powerNameHits`, the cascade's own), hits inside the
 *     name of another power, a person, a house or institution, a quarter, or the town, as that name is written: whole, in its
 *     possessive, and for a power in the forms a sentence gives it (`powerSentenceName`, its article forms). A house's exact
 *     name is one of these (124e-13 (b)).
 * Not held: a fresh name, the power's own present name. (124e-13 (c), the born name put back: the record holds no born name;
 * the chair's word awaited.)
 * Exact, trimmed, case kept (the cascade's own compare and matcher: "watch" stays open beside "Watch", a named limit).
 * A leaf beside the cascade (the name read through `rulingPower.js :: nameOf`, the one accessor; the matcher a leaf of its own),
 * so the doors carry it without the cascade.
 */
import { nameOf } from './rulingPower.js';
import { powerNameHits } from './powerNameMatch.js';
import { powerNameAfterArticle, powerSentenceName, powerPossessive } from './display/powerSentenceName.js';
// 124e-17: THE IDENTITY RULES that derive a key from a power's name (the census, results/124e-17/census.md), called themselves
import { factionIdFromName } from '../lib/entities.js';
import { stablePart } from './worldPulse/stablePart.js';
import { ladderFactionKey } from './worldPulse/npcLadderFactionMembership.js';

/**
 * @typedef {'power' | 'person' | 'house' | 'quarter' | 'town'} EntityKind
 * @typedef {{ kind: 'power' | 'person', name: string } | { kind: 'carried', name: string, carrier: string, of: EntityKind }} HeldName
 */

/**
 * THE IDENTITY RULES (124e-17), the coarsest folds of the census: the dossier's and the narrative's entity id, the world pulse's
 * faction slug (capped), the ladder's key (the same slug as `traditions/politics.js :: factionOwnerKey`). Every other rule the
 * census lists folds less (a lowercase, a whitespace run), so what they join, these join.
 * @type {Array<(name: string) => unknown>}
 */
const IDENTITY_KEYS = [factionIdFromName, stablePart, (name) => ladderFactionKey({ faction: name })];

/** @param {unknown} v @returns {string} */
const text = (v) => (typeof v === 'string' ? v.trim() : '');
/** @param {unknown} v @returns {unknown[]} */
const list = (v) => (Array.isArray(v) ? v : []);
/** @param {unknown} v @returns {string} */
const nameField = (v) => (v && typeof v === 'object' ? text(/** @type {{ name?: unknown }} */ (v).name) : '');
/** @param {unknown} row @returns {string} */
const powerLabel = (row) => (row && typeof row === 'object' ? text(nameOf(/** @type {import('./rulingPower.js').RulingFaction} */ (row))) : '');

/**
 * Every OTHER named entity of the town, in the order the door names a carrier: the powers (the renamed power's own rows
 * aside), the people, the houses, the quarters, the town.
 * @param {any} s @param {string} own @returns {Array<[EntityKind, string]>}
 */
export function namedEntitiesOf(s, own) {
  /** @type {Array<[EntityKind, string]>} */ const out = [];
  for (const row of list(s?.powerStructure?.factions)) { const n = powerLabel(row); if (n && n !== own) out.push(['power', n]); }
  for (const p of list(s?.npcs)) { const n = nameField(p); if (n) out.push(['person', n]); }
  for (const h of list(s?.institutions)) { const n = nameField(h); if (n) out.push(['house', n]); }
  for (const q of list(s?.spatialLayout?.quarters)) { const n = nameField(q); if (n) out.push(['quarter', n]); }
  const town = text(s?.name);
  if (town) out.push(['town', town]);
  return out;
}

/**
 * An entity's name as the record writes it: whole, its possessive, and for a power the forms a sentence gives it.
 * @param {string} name @param {EntityKind} of @returns {string[]}
 */
export function writtenFormsOf(name, of) {
  const forms = [name, `${name}'s`, `${name}’s`];
  if (of === 'power') {
    const body = powerNameAfterArticle(name);
    forms.push(powerSentenceName(name), powerPossessive(name), `the ${body}`, `The ${body}`, `the ${body}'s`, `The ${body}'s`);
  }
  return [...new Set(forms.filter(Boolean))];
}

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
  const s = /** @type {any} */ (settlement);
  for (const row of list(s.powerStructure?.factions)) {
    if (powerLabel(row) === name) return { kind: 'power', name }; // the power's own rows never hold it: name !== own above
  }
  // 124e-17: a name an identity rule folds into ANOTHER power's (case, spacing, punctuation: whatever each folds) is that power
  for (const row of list(s.powerStructure?.factions)) {
    const label = powerLabel(row);
    if (label && label !== own && IDENTITY_KEYS.some((key) => key(label) === key(name))) return { kind: 'power', name: label };
  }
  for (const person of list(s.npcs)) if (nameField(person) === name) return { kind: 'person', name };
  // 124e-17: the narrative server dedupes people's and powers' names in one lowercased set (`collectEntityNameRefs`): a power
  // named as a person in another case would be given no token
  for (const person of list(s.npcs)) {
    const n = nameField(person);
    if (n && n.toLowerCase() === name.toLowerCase()) return { kind: 'person', name: n };
  }
  for (const [of, carrier] of namedEntitiesOf(s, own)) {
    if (writtenFormsOf(carrier, of).some((form) => powerNameHits(form, name))) return { kind: 'carried', name, carrier, of };
  }
  return null;
}

/**
 * The sentence the rename's own place prints (the owner's veto list quotes it as printed).
 * @param {HeldName} held
 * @returns {string}
 */
export function powerNameHeldSentence(held) {
  if (held.kind === 'carried') {
    // a house's, a quarter's or the town's WHOLE name says so plainly (124e-13 (e): the first sentence's shape, the carried ending)
    const whole = held.name === held.carrier ? { house: 'a house', quarter: 'a quarter', town: 'this town' }[/** @type {string} */ (held.of)] : null;
    return whole
      ? `“${held.name}” is already the name of ${whole} here. Choose a different name, so renaming this power never rewrites that name.`
      : `“${held.name}” is written in the name “${held.carrier}” here. Choose a different name, so renaming this power never rewrites that name.`;
  }
  return held.kind === 'power'
    ? `Another power here is already called “${held.name}”. Choose a different name: powers that share one name would be merged into one.`
    : `“${held.name}” is the name of a person here. Choose a different name, so this power is never mistaken for them.`;
}

/**
 * The event composer's "add a power" groups (`domain/factions/factionCatalog.js :: factionCompendium`, which already leaves out
 * every power present) without a name the door would refuse: a person's, or one the cascade would hit inside another entity's
 * name (124e-12 (2)). A group left empty is dropped.
 * @template {{ options: Array<{ name: string }> }} G
 * @param {G[]} groups @param {unknown} settlement @returns {G[]}
 */
export function withoutNamesHeld(groups, settlement) {
  return groups.map((g) => ({ ...g, options: g.options.filter((o) => !powerNameHeldBy(settlement, '', o.name)) }))
    .filter((g) => g.options.length > 0);
}
