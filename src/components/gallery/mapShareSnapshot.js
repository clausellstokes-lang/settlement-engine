/**
 * mapShareSnapshot.js — THE LIVING-WORLD SNAPSHOT A MAP SHARE PUBLISHES.
 *
 * The share editor (`MapShareEditor.jsx :: buildShareOpts`) builds the snapshot it hands to `shareMap` /
 * `updateMapGalleryMetadata` with this one call, so what a share publishes is a function of its inputs alone and
 * can be read without mounting the editor. The realm layer is the allowlist-only, covert-off
 * `serializeWorldSnapshotPublic`, gated per section by the owner's toggles. A share is read by a players' audience,
 * so its chronicle is read as the player export's is: through the players' feed over the campaign's member records
 * (`domain/display/playersChronicleAtRest.js`, the one function both call).
 *
 * @enforced-by tests/security/mapShareFeedAtRest.test.jsx
 */
import { serializeWorldSnapshotPublic } from '../../domain/display/worldSnapshotPublic.js';
import { playersChronicleAtRest } from '../../domain/display/playersChronicleAtRest.js';

/**
 * @param {any} worldState  the campaign's live worldState
 * @param {any} regionalGraph  the campaign's live regional graph
 * @param {Array<any>} members  the campaign's member saves, each with the owner's record (`{ name, tier, settlement }`)
 * @param {{ worldClock?: boolean, chronicle?: boolean, pantheon?: boolean, warNetwork?: boolean, dashboard?: boolean }} sections
 * @returns {Record<string, any>}
 */
export function mapShareWorldSnapshot(worldState, regionalGraph, members, sections) {
  const list = Array.isArray(members) ? members : [];
  return playersChronicleAtRest(serializeWorldSnapshotPublic(worldState, regionalGraph, list, sections), list);
}
