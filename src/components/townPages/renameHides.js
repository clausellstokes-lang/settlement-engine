/**
 * townPages/renameHides.js: THE HIDES A RENAME CARRIES (TOWN SECOND 7, unit 6; the chair's ruling of 19:24 UTC, amended at 19:41 UTC).
 *
 * A card's hide is kept on the saved row by the card's address, and a power's card, like a quarrel's, takes its address from a name: a
 * rename gives the card a new address. Before the record of a rename is saved, every closed card a rename step re-keyed is closed again
 * under its new address. THIS LEAF says which: the row's hides as they stand at Save, carried over each rename step of the working copy
 * in order (`veilRename.js :: carryVeilAcrossRename`, each step with its own town before and after), and of the carried hides the card
 * addresses closed now and not closed before. The page writes each through the eye's one door and saves the record only after.
 */
import { carryVeilAcrossRename } from '../../domain/display/veilRename.js';
import { closedCardAddresses } from '../editKit/editKitState.js';

export const RENAME_STEP = 'rename-powers';

/**
 * @param {unknown} overrides the row's hides as they stand at Save (`gallery_member_overrides`)
 * @param {unknown} baseTown the town the working copy began from
 * @param {Array<{ change?: { kind?: unknown }, town?: { settlement?: unknown } }>} steps the working copy's steps, oldest first
 * @returns {string[]} the card addresses to close, in order
 */
export function hidesToCarry(overrides, baseTown, steps) {
  let carried = overrides;
  let before = baseTown;
  for (const step of Array.isArray(steps) ? steps : []) {
    const after = step?.town?.settlement ?? before;
    if (step?.change?.kind === RENAME_STEP) carried = carryVeilAcrossRename(carried, before, after);
    before = after;
  }
  if (carried === overrides) return [];
  const was = closedCardAddresses(overrides);
  return [...closedCardAddresses(carried)].filter((a) => !was.has(a));
}
