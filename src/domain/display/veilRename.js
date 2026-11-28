/**
 * THE SHARE VEIL FOLLOWS A RENAME (point 124b, unit K4: the chair's ruling K4, on the ruling reader's A5).
 *
 * The DM's hides live in the save row's `gallery_member_overrides` (`galleryVeil.js :: writeShareVeil`) as addresses
 * `card:<kind>:<id>` and `field:<kind>:<id>:<field>`, and a card's id is, for some kinds, minted from a NAME: a power's
 * always (`CARD_KINDS.faction.idOf`, `factionIdFromName`), a conflict's from its parties' names where it has no own id. So
 * a rename re-keyed the card and a hide made before it stopped hiding (K4-MEASURE: a power's rename lifted the hide of its
 * description on 900 of 900 C towns). This leaf carries every hidden address whose card a rename re-keyed to the card's new
 * key, and KEEPS the old address: a snapshot share (`$veil.snapshot`) still serves the old names, and a hide of an address
 * no card holds hides nothing, so keeping it fails closed.
 *
 * The cards are matched by POSITION in each list the veil reads (`CARD_KINDS[kind].lists`, on the share payload,
 * `galleryPayloadFor`): a rename renames in place and moves no card. A list whose length moved is not matched.
 * Pure: the overrides handed in are never mutated; where nothing moves, they are handed back as they came.
 */
import { CARD_KINDS, galleryPayloadFor, parseVeilAddress, readShareVeil, writeShareVeil } from './galleryVeil.js';

/** @typedef {Record<string, unknown>} Rec */

/** Every copy of a card kind in one of its lists, in order. @param {unknown} root @param {readonly string[]} path @returns {Rec[]} */
function listAt(root, path) {
  let cur = root;
  for (const seg of path) cur = cur && typeof cur === 'object' && !Array.isArray(cur) ? /** @type {Rec} */ (cur)[seg] : undefined;
  return Array.isArray(cur) ? cur.filter((x) => x && typeof x === 'object' && !Array.isArray(x)) : [];
}

/**
 * The cards a rename re-keyed: `kind` and the old id -> the new id.
 * @param {unknown} before the record before the rename @param {unknown} after the record after it
 * @returns {Map<string, string>} keyed `${kind}\u0000${oldId}`
 */
export function veilKeysMovedBy(before, after) {
  /** @type {Map<string, string>} */
  const moved = new Map();
  const a = galleryPayloadFor(/** @type {Parameters<typeof galleryPayloadFor>[0]} */ (before));
  const b = galleryPayloadFor(/** @type {Parameters<typeof galleryPayloadFor>[0]} */ (after));
  for (const [kind, spec] of Object.entries(CARD_KINDS)) {
    for (const path of spec.lists) {
      if (path.includes('*')) continue;
      const was = listAt(a, path);
      const now = listAt(b, path);
      if (was.length !== now.length) continue;
      for (let i = 0; i < was.length; i += 1) {
        const oldId = spec.idOf(was[i]);
        const newId = spec.idOf(now[i]);
        if (oldId && newId && oldId !== newId) moved.set(`${kind}\u0000${oldId}`, newId);
      }
    }
  }
  return moved;
}

/**
 * The overrides with every hidden address a rename re-keyed carried to its card's new key, the old kept.
 * @param {unknown} memberOverrides the save row's `gallery_member_overrides`
 * @param {unknown} before @param {unknown} after
 * @returns {unknown} the overrides (the same object where nothing moves)
 */
export function carryVeilAcrossRename(memberOverrides, before, after) {
  const veil = readShareVeil(memberOverrides);
  if (!veil.deltas.length) return memberOverrides;
  const moved = veilKeysMovedBy(before, after);
  if (!moved.size) return memberOverrides;
  const held = new Set(veil.deltas.map((d) => d.address));
  /** @type {Array<{ address: string, hidden: boolean }>} */
  const added = [];
  for (const d of veil.deltas) {
    const p = parseVeilAddress(d.address);
    if (!p || (p.type !== 'card' && p.type !== 'field')) continue;
    const next = moved.get(`${p.kind}\u0000${p.id}`);
    if (!next) continue;
    const address = p.type === 'card' ? `card:${p.kind}:${next}` : `field:${p.kind}:${next}:${p.field}`;
    if (held.has(address)) continue;
    held.add(address);
    added.push({ address, hidden: d.hidden });
  }
  if (!added.length) return memberOverrides;
  return writeShareVeil(memberOverrides, [...veil.deltas, ...added]);
}
