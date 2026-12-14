/**
 * underDevelopmentOperations.js: WHICH DOOR AN OPERATION IS OF, said once, beside the doors' own record
 * (lib/underDevelopment.js). The nineteenth chair's ruling N-122 point 5 (b), built by PLAIN LAST 1 (2026-12-14):
 * WHILE A DOOR IS SHUT ITS OPERATIONS DO NOT PRINT IN THE COMPENDIUM, on the Operations tab, in the A to Z, in the
 * Compendium's search and in the counts that name them; THEY COME BACK WITH THE DOOR, by the one record the doors
 * read. Nothing here opens or shuts a door: `doorClosed` is the one question.
 *
 * The 80 names are PLAIN REST 3's count (its STATE, unit 4): every operation of the Compendium that acts only behind a
 * shut door. An operation not named here is of no door and always prints.
 *
 * A leaf but for the doors' record (itself a leaf): any page may read it.
 */
import { DOOR, doorClosed } from './underDevelopment.js';

/** @type {Readonly<Record<string, readonly string[]>>} each door's operations, by their `opType` */
export const DOOR_OPERATIONS = Object.freeze({
  // The Realm: its map, the world pulse, the living world, the campaign's region and its queue.
  [DOOR.REALM]: Object.freeze([
    'charterUserRoute', 'instantWorld', 'rebuildCampaignRegionalGraph', 'injectCampaignStressor',
    'resolveCampaignStressor', 'undoCampaignStressorBridge', 'applyQueuedRegionalImpact', 'resolveRegionalImpact',
    'canonizeCampaignWorld', 'canonizeCampaignWorldSpatial', 'updateCampaignSimulationRules', 'advanceCampaignWorld',
    'catchUpCampaignWorld', 'resolveIntervalMajors', 'applyWorldPulseProposal', 'recordPartyImpact',
    'recordCanonRelationshipRipple', 'reverseCanonRelationshipRipple', 'dismissWorldPulseProposal', 'stageRealmVerb',
    'undoLastPulse', 'assignNpc', 'killNpc', 'pardonNpc', 'undoLastNpcVerb', 'setRealmMagicChoice', 'setInstantKnobPin',
    'setAdvanceAutoResolve', 'saveCampaignMap', 'clearCampaignMap', 'appendCampaignChronicle', 'markCampaignLettersRead',
    'importTableEvents', 'queueSettlementEvent', 'cancelQueuedEvent', 'updateQueuedEvent', 'setRegionalChannelStatus',
    'setCampaignRegionalGraph', 'setRegionalImpactStatus', 'addPlacement', 'removePlacementLocal', 'updatePlacement',
    'clearAllPlacementsLocal', 'applyAutoplacement', 'addLabel', 'updateLabel', 'deleteLabel', 'addMarker',
    'updateMarker', 'deleteMarker', 'addForest', 'updateForest', 'deleteForest', 'setMapSnapshot', 'setMapBackdrop',
    'clearMapBackdrop', 'bumpGeometryVersion', 'replaceMapState', 'resetMapState', 'pushMapUndo', 'mapUndo', 'mapRedo',
    'clearNeighbour', 'undoLastProposalApply',
  ]),
  // Custom content: its editor, its cloud copies, its corpus and its bindings to a campaign.
  [DOOR.CUSTOM_CONTENT]: Object.freeze([
    'applyCustomContentCommand', 'applyReviewedSupplyChainCommand', 'importCustomContentArchive',
    'loadCustomContentFromCloud', 'migrateLocalCustomContentToCloud', 'applyCampaignContentBindingMigration',
    'listCustomContentRevisions', 'loadArchivedCustomContent', 'loadCustomContentEnvironments',
    'rollbackCustomContentEnvironment', 'pinLegacyCampaignContentBindings', 'clearCloudCustomContent',
    'stageCorpusCandidates', 'reviewCorpusCandidate', 'removeCorpusCandidate',
  ]),
  // Shared maps: a map taken from the Gallery.
  [DOOR.SHARE_MAPS]: Object.freeze(['importGalleryMapWithCampaign']),
});

/** @type {ReadonlyMap<string, string>} an operation's door */
const DOOR_OF = new Map(Object.entries(DOOR_OPERATIONS).flatMap(([door, ops]) => ops.map((op) => [op, door])));

/**
 * Does this operation print? Yes where it is of no door, or its door is open.
 * @param {string} opType
 * @returns {boolean}
 */
export function operationShown(opType) {
  const door = DOOR_OF.get(opType);
  return !door || !doorClosed(door);
}

/**
 * The operations that print, in their order.
 * @template {{ opType: string }} T
 * @param {readonly T[]} entries
 * @returns {T[]}
 */
export function shownOperations(entries) {
  return entries.filter((o) => operationShown(o.opType));
}
