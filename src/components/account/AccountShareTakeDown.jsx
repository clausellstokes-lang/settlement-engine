/**
 * AccountShareTakeDown.jsx — the Account page's take-down for a person's shared maps and
 * campaigns (the owner's word of 2026-12-06, on where a person takes a share down while
 * sharing is closed: "And yes to the account page").
 *
 * Every map and campaign of the person's that is shared is listed by its title, with its
 * kind and its state: LISTED in the gallery (`fetchMyListedMaps`) and/or shared by a PARTY
 * LINK (`fetchMyUnlistedMaps`). Each share has ONE control that ends it: "Remove from the
 * gallery" (`unshareMap`, the listing ends) or "End link" (`revokeMapUnlisted`, the link
 * ends and the map is private). A row that is both listed and linked has both controls; each
 * ends only its own share (the chain's behaviour, pinned by
 * tests/security/accountShareEnd.pglite.test.js). No link, slug or address is shown.
 *
 * Each act is confirmed first, in place, after the Account page's own pattern for its
 * deletions (a bordered panel, the question, the act's button and Cancel): no call is made
 * before the confirmation, and Cancel makes none. A failure keeps the row and says so in
 * fixed words, never the server's. The done line is said in a polite live region.
 *
 * Nothing renders without a person, while the lists are read, or when nothing is shared.
 * It imports nothing of the closed features and stands whether their doors are open or
 * closed.
 *
 * THE PAGE'S LOAD (the chair's ruling T-4 (a)): the two reads and "End link" come from
 * `lib/galleryUnlisted.js`, which carries only the client. `unshareMap` stays in
 * `lib/gallery.js` and is imported when the person first confirms a removal, so opening the
 * Account page loads none of the gallery's reading code (held by
 * tests/build/accountGalleryLazy.test.js).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchMyListedMaps, fetchMyUnlistedMaps, revokeMapUnlisted } from '../../lib/galleryUnlisted.js';
import {
  ACCOUNT_SHARES as W, controlLabel, endQuestion, removeQuestion,
} from '../../copy/accountShares.js';
import Button from '../primitives/Button.jsx';
import { INK, BODY, SP, FS, swatch } from '../theme.js';
import { BLOT_CLEAR } from './accountTheme.js';

/** @typedef {{ id: string, name: string, campaign: boolean, listed: boolean, linked: boolean }} SharedRow */
/** @typedef {'unlist'|'unlink'} Act */

/** The two reads, folded into one row per map, the listed ones first. */
function foldRows(listed, linked) {
  /** @type {Map<string, SharedRow>} */
  const byId = new Map();
  const add = (row, key) => {
    if (!row || !row.id) return;
    const prev = byId.get(row.id);
    if (prev) { prev[key] = true; return; }
    byId.set(row.id, {
      id: row.id,
      name: typeof row.name === 'string' && row.name.trim() ? row.name : W.untitled,
      campaign: row.shareKind === 'map_with_campaign',
      listed: key === 'listed',
      linked: key === 'linked',
    });
  };
  for (const row of Array.isArray(listed) ? listed : []) add(row, 'listed');
  for (const row of Array.isArray(linked) ? linked : []) add(row, 'linked');
  return [...byId.values()];
}

const ACTS = {
  unlist: {
    state: W.stateListed, control: W.removeControl, confirm: W.removeConfirm,
    question: removeQuestion, done: W.removed, working: W.working, failed: W.removeFailed, flag: 'listed',
  },
  unlink: {
    state: W.stateLinked, control: W.endControl, confirm: W.endConfirm,
    question: endQuestion, done: W.ended, working: W.ending, failed: W.endFailed, flag: 'linked',
  },
};

/**
 * @param {{ userId: string|null }} props  the signed-in person's id; nothing is read without one
 */
export default function AccountShareTakeDown({ userId }) {
  const [load, setLoad] = useState(/** @type {'loading'|'ready'|'failed'} */ ('loading'));
  const [rows, setRows] = useState(/** @type {SharedRow[]} */ ([]));
  const [attempt, setAttempt] = useState(0);
  const [confirm, setConfirm] = useState(/** @type {{ id: string, act: Act }|null} */ (null));
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState('');
  const cancelRef = useRef(/** @type {HTMLButtonElement|null} */ (null));

  // A new person, or "Try again": the page starts over (reset while rendering, React's
  // pattern for state that follows a key), then the effect reads.
  const readKey = `${userId || ''}#${attempt}`;
  const [seenKey, setSeenKey] = useState(readKey);
  if (seenKey !== readKey) {
    setSeenKey(readKey);
    setLoad('loading');
    setRows([]);
    setConfirm(null);
    setFailed(false);
    setDone('');
  }

  useEffect(() => {
    if (!userId) return undefined;
    let live = true;
    Promise.all([fetchMyListedMaps(userId), fetchMyUnlistedMaps({ throwOnError: true })])
      .then(([listed, linked]) => {
        if (!live) return;
        setRows(foldRows(listed, linked));
        setLoad('ready');
      })
      .catch(() => { if (live) setLoad('failed'); });
    return () => { live = false; };
  }, [userId, attempt]);

  // The confirm step takes the focus on its safe button, so a keyboard is never left behind.
  useEffect(() => {
    if (confirm && cancelRef.current) cancelRef.current.focus();
  }, [confirm]);

  const open = useCallback((id, act) => {
    setConfirm({ id, act });
    setFailed(false);
    setDone('');
  }, []);

  const cancel = useCallback(() => {
    setConfirm(null);
    setFailed(false);
  }, []);

  const run = async () => {
    if (!confirm || busy) return;
    const { id, act } = confirm;
    setBusy(true);
    setFailed(false);
    try {
      if (act === 'unlist') {
        // Loaded at the first removal, not with the page: the gallery's module carries its
        // reading code, which the Account page does not need (the chair's ruling T-4 (a)).
        const { unshareMap } = await import('../../lib/gallery.js');
        await unshareMap(id);
      } else await revokeMapUnlisted(id);
      const flag = ACTS[act].flag;
      setRows((prev) => prev
        .map((row) => (row.id === id ? { ...row, [flag]: false } : row))
        .filter((row) => row.listed || row.linked));
      setConfirm(null);
      setDone(ACTS[act].done);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  if (!userId || load === 'loading') return null;
  // Nothing shared and nothing just said: the section is not there at all.
  if (load === 'ready' && rows.length === 0 && !done) return null;

  const small = FS['14'];

  return (
    <div data-account-share-take-down="">
      <div style={{ fontSize: FS['14'], fontWeight: 700, color: INK }}>
        {W.heading}
      </div>
      {load === 'failed' ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: BLOT_CLEAR, flexWrap: 'wrap', marginTop: SP.sm }}>
          <span role="alert" style={{ fontSize: FS['14'], color: swatch.danger }}>{W.loadFailed}</span>
          <Button variant="secondary" size="sm" onClick={() => setAttempt((n) => n + 1)}>{W.retry}</Button>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', margin: `${SP.sm}px 0 0`, padding: 0, display: 'flex', flexDirection: 'column', gap: SP.md }}>
          {/* the listed ones first, A to Z by name inside each kind (LISTS 200) */}
          {[true, false].flatMap((listed) => orderByName(rows.filter((row) => row.listed === listed), (row) => row.name)).map((row) => (
            <li key={row.id} data-share-row={row.id}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: SP.sm, flexWrap: 'wrap' }}>
                <span style={{ fontSize: FS['14'], color: INK, fontWeight: 600 }}>{row.name}</span>
                <span style={{ fontSize: small, color: BODY }}>{row.campaign ? W.kindCampaign : W.kindMap}</span>
              </div>
              {(/** @type {Act[]} */ (['unlist', 'unlink'])).filter((act) => row[ACTS[act].flag]).map((act) => {
                const a = ACTS[act];
                const asking = confirm && confirm.id === row.id && confirm.act === act;
                return (
                  <div key={act} data-share={act} style={{ marginTop: SP.md }}>
                    {asking ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, paddingLeft: SP.md + 3 }}>
                        <div style={{ fontSize: FS['14'], color: swatch.danger, fontWeight: 700 }}>
                          {a.question(row.name)}
                        </div>
                        <div style={{ fontSize: small, color: BODY }}>{W.confirmNote}</div>
                        {failed && (
                          <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger, fontWeight: 700 }}>{a.failed}</div>
                        )}
                        <div style={{ display: 'flex', gap: BLOT_CLEAR, flexWrap: 'wrap' }}>
                          <Button variant="danger" size="sm" busy={busy} onClick={run}>
                            {busy ? a.working : a.confirm}
                          </Button>
                          <Button ref={cancelRef} variant="secondary" size="sm" disabled={busy} onClick={cancel}>
                            {W.cancel}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: BLOT_CLEAR, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: small, color: BODY }}>{a.state}</span>
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={busy}
                          onClick={() => open(row.id, act)}
                          aria-label={controlLabel(a.control, row.name)}
                        >
                          {a.control}
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </li>
          ))}
        </ul>
      )}
      <div role="status" aria-live="polite" style={{ fontSize: small, color: BODY, marginTop: done ? SP.sm : 0 }}>
        {done}
      </div>
    </div>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 200; at the end of the file, so no cited line moves
