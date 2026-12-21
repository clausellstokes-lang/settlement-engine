/**
 * THE SHARE VEIL ACROSS A REGENERATION OF PEOPLE (EDIT KIT 2, K6.1 point 1; the chair's ruling of 21:31 UTC on 2026-12-18, with
 * its four changes of 22:04 UTC, built by EDIT KIT 3). When a town's people or history are regenerated, what the maker hid stays
 * hidden, and what the maker showed or wrote passes to no other thing.
 *
 * Beside `veilRename.js`, and by its rule: every writing stays at its own address. A person the regeneration KEPT (the pipeline's
 * report, `preserved`: from the old id to the new) takes each writing of theirs to their new key too, the old kept. A SHOWING OF
 * ANY PART is made for a person, never for the place they hold (H4, LIFT 3): it stands only at a key where the regeneration kept
 * the same person; a hide lands at a new key whatever stood there: a part written shown,
 * and a person's entry holding the old switch's true (read as that secret's eye written shown), are taken out at every other
 * key, whether or not a person stood there before. A kept person who moved takes a showing along as the secret's eye written
 * shown at the new key, in the veil's spelling (the carry never writes a true), where no writing of that eye stands there.
 * Nothing else moves. This is the carry of a regeneration of THE PEOPLE: with no report of who was kept it takes every showing
 * out, so a regeneration of history alone never calls it. Through the veil's own reader and writer; pure; where nothing moves
 * the overrides come back as they came.
 */
import { VEIL_OVERRIDE_KEY, parseVeilAddress, readShareVeil, writeShareVeil } from './galleryVeil.js';

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/**
 * The overrides with the old switch's true taken out of each person's entry whose key `keep` refuses (a new object, or the
 * same object where no such true stands). The entry keeps every other flag; an entry left empty goes.
 * @param {unknown} memberOverrides @param {(key: string) => boolean} keep
 */
function withoutTrues(memberOverrides, keep) {
  if (!isRec(memberOverrides)) return memberOverrides;
  /** @type {Record<string, unknown> | null} */
  let out = null;
  for (const [key, entry] of Object.entries(memberOverrides)) {
    if (key === VEIL_OVERRIDE_KEY || !isRec(entry) || entry.revealDm !== true || keep(key)) continue;
    out = out || { ...memberOverrides };
    const { revealDm: _gone, ...rest } = entry;
    if (Object.keys(rest).length) out[key] = rest; else delete out[key];
  }
  return out || memberOverrides;
}

/**
 * @param {unknown} memberOverrides the save row's `gallery_member_overrides`
 * @param {unknown} _before the record before the regeneration (read by no rule since 22:04 UTC: a showing stands only where the
 *   report kept the same person, so a wrong record handed in fails closed) @param {unknown} _after the record after it
 * @param {{ preserved?: Array<{ id: string, fromId: string }> } | null | undefined} report the pipeline's `_preservation`
 * @returns {unknown} the overrides (the same object where nothing moves)
 */
export function carryVeilAcrossRegeneration(memberOverrides, _before, _after, report) {
  /** @type {Map<string, string>} */
  const keptTo = new Map();
  for (const p of Array.isArray(report?.preserved) ? report.preserved : []) {
    if (p && p.fromId != null && p.id != null) keptTo.set(String(p.fromId), String(p.id));
  }
  // the person at a key is still the person a writing was made on only where the regeneration kept that person at that key
  const samePerson = (/** @type {string} */ key) => keptTo.get(key) === key;
  const veil = readShareVeil(memberOverrides);
  /** @type {Array<{ address: string, hidden: boolean }>} */
  const added = [];
  const carry = (/** @type {string} */ address, /** @type {boolean} */ hidden) => {
    if (held.has(address)) return;
    held.add(address);
    added.push({ address, hidden });
  };
  let changed = false;
  /** @type {Array<{ address: string, hidden: boolean }>} */
  const kept = veil.deltas.filter((d) => {
    const p = d.hidden ? null : parseVeilAddress(d.address);
    return !p || (p.type !== 'card' && p.type !== 'field') || p.kind !== 'npc' || samePerson(String(p.id));
  });
  if (kept.length !== veil.deltas.length) changed = true;
  const held = new Set(kept.map((d) => d.address));
  for (const d of veil.deltas) {
    const p = parseVeilAddress(d.address);
    const cardOrField = p && (p.type === 'card' || p.type === 'field') ? p : null;
    const person = cardOrField && cardOrField.kind === 'npc' ? String(cardOrField.id) : null;
    const field = cardOrField && cardOrField.type === 'field' ? cardOrField.field : null;
    // a kept person takes their writings to their new key, the old kept
    const next = person ? keptTo.get(person) : undefined;
    if (next && next !== person) carry(field === null ? `card:npc:${next}` : `field:npc:${next}:${field}`, d.hidden);
  }
  // the old switch's true is that person's secret written shown: it follows a kept person in the veil's spelling, and is taken
  // out at every key where the same person was not kept
  const trues = isRec(memberOverrides)
    ? Object.entries(memberOverrides).filter(([k, e]) => k !== VEIL_OVERRIDE_KEY && isRec(e) && e.revealDm === true).map(([k]) => k)
    : [];
  for (const key of trues) {
    const next = keptTo.get(key);
    if (next && next !== key) carry(`field:npc:${next}:secret`, false);
  }
  const base = withoutTrues(memberOverrides, samePerson);
  if (base !== memberOverrides) changed = true;
  if (!changed && !added.length && veil.marked) return memberOverrides;
  // a row never marked by the veil is not marked by a regeneration (no defaults are laid on a page already published): its trues
  // are taken out and no showing is added there, which fails closed; and A MEMBER'S ENTRY THAT HIDES THE PERSON IS A HIDE ON
  // EVERY ROW (the chair's ruling of 23:49 UTC): a kept person who moved takes it to their new key in the entry's own spelling,
  // added to what the entry there holds, the old key kept
  if (!veil.marked) {
    if (!isRec(base)) return base;
    /** @type {Record<string, unknown> | null} */
    let out = null;
    for (const [key, entry] of Object.entries(base)) {
      if (key === VEIL_OVERRIDE_KEY || !isRec(entry) || entry.revealDm !== false) continue;
      const next = keptTo.get(key);
      if (!next || next === key) continue;
      const there = (out || base)[next];
      if (isRec(there) && there.revealDm === false) continue;
      out = out || { ...base };
      out[next] = { ...(isRec(there) ? there : {}), revealDm: false };
    }
    return out || base;
  }
  return writeShareVeil(base, [...kept, ...added]);
}
