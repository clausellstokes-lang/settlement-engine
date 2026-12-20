/**
 * townPages/renameHides.js: THE HIDES A RENAME CARRIES (TOWN SECOND 7, unit 6; the chair's ruling of 19:24 UTC, amended at 19:41 UTC).
 *
 * A card's hide is kept on the saved row by the card's address, and a power's card, like a quarrel's, takes its address from a name: a
 * rename gives the card a new address. Before the record of a rename is saved, every closed card a rename step re-keyed is closed again
 * under its new address. THIS LEAF says which: the row's hides as they stand at Save, carried over each rename step of the working copy
 * in order (`veilRename.js :: carryVeilAcrossRename`, each step with its own town before and after), and of the carried hides the card
 * addresses closed now and not closed before. The page writes each through the eye's one door and saves the record only after.
 */
import { carryVeilAcrossRename, veilKeysMovedBy } from '../../domain/display/veilRename.js';
import { parseVeilAddress, readShareVeil } from '../../domain/display/galleryVeil.js';
import { slugifyEntity } from '../../domain/dossier/entityLinks.js';
import { factionIdFromName } from '../../lib/entities.js';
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

/** A name's written forms in an id: the power's own id, its snake form and its slug. @param {string} name @returns {string[]} */
const idFormsOf = (name) => {
  const id = factionIdFromName(name) || '';
  return [...new Set([id, id.slice('faction.'.length), slugifyEntity(name)].filter((f) => f && f !== 'unknown'))];
};
/** @param {string} text @param {string} form */
const holdsForm = (text, form) => new RegExp(`(^|[^a-z0-9])${form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`, 'i').test(text);

/**
 * A HIDE A RENAME WOULD LEAVE BEHIND (the chair's ruling of 20:55 UTC, by message): of the row's hides (each address with `hidden`
 * true; a shown exception falls back to the default, which hides more, and is passed), one whose address names the old id of a power
 * being renamed, as a card's own id or inside a compound one (any card a rename re-keys; or the old name's written forms in the
 * address), and which the carry does not rewrite through the eye's one door (a card address whose card the rename re-keys). Answers the
 * first such power's name, or null.
 * @param {unknown} overrides the row's hides as they stand @param {unknown} before the town before the renames
 * @param {unknown} after the town the renames would leave @param {Array<[string, string]>} renames
 * @returns {string | null}
 */
export function hideLeftBehind(overrides, before, after, renames) {
  const moved = veilKeysMovedBy(before, after);
  /** @type {string[]} */
  const hidden = readShareVeil(overrides).deltas.filter((d) => d.hidden === true).map((d) => d.address);
  if (!readShareVeil(overrides).marked && overrides && typeof overrides === 'object' && !Array.isArray(overrides)) {
    for (const [key, entry] of Object.entries(overrides)) if (entry === true || (entry && typeof entry === 'object' && /** @type {any} */ (entry).hidden === true)) hidden.push(key);
  }
  for (const [from] of renames) {
    const forms = idFormsOf(from);
    for (const address of hidden) {
      const p = parseVeilAddress(address);
      const key = p && (p.type === 'card' || p.type === 'field') ? `${p.kind}\u0000${p.id}` : null;
      const names = (key && moved.has(key)) || forms.some((f) => holdsForm(address, f));
      if (!names) continue;
      if (p && p.type === 'card' && key && moved.has(key)) continue; // the carry closes it again under its new address
      return from;
    }
  }
  return null;
}
