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
// a house's name: the standing houses (a ruined house's name is refused only where the town's text still holds it, below)
import { liveInstitutions } from './institutions/institutionRoster.js';
import { powerNameHits, substitutePowerName } from './powerNameMatch.js';
// 124e-19 (1): the homes the cascade declares (read, not restated: the text it would run over at the next rename)
import { FACTION_RENAME_SURFACES, NON_CASCADED_SURFACES } from './factionRename.js';
import { powerNameAfterArticle, powerSentenceName, powerPossessive } from './display/powerSentenceName.js';
// 124e-17: THE IDENTITY RULES that derive a key from a power's name (the census, results/124e-17/census.md), called themselves
import { factionIdFromName } from '../lib/entities.js';
import { stablePart } from './worldPulse/stablePart.js';
import { ladderFactionKey } from './worldPulse/npcLadderFactionMembership.js';

/**
 * @typedef {'power' | 'person' | 'house' | 'quarter' | 'town'} EntityKind
 * @typedef {{ name?: unknown, powerStructure?: { factions?: unknown } | null, npcs?: unknown, institutions?: unknown, spatialLayout?: { quarters?: unknown } | null }} TownLike
 * @typedef {{ aiSettlement?: unknown, aiDailyLife?: unknown }} CopyLike
 * @typedef {{ kind: 'power' | 'person', name: string } | { kind: 'carried', name: string, carrier: string, of: EntityKind } | { kind: 'carried', name: string, carrier: null, of: 'text' }} HeldName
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
 * @param {TownLike | null | undefined} s @param {string} own @returns {Array<[EntityKind, string]>}
 */
export function namedEntitiesOf(s, own) {
  /** @type {Array<[EntityKind, string]>} */ const out = [];
  for (const row of list(s?.powerStructure?.factions)) { const n = powerLabel(row); if (n && n !== own) out.push(['power', n]); }
  for (const p of list(s?.npcs)) { const n = nameField(p); if (n) out.push(['person', n]); }
  for (const h of liveInstitutions(s)) { const n = nameField(h); if (n) out.push(['house', n]); }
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

/** what the power's own forward rename will rewrite is masked by this (a control character no name holds) */
const MASK = '\u0002';
/** every string leaf of a value with its path, generic (`npcs[].goal.short`) @param {unknown} root @returns {Generator<[string, string, string]>} */
function* leavesOf(root) {
  /** @type {Array<[unknown, string, string]>} */ const stack = [[root, '', '']];
  while (stack.length) {
    const [v, path, generic] = /** @type {[unknown, string, string]} */ (stack.pop());
    if (typeof v === 'string') yield [path, generic, v];
    else if (Array.isArray(v)) for (let i = v.length - 1; i >= 0; i -= 1) stack.push([v[i], `${path}[${i}]`, `${generic}[]`]);
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) stack.push([x, path ? `${path}.${k}` : k, generic ? `${generic}.${k}` : k]);
  }
}
// the cascade's PROSE homes take its matcher; its KEY homes move only a field that IS the name; the tension moves only inside its
// edge's own end titles (ruling 124e-7 (c)), which are prose homes of their own, so it is not read beside them
const PROSE_HOMES = new Set(FACTION_RENAME_SURFACES.filter((h) => h.kind === 'prose' && h.path !== 'relationships[].tension').map((h) => h.path));
// a power's description, whose ordinary opening words the cascade leaves (`powerNameMatch.js :: ordinaryOpeningOf`): no name is read in them
const DESCRIPTIONS = new Set(['powerStructure.factions[].desc', 'townPlaces.powers[].row.desc']);
const KEY_HOMES = new Set(FACTION_RENAME_SURFACES.filter((h) => h.kind === 'key').map((h) => h.path));
const HOMES = new Set(FACTION_RENAME_SURFACES.map((h) => h.path));
const LEDGERS = new Set(NON_CASCADED_SURFACES.map((h) => h.path));
/**
 * THE TEXT THE CASCADE WOULD RUN OVER at the power's next rename (124e-19 (1)): the record's declared homes; the AI copy's homes
 * and its OWN prose (a leaf unlike the record's twin at its place, or absent from the record, and not a ledger's home: the copy
 * pass's own rule, `factionRename.js :: powerRenameOfAiCopy`); the daily life whole. A ledger (the trace, the receipts) is
 * never rewritten, so a name there is never moved: not read.
 * @param {object} settlement @param {unknown} copy @returns {{ prose: string[], keys: Set<string> }}
 */
function cascadeTextOf(settlement, copy) {
  /** @type {string[]} */ const prose = [];
  /** @type {Set<string>} */ const keys = new Set();
  /** @type {Map<string, string>} */ const twin = new Map();
  /** @param {string} generic @param {string} t @param {boolean} own the copy's own prose */
  const take = (generic, t, own) => {
    if (PROSE_HOMES.has(generic) || own) prose.push(DESCRIPTIONS.has(generic) ? t.slice(ordinaryOpeningOf(t).length) : t);
    else if (KEY_HOMES.has(generic)) keys.add(t.trim());
  };
  for (const [path, generic, t] of leavesOf(settlement)) { twin.set(path, t); take(generic, t, false); }
  const c = copy && typeof copy === 'object' ? /** @type {CopyLike} */ (copy) : null;
  const ai = c ? c.aiSettlement : null;
  for (const [path, generic, t] of leavesOf(ai)) take(generic, t, !HOMES.has(generic) && !LEDGERS.has(generic) && twin.get(path) !== t);
  for (const [, , t] of leavesOf(c ? c.aiDailyLife : null)) prose.push(t);
  return { prose, keys };
}
/** a token the cascade never rewrites (another entity's, any pronoun): its words are not the town's text for the door */
const UNTOUCHED_TOKEN = /\u27E6(?:pronoun:[^|\u27E7]+|entity:(?!faction\.)[^|\u27E7]+)\|[^\u27E7]+\u27E7/gu;
/** the town's text, joined once per (record, copy): leaves apart by a line and a control character, so no arm reaches across */
const SEP = '\n\u0003\n';
/** @type {WeakMap<object, { copy: unknown, joined: string, keys: Set<string> }>} */
const JOINED = new WeakMap();
/** @param {object} settlement @param {unknown} copy @returns {{ joined: string, keys: Set<string> }} */
function townText(settlement, copy) {
  const hit = JOINED.get(settlement);
  if (hit && hit.copy === copy) return hit;
  const { prose, keys } = cascadeTextOf(settlement, copy);
  const out = { copy, joined: prose.join(SEP).replace(UNTOUCHED_TOKEN, MASK), keys };
  JOINED.set(settlement, out);
  return out;
}
/**
 * 124e-19 (1): whether the matcher the cascade would run for `name` at the power's next rename hits anywhere in the town's
 * text, outside what the power's own rename to it rewrites (its present name in all its forms, masked by the cascade's own
 * pass). Every arm starts at a word's start, and the joining characters are no word's, so the joined text answers as its
 * leaves would one by one.
 * @param {object} settlement @param {unknown} copy @param {string} own @param {string} name @returns {boolean}
 */
function textHolds(settlement, copy, own, name) {
  const { joined, keys } = townText(settlement, copy);
  return keys.has(name) || powerNameHits(own ? substitutePowerName(joined, own, MASK) : joined, name);
}

/**
 * The save's AI copy the store holds for its active save (the doors that read the store: the writer, the staged queue), read
 * here, in the lazy leaf, so the eager store carries no line of it.
 * @param {{ savedSettlements?: unknown, activeSaveId?: unknown, aiSettlement?: unknown, aiDailyLife?: unknown }} state
 * @returns {unknown}
 */
export function aiCopyOfState(state) {
  const active = list(state?.savedSettlements).find((s) => s && typeof s === 'object' && String(/** @type {{ id?: unknown }} */ (s).id) === String(state?.activeSaveId ?? ''));
  const own = active && typeof active === 'object' ? /** @type {{ aiData?: unknown }} */ (active).aiData : undefined;
  return own ?? { aiSettlement: state?.aiSettlement, aiDailyLife: state?.aiDailyLife };
}
/**
 * The door asked of the store's state: its live record and its active save's copy (the store's writer).
 * @param {{ settlement?: unknown, savedSettlements?: unknown, activeSaveId?: unknown, aiSettlement?: unknown, aiDailyLife?: unknown }} state
 * @param {unknown} oldName @param {unknown} newName @returns {HeldName | null}
 */
export function powerNameHeldInState(state, oldName, newName) {
  return powerNameHeldBy(state?.settlement, oldName, newName, aiCopyOfState(state));
}

/**
 * @param {unknown} settlement the town the power belongs to
 * @param {unknown} oldName the power's present name (its own rows are not "another power")
 * @param {unknown} newName the name asked for
 * @param {unknown} [copy] the save's AI copy (`aiData`, or `{ aiSettlement, aiDailyLife }`), read as the town's text too
 * @returns {HeldName | null}
 */
export function powerNameHeldBy(settlement, oldName, newName, copy) {
  const name = text(newName);
  const own = text(oldName);
  if (!name || name === own || !settlement || typeof settlement !== 'object') return null;
  const s = /** @type {TownLike} */ (settlement); if (readsAsHiddenPowerName(s, own, name)) return { kind: 'power', name }; // a name that reads as a hidden power's is another power's name, in every form, on every road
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
  // 124e-19 (1): A NEW NAME MUST BE NEW TO THIS TOWN's TEXT, the record and the save's AI copy as they stand at the door
  if (textHolds(s, copy, own, name)) return { kind: 'carried', name, carrier: null, of: 'text' };
  return null;
}

/**
 * The sentence the rename's own place prints (the owner's veto list quotes it as printed).
 * @param {HeldName} held
 * @returns {string}
 */
export function powerNameHeldSentence(held) {
  if (held.kind === 'carried' && held.carrier === null) return `“${held.name}” is already written in this town's text. Choose a different name, so renaming this power never rewrites it.`;
  if (held.kind === 'carried') {
    // a house's, a quarter's or the town's WHOLE name says so plainly (124e-13 (e): the first sentence's shape, the carried ending)
    const whole = held.name === held.carrier ? { house: 'the name of a house here', quarter: 'the name of a part of this town', town: 'this town\'s name' }[/** @type {string} */ (held.of)] : null;
    return whole
      ? `“${held.name}” is already ${whole}. Choose a different name, so renaming this power never rewrites that name.`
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
 * @param {G[]} groups @param {unknown} settlement @param {unknown} [copy] the save's AI copy @returns {G[]}
 */
export function withoutNamesHeld(groups, settlement, copy) {
  return groups.map((g) => ({ ...g, options: g.options.filter((o) => !powerNameHeldBy(settlement, '', o.name, copy)) }))
    .filter((g) => g.options.length > 0);
}
import { readsAsHiddenPowerName } from './powerNameHidden.js'; // the one reading of a hidden power's name, a leaf of its own (at the end of the file, so no cited line moves)
import { ordinaryOpeningOf } from './powerNameMatch.js'; // the ordinary words a power's description may open with (here for the same reason)
