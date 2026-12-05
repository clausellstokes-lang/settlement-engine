/**
 * usePartyLiveSwitch.js — LIVE (migration 215): the game master's "Update open pages live" switch for
 * one town's party link. Off by default. While the town has a link it reads the stored switch once;
 * a change is written first and shown after, so a refused write (an older database included) leaves
 * the switch as it was and says so.
 */
import { useCallback, useEffect, useState } from 'react';

import { fetchPartyLiveUpdates, setPartyLiveUpdates } from '../lib/gallery.js';

/** The switch's words when a change could not be stored (named for the owner's veto list). */
export const PARTY_LIVE_WRITE_FAILED = 'Live updates could not be changed. Try again later.';

/**
 * @param {string|null|undefined} saveId the owner's saved town
 * @param {boolean} linked the town has a party link (the switch shows only then)
 */
export default function usePartyLiveSwitch(saveId, linked) {
  const [live, setLive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (!saveId || !linked) return undefined;
    let cancelled = false;
    // a read that fails in any way reads as off
    Promise.resolve().then(() => fetchPartyLiveUpdates(saveId))
      .then((value) => { if (!cancelled) setLive(value === true); }, () => {});
    return () => { cancelled = true; };
  }, [saveId, linked]);
  const toggle = useCallback(async (next) => {
    if (!saveId) return;
    setBusy(true);
    setError(null);
    try {
      setLive(await setPartyLiveUpdates(saveId, next === true));
    } catch {
      setError(PARTY_LIVE_WRITE_FAILED);
    } finally {
      setBusy(false);
    }
  }, [saveId]);
  return { live, busy, error, toggle };
}
