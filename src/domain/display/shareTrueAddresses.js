/**
 * domain/display/shareTrueAddresses.js: THE SHARE SHEET HOLDS TRUE ADDRESSES (the plan of the governments, ONE 4; 254).
 *
 * WHAT IS GUARANTEED: the sheet draws its eyes on a reader's copy, which wears the reader's face, and a card the face tells is held at its
 * own address in the maker's record (`card:<kind>:<id>`, the id by that kind's own idOf), at no address of the face. What is held is drawn
 * where the copy has the card; what is pressed is written back at the card's own (`seat/readerFace.js :: faceAddressesOf`, read both
 * ways). Where the copy tells two cards as one the eye is held for both, and no opening of the one lifts a closing of the other.
 *
 * Pure: nothing handed in is changed; where no card stands elsewhere on the face, every list and every object is handed back as it came.
 * @enforced-by tests/hooks/shareSheetTrueAddresses.test.jsx
 */
import { faceAddressesOf } from '../seat/readerFace.js';
import { CARD_KINDS, VEIL_OVERRIDE_KEY, clampVeilDeltas, parseVeilAddress } from './galleryVeil.js';
import { veilCardId, veilCardsOf } from './unseenCaptureIds.js';

/** @typedef {{ address: string, hidden: boolean }} VeilDelta */
/**
 * @typedef {{ drawn: (deltas: VeilDelta[]) => VeilDelta[], held: (deltas: VeilDelta[]) => VeilDelta[], overrides: <T>(overrides: T) => T }} ShareAddresses
 *   drawn: the held eyes as the sheet's copy draws them; held: the eyes as that copy draws them, at the cards' own addresses; overrides: a
 *   row's overrides, each entry and each hide at an address of the reader's copy held at the card's own
 */

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** Every card stands on the copy at its own address. @type {ShareAddresses} */
export const AS_THEY_STAND = Object.freeze({ drawn: (deltas) => deltas, held: (deltas) => deltas, overrides: (overrides) => overrides });
/** A person's entry is the eye of their card. */
const PERSON = 'card:npc:';

/** Each eye at the cards `to` gives for its own card. @param {unknown} deltas @param {(card: string) => string[]} to @returns {VeilDelta[]} */
function readdressed(deltas, to) {
  const rows = clampVeilDeltas(deltas).flatMap((d) => {
    const p = parseVeilAddress(d.address);
    if (!p || (p.type !== 'card' && p.type !== 'field')) return [{ ...d, from: d.address, card: d.address }];
    const from = `card:${p.kind}:${p.id}`;
    return to(from).map((card) => ({ address: p.type === 'field' ? `field${card.slice('card'.length)}:${p.field}` : card, hidden: d.hidden, from, card }));
  });
  /** @param {typeof rows[number]} r */
  const closedByAnother = (r) => rows.some((o) => o.hidden && o.from !== r.from && o.card === r.card && (o.address === r.address || o.address === o.card));
  return clampVeilDeltas(rows.filter((r) => r.hidden || !closedByAnother(r)));
}

/**
 * The addresses of a share's eyes, read both ways between the maker's own record and the copy the sheet draws.
 * @param {unknown} settlement the maker's own record @param {{ whole?: boolean }} [copy] `whole`: the sheet draws the whole share, whose
 *   cards stand at their own addresses @returns {ShareAddresses}
 */
export function shareAddressesOf(settlement, { whole = false } = {}) {
  const at = faceAddressesOf(settlement);
  if (!at.size) return AS_THEY_STAND;
  const own = new Set(Object.keys(CARD_KINDS).flatMap((kind) => veilCardsOf(settlement, kind).map((card) => `card:${kind}:${veilCardId(kind, card)}`)));
  /** @type {Map<string, string[]>} an address of the reader's copy, to the cards that come to it */
  const come = new Map();
  for (const [card, face] of at) come.set(face, [...(come.get(face) ?? []), card]);
  /** A stored address: a card's own is its own. @param {string} a */
  const stored = (a) => (own.has(a) ? [a] : come.get(a) ?? [a]);
  /** An address of the reader's copy: every card told there, the one whose own address it is among them. @param {string} a */
  const told = (a) => { const cards = come.get(a); return !cards ? [a] : own.has(a) && !at.has(a) ? [...cards, a] : cards; };
  return {
    drawn: (deltas) => (whole ? deltas : readdressed(deltas, (card) => [at.get(card) ?? card])),
    held: (deltas) => readdressed(deltas, whole ? stored : told),
    overrides: (overrides) => {
      if (!isRec(overrides)) return overrides;
      /** @type {Record<string, unknown>} */
      const out = {};
      for (const [key, entry] of Object.entries(overrides)) {
        if (key === VEIL_OVERRIDE_KEY) { out[key] = isRec(entry) && Array.isArray(entry.deltas) ? { ...entry, deltas: readdressed(entry.deltas, stored) } : entry; continue; }
        for (const card of stored(`${PERSON}${key}`)) {
          const person = card.slice(PERSON.length);
          const was = out[person];
          out[person] = isRec(was) && isRec(entry) ? { ...entry, ...was, ...(was.revealDm === false || entry.revealDm === false ? { revealDm: false } : {}) } : entry;
        }
      }
      return /** @type {typeof overrides} */ (out);
    },
  };
}
