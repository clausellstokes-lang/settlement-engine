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
 * THE WORLD AS THE MAKER'S BOXES LEAVE IT, for the summary of the realm (NEW WORDS 3, the second pass's row 160): the summary is the
 * State of the realm's, so none is made while that is unticked (null); its faiths stand only while "Pantheon" is ticked, its wars
 * only while "War and network" is. The share form makes the stored summary from this, and the snapshot its own lines.
 * @param {any} worldState @param {any} regionalGraph
 * @param {{ pantheon?: boolean, warNetwork?: boolean, dashboard?: boolean }} sections
 * @returns {{ worldState: any, regionalGraph: any } | null}
 */
export function tickedWorld(worldState, regionalGraph, sections) {
  if (!sections?.dashboard) return null;
  const ws = worldState && typeof worldState === 'object' ? worldState : {};
  if (sections.warNetwork) return { worldState: sections.pantheon ? ws : { ...ws, pantheon: {} }, regionalGraph };
  return { worldState: { simulationRules: ws.simulationRules, pantheon: sections.pantheon ? ws.pantheon : {} }, regionalGraph: null };
}

/**
 * @param {any} worldState  the campaign's live worldState
 * @param {any} regionalGraph  the campaign's live regional graph
 * @param {Array<any>} members  the campaign's member saves, each with the owner's record (`{ name, tier, settlement }`)
 * @param {{ worldClock?: boolean, chronicle?: boolean, pantheon?: boolean, warNetwork?: boolean, dashboard?: boolean }} sections
 * @returns {Record<string, any>}
 */
export function mapShareWorldSnapshot(worldState, regionalGraph, members, sections) {
  const list = Array.isArray(members) ? members : [];
  const snapshot = serializeWorldSnapshotPublic(worldState, regionalGraph, list, sections);
  // the State of the realm's own lines of the realm's wars and faiths follow the boxes as the stored summary does
  const ticked = tickedWorld(worldState, regionalGraph, sections);
  if (ticked) {
    snapshot.dashboard = serializeWorldSnapshotPublic(ticked.worldState, ticked.regionalGraph, list, { dashboard: true }).dashboard;
  }
  return playersChronicleAtRest(snapshot, list);
}
