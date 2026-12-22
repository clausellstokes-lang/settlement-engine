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
 * The overrides with every writing of a moved card carried to its new key, the old kept (H4, LIFT 3: a showing goes no further
 * than the name it was made for). At a new key a hide always lands, whatever stood there; a showing already there stands only
 * where the card's old key writes that same part shown too, else it is taken out.
 * @param {unknown} memberOverrides the save row's `gallery_member_overrides`
 * @param {Map<string, Iterable<string>>} moved each moved card, `${kind}\u0000${oldId}` to its new ids
 * @param {{ showings?: boolean }} [opts] `showings` false carries the hides alone
 * @returns {unknown} the overrides (the same object where nothing moves)
 */
export function carryWritingsTo(memberOverrides, moved, { showings = true } = {}) {
  const veil = readShareVeil(memberOverrides);
  if (!veil.deltas.length || !moved.size) return memberOverrides;
  const written = new Map(veil.deltas.map((d) => [d.address, d.hidden]));
  /** @type {Map<string, string[]>} a new key to the old keys that move to it */
  const from = new Map();
  for (const [old, ids] of moved) {
    const [kind, id] = old.split('\u0000');
    for (const next of ids) from.set(`${kind}\u0000${next}`, [...(from.get(`${kind}\u0000${next}`) || []), id]);
  }
  const at = (/** @type {{ type: string, kind: string, field?: string }} */ p, /** @type {string} */ id) => (p.type === 'card' ? `card:${p.kind}:${id}` : `field:${p.kind}:${id}:${p.field}`);
  const cardOf = (/** @type {string} */ address) => { const p = parseVeilAddress(address); return p && (p.type === 'card' || p.type === 'field') ? p : null; };
  const kept = veil.deltas.filter((d) => {
    const p = d.hidden ? null : cardOf(d.address);
    const olds = p && from.get(`${p.kind}\u0000${p.id}`);
    return !p || !olds || olds.every((id) => written.get(at(p, id)) === false);
  });
  const now = new Map(kept.map((d) => [d.address, d.hidden]));
  let changed = kept.length !== veil.deltas.length;
  for (const d of veil.deltas) {
    const p = d.hidden || showings ? cardOf(d.address) : null;
    if (!p) continue;
    for (const next of moved.get(`${p.kind}\u0000${p.id}`) || []) {
      const address = at(p, next);
      if (d.hidden ? now.get(address) === true : now.has(address)) continue;
      now.delete(address);
      now.set(address, d.hidden);
      changed = true;
    }
  }
  return changed ? writeShareVeil(memberOverrides, [...now].map(([address, hidden]) => ({ address, hidden }))) : memberOverrides;
}

/**
 * The overrides across a rename: `carryWritingsTo` over the cards the rename re-keyed.
 * @param {unknown} memberOverrides the save row's `gallery_member_overrides`
 * @param {unknown} before @param {unknown} after
 * @returns {unknown} the overrides (the same object where nothing moves)
 */
export function carryVeilAcrossRename(memberOverrides, before, after) {
  if (!readShareVeil(memberOverrides).deltas.length) return memberOverrides;
  return carryWritingsTo(memberOverrides, new Map([...veilKeysMovedBy(before, after)].map(([old, next]) => [old, [next]])));
}
