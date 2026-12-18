import { useCallback, useMemo, useState } from 'react';
import { readShareVeil, writeShareVeil, clampVeilDeltas, parseVeilAddress } from '../../domain/display/galleryVeil.js';
import { updateGalleryMetadata } from '../../lib/gallery.js';

/**
 * editKit/editKitState.js: THE STATE BEHIND EditKitContext ON THE MAKER'S OWN PAGE (EDIT KIT 1, units K1 and K2).
 *
 * WHERE A HIDE IS KEPT: where hides are kept today, the row's `gallery_member_overrides`, through the veil's own writer
 * (`writeShareVeil`): a part's eye is a CARD ADDRESS (`card:<kind>:<id>`, the veil's grammar and the card's veil id). Closed,
 * the address's last writing hides it, which is what the server reads as a closed card (225, `_closed_cards`). Opened, the
 * card's writing is taken away (a person's eye through its `revealDm`, as the veil writes it), so the part goes back to the
 * share's defaults and nothing the defaults hide is opened with it.
 *
 * NO NEW STORAGE: Edit mode's own on and off lives in this hook's state, so leaving the page leaves it; nothing of an edit or
 * a hide is kept outside the row's own write (G-P9).
 */

/** The last writing of each card address in a row's overrides, read as the server reads it: true where it hides. */
export function closedCardAddresses(overrides) {
  const out = new Set();
  for (const d of readShareVeil(overrides).deltas) {
    const p = parseVeilAddress(d.address);
    if (p && p.type === 'card') { if (d.hidden) out.add(d.address); else out.delete(d.address); }
  }
  return out;
}

/**
 * THE EYES' STATE, FOR "HIDE ALL SECRETS" (U4, EDIT PAGE 1's): the set of every part whose eye is closed on this row.
 * @param {unknown} overrides  the row's `gallery_member_overrides`
 * @returns {Set<string>}
 */
export function kitHiddenAddresses(overrides) {
  return closedCardAddresses(overrides);
}

/**
 * The overrides after one eye is pressed: closed, the card address is written hidden; opened, its writing is taken away.
 * @param {unknown} overrides @param {string} address @returns {object}
 */
export function overridesAfterEye(overrides, address) {
  const veil = readShareVeil(overrides);
  const closed = closedCardAddresses(overrides).has(address);
  const rest = clampVeilDeltas(veil.deltas).filter((d) => d.address !== address);
  const p = parseVeilAddress(address);
  const next = closed
    ? (p && p.kind === 'npc' ? [...rest, { address, hidden: false }] : rest)
    : [...rest, { address, hidden: true }];
  return writeShareVeil(overrides, next);
}

const samePath = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => String(x) === String(b[i]));
const under = (path, prefix) => Array.isArray(path) && Array.isArray(prefix) && prefix.length <= path.length
  && prefix.every((x, i) => String(x) === String(path[i]));

/**
 * @param {{ owner: boolean, saveId: string|null, overrides: unknown, edits: unknown,
 *   updateSavedSettlement?: (id: string, partial: object) => void, write?: typeof updateGalleryMetadata }} props
 */
export function useEditKitState({ owner, saveId, overrides, edits, updateSavedSettlement, write = updateGalleryMetadata }) {
  // Edit mode's on and off belongs to one page and one viewer: a new page, or the maker no longer the viewer, finds it off
  const key = `${saveId ?? ''}|${owner ? 1 : 0}`;
  const [mode, setMode] = useState({ key, on: false });
  const editing = mode.key === key && mode.on;
  // an eye pressed shows at once, held over the row it was pressed on; the row as the store holds it wins once it changes
  const [held, setHeld] = useState(/** @type {{ base: unknown, value: object } | null} */ (null));
  const shown = held && held.base === overrides ? held.value : overrides;
  const closed = useMemo(() => closedCardAddresses(shown), [shown]);
  const list = useMemo(() => (Array.isArray(edits) ? edits.filter((e) => e && Array.isArray(e.path)) : []), [edits]);

  const toggleHide = useCallback(async (address) => {
    if (!owner || !saveId || !parseVeilAddress(address)) return;
    const next = overridesAfterEye(shown, address);
    setHeld({ base: overrides, value: next });
    try {
      await write(saveId, { memberOverrides: next });
      updateSavedSettlement?.(saveId, { gallery_member_overrides: next });
    } catch {
      setHeld(null);
    }
  }, [owner, saveId, shown, overrides, write, updateSavedSettlement]);

  return useMemo(() => ({
    owner: !!owner,
    editing: !!owner && editing,
    isHidden: (address) => closed.has(address),
    editOf: (path) => list.find((e) => samePath(e.path, path)) || null,
    isEdited: (path) => list.some((e) => under(e.path, path)),
    toggleHide,
    openPart: () => {},
    toggleEditing: () => setMode((m) => ({ key, on: !(m.key === key && m.on) })),
  }), [owner, editing, key, closed, list, toggleHide]);
}
