/**
 * domain/facts/powerKind.js — A POWER's STORED KIND (POINT 124b, unit K3; the chair's ruling K3-2, on the ruling reader's
 * report `rename/RULING-READER-K3.md`, amendments A1 to A5): THE ONE LEAF that holds the field's shape, its reader and its
 * writer's assembly.
 *
 * WHY. The engine reads what KIND of power a place has off the power's NAME: the ruler kind and the ruling body off the
 * government label (which equals the governing name at birth, and which the rename rewrites), the families test off the
 * roster's names, the crisis face off a name of the faces table, the archetype off the name where the category is
 * unmapped. So the DM's rename of a power re-classed the place (elder -> council on 16 | 19 of 30 small places).
 *
 * THE RULE (A1, A2). At the DM's FIRST rename of a power, its kind as the old name read it is written onto the power,
 * `kind: { ruler, body, families, face, archetype? }`, ONCE, only where absent. It holds VERDICTS, never a name: the old
 * name never travels. The kind travels with the record: each verdict is one the reader's born page already derives from
 * public fields and prints. It is written by the DM's action only (`factionRename.js :: applyFactionRenameToSettlement`
 * behind its explicit `storeKind` option, passed only by `store/settlementRenameHelpers.js :: renameFactionImpl`), never by
 * the birth's own rename at close (`generators/power/factionLabelClose.js`): births carry no kind. A coup drops it from the
 * re-formed seat (A3, `rulingPower.js :: transferRulingPower`).
 *
 * THE READ (A4). The kind is read where the name was read, never before a field a later writer owns:
 *   - `factionArchetype`: the category, then `kind.archetype`, then the name;
 *   - `rulerKindOf`: the governing row's `kind.ruler`, else the government label (`facts/rulerKind.js`);
 *   - `rulingBodyOf`: the governing row's `kind.body`, else the government label (`facts/rulingBody.js`);
 *   - the families test: each power's `kind.families` ORed into the record-level test (`display/guardLineUnderTheLaw.js`);
 *   - the crisis face: `kind.face`, the faces table's rows the old name answered to (`people/stressPowerFaces.js`).
 *   - the office: `kind.office`, the office keys the old name held as a form of `SEAT_TABLE` (`facts/officeForms.js ::
 *     officesOf`; the chair's ruling K3-3, a sixth verdict).
 * `body` is the fifth verdict beside the ruling's four: the ruling body is read off the same government label as the
 * ruler kind ("Elder Council" is elder AND a body; renamed, the label names no council), so it is stored with it.
 *
 * THE NAMED LIMIT (A4). A classifier added later has no stored verdict on a town renamed before it landed: it re-classes
 * there by the new name. Towns renamed before K3 landed keep their already-moved kind. `face` holds positions in the
 * frozen faces table (`data/stressPowerFaces.js`): a re-ordering of that table re-points a stored face. So the table is
 * APPEND-ONLY, pinned by `tests/data/stressPowerFacesAppendOnly.test.js` (each row's position and a digest of its names;
 * the chair's ruling K3-2, judgement (2)).
 *
 * THE LEAF. It imports only the pure ruler-kind table (`facts/rulerKindLabel.js`) and the eager name catalogue
 * (`data/powerData.js`, already in first paint through `arcaneIdentity.js`), so every reader (eager or lazy) reads it with no
 * new chunk edge. The families' NAME rule lives here (moved from `guardLineUnderTheLaw.js`, which reads it back for its
 * prose test); the body, archetype and face verdicts are computed at their own homes and handed to `kindFromName`.
 *
 * Pure: no randomness, no clock.
 */
import { rulerKindOfLabel } from './rulerKindLabel.js';
import { FACTION_DESCRIPTORS, FACTION_DESCRIPTORS_EXTRA } from '../../data/powerData.js';

/** The words that name the families as a party (the audit's own reading, `lowFamiliesI.mjs`, by whole words). */
export const FAMILIES_NAMED = /\b(?:famil(?:y|ies)|nobles?|nobility|clans?|elders?)\b/i;
/** The noble pool's own names (`powerData.js`, the engine's): a power drawn from it is the families' kind. */
export const NOBLE_NAMES = Object.freeze(new Set([...FACTION_DESCRIPTORS.noble, ...FACTION_DESCRIPTORS_EXTRA.noble]));

/**
 * Whether a power's NAME names the families: a name of the noble pool, or a word of the families.
 * @param {unknown} name @returns {boolean}
 */
export function familiesNamedBy(name) {
  return typeof name === 'string' && (NOBLE_NAMES.has(name) || FAMILIES_NAMED.test(name));
}

/**
 * @typedef {{ ruler: string|null, body: boolean|null, families: boolean, face: number[], archetype?: string, office?: string[] }} PowerKind
 */

/**
 * THE READER: a power's stored kind, or null where it holds none (a born power, a power never renamed by the DM, a seat a
 * coup re-formed) or holds a malformed one.
 * @param {unknown} power a roster row
 * @returns {PowerKind|null}
 */
export function powerKindOf(power) {
  if (!power || typeof power !== 'object') return null;
  const kind = /** @type {{ kind?: unknown }} */ (power).kind;
  if (!kind || typeof kind !== 'object' || Array.isArray(kind)) return null;
  const k = /** @type {Record<string, unknown>} */ (kind);
  if (typeof k.families !== 'boolean' || !Array.isArray(k.face)) return null;
  return /** @type {PowerKind} */ (/** @type {unknown} */ (k));
}

/**
 * THE WRITER's ASSEMBLY: the kind a power's (old) name reads as, in the field's one shape. The ruler kind is read off
 * `label` (for the governing power, the government label the ruler-kind home reads; else the name), the families off the
 * name; the body, archetype and face verdicts come from their homes.
 * @param {string} name the power's name before the rename
 * @param {{ label: unknown, body: boolean|null|undefined, face: readonly number[], archetype?: string|null, office?: readonly string[] }} at
 * @returns {PowerKind}
 */
export function kindFromName(name, at) {
  /** @type {PowerKind} */
  const kind = {
    ruler: rulerKindOfLabel(at.label),
    body: typeof at.body === 'boolean' ? at.body : null,
    families: familiesNamedBy(name),
    face: [...at.face],
  };
  if (at.archetype) kind.archetype = at.archetype;
  if (at.office) kind.office = [...at.office];
  return kind;
}
