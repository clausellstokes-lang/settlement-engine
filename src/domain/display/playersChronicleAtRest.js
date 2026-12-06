/**
 * domain/display/playersChronicleAtRest.js — A REALM SNAPSHOT'S CHRONICLE AS A FILE MADE FOR PLAYERS READS IT.
 *
 * The realm snapshot (`worldSnapshotPublic.js :: serializeWorldSnapshotPublic`) carries the realm's chronicle: each
 * tick's headlines. Wherever a players' audience reads that snapshot (the player export, `lib/worldExport.js`; the
 * living world a map share publishes, `components/gallery/mapShareSnapshot.js`) the headlines are read as the Player
 * Book reads the realm feed: through `playersFeedAtRest.js`, over the campaign's member records (the owner's, as the
 * caller is handed them). This is the one function both call. The owner's faces never call it, and the serializer
 * itself never does (the owner's export reads it too).
 *
 * @enforced-by tests/security/playerExportFeedAtRest.test.js
 * @enforced-by tests/security/mapShareFeedAtRest.test.jsx
 */
import { playersFeedAtRest } from './playersFeedAtRest.js';

/** @typedef {Record<string, unknown>} Rec */

/** @param {unknown} v @returns {v is Rec} */
const isObject = (v) => v != null && typeof v === 'object';

/**
 * The snapshot with its chronicle's headlines read through the players' feed; a snapshot without a chronicle is
 * returned as it is. The snapshot handed in is not mutated.
 * @param {Rec} snapshot  a realm snapshot
 * @param {ReadonlyArray<unknown>} members  the campaign's member saves (`{ id, settlement }`), or bare settlements
 * @returns {Rec}
 */
export function playersChronicleAtRest(snapshot, members) {
  if (!snapshot || !Array.isArray(snapshot.chronicle)) return snapshot;
  const records = members.map((member) => ({
    id: isObject(member) ? member.id : undefined,
    settlement: isObject(member) && isObject(member.settlement) ? member.settlement : member,
  }));
  return {
    ...snapshot,
    chronicle: snapshot.chronicle.map((slot) => {
      const tick = /** @type {Rec} */ (slot);
      return { ...tick, headlines: playersFeedAtRest(Array.isArray(tick.headlines) ? /** @type {Rec[]} */ (tick.headlines) : [], records) };
    }),
  };
}
