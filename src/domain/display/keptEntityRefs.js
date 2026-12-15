/**
 * keptEntityRefs: A SERVED STRING CARRIES NO REFERENCE TO A THING THE SERVED RECORD DOES NOT KEEP (SERVER-VEIL 10, unit H;
 * the chair's ruling T-38). The client twin of 217 :: `_gallery_kept_entity_ids`, `_gallery_entity_slug` and
 * `_gallery_unwrap_unkept_refs`, run by `publicSafe.js :: publicVeilPass` where the SQL's root pass runs them: after the
 * rows the pass drops have left, before the mask.
 *
 * THE RULE: an entity or pronoun token (`lib/entityRefTokenizer.js`, its one pattern `ANY_REF_PATTERN`) whose id is not
 * the id of an entity the record keeps is rewritten to its display half, in every string value of the record (a key is
 * never touched); a token whose id the record keeps is served whole, so its link still resolves. The display half is
 * then masked as text, as any other words are.
 *
 * THE IDS A RECORD KEEPS (each read from a JSON string that is not empty; any other value names nothing):
 *   the record itself: its `id`, else its `refId`, else the slug of its `name`;
 *   each object of `npcs`: its `id`, else its `refId`, else the slug of its `name`, else of its `label`;
 *   each object of `powerStructure.factions`: `faction.<snake form>` of its `faction`, else `name`, else `label`
 *     (`lib/entities.js :: factionIdFromName`); and its own `id`;
 *   each object of `neighbourNetwork`: its `id`, else `neighbour.<slug>` of its `neighbourName`, else `name`, else `label`;
 *   `neighborRelationship`, an object with a `name`: `live_<name>`.
 * The slug is the index's own (`dossier/entityLinks.js :: slugifyEntity`).
 */
import { ANY_REF_PATTERN } from '../../lib/entityRefTokenizer.js';
import { slugifyEntity } from '../dossier/entityLinks.js';
import { factionIdFromName } from '../../lib/entities.js';

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isRow = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** The first of `keys` whose value is a JSON string that is not empty. @param {Record<string, unknown>} o @param {string[]} keys */
const textOf = (o, keys) => { for (const k of keys) { const v = o[k]; if (typeof v === 'string' && v !== '') return v; } return null; };
/** @param {unknown} v @returns {Record<string, unknown>[]} */
const rowsOf = (v) => (Array.isArray(v) ? v.filter(isRow) : []);

/** The ids of the entities a record keeps (the rule above). @param {Record<string, unknown>} rec @returns {Set<string>} */
export function keptEntityIdsOf(rec) {
  /** @type {Set<string>} */
  const kept = new Set();
  const add = (/** @type {string|null} */ id) => { if (id) kept.add(id); };
  const slugOf = (/** @type {string|null} */ name) => (name === null ? null : slugifyEntity(name));
  add(textOf(rec, ['id', 'refId']) ?? slugOf(textOf(rec, ['name'])));
  for (const npc of rowsOf(rec.npcs)) add(textOf(npc, ['id', 'refId']) ?? slugOf(textOf(npc, ['name', 'label'])));
  const ps = rec.powerStructure;
  for (const f of rowsOf(isRow(ps) ? ps.factions : null)) {
    const name = textOf(f, ['faction', 'name', 'label']);
    if (name !== null) add(factionIdFromName(name));
    add(textOf(f, ['id']));
  }
  for (const n of rowsOf(rec.neighbourNetwork)) {
    const name = textOf(n, ['neighbourName', 'name', 'label']);
    add(textOf(n, ['id']) ?? (name === null ? null : `neighbour.${slugifyEntity(name)}`));
  }
  const live = rec.neighborRelationship;
  if (isRow(live)) { const name = textOf(live, ['name']); if (name !== null) add(`live_${name}`); }
  return kept;
}

/**
 * One string with every token whose id is not in `kept` rewritten to its display half (left to right, by the
 * tokenizer's pattern). @param {string} text @param {Set<string>} kept @returns {string}
 */
export function unwrapUnkeptRefs(text, kept) {
  if (!text.includes('⟦')) return text;
  return text.replace(new RegExp(ANY_REF_PATTERN.source, 'g'), (full, _mode, id, display) => (kept.has(id) ? full : display));
}

/**
 * The record with every string value's unkept tokens rewritten; a value that does not change is the same object (the
 * record is never mutated). @param {Record<string, unknown>} rec @returns {Record<string, unknown>}
 */
export function keptRefsOnly(rec) {
  const kept = keptEntityIdsOf(rec);
  /** @param {unknown} v @returns {unknown} */
  const walk = (v) => {
    if (typeof v === 'string') return unwrapUnkeptRefs(v, kept);
    if (Array.isArray(v)) { let changed = false; const out = v.map((x) => { const y = walk(x); if (y !== x) changed = true; return y; }); return changed ? out : v; }
    if (isRow(v)) { let changed = false; const out = Object.fromEntries(Object.entries(v).map(([k, x]) => { const y = walk(x); if (y !== x) changed = true; return [k, y]; })); return changed ? out : v; }
    return v;
  };
  return /** @type {Record<string, unknown>} */ (walk(rec));
}
