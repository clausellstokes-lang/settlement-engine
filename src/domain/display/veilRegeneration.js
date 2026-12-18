/**
 * THE SHARE VEIL ACROSS A REGENERATION OF PEOPLE (EDIT KIT 2, K6.1 point 1; the chair's ruling of 21:31 UTC on 2026-12-18).
 * When a town's people or history are regenerated, what the maker hid stays hidden, and what the maker showed or wrote passes to
 * no other thing.
 *
 * Beside `veilRename.js`, and by its rule: every writing stays at its own address. A person the regeneration KEPT (the pipeline's
 * report, `preserved`: from the old id to the new) takes each writing of theirs to their new key too (a hide, and a secret's
 * writing), the old kept. A secret written SHOWN at a key whose person is now another person (or none) is taken out. Nothing
 * else moves. Through the veil's own reader and writer; pure; where nothing moves the overrides come back as they came.
 */
import { parseVeilAddress, readShareVeil, writeShareVeil } from './galleryVeil.js';
import { galleryMemberKey } from './publicSafe.js';

/** @param {unknown} record @returns {Set<string>} the people's keys in a record */
function peopleKeys(record) {
  const npcs = record && typeof record === 'object' ? /** @type {any} */ (record).npcs : null;
  return new Set((Array.isArray(npcs) ? npcs : []).filter((n) => n && typeof n === 'object').map((n) => galleryMemberKey(n)));
}

/**
 * @param {unknown} memberOverrides the save row's `gallery_member_overrides`
 * @param {unknown} before the record before the regeneration @param {unknown} after the record after it
 * @param {{ preserved?: Array<{ id: string, fromId: string }> } | null | undefined} report the pipeline's `_preservation`
 * @returns {unknown} the overrides (the same object where nothing moves)
 */
export function carryVeilAcrossRegeneration(memberOverrides, before, after, report) {
  const veil = readShareVeil(memberOverrides);
  if (!veil.deltas.length) return memberOverrides;
  /** @type {Map<string, string>} */
  const keptTo = new Map();
  for (const p of Array.isArray(report?.preserved) ? report.preserved : []) {
    if (p && p.fromId != null && p.id != null) keptTo.set(String(p.fromId), String(p.id));
  }
  const was = peopleKeys(before);
  // the person at a key is still the person a writing was made on only where the regeneration kept that person at that key
  const samePerson = (/** @type {string} */ key) => keptTo.get(key) === key;
  const held = new Set(veil.deltas.map((d) => d.address));
  let changed = false;
  /** @type {Array<{ address: string, hidden: boolean }>} */
  const kept = [];
  /** @type {Array<{ address: string, hidden: boolean }>} */
  const added = [];
  for (const d of veil.deltas) {
    const p = parseVeilAddress(d.address);
    const cardOrField = p && (p.type === 'card' || p.type === 'field') ? p : null;
    const person = cardOrField && cardOrField.kind === 'npc' ? String(cardOrField.id) : null;
    const field = cardOrField && cardOrField.type === 'field' ? cardOrField.field : null;
    // a showing never passes: a secret written shown, at a key whose person was replaced
    if (person && field === 'secret' && !d.hidden && was.has(person) && !samePerson(person)) {
      changed = true;
    } else {
      kept.push(d);
    }
    // a kept person takes their writings to their new key, the old kept
    const next = person ? keptTo.get(person) : undefined;
    if (next && next !== person) {
      const address = field === null ? `card:npc:${next}` : `field:npc:${next}:${field}`;
      if (!held.has(address)) { held.add(address); added.push({ address, hidden: d.hidden }); }
    }
  }
  if (!changed && !added.length) return memberOverrides;
  return writeShareVeil(memberOverrides, [...kept, ...added]);
}
