/**
 * useGalleryShareControls: the share state and writes behind Snapshot or Live and "Hidden from readers"
 * (RULINGS-CROSS X-21, X-24; W2-VEIL-B; SHARE MODEL, S2 (b)). ShareToGallery owns the form state it shares
 * with the gallery details (memberOverrides, importable, busy, error) and hands the setters in;
 * this hook owns the mode, the Curate panel, and three share writes: a mode change, a snapshot refresh and
 * curate Done. The old remove path (unpublish, then clear the hides, the import switch and the mode) is gone:
 * "Stop sharing" ends a share and clears no other choice (migration 222, G8 and G9).
 */

import { useEffect, useMemo, useState } from 'react';
import { updateGalleryMetadata } from '../lib/gallery.js';
import { withTiesLaid } from '../domain/people/linesThatFit.js';
import { SHARE_SETTINGS as W, shareErrorWords } from '../copy/shareSettings.js';
import { SHARING } from '../copy/sharing.js';
import {
  readShareVeil, writeShareVeil, readShareMode, galleryPayloadFor, clampHeldSnapshot, VEIL_MODES,
} from '../domain/display/galleryVeil.js';
import { curateModelWithRumors, liftedRumorIdsOf, keepRowHides } from '../domain/display/rumorLift.js';
import { saves, readRowOverrides } from '../lib/saves.js';
import { updateSharedPage } from '../lib/sharedPage.js';
import { shareAddressesOf } from '../domain/display/shareTrueAddresses.js';
import { tellBroken } from '../lib/brokenDossier.js';

export default function useGalleryShareControls({
  saveId, settlement, shareDm, savedShareDm = false, memberOverrides: given, setMemberOverrides, importable, setImportable,
  isPublic, watching = false, updateSavedSettlement, onSaved, setBusy, setError, galleryMemberOverrides,
}) {
  // X-24: snapshot (the default) or live. Read from the share's mode record.
  const [mode, setMode] = useState(() => readShareMode(galleryMemberOverrides).mode || VEIL_MODES[0]);
  const [curating, setCurating] = useState(false);
  // TRUE ADDRESSES (ONE 4): every hide is held, and written, at the address of the record's own card (`veil`); `drawn` is the same on the
  // copy the sheet draws, and what the sheet hands back at Done is read from there
  const at = useMemo(() => shareAddressesOf(settlement, { whole: shareDm === true }), [settlement, shareDm]);
  const memberOverrides = useMemo(() => at.overrides(given), [at, given]);
  const veil = useMemo(() => readShareVeil(memberOverrides), [memberOverrides]);
  const drawn = useMemo(() => ({ ...veil, deltas: at.drawn(veil.deltas) }), [veil, at]);
  const share = useMemo(() => readShareMode(memberOverrides), [memberOverrides]);
  // The visitor's copy (before the veil) and the curate model: computed only while "Hidden from readers" is
  // drawn (`watching`), since the projection walks the whole settlement.
  const visitorCopy = useMemo(() => (
    watching && settlement ? galleryPayloadFor(withTiesLaid(settlement), { shareDm, memberOverrides }) : null
  ), [watching, settlement, shareDm, memberOverrides]);
  // THE LIFT (N-145): the liftable rumours of the maker's own record, told, read while "Hidden from readers" is drawn; the
  // rumours' words are reached by a dynamic import alone, so the dialog's chunk does not carry them
  const liftedAlready = [...liftedRumorIdsOf(memberOverrides)].sort().join('|');
  const [rumorRows, setRumorRows] = useState(/** @type {Array<{ id: string, telling: string, heard: string }>} */ ([]));
  useEffect(() => {
    let live = true;
    if (!watching || !settlement) return undefined;
    Promise.all([import('../domain/rumors/rumorWords.js'), import('../domain/rumors/rumoursKept.js'), import('../domain/people/linesThatFit.js')]).then(([{ townRumorWordsOf, rumorLiftable }, { withRumoursKept }, { withPeopleShown }]) => {
      const town = withRumoursKept(withPeopleShown(settlement), liftedAlready.split('|')); // as the Rumours tab reads it
      if (live) setRumorRows(townRumorWordsOf(town).filter((w) => rumorLiftable(town, w.id)).map((w) => ({ id: w.id, telling: w.telling, heard: w.heard })));
    }).catch(() => { if (live) setRumorRows([]); });
    return () => { live = false; };
  }, [watching, settlement, liftedAlready]);
  const veilModel = useMemo(() => (
    visitorCopy && drawn.marked ? curateModelWithRumors(visitorCopy, drawn.deltas, rumorRows) : null
  ), [visitorCopy, drawn, rumorRows]);
  /**
   * The mode record a write carries: the mode, now, and (snapshot) the frozen copy.
   * 6e (the ledger-leak cure): the copy is frozen by the switch the ROW HOLDS, `savedShareDm`,
   * never by an unsaved tick of the form, because a mode change and "Refresh snapshot now" write
   * only the share's overrides, never the switch. A first export saves the switch in the same
   * write and passes it as `dm`.
   * @param {string} nextMode @param {boolean} [dm]
   */
  function modeRecord(nextMode, dm = savedShareDm) {
    return {
      mode: nextMode,
      at: new Date().toISOString(),
      snapshot: nextMode === VEIL_MODES[0] && settlement ? galleryPayloadFor(withTiesLaid(settlement), { shareDm: dm, memberOverrides }) : null,
    };
  }

  /** Persist a share change at once (curate Done, mode, refresh): overrides and import. True once written. */
  async function persistShare(nextOverrides, nextImportable) {
    setBusy(true); setError(null);
    let written = false;
    try {
      await updateGalleryMetadata(saveId, { memberOverrides: nextOverrides, importable: nextImportable });
      setMemberOverrides(nextOverrides);
      setImportable(nextImportable);
      try {
        updateSavedSettlement?.(saveId, { gallery_member_overrides: nextOverrides, gallery_importable: nextImportable });
      } catch { /* non-fatal */ }
      onSaved?.();
      written = true;
    } catch (e) {
      setError(shareErrorWords(e, W.saveFailed, settlement?._seed));
    } finally {
      setBusy(false);
    }
    return written;
  }

  /** L1f (READER 3): the row read as it stands just before a write, the hides it holds that this write did not open kept;
   *  a refused read writes nothing (null, its line drawn). @param {any} next @returns {Promise<any>} */
  async function withRowHides(next) {
    if (!saveId) return next;
    try {
      const row = await readRowOverrides(saveId);
      return row === undefined ? next : keepRowHides(at.overrides(row), memberOverrides, next);
    } catch (e) { setError(shareErrorWords(e, W.saveFailed, settlement?._seed)); return null; }
  }

  async function handleMode(nextMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    if (!isPublic) return; // before export the toggle only chooses
    const next = await withRowHides(writeShareVeil(memberOverrides, veil.deltas, modeRecord(nextMode)));
    if (next) persistShare(next, nextMode === 'live' ? false : importable);
  }

  async function handleRefreshSnapshot() {
    const next = await withRowHides(writeShareVeil(memberOverrides, veil.deltas, modeRecord(VEIL_MODES[0])));
    if (next) persistShare(next, importable);
  }

  async function handleCurateDone(drawnDeltas) {
    setCurating(false);
    const nextDeltas = at.held(drawnDeltas); // each eye at its card's own address
    // THE CLOSING EYE (N-145): a lifted rumour taken back would stay on the readers' page until the next save and press, so
    // once the overrides are written the town is saved (its stamp composed again from them) and the page pressed, in order
    const now = liftedRumorIdsOf(writeShareVeil({}, nextDeltas));
    const closing = [...liftedRumorIdsOf(writeShareVeil({}, veil.deltas))].some((id) => !now.has(id));
    // LL-6: the held copy rides forward clamped to the switch (never re-taken from the town).
    // 6m (6e's sibling): Done writes only the share's overrides, never the switch, so it clamps by
    // the switch the ROW HOLDS (`savedShareDm`), never by an unsaved tick of the form: a tick not
    // saved neither keeps a DM-wide copy under a row that is off nor clamps a DM share's copy.
    const pageNext = /** @type {any} */ (clampHeldSnapshot(writeShareVeil(memberOverrides, nextDeltas), savedShareDm));
    // L1e: the row read as it stands; the hides this page did not open are kept. A refused read writes nothing.
    let nextOverrides = pageNext;
    if (saveId) {
      try {
        const row = await readRowOverrides(saveId);
        if (row !== undefined) nextOverrides = /** @type {any} */ (keepRowHides(at.overrides(row), memberOverrides, pageNext));
      } catch (e) { setError(shareErrorWords(e, W.saveFailed, settlement?._seed)); return; }
    }
    // L1c: a take-back saves FIRST, its stamp composed from the next overrides; refused, nothing is written
    if (closing && saveId && settlement) {
      setBusy(true);
      try { await saves.update(saveId, { settlement, memberOverrides: nextOverrides }); } catch (e) {
        setError(shareErrorWords(e, W.saveFailed, settlement?._seed)); setBusy(false); return;
      }
      setBusy(false);
    }
    const written = await persistShare(nextOverrides, importable);
    if (!written || !closing || !saveId || !settlement) return;
    setBusy(true);
    try {
      await updateSharedPage(saveId);
    } catch (e) {
      tellBroken('share.update', e, settlement?._seed);
      // L1d (READER 3): the save and the row both landed; a refused press says the press's own line (the dialog draws no status)
      setError(SHARING.updateFailed);
    } finally {
      setBusy(false);
    }
  }

  return {
    mode, curating, setCurating, at, veil: drawn, share, visitorCopy, veilModel, rumorRows,
    modeRecord, handleMode, handleRefreshSnapshot, handleCurateDone,
  };
}
