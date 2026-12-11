/**
 * usePartyLiveRefresh.js — runs the players' page's live poll (lib/partyLiveStamp.js) for one
 * party link while `slug` is set, and calls `onChanged` when the link's stamp moves. A null slug
 * (the switch off, a gallery page, no dossier) runs nothing: no request, no timer, no listener.
 */
import { useEffect, useRef } from 'react';

import { createPartyLivePoller } from '../lib/partyLiveStamp.js';
import { fetchUnlistedDossierVersion } from '../lib/galleryUnlisted.js';

/**
 * @param {string|null} slug the party link's slug while its page follows the game master's saves
 * @param {() => void} onChanged re-reads the page through its guarded read
 */
export default function usePartyLiveRefresh(slug, onChanged) {
  const changedRef = useRef(onChanged);
  useEffect(() => { changedRef.current = onChanged; }, [onChanged]);
  useEffect(() => {
    if (!slug) return undefined;
    const poller = createPartyLivePoller({
      slug,
      fetchVersion: fetchUnlistedDossierVersion,
      onChanged: () => { changedRef.current?.(); },
    });
    poller.start();
    return () => poller.stop();
  }, [slug]);
}
