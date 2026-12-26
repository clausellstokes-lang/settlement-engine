import { useCallback, useMemo, useState } from 'react'; import { eyeCode, partCode, sendReason } from '../../lib/usageReasons.js'; import { usedTool, endedAction } from '../../lib/usage.js';
import { liftedRumorIdsOf, RUMOR_ADDRESS_PREFIX } from '../../domain/display/rumorLift.js';
import { CARD_KINDS, defaultVeilFor, resolveVeil, readShareVeil, writeShareVeil, clampVeilDeltas, parseVeilAddress, VEIL_OVERRIDE_KEY } from '../../domain/display/galleryVeil.js';
import { galleryMemberKey } from '../../domain/display/publicSafe.js';
import { servedCardIdSetsOf, veilCardsOf } from '../../domain/display/unseenCaptureIds.js';
import { readEdits, sameField } from '../../domain/editKit/editEntry.js';
import { partAt, partKindOf } from '../../domain/editKit/partFields.js';
import { withOwnWords } from '../../domain/editKit/ownWords.js';
import { typedParts } from '../../domain/editKit/typedByMaker.js';
import { editsOverEnhanced, enhancedTextAt } from '../../domain/enhancement/enhancedRecord.js';
import { isTextEye, textEyeStands } from '../../domain/editKit/textEyes.js';
import { saveDossierPart, setDossierEye, writeSwitchToRow } from '../../lib/dossierEdits.js';
import { isSaveActive } from '../../lib/saveAccess.js';
import { partEntriesOf } from '../../store/lastChange.js';
import { writtenOnce } from './writtenOnce.js';
import { tellBroken } from '../../lib/brokenDossier.js';

/** The entries of one part as they are saved from the enhanced view: the maker's earlier words there, which its texts took the place of, stay under "Simulated" but where the same field is written anew. */
const withKept = (/** @type {string} */ address, /** @type {any} */ entries, /** @type {unknown} */ edits, /** @type {any} */ enhancement) => {
  if (!enhancement || !Array.isArray(entries)) return entries;
  const over = editsOverEnhanced(edits, enhancement);
  const hidden = (Array.isArray(edits) ? edits : []).filter((e) => e?.part === address && !over.includes(e));
  return [...hidden.filter((h) => !entries.some((e) => sameField(e.field, h.field))), ...entries];
};

/** @param {unknown} record */
const seedOf = (record) => /** @type {{ _seed?: unknown } | null | undefined} */ (record)?._seed;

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

/** The last writing of each card's address and of each single text's (QUILLS 1, (f)) in a row's overrides, read as the server reads it: true where it hides. */
export function closedCardAddresses(overrides) {
  const out = new Set();
  const veil = readShareVeil(overrides);
  for (const d of veil.deltas) {
    const p = parseVeilAddress(d.address);
    if (p && (p.type === 'card' || isTextEye(d.address))) { if (d.hidden) out.add(d.address); else out.delete(d.address); }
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
    if (isTextEye(address)) return textEyeStands(record, address);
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
    ? (p && 'kind' in p && p.kind === 'npc' ? [...rest, { address, hidden: false }] : rest)
    : [...rest, { address, hidden: true }];
  return writeShareVeil(overrides, next);
}

/**
 * EVERY ADDRESS A CARD'S EYE WRITES (RENAME 2, label S4, its second part): the card's own address, then the address of every id the
 * cards of that true id are drawn under for visitors on this record, so the eye holds under every id the card is shown by. Any other
 * address, or no record, is the address alone. @param {string} address @param {unknown} record @returns {string[]}
 */
export function cardEyeAddresses(address, record) {
  const p = parseVeilAddress(address);
  if (!p || p.type !== 'card' || record == null) return [address];
  const drawn = servedCardIdSetsOf(record).get(`${p.kind}:${p.id}`);
  return [address, ...[...(drawn ?? [])].sort().map((id) => `card:${p.kind}:${id}`).filter((a) => a !== address)];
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

/** @param {unknown} v @returns {v is Record<string, any>} */
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** The keys of every person the record holds that has a secret. @param {unknown} record @returns {string[]} */
function secretKeysOf(record) {
  const npcs = isObj(record) && Array.isArray(record.npcs) ? record.npcs : [];
  return npcs.filter((n) => isObj(n) && n.secret != null && n.secret !== '').map((n) => galleryMemberKey(n));
}

/** Whether any secret's own eye of the record reads open (as `secretEyeState` reads it, the eyes following the stored switch). */
function anySecretOpen(/** @type {unknown} */ overrides, /** @type {unknown} */ record, /** @type {boolean|null} */ hideAll, /** @type {string} */ way) {
  return secretKeysOf(record).some((k) => !secretEyeState({ overrides, address: `field:npc:${k}:secret`, hideAll, way }).closed);
}

/**
 * THE SWITCH AS DRAWN (EDIT KIT 3, the chair's ruling of 01:13 UTC on 2026-12-19): what "Hide all secrets" draws as chosen. On
 * the listed way: Yes exactly where the stored switch is Yes and no secret's own eye of the record reads open; No otherwise; not
 * known (null) where the stored switch is not known, never drawn on a guess. On a private link: Yes. With no share: the stored
 * switch alone. The eyes keep reading the stored switch (`secretsSwitchOf`), never what the form draws.
 * @param {{ save: any, overrides: unknown, record: unknown, way: string }} p @returns {boolean|null}
 */
export function switchDrawn({ save, overrides, record, way }) {
  const stored = secretsSwitchOf(save);
  if (way === 'private') return true;
  if (way !== 'public') return stored;
  if (stored === null) return null;
  if (stored === false) return false;
  // R (the owner's words of 2026-12-21): while any rumour is shown, the switch draws No, so Yes can be pressed
  return !anySecretOpen(overrides, record, stored, 'public') && !liftedRumorIdsOf(overrides).size;
}

/**
 * THE OVERRIDES AFTER A PRESS OF THE SWITCH (the same ruling, as changed at 01:41 UTC): Yes takes out every secret's own
 * writing that reads shown, and every entry's old true; every hide stays, a secret's own included. No takes out only the
 * secrets' own writings that read hidden; every shown writing and every old true stay until the next update. Nothing else of
 * the overrides changes; a row that holds nothing to take out comes back as it was (unmarked where it was unmarked). The form writes the switch and these overrides in one update of the row.
 * @param {unknown} overrides @param {boolean} hideAll @returns {unknown}
 */
export function overridesAfterSwitch(overrides, hideAll) {
  if (!isObj(overrides)) return overrides;
  const veil = readShareVeil(overrides);
  // HIDING ACTS AT ONCE, SHOWING WAITS FOR THE UPDATE (the chair's ruling of 01:41 UTC): Yes takes the shown writings and the old
  // trues out; No takes out only the hidden writings, so nothing leaves readers' pages before the next update
  // R (the owner's words of 2026-12-21, "Rumors should be hidden all at once with hide all secrets"): Yes also takes out every
  // rumour's writing that reads shown; No shows no rumour
  const goes = (/** @type {{ address: string, hidden: boolean }} */ d) => (isSecretAddress(d.address) && (hideAll ? !d.hidden : d.hidden))
    || (hideAll && d.address.startsWith(RUMOR_ADDRESS_PREFIX) && !d.hidden);
  const raw = veil.marked && Array.isArray(/** @type {any} */ (overrides[VEIL_OVERRIDE_KEY]).deltas) ? /** @type {any[]} */ (/** @type {any} */ (overrides[VEIL_OVERRIDE_KEY]).deltas) : [];
  const stored = raw.filter((d) => isObj(d) && typeof d.address === 'string' && typeof d.hidden === 'boolean');
  const dropDeltas = stored.some(goes);
  const trueKeys = hideAll ? Object.keys(overrides).filter((k) => k !== VEIL_OVERRIDE_KEY && isObj(overrides[k]) && overrides[k].revealDm === true) : [];
  if (!dropDeltas && !trueKeys.length) return overrides;
  /** @type {Record<string, unknown>} */
  const out = { ...overrides };
  for (const k of trueKeys) {
    const { revealDm: _gone, ...rest } = /** @type {Record<string, unknown>} */ (out[k]);
    if (Object.keys(rest).length) out[k] = rest; else delete out[k];
  }
  if (dropDeltas) out[VEIL_OVERRIDE_KEY] = { .../** @type {any} */ (overrides[VEIL_OVERRIDE_KEY]), deltas: raw.filter((d) => !(stored.includes(d) && goes(d))) };
  return out;
}

/**
 * A CARD'S EYE (the same ruling, point 4), beside `secretEyeState`: where the veil's own default set, resolved with the row's
 * writings by the veil's own resolver, hides the card and no writing shows it, the eye reads closed and inert, why 'default' (a
 * written hide on such a card reads the same); every other card's eye reads its last writing.
 * @param {{ overrides: unknown, record: unknown, address: string }} p
 * @returns {{ closed: boolean, inert: boolean, why: 'default'|null }}
 */
export function cardEyeState({ overrides, record, address }) {
  const defaults = defaultVeilFor(record);
  if (defaults.some((d) => d.address === address) && resolveVeil(defaults, readShareVeil(overrides).deltas).has(address)) {
    return { closed: true, inert: true, why: 'default' };
  }
  return { closed: closedCardAddresses(overrides).has(address), inert: false, why: null };
}

/**
 * CARD HIDES CLOSED THROUGH THE EYE'S ONE DOOR, FOR A PAGE THAT MUST CARRY HIDES BEFORE IT WRITES A RECORD (G-P11: only the kit's
 * state calls the eye's writer). Each address not yet closed is asked closed, one at a time and awaited, on the row as it stands;
 * CARRIED IS JUDGED BY RESULT: an answer that is no row, or does not show its address closed, throws and is handed to no one; every
 * address must read closed in the last answer, or it throws. Each good answer is handed to `onAnswer` as it comes.
 * ALL OR NONE, AS FAR AS THIS SIDE CAN MAKE IT: where it throws, each address this call asked closed is asked open again through the
 * same door, last first (an address that stood closed before the call is never asked), each answer handed to `onAnswer`; the row's
 * hides then stand as they stood before the call. A taking back that fails is left; the throw is the first failure's. With
 * `takeBack: false` (a caller whose cards already stand at these addresses) nothing is asked open: what was closed stays closed.
 * @param {string|number} saveId @param {readonly string[]} addresses card addresses to close @param {unknown} overrides the row's hides
 * @param {{ setEye?: typeof setDossierEye, onAnswer?: (answer: object) => void, takeBack?: boolean }} [how]
 * @returns {Promise<unknown>} the row's hides after the last write
 */
export async function closeCardEyes(saveId, addresses, overrides, { setEye = setDossierEye, onAnswer, takeBack = true } = {}) {
  let held = overrides ?? null;
  /** @type {string[]} */
  const asked = [];
  try {
    for (const address of addresses) {
      if (closedCardAddresses(held).has(address)) continue;
      asked.push(address);
      const answer = await setEye(String(saveId), address, true);
      if (!answer || typeof answer !== 'object' || !closedCardAddresses(answer).has(address)) throw new Error('not carried');
      held = answer;
      onAnswer?.(/** @type {object} */ (answer));
    }
    const shut = closedCardAddresses(held);
    if (addresses.some((a) => !shut.has(a))) throw new Error('not closed');
    return held;
  } catch (failure) {
    for (const address of takeBack ? asked.reverse() : []) {
      try {
        const answer = await setEye(String(saveId), address, false);
        // an answer is taken for the row only where it shows this address open and every other hide still closed
        const shut = answer && typeof answer === 'object' ? closedCardAddresses(answer) : null;
        if (!shut || shut.has(address) || [...closedCardAddresses(held)].some((a) => a !== address && !shut.has(a))) continue;
        held = answer;
        onAnswer?.(/** @type {object} */ (answer));
      } catch { /* left: the first failure is the one told */ }
    }
    throw failure;
  }
}

/**
 * WHAT A DELETED CARD LEAVES ON THE SAVED ROW, TAKEN OFF (REMOVING 1, (s)): the maker's words on it and the eyes that hide it, once the record
 * without the card is saved, through the kit's two doors (G-P11: only the kit's state calls their writers), each answer laid on the row as
 * it comes. Called again with what it once took off, `back` lays the same words and closes the same eyes, once the record holds the card.
 * @param {string|number} saveId @param {import('../../domain/townEdit/removalStep.js').RowHalf} half @param {{ back?: boolean,
 *   onRow?: (partial: { dossier_edits?: unknown, gallery_member_overrides?: unknown }) => void, saveEdits?: typeof saveDossierPart, setEye?: typeof setDossierEye }} [how]
 * @returns {Promise<boolean>} whether every one of them was taken; what was not stands on the row, where no page draws it
 */
export async function moveRowHalf(saveId, half, { back = false, onRow, saveEdits = saveDossierPart, setEye = setDossierEye } = {}) {
  let all = true;
  const lay = async (/** @type {() => Promise<unknown>} */ ask, /** @type {'dossier_edits' | 'gallery_member_overrides'} */ column) => {
    try {
      const answer = await ask();
      if (!answer || typeof answer !== 'object') throw new Error('not carried');
      onRow?.({ [column]: answer });
    } catch { all = false; }
  };
  for (const { part, entries } of half.words) await lay(() => saveEdits(String(saveId), part, /** @type {any} */ (back ? entries : [])), 'dossier_edits');
  for (const address of half.hides) await lay(() => setEye(String(saveId), address, back), 'gallery_member_overrides');
  return all;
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
 * @param {{ owner: boolean, signedIn?: boolean, onSignIn?: () => void, sharing?: any, saveId: string|null, overrides: unknown, edits: unknown, record?: unknown, enhancement?: any,
 *   shown?: unknown, updateSavedSettlement?: (id: string, partial: object) => void, setEye?: typeof setDossierEye,
 *   saveEdits?: typeof saveDossierPart, setSwitch?: typeof writeSwitchToRow, onChanged?: (half: any) => unknown, write?: unknown,
 *   onEye?: (press: { address: string, hide: boolean, before: { overrides: unknown, hideAll: any }, after: { overrides: unknown, hideAll: any }, way: string }) => void }} props `onEye`: an eye that landed (the Chronicle)
 *   `write` is no longer read: the eye's one writer is the server's function (`setEye`), G-P11.
 *   `enhancement`: what the enhanced view that stands open is made of (row `ai_data.enhancement`); null in the simulated view
 *   `shown`: the record the page prints in its place, an enhanced text; null where it prints the saved one.
 *   `record`: the saved record, in which a part is found by its address (an edit whose part is not in it is drawn nowhere).
 */
export function useEditKitState({ owner: ownerNow, signedIn = true, onSignIn, sharing = null, saveId, overrides, edits, record = null, enhancement = null, shown: printed = null,
  updateSavedSettlement, setEye = setDossierEye, saveEdits = saveDossierPart, setSwitch = writeSwitchToRow, onChanged, onEye }) {
  // THE SIGNED-OUT MAKER (the chair's word of 20:22 UTC): the maker of this page whose account signs out under it stays its
  // maker to the kit, so the page and every word typed stand; a press that would write opens the sign-in pop-up instead and
  // makes no call. Another account signed in is no maker.
  const [makerOf, setMakerOf] = useState(/** @type {string|null} */ (ownerNow && saveId != null ? String(saveId) : null));
  if (ownerNow && saveId != null && makerOf !== String(saveId)) setMakerOf(String(saveId));
  const owner = !!ownerNow || (!signedIn && saveId != null && makerOf === String(saveId));
  // ALWAYS ON FOR THE MAKER (EDIT TABS 6, unit (b); the owner's standard (vii) of 2026-12-19): "Edit" left the bookmark; on the
  // maker's own saved page the eye, the quill and the plus are drawn always, and for no one else. The open part belongs to one
  // page and one viewer: a new page, or the maker no longer the viewer, finds none open.
  const key = `${saveId ?? ''}|${owner ? 1 : 0}`;
  const editing = owner;
  // an eye pressed shows at once, held over the row it was pressed on; the row as the store holds it wins once it changes
  const [held, setHeld] = useState(/** @type {{ base: unknown, value: object } | null} */ (null));
  // an eye whose write failed: its part and the act that failed; it leaves at the next press of any of the kit's marks
  const [failed, setFailed] = useState(/** @type {{ address: string, act: 'hide'|'show' } | null} */ (null));
  // THE EDITING PAGE (K5): the address of the part open on it, on this page and for this viewer alone
  const [open, setOpen] = useState(/** @type {{ key: string, address: string, field?: Array<string|number>|null } | null} */ (null));
  const openAddress = open && open.key === key ? open.address : null;
  const shown = held && held.base === overrides ? held.value : overrides;
  const closed = useMemo(() => closedCardAddresses(shown), [shown]);
  // A CARD THE SHARE HOLDS BACK TO START WITH (the chair's ruling of 01:13 UTC): the veil's own defaults for this record, resolved
  // with the row's writings, once a row
  const heldBack = useMemo(() => {
    const defaults = defaultVeilFor(record);
    const hidden = resolveVeil(defaults, readShareVeil(shown).deltas);
    return new Set(defaults.map((d) => d.address).filter((a) => a.startsWith('card:') && hidden.has(a)));
  }, [record, shown]);
  const cardEye = useCallback((/** @type {string} */ address) => (heldBack.has(address)
    ? { closed: true, inert: true, why: /** @type {'default'} */ ('default') }
    : { closed: closed.has(address), inert: false, why: null }), [heldBack, closed]);
  // THE ENHANCED VIEW: the maker's entries whose place has a new text are not drawn over it (domain/enhancement/enhancedRecord.js)
  const drawn = useMemo(() => (enhancement ? editsOverEnhanced(edits, enhancement) : edits), [edits, enhancement]);
  const list = useMemo(() => readEdits(drawn), [drawn]);
  const laid = useMemo(() => (owner && record && list.length ? withOwnWords(record, drawn) : null), [owner, record, list, drawn]);
  // the signature: of the words that are drawn, so a place with a new text carries none for the entry it took the place of
  const typed = useMemo(() => (owner && record ? typedParts({ settlement: record, dossier_edits: drawn }, printed) : null), [owner, record, drawn, printed]);
  const parts = useCallback((/** @type {string} */ address) => partAt(record, address) !== null, [record]);

  const toggleHide = useCallback(async (address) => {
    setFailed(null);
    if (!owner || !saveId || !parseVeilAddress(address)) return;
    const secret = isSecretAddress(address) ? secretEyeState({ overrides: shown, address, hideAll: sharing?.hideAll, way: sharing?.way }) : null;
    if (secret?.inert) return; // a private link, or a closed card: nothing to ask
    if (!secret && cardEye(address).inert) return; // a card the share holds back to start with: nothing to ask
    if (!signedIn) { onSignIn?.(); return; }
    const act = secret ? (secret.closed ? 'show' : 'hide') : (closedCardAddresses(shown).has(address) ? 'show' : 'hide');
    const part = eyeCode(parseVeilAddress(address)); usedTool('eyes', act === 'hide' ? 'hide' : 'show', { part }); // A CARD DRAWN FOR VISITORS UNDER ANOTHER ID TOO: its eye is written at every id the card is shown by, through the same door; a
    // hide all or none (closeCardEyes), a show opening each of them that stands closed
    const every = secret ? [address] : cardEyeAddresses(address, record);
    const told = (/** @type {unknown} */ after, turned = false) => onEye?.({ address, hide: act === 'hide', before: { overrides: shown, hideAll: sharing?.hideAll }, after: { overrides: after, hideAll: turned || sharing?.hideAll }, way: String(sharing?.way) });
    if (every.length > 1) {
      const hide = act === 'hide';
      setHeld({ base: overrides, value: every.reduce((v, a) => (closedCardAddresses(v).has(a) !== hide ? overridesAfterEye(v, a) : v), shown) });
      // A SHOW LAYS EACH GOOD ANSWER ON THE ROW AS IT COMES, so a show that fails part way leaves the page reading what the row holds
      /** @type {object | null} */
      let laid = null;
      try {
        const due = hide ? writtenOnce(saveId, record) : null; // a settlement of an older shape, before its first eye closes
        if (due) await due;
        let answer = /** @type {unknown} */ (shown);
        if (hide) answer = await closeCardEyes(saveId, every, shown, { setEye });
        else {
          for (const a of every) {
            if (!closedCardAddresses(answer).has(a)) continue;
            answer = await setEye(saveId, a, false);
            if (!answer || typeof answer !== 'object') throw new Error('not carried');
            laid = /** @type {object} */ (answer);
            updateSavedSettlement?.(saveId, { gallery_member_overrides: laid });
          }
        }
        setHeld({ base: overrides, value: /** @type {object} */ (answer) });
        updateSavedSettlement?.(saveId, { gallery_member_overrides: answer });
        told(answer);
      } catch (e) {
        tellBroken('edit.eye', e, seedOf(record));
        setHeld(laid ? { base: overrides, value: laid } : null); usedTool('eyes', 'failed', { part });
        setFailed({ address, act });
      }
      return;
    }
    // THE EYE'S ONE DOOR (G-P11): shown at once, then the server moves that one eye on the row as it stands, asked for the
    // state wanted (never a toggle); the row's hides are taken from its answer, never from this page's memory
    setHeld({ base: overrides, value: secret ? secretWritten(shown, address, act === 'hide') : overridesAfterEye(shown, address) });
    try {
      const due = act === 'hide' ? writtenOnce(saveId, record) : null; // the same
      if (due) await due;
      const answer = await setEye(saveId, address, act === 'hide');
      setHeld({ base: overrides, value: /** @type {object} */ (answer) });
      updateSavedSettlement?.(saveId, { gallery_member_overrides: answer });
      // THE LAST CLOSE (the chair's ruling of 01:13 UTC): a secret's own eye closed while the stored switch is No, and no secret's
      // own eye of the record open any more: the stored switch is written Yes, the hides untouched; a failure undoes nothing
      // the server's row first, by the Sharing form's own path; the store is laid only once the server has answered, so the page
      // never says Yes while the server says No; a refusal lays nothing, undoes nothing and draws nothing
      let turned = false;
      if (secret && act === 'hide' && sharing?.hideAll === false && !anySecretOpen(answer, record, false, String(sharing?.way))) {
        try {
          await setSwitch(saveId, true);
          updateSavedSettlement?.(saveId, { gallery_share_dm: false });
          turned = true;
        } catch { /* the row reads No with every secret hidden, which is true */ }
      }
      told(answer, turned);
    } catch (e) {
      tellBroken('edit.eye', e, seedOf(record));
      setHeld(null); usedTool('eyes', 'failed', { part });
      setFailed({ address, act });
    }
  }, [owner, signedIn, onSignIn, sharing, saveId, shown, overrides, setEye, setSwitch, updateSavedSettlement, cardEye, record, onEye]);

  // SAVE'S ONE DOOR (G-P11): one part's entries through the server's function alone; the row's whole list it returns is laid
  // into the store, never the page's own memory. A failure is thrown to the page, which keeps every word.
  const savePart = useCallback(async (address, entries) => {
    if (!owner || !saveId || typeof address !== 'string') throw new Error('not the maker');
    // signed out: the site's own sign-in pop-up, no call; the page keeps its words (resolves to null, not a refusal)
    if (!signedIn) { onSignIn?.(); return null; }
    const began = Date.now(); const list = await Promise.resolve(saveEdits(saveId, address, withKept(address, entries, edits, enhancement))).catch((/** @type {unknown} */ e) => { tellBroken('edit.words', e, seedOf(record)); endedAction('save_changes', 'failed', { reason: sendReason(e) }); throw e; }); endedAction('save_changes', 'done', { ms: Date.now() - began });
    updateSavedSettlement?.(saveId, { dossier_edits: list });
    // the words have landed: remembered for "Undo" (UNDO 1), what the part held before and what it holds now
    await Promise.resolve(onChanged?.({ road: 'part', address, before: partEntriesOf(edits, address), after: partEntriesOf(list, address) })).catch(() => {});
    return list;
  }, [owner, signedIn, onSignIn, saveId, saveEdits, updateSavedSettlement, edits, enhancement, onChanged, record]);

  return useMemo(() => ({
    owner: !!owner,
    editing: !!owner && editing,
    marksHidden: false, // the page lays the device's choice over it (SettlementDetail.jsx)
    isHidden: (address) => cardEye(address).closed,
    cardEye,
    hasPart: parts,
    editOf: (part, field) => list.find((e) => e.part === part && sameField(e.field, field)) || null,
    enhancedAt: (part, field) => (enhancement && record ? enhancedTextAt(record, enhancement, part, field) : null),
    isEdited: (part) => list.some((e) => e.part === part),
    typedAt: (part, field = null) => (field ? !!typed?.get(part)?.has(field.join('.')) : !!typed?.has(part)),
    secretEye: (address) => secretEyeState({ overrides: shown, address, hideAll: sharing?.hideAll, way: sharing?.way }),
    failedEye: (address) => (failed && failed.address === address ? failed.act : null),
    toggleHide,
    record: owner ? record : null,
    openAddress: owner && editing ? openAddress : null,
    laid,
    openField: open?.field ?? null,
    openPart: (address, field = null) => { setFailed(null); if (owner && typeof address === 'string' && parts(address)) { usedTool('editing_page', 'open', { part: partCode(partKindOf(address)) }); setOpen({ key, address, field }); } },
    closePart: () => setOpen(null),
    savePart,
    // kept in the kit's frozen shape; with Edit mode always on for the maker it turns nothing on or off (unit (b))
    toggleEditing: () => { setFailed(null); setOpen(null); },
  }), [owner, editing, key, cardEye, parts, list, typed, enhancement, failed, toggleHide, record, laid, open, openAddress, savePart, shown, sharing]);
}
