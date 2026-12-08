/**
 * tests/helpers/dmEditedRecords.js — RECORDS AN OWNER HAS EDITED, AS THE STORE EDITS THEM (FIGURES unit 7).
 *
 * Births of the six sizes, each under one forced stress of the faces table (`data/stressPowerFaces.js`), then the owner's
 * edits as the store makes them: every power but the ruler renamed (`applyFactionRenameToSettlement` with `storeKind`, as
 * `store/settlementRenameHelpers.js` passes it); a power added in the draft (`ADD_FACTION`), given a share and renamed; the
 * ruler renamed. Read by the figures pins of the players' rows and of the face a power prints on a share.
 */
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { STRESS_POWER_FACES } from '../../src/data/stressPowerFaces.js';
import { applyEvent } from '../../src/domain/events/applyEvent.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';
import { renormalizeFactionPower } from '../../src/generators/power/renormalizeFactionPower.js';

export const EDIT_TIERS = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
/** The stresses the faces table knows, in its own order. */
export const FACE_STRESSES = Object.freeze([...new Set(STRESS_POWER_FACES.map((r) => r.stress))]);

/** @param {any} rec @returns {any[]} */
const powersOf = (rec) => (Array.isArray(rec?.powerStructure?.factions) ? rec.powerStructure.factions : []);

/**
 * The owner's edits on one record (a copy; the record handed in is not changed): every power but the ruler renamed, a power
 * added in the draft, given a share and renamed, the ruler renamed.
 * @param {any} s @param {string} seed @returns {any}
 */
export function editedAsTheOwnerEdits(s, seed) {
  const added = applyEvent({ settlement: structuredClone(s), systemState: deriveSystemState(s), now: '2026-06-01T00:00:00.000Z',
    event: { id: `evt-${seed}-add`, type: 'ADD_FACTION', targetId: 'faction.Added_Power', payload: {}, description: '' } }).nextSettlement;
  const row = powersOf(added).find((f) => f?.faction === 'Added Power');
  if (row) {
    row.power = 10;
    added.powerStructure.factions = renormalizeFactionPower(powersOf(added));
  }
  const born = powersOf(added).filter((f) => f && typeof f.faction === 'string' && f.faction !== 'Added Power');
  born.filter((f) => f.isGoverning !== true).forEach((f, i) => applyFactionRenameToSettlement(added, f.faction, `The Renamed Power ${i + 1}`, { storeKind: true }));
  if (row) applyFactionRenameToSettlement(added, 'Added Power', 'The Added Power', { storeKind: true });
  const ruler = born.find((f) => f.isGoverning === true);
  if (ruler) applyFactionRenameToSettlement(added, ruler.faction, 'The Renamed Seat', { storeKind: true });
  return added;
}

/**
 * The corpus: for each size and each stress of the faces table, the birth (`seed`, `s`) and the same record as its owner
 * edits it (`edited`).
 * @param {{ prefix?: string, tiers?: readonly string[], stresses?: readonly string[] }} [opts]
 * @returns {Array<{ seed: string, tier: string, stress: string, s: any, edited: any }>}
 */
export function dmEditedRecords({ prefix = 'figures-edited', tiers = EDIT_TIERS, stresses = FACE_STRESSES } = {}) {
  return tiers.flatMap((tier) => stresses.map((stress) => {
    const seed = `${prefix}-${tier}-${stress}`;
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, selectedStresses: [stress], selectedStressesRandom: false }), null, { seed, customContent: {} });
    return { seed, tier, stress, s, edited: editedAsTheOwnerEdits(s, seed) };
  }));
}
