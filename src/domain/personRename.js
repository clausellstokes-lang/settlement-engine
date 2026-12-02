/**
 * domain/personRename.js — A PERSON's RENAME: THE RULE OF ITS GENERATED SENTENCES (point 124d, K12; moved here whole, one spelling,
 * from `townRename.js` by the thirteenth chair's ruling K12-SIZE of 14:10 UTC on 2026-11-30). A person's rename reaches these rules
 * only through lazy seams: `factionRename.js :: applyNpcRenameToSettlement` (the cascade, fetched at the store's call seam, which
 * the AI copy's `store/aiSlice.js` person branch also awaits: K12-S13, `factionRename.js :: personAiCopyPass`). So they ride the lazy side, off first paint
 * (`tests/build/personRenameLazy.test.js`); the eager `townRename.js` keeps what the TOWN's own rename needs (the one-pass
 * `rewrite`, `stepOver` / `ruleOf`, `printedFormsOf`), and this module reads those from it.
 * Pure: the record handed in is never mutated.
 */
import { bareNameOf, qualifiedPossessiveOf } from '../data/people/personMention.js'; // K12-S2: the printed forms, by the leaf that prints them
import { otherNamesOf, printedFormsOf, ruleOf, stepOver, storedShieldsOf, text } from './townRename.js';

/** @typedef {import('./townRename.js').RenameStep} RenameStep */

/**
 * THE SAME RULE FOR A PERSON's RENAME (point 124c, K2-10: the person's rename reaches the AI copy, with the town's shields). The
 * other stored names are the record's people, houses, powers and quarters, AND the town's own name, less the renamed person
 * itself (its entry, under its new name where the record handed in is renamed already, else under its old one). Where the old
 * name IS another stored name (two people of one name, a house of the same name, the town), nothing is rewritten (null).
 * `keyed` (K12-S6, the thirteenth chair's ruling of 15:10 UTC): the text says by id whom it means (an edge whose own `from` / `to`
 * hold the person and no namesake), so the old name's being another entity's printed form does not stop it, as for a keyed goal.
 * @param {object} settlement the town's record (before or after the person's rename)
 * @param {string} oldName @param {string} newName @param {boolean} [keyed]
 * @returns {((v: unknown) => unknown) | null}
 */
export function personNameRewrite(settlement, oldName, newName, keyed = false) {
  if (!settlement || typeof settlement !== 'object') return null;
  const steps = personStepsOf(settlement, text(oldName), text(newName), keyed);
  return steps ? ruleOf(steps) : null;
}

/** a list entry's identity (K12-S15): its `id`, or a crisis lever's `holderId`; none for any other entry @param {unknown} x @returns {string} */
const idOf = (x) => {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return '';
  const o = /** @type {{ id?: unknown, holderId?: unknown }} */ (x);
  return typeof o.id === 'string' && o.id ? `id:${o.id}` : typeof o.holderId === 'string' && o.holderId ? `holder:${o.holderId}` : '';
};

/**
 * THE RECORD AS IT STOOD BEFORE THE RENAME, READ BY THE AI COPY's KEYS (K12-S13, the thirteenth chair's ruling of 20:07 UTC on
 * 2026-11-30: the AI copy is a SECOND TARGET of this module's rule set). The copy (`aiData.aiSettlement`) is the record's deep
 * clone with prose refined in place, its ids, edges and name keys byte for byte; the store hands it on after the record has moved.
 * So the record's rules take their shields from the record before the rename, as the record's own cascade does: every leaf where
 * the record holds the NEW name and the copy, at the same place, the OLD one is read under the old name. Nothing else differs from
 * what the rules read (the shields read name keys, never sentences), and a record not yet renamed is handed back as it is.
 * THE SAME PLACE IS FOUND BY ID, NEVER BY POSITION (K12-S15, the fourteenth chair's ruling of 20:16 UTC on 2026-12-01; the fourth
 * READER 124d's F2): a list entry is the copy's entry of the same `id` (a crisis lever: the same `holderId`; the n-th of a repeated
 * id with the n-th), so a copy narrated before the record lost or gained a card reads each card as itself. An entry with no id, or
 * none in the copy, is read as the record holds it (it takes no shield from the copy). Pure: neither is mutated.
 * @param {unknown} record the town's record (after the person's rename, or before it) @param {unknown} copy the AI copy before it
 * @param {string} oldName @param {string} newName
 * @returns {unknown}
 */
export function personNamesBefore(record, copy, oldName, newName) {
  const from = text(oldName); const to = text(newName);
  /** @param {unknown} r @param {unknown} c @returns {unknown} */
  const back = (r, c) => {
    if (typeof r === 'string') return r.trim() === to && typeof c === 'string' && c.trim() === from ? c : r;
    if (Array.isArray(r)) {
      /** @type {Map<string, unknown[]>} the copy's entries by their id, in order */
      const pool = new Map();
      for (const x of Array.isArray(c) ? c : []) { const k = idOf(x); if (k) pool.set(k, [...(pool.get(k) || []), x]); }
      return r.map((x) => { const k = idOf(x); return k ? back(x, (pool.get(k) || []).shift()) : x; });
    }
    if (r && typeof r === 'object') {
      /** @type {Record<string, unknown>} */ const out = {};
      const cc = /** @type {Record<string, unknown> | null} */ (c && typeof c === 'object' && !Array.isArray(c) ? c : null);
      for (const [k, x] of Object.entries(r)) out[k] = back(x, cc ? cc[k] : undefined);
      return out;
    }
    return r;
  };
  return from && to && from !== to ? back(record, copy) : record;
}

/**
 * DOES EVERY HOLDER OF THE OLD NAME TAKE THE NEW ONE? (K12-S14, the fourteenth chair's ruling of 18:52 UTC on 2026-12-01.) A leaf
 * meant to hold exactly an entity's name (a name reference of the AI copy: `factionRename.js :: PERSON_COPY_NAME_REFERENCES`) follows
 * the person only where, in the record as it stood before the rename, that exact name was held by the person and by NO entity the
 * rename leaves in place: no power (its name or its label), institution, service, quarter, nor the town. Where one held it, the leaf
 * cannot say whom it means, and it is left as it stood (probe 22's outcome: another entity's own name never moves). Another PERSON
 * of the exact name is no such holder: the record's own join by name renames every person of that name with him (L2), so the
 * reference names them all after the act as before it, as on the line (PERSON-RENAME 3's call on the ruling's line column: its
 * item 2 and its item 3 differed on V dp-city-143's two leaves, and the line's outcome there is the record's).
 * @param {unknown} record the record before the rename (`personNamesBefore`) @param {string} oldName
 * @returns {boolean}
 */
export function personHoldsNameAlone(record, oldName) {
  const from = text(oldName);
  if (!from || !record || typeof record !== 'object') return false;
  const rec = /** @type {Parameters<typeof otherNamesOf>[0] & { name?: unknown, availableServices?: unknown }} */ (record);
  const people = Array.isArray(rec.npcs) ? rec.npcs.map((n) => text(n?.name)) : [];
  if (!people.includes(from)) return false;
  const services = rec.availableServices && typeof rec.availableServices === 'object'
    ? Object.values(rec.availableServices).flatMap((l) => (Array.isArray(l) ? l.map((x) => text(x?.name)) : [])) : [];
  return ![...otherNamesOf({ ...rec, npcs: [] }), ...services, text(rec.name)].includes(from);
}

/**
 * The person's sentence rule as steps, run in one pass (K12-S1): THE SECOND FORM first (K12, point 124d): the generator writes
 * the possessive of a born name that holds its role in brackets STRIPPED ("Masao Deng the brewer's", never "Masao Deng (the
 * brewer)'s"), so that form is rewritten to the new name's own possessive (stripped again where the new name holds a bracket),
 * and a rename back restores it byte for byte; then the full name. NULL (nothing moves) where the full name's rule is null (the
 * do-nothing rule); where the NEW name is a name another entity holds, in any printed form (K12-S4, row 8: the card's name
 * moves, as on the line, and the rename back is byte for byte); and, in a text that does not say by id whom it means (`keyed`
 * false), where the OLD name is another entity's printed form (K12-S2 (2): "Masao Deng" is also "Masao Deng (the brewer)"'s
 * bare base), or the NEW name is (K12-S7: a no-id leaf moves whole and returns whole, or is left as born). Every printed form of
 * every other entity shields (K12-S2 (1)).
 * @param {object} settlement @param {string} from @param {string} to @param {boolean} [keyed] a goal keyed by id to the person
 * @returns {RenameStep[] | null}
 */
function personStepsOf(settlement, from, to, keyed = false) {
  const { names, forms, held } = personShieldsOf(settlement, from, to);
  // K12-S7 (the thirteenth chair's ruling of 15:34 UTC): in a text with no id a leaf is never half-rewritten. Where the NEW name is
  // another entity's printed form (a bracket dropped to a base a namesake holds), the text is left exactly as born: written under
  // that form it would point at the namesake, and no later act could say whom it meant.
  if (held.includes(to) || (!keyed && (forms.includes(from) || forms.includes(to)))) return null;
  const full = stepOver(names, from, to, false, forms);
  if (!full) return null;
  const possessive = qualifiedPossessiveOf(from) || qualifiedPossessiveOf(to) ? stepOver(names, possessiveOf(from), possessiveOf(to), false, forms) : null;
  return possessive ? [possessive, full] : [full];
}

/** @param {string} name @returns {string} the possessive a sentence prints for `name` (the leaf's stripped form where it holds a bracket) */
const possessiveOf = (name) => qualifiedPossessiveOf(name) || `${name}'s`;

/**
 * The other stored names of a person's rename (its shields), less the renamed person itself (its entry, under its old name
 * where the record handed in holds it, else under its new one: the AI copy reads a record renamed already). `names`: the
 * record's people, houses, powers and quarters, every stored name, and the town's own name (the do-nothing set). `forms` (K12-S2):
 * every OTHER form the generator prints those entities in, each from the function that prints it: another person's stripped
 * possessive, bare base and later-mention words (`data/people/personMention.js`), a power's sentence name, article forms and
 * possessive (`data/people/powerSentenceName.js`). A house's prose forms are the twelve catalogue labels (`houseSentenceName.js`),
 * none of which holds a person's name, so its stored name is its one form here. `held`: the names another entity holds, in any
 * form (K12-S4).
 * @param {object} settlement @param {string} from @param {string} to
 * @returns {{ names: string[], forms: string[], held: string[] }}
 */
function personShieldsOf(settlement, from, to) {
  const rec = /** @type {Parameters<typeof otherNamesOf>[0] & { name?: unknown }} */ (settlement);
  const people = Array.isArray(rec.npcs) ? rec.npcs.map((n) => text(n?.name)) : [];
  const self = people.includes(from) ? people.indexOf(from) : people.indexOf(to);
  const others = otherNamesOf({ ...rec, npcs: Array.isArray(rec.npcs) ? rec.npcs.filter((_n, i) => i !== self) : rec.npcs });
  const town = text(rec.name);
  const named = [...others, ...storedShieldsOf(rec, from, to)]; // the stopper: every stored name shields
  const { people: personForms, powers: powerForms } = printedFormsOf(rec, self);
  const printed = [...new Set([...personForms, ...powerForms])].filter((n) => n && !others.includes(n) && n !== town);
  // K12-S5 (the thirteenth chair's ruling of 12:42 UTC): HELD for the do-nothing rule is another entity's FULL stored name (a
  // person's, with its bracket if it has one; a house's; a power's, its article forms included; the town's). A namesake's bare base,
  // stripped possessive or later word is NOT held: a DM who drops a bracket ("Masao Deng (the warehouse factor)" to "Masao Deng",
  // beside "Masao Deng (the brewer)") runs the cascade, and the dropped person's sentences follow.
  return { names: town ? [...named, town] : named, forms: printed, held: [...others, ...(town ? [town] : []), ...powerForms] };
}

/**
 * THE RULE OF A GOAL KEYED TO THE RENAMED PERSON (K12, point 124d; the twelfth chair's ruling of 03:09 UTC on 2026-11-30: BUILD;
 * K12-S1, one pass). The generator names a bracketed person in a goal by the BARE BASE ("Clear the debt to Pradeep Kapur ..."), a
 * base a second person shares ("Pradeep Kapur (the boat-headman)"), so the text alone cannot say who is meant. The CALLER says
 * it: this rule is applied ONLY to a goal whose keyed intent targets the renamed person by its durable id (`factionRename.js ::
 * applyNpcRenameToSettlement`). It is the sentence rule with ONE MORE STEP, run first in the same pass: the old name's bare base,
 * whole word, to the new name's own bare base (`personMention.js :: bareNameOf`, the goal's own spelling), with the sentence
 * rule's shields and do-nothing (null where that rule is null, or where a stored name IS the bare base), the renamed person's own
 * bracketed forms shielding. Where the two bare bases are equal ("Minghao Ma" -> "Minghao Ma (the elder)"), the step writes the
 * base as it stands and claims it, so no later step rewrites it. The goal SAYS whom it means, so the old name's being another
 * entity's printed form does not stop it (K12-S2 (2)). A rename back restores the bare base byte for byte. Every other home of a
 * bare base is a NAMED LIMIT: the text cannot say which person it means, and the rename does not guess.
 * @param {object} settlement the town's record (before or after the person's rename)
 * @param {string} oldName @param {string} newName
 * @returns {((v: unknown) => unknown) | null}
 */
export function personBareNameRewrite(settlement, oldName, newName) {
  if (!settlement || typeof settlement !== 'object') return null;
  const from = text(oldName); const to = text(newName);
  const steps = personStepsOf(settlement, from, to, true);
  if (!steps) return null; // the sentence rule's do-nothing, unchanged
  const { names, forms } = personShieldsOf(settlement, from, to);
  const own = qualifiedPossessiveOf(from) ? [from, possessiveOf(from)] : []; // the renamed person's bracketed forms: the sentence rule's
  const bare = stepOver([...names, ...own], bareNameOf(from), bareNameOf(to), true, forms);
  return bare ? ruleOf([bare, ...steps]) : null;
}

/**
 * THE GUARD AT THE RENAME's DOOR (CUT-3, the owner's word of about 02:15 UTC on 2026-12-02; K12-S21, the fourteenth chair's
 * ruling of 02:31 UTC). A person's rename is REFUSED, the record untouched, exactly where the sentence rule above would go null for
 * a COLLISION of the NEW name: the new name is another entity's full stored name (`held`: another person, with its bracket if it
 * has one; a house; a power's name, label or article forms; a quarter; the town: K12-S4) or another entity's printed form (`forms`:
 * another person's bare base, stripped possessive, first name or surname alone; a power's sentence forms: K12-S7). It reads the
 * rule's own shields (`personShieldsOf`) of the record as it stands, never a list of its own, so the guard and the rule agree by
 * construction. Compared as the rule compares: trimmed, case kept. The renamed person's own forms never refuse (a bracket dropped
 * where no namesake remains; a born name put back that no one else holds), and neither does the OLD name's being another's form
 * (K12-S2 (2), a born collision: a named limit, not a door). Pure.
 * @param {unknown} settlement the town's record before the rename @param {string} oldName @param {string} newName
 * @returns {{ name: string, held: boolean, holder: string, kind: 'person' | 'institution' | 'power' | 'quarter' | 'town' } | null}
 *   null where the rename may go on; else the new name, whether it is a full stored name (`held`) or a printed form, and whom
 *   it names (`holder`: that entity's stored name; `kind`)
 */
export function personRenameCollision(settlement, oldName, newName) {
  if (!settlement || typeof settlement !== 'object') return null;
  const from = text(oldName); const to = text(newName);
  if (!from || !to || from === to) return null;
  const { forms, held } = personShieldsOf(settlement, from, to);
  const full = held.includes(to);
  if (!full && !forms.includes(to)) return null;
  return { name: to, held: full, ...holderOf(/** @type {Parameters<typeof holderOf>[0]} */ (settlement), from, to) };
}

/**
 * Whom a closed name names, for the DM's sentence only (the refusal itself is `personRenameCollision`'s): the first entity one of
 * whose printed forms (the record's own printers, `printedFormsOf`) or stored names is the name: a person, a power (by its label), a
 * quarter, the town by its own name; any other name the rule holds is a house's (or a legacy power's stored `name`). It reads no
 * roster the rule does not (no `institutions[]` walk: what is left is a house).
 * @param {{ npcs?: unknown, powerStructure?: { factions?: unknown } | null, spatialLayout?: { quarters?: unknown } | null, name?: unknown }} rec
 * @param {string} from @param {string} to
 * @returns {{ holder: string, kind: 'person' | 'institution' | 'power' | 'quarter' | 'town' }}
 */
function holderOf(rec, from, to) {
  for (const p of Array.isArray(rec.npcs) ? rec.npcs : []) {
    const n = text(p?.name);
    if (n && n !== from && (n === to || printedFormsOf({ npcs: [p] }).people.includes(to))) return { holder: n, kind: 'person' };
  }
  for (const f of Array.isArray(rec.powerStructure?.factions) ? rec.powerStructure.factions : []) {
    const n = text(f?.faction);
    if (n && (n === to || printedFormsOf({ powerStructure: { factions: [f] } }).powers.includes(to))) return { holder: n, kind: 'power' };
  }
  for (const q of Array.isArray(rec.spatialLayout?.quarters) ? rec.spatialLayout.quarters : []) if (text(q?.name) === to) return { holder: to, kind: 'quarter' };
  // what else the rule holds is a house (or a legacy power's stored name): the town's own name is said as the town
  return text(rec.name) === to ? { holder: to, kind: 'town' } : { holder: to, kind: 'institution' };
}

/** the stand-in a new person's card takes while its name is checked (a name no record holds: the private use range) */
const STAND_IN = '';

/**
 * THE SAME GUARD AT A DOOR THAT GIVES A NEW PERSON A NAME (K12-S22 (3), K12-S23: the editor's add-person decree; the event that
 * adds a person, or assigns a role to a name no card holds). A new person named into a name another entity of the town goes by
 * would be a born collision made by a DM's hand (K12-S21 (2)): refused at authoring. The check is `personRenameCollision` with
 * the new person STANDING IN the town (a card of a name no record holds, renamed to the new name), so every other card, the dead
 * included, and every house, power, quarter and the town are its holders, as for a rename. Pure.
 * @param {unknown} settlement the town's record before the new person @param {string} newName
 * @returns {ReturnType<typeof personRenameCollision>}
 */
export function personNamingCollision(settlement, newName) {
  if (!settlement || typeof settlement !== 'object') return null;
  const rec = /** @type {Record<string, unknown>} */ (settlement);
  return personRenameCollision({ ...rec, npcs: [...(Array.isArray(rec.npcs) ? rec.npcs : []), { name: STAND_IN }] }, STAND_IN, newName);
}
