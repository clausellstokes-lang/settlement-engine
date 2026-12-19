import { useCallback, useMemo, useState } from 'react';
import { CARD_KINDS, readShareVeil, writeShareVeil, clampVeilDeltas, parseVeilAddress } from '../../domain/display/galleryVeil.js';
import { veilCardsOf } from '../../domain/display/unseenCaptureIds.js';
import { readEdits, sameField } from '../../domain/editKit/editEntry.js';
import { partAt } from '../../domain/editKit/partFields.js';
import { saveDossierPart, setDossierEye } from '../../lib/dossierEdits.js';
import { isSaveActive } from '../../lib/saveAccess.js';

/**
 * editKit/editKitState.js: THE STATE BEHIND EditKitContext ON THE MAKER'S OWN PAGE (EDIT KIT 1, units K1 and K2).
 *
 * WHERE A HIDE IS KEPT: where hides are kept today, the row's `gallery_member_overrides`, in the veil's own grammar
 * (`writeShareVeil`), moved ONE EYE AT A TIME by the server's `set_dossier_eye` on the row as it stands (G-P11, EDIT KIT 2; its
 * writing is the same as `overridesAfterEye` below, pinned by the server's case): a part's eye is a CARD ADDRESS (`card:<kind>:<id>`, the veil's grammar and the card's veil id). Closed,
 * the address's last writing hides it, which is what the server reads as a closed card (225, `_closed_cards`). Opened, the
 * card's writing is taken away (a person's eye through its `revealDm`, as the veil writes it), so the part goes back to the
 * share's defaults and nothing the defaults hide is opened with it.
 *
 * WHERE AN EDIT IS READ: the row's `dossier_edits`, each entry read through `readEdit` (domain/editKit/editEntry.js), the one
 * place that knows a stored entry's keys; an edit is found by its part's address and its field, never by a place in a list.
 *
 * NO NEW STORAGE: Edit mode's own on and off lives in this hook's state, so leaving the page leaves it; nothing of an edit or
 * a hide is kept outside the row's own write (G-P9).
 */

/** The last writing of each card address in a row's overrides, read as the server reads it: true where it hides. */
export function closedCardAddresses(overrides) {
  const out = new Set();
  const veil = readShareVeil(overrides);
  for (const d of veil.deltas) {
    const p = parseVeilAddress(d.address);
    if (p && p.type === 'card') { if (d.hidden) out.add(d.address); else out.delete(d.address); }
  }
  // A MEMBER'S ENTRY THAT HIDES THE PERSON IS A HIDE ON EVERY ROW (the chair's ruling of 23:49 UTC on 2026-12-18): on a row the
  // veil never marked, the reader above reads no entry, so the entries are read here; the server enforces them on both
  if (!veil.marked && overrides && typeof overrides === 'object' && !Array.isArray(overrides)) {
    for (const [key, entry] of Object.entries(overrides)) {
      if (entry && typeof entry === 'object' && /** @type {any} */ (entry).revealDm === false) out.add(`card:npc:${key}`);
    }
  }
  return out;
}

/**
 * THE EYES' STATE, FOR "HIDE ALL SECRETS" (U4, EDIT PAGE 1's): the set of every part whose eye is closed on this row.
 * A COUNT OF HIDDEN THINGS COUNTS THINGS THAT ARE THERE (EDIT KIT 3, K6.1 point 4): handed the saved record, the set holds only
 * the parts the record holds; a hide whose thing is gone stays stored on the row (it hides again if the thing returns) and is
 * in no number a page shows. Handed no record, the set is the row's stored hides, as before.
 * @param {unknown} overrides  the row's `gallery_member_overrides`
 * @param {unknown} [record]  the saved record (the settlement)
 * @returns {Set<string>}
 */
export function kitHiddenAddresses(overrides, record) {
  const closed = closedCardAddresses(overrides);
  if (record === undefined) return closed;
  /** @type {Map<string, Set<string>>} */
  const ids = new Map();
  const there = (/** @type {string} */ kind, /** @type {string} */ id) => {
    if (!CARD_KINDS[kind]) return false;
    if (!ids.has(kind)) ids.set(kind, new Set(veilCardsOf(record, kind).map((c) => CARD_KINDS[kind].idOf(c)).filter(Boolean)));
    return /** @type {Set<string>} */ (ids.get(kind)).has(id);
  };
  return new Set([...closed].filter((address) => {
    const p = parseVeilAddress(address);
    return !!p && p.type === 'card' && there(p.kind, String(p.id));
  }));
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

/**
 * A secret's eye written the way the server's `_eye_after` writes it: that one address, last, shown or hidden; and IN THE SAME
 * WRITE the person's entry loses the old switch's true, whatever state is written (the chair's ruling of 22:04 UTC, (d): one
 * eye, one write), so the writing taken away later leaves the eye not written, never shown again by the old true.
 */
export function secretWritten(overrides, address, hidden) {
  const rest = clampVeilDeltas(readShareVeil(overrides).deltas).filter((d) => d.address !== address);
  const out = writeShareVeil(overrides, [...rest, { address, hidden }]);
  const m = SECRET_ADDRESS.exec(String(address));
  const entry = m ? out[m[1]] : null;
  if (entry && typeof entry === 'object' && /** @type {any} */ (entry).revealDm === true) {
    const { revealDm: _gone, ...left } = /** @type {Record<string, unknown>} */ (entry);
    if (Object.keys(left).length) out[m[1]] = left; else delete out[m[1]];
  }
  return out;
}

/**
 * THE WAY A SAVED ROW IS SHARED, from the row's own fields (the chair's ruling of 20:48 UTC, point 3 (c)): 'public' where
 * `is_public` is true and `public_slug` stands; else 'private' where `unlisted_slug` stands; else 'none'. FOR THE MERGER: this
 * becomes the Sharing form's own `wayOf` (MakerSharing.jsx on the page's lane), with a case that the two agree over a table.
 * @param {any} save @returns {'public'|'private'|'none'}
 */
export function sharingWayOf(save) {
  if (save?.is_public === true && save?.public_slug) return 'public';
  if (save?.unlisted_slug) return 'private';
  return 'none';
}

/**
 * "Hide all secrets" as the row holds it: true for Yes (secrets withheld), false for No, null where it is not known.
 * @param {any} save @returns {boolean|null}
 */
export function secretsSwitchOf(save) {
  return typeof save?.gallery_share_dm === 'boolean' ? !save.gallery_share_dm : null;
}

const SECRET_ADDRESS = /^field:npc:(.+):secret$/;
/** Whether an address is a secret's own eye (`field:npc:<key>:secret`). @param {unknown} address */
export const isSecretAddress = (address) => typeof address === 'string' && SECRET_ADDRESS.test(address);

/**
 * WHAT A SECRET'S OWN EYE DRAWS (the chair's ruling of 20:48 UTC, point 3): THE CARD'S EYE WINS (its person's card closed: closed
 * and inert); A PRIVATE LINK SHOWS NO SECRET (closed and inert, its writing untouched); else its own last writing (shown: open;
 * hidden: closed); else the switch (Yes: closed; No: open; not known: closed, never open on a guess).
 * @param {{ overrides: unknown, address: string, hideAll: boolean|null|undefined, way: string }} p
 * @returns {{ closed: boolean, inert: boolean, why: 'card'|'private'|null }}
 */
export function secretEyeState({ overrides, address, hideAll, way }) {
  const m = SECRET_ADDRESS.exec(String(address));
  if (m && closedCardAddresses(overrides).has(`card:npc:${m[1]}`)) return { closed: true, inert: true, why: 'card' };
  if (way === 'private') return { closed: true, inert: true, why: 'private' };
  /** @type {boolean|undefined} */
  let own;
  for (const d of readShareVeil(overrides).deltas) if (d.address === address) own = !!d.hidden;
  if (own !== undefined) return { closed: own, inert: false, why: null };
  // THE PAGE READS A SECRET'S EYE AS THE SERVER DOES (the chair's ruling of 22:04 UTC, (d)): no writing at the secret's own
  // address, and the person's entry holding the old switch's true: the eye written shown
  const entry = m && overrides && typeof overrides === 'object' ? /** @type {any} */ (overrides)[m[1]] : null;
  if (entry && typeof entry === 'object' && entry.revealDm === true) return { closed: false, inert: false, why: null };
  return { closed: hideAll !== false, inert: false, why: null };
}

/**
 * WHO THE KIT IS ON FOR: the signed-in maker of this saved row, on a town the plan has not locked (its access state active;
 * the server's writes refuse a locked town as every other write does, and Edit mode's door stays shut on it).
 * @param {{ saveId: unknown, entry: unknown, authId: unknown, libraryOwnerId: unknown }} p @returns {boolean}
 */
export function editKitOwnerOf({ saveId, entry, authId, libraryOwnerId }) {
  return saveId != null && entry != null && authId != null && libraryOwnerId != null
    && String(authId) === String(libraryOwnerId) && isSaveActive(entry);
}

/**
 * @param {{ owner: boolean, saveId: string|null, overrides: unknown, edits: unknown, record?: unknown,
 *   updateSavedSettlement?: (id: string, partial: object) => void, setEye?: typeof setDossierEye,
 *   saveEdits?: typeof saveDossierPart, write?: unknown }} props
 *   `write` is no longer read: the eye's one writer is the server's function (`setEye`), G-P11.
 *   `record`: the saved record, in which a part is found by its address (an edit whose part is not in it is drawn nowhere).
 */
export function useEditKitState({ owner: ownerNow, signedIn = true, onSignIn, sharing = null, saveId, overrides, edits, record = null,
  updateSavedSettlement, setEye = setDossierEye, saveEdits = saveDossierPart }) {
  // THE SIGNED-OUT MAKER (the chair's word of 20:22 UTC): the maker of this page whose account signs out under it stays its
  // maker to the kit, so the page and every word typed stand; a press that would write opens the sign-in pop-up instead and
  // makes no call. Another account signed in is no maker.
  const [makerOf, setMakerOf] = useState(/** @type {string|null} */ (ownerNow && saveId != null ? String(saveId) : null));
  if (ownerNow && saveId != null && makerOf !== String(saveId)) setMakerOf(String(saveId));
  const owner = !!ownerNow || (!signedIn && saveId != null && makerOf === String(saveId));
  // Edit mode's on and off belongs to one page and one viewer: a new page, or the maker no longer the viewer, finds it off
  const key = `${saveId ?? ''}|${owner ? 1 : 0}`;
  const [mode, setMode] = useState({ key, on: false });
  const editing = mode.key === key && mode.on;
  // an eye pressed shows at once, held over the row it was pressed on; the row as the store holds it wins once it changes
  const [held, setHeld] = useState(/** @type {{ base: unknown, value: object } | null} */ (null));
  // an eye whose write failed: its part and the act that failed; it leaves at the next press of any of the kit's marks
  const [failed, setFailed] = useState(/** @type {{ address: string, act: 'hide'|'show' } | null} */ (null));
  // THE EDITING PAGE (K5): the address of the part open on it, on this page and for this viewer alone
  const [open, setOpen] = useState(/** @type {{ key: string, address: string } | null} */ (null));
  const openAddress = open && open.key === key ? open.address : null;
  const shown = held && held.base === overrides ? held.value : overrides;
  const closed = useMemo(() => closedCardAddresses(shown), [shown]);
  const list = useMemo(() => readEdits(edits), [edits]);
  const parts = useCallback((/** @type {string} */ address) => partAt(record, address) !== null, [record]);

  const toggleHide = useCallback(async (address) => {
    setFailed(null);
    if (!owner || !saveId || !parseVeilAddress(address)) return;
    const secret = isSecretAddress(address) ? secretEyeState({ overrides: shown, address, hideAll: sharing?.hideAll, way: sharing?.way }) : null;
    if (secret?.inert) return; // a private link, or a closed card: nothing to ask
    if (!signedIn) { onSignIn?.(); return; }
    const act = secret ? (secret.closed ? 'show' : 'hide') : (closedCardAddresses(shown).has(address) ? 'show' : 'hide');
    // THE EYE'S ONE DOOR (G-P11): shown at once, then the server moves that one eye on the row as it stands, asked for the
    // state wanted (never a toggle); the row's hides are taken from its answer, never from this page's memory
    setHeld({ base: overrides, value: secret ? secretWritten(shown, address, act === 'hide') : overridesAfterEye(shown, address) });
    try {
      const answer = await setEye(saveId, address, act === 'hide');
      setHeld({ base: overrides, value: /** @type {object} */ (answer) });
      updateSavedSettlement?.(saveId, { gallery_member_overrides: answer });
    } catch {
      setHeld(null);
      setFailed({ address, act });
    }
  }, [owner, signedIn, onSignIn, sharing, saveId, shown, overrides, setEye, updateSavedSettlement]);

  // SAVE'S ONE DOOR (G-P11): one part's entries through the server's function alone; the row's whole list it returns is laid
  // into the store, never the page's own memory. A failure is thrown to the page, which keeps every word.
  const savePart = useCallback(async (address, entries) => {
    if (!owner || !saveId || typeof address !== 'string') throw new Error('not the maker');
    // signed out: the site's own sign-in pop-up, no call; the page keeps its words (resolves to null, not a refusal)
    if (!signedIn) { onSignIn?.(); return null; }
    const list = await saveEdits(saveId, address, entries);
    updateSavedSettlement?.(saveId, { dossier_edits: list });
    return list;
  }, [owner, signedIn, onSignIn, saveId, saveEdits, updateSavedSettlement]);

  return useMemo(() => ({
    owner: !!owner,
    editing: !!owner && editing,
    isHidden: (address) => closed.has(address),
    hasPart: parts,
    editOf: (part, field) => list.find((e) => e.part === part && sameField(e.field, field)) || null,
    isEdited: (part) => list.some((e) => e.part === part),
    secretEye: (address) => secretEyeState({ overrides: shown, address, hideAll: sharing?.hideAll, way: sharing?.way }),
    failedEye: (address) => (failed && failed.address === address ? failed.act : null),
    toggleHide,
    record: owner ? record : null,
    openAddress: owner && editing ? openAddress : null,
    openPart: (address) => { setFailed(null); if (owner && typeof address === 'string' && parts(address)) setOpen({ key, address }); },
    closePart: () => setOpen(null),
    savePart,
    toggleEditing: () => { setFailed(null); setOpen(null); setMode((m) => ({ key, on: !(m.key === key && m.on) })); },
  }), [owner, editing, key, closed, parts, list, failed, toggleHide, record, openAddress, savePart, shown, sharing]);
}
