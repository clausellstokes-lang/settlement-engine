/**
 * Owner-scoped bridge between the shared saved-settlement cache and React.
 *
 * The Zustand cache is process-wide, but a Library render belongs to one auth
 * session. This hook gives every read and write an owner/generation token so a
 * late response from account A cannot paint into account B—or into a later
 * login for account A. It owns hydration and render-state fencing; save
 * persistence remains in lib/saves.js.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { saves as savesService } from '../lib/saves.js';
import { useStore } from '../store/index.js';
import {
  captureSavedSettlementsHydration,
  isCurrentSavedSettlementsHydration,
  normalizeSavedSettlementsOwnerId,
} from '../store/savedSettlementsHydration.js';
import { takeGivenBackFor, writeOfSaveWaiting } from '../store/evictedSaveMemory.js';

const EMPTY_SAVES = Object.freeze([]);

/**
 * Populate the shared cache for a surface that only needs store-backed saves.
 *
 * Unlike useOwnerScopedSaves, this does not maintain a private render copy or
 * clear the cache on mount. The hydration token is sufficient: a late response
 * can update the shared store only while the same owner/generation is current.
 *
 * @param {string|number|null|undefined} ownerId
 * @returns {boolean} whether the reading failed, and none stands: a page that counts the settlements says so
 */
export function useEnsureSavedSettlementsLoaded(ownerId) {
  const owner = normalizeSavedSettlementsOwnerId(ownerId);
  const savesLoaded = useStore(state => state.savedSettlementsLoaded);
  const setSavedSettlements = useStore(state => state.setSavedSettlements);
  const [failedOwner, setFailedOwner] = useState(/** @type {string|null} */ (null));

  useEffect(() => {
    if (savesLoaded) return;

    const hydration = captureSavedSettlementsHydration(useStore.getState(), owner);
    if (!hydration) return;

    savesService.list()
      .then(rows => {
        setSavedSettlements(rows, hydration);
      })
      .catch(error => {
        if (isCurrentSavedSettlementsHydration(useStore.getState(), hydration)) {
          console.error('[saved settlements] Hydration failed:', error);
          setFailedOwner(owner);
        }
      });
  }, [owner, savesLoaded, setSavedSettlements]);

  return !savesLoaded && failedOwner !== null && failedOwner === owner;
}

/**
 * Keep the shared save cache and the Library's render rows scoped to one owner.
 * Late list responses carry the store's owner/generation token, while the local
 * owner key prevents even a transient paint of the previous account.
 * @param {string|number|null|undefined} ownerId
 * @param {{onOwnerBoundary?:(boundary?:{keptSaveId:string})=>void, onLoadError?:(error:unknown)=>void}} [options]
 *   `boundary.keptSaveId` is passed only when the eviction's give-back kept the save (unit B3-2).
 */
export function useOwnerScopedSaves(ownerId, { onOwnerBoundary, onLoadError } = {}) {
  const owner = normalizeSavedSettlementsOwnerId(ownerId);
  const setSavedSettlements = useStore(state => state.setSavedSettlements);
  const clearSavedSettlements = useStore(state => state.clearSavedSettlements);
  const cacheOwnerId = useStore(state => state.savedSettlementsOwnerId);
  const cacheGeneration = useStore(state => state.savedSettlementsHydrationGeneration);
  const [library, setLibrary] = useState(() => ({ owner, rows: EMPTY_SAVES }));
  const saves = library.owner === owner ? library.rows : EMPTY_SAVES;
  const [savesLoading, setSavesLoading] = useState(true);
  const ownerRef = useRef(owner);
  // Unit B3-2 (ENGINE-CURE 10): whether this hook has crossed an owner boundary before. Only a
  // boundary run AFTER the first (an owner change while mounted, never the mount itself) may keep
  // a save the eviction's give-back has just put back.
  const boundarySeenRef = useRef(false);

  useEffect(() => {
    ownerRef.current = owner;
  }, [owner]);

  const commitSaves = useCallback((rows, hydration) => {
    if (!hydration) return false;
    if (setSavedSettlements(rows, hydration) === false) return false;
    if (ownerRef.current === normalizeSavedSettlementsOwnerId(hydration.ownerId)) {
      setLibrary({ owner: hydration.ownerId, rows });
    }
    return true;
  }, [setSavedSettlements]);

  // Every callback handed to a consumer carries the cache session from the
  // render that created it. A callback retained by an A operation therefore
  // cannot become an implicit/tokenless write into B (or a later A session).
  const renderHydration = useMemo(() => {
    const cacheOwner = normalizeSavedSettlementsOwnerId(cacheOwnerId);
    if (cacheOwner !== owner) return null;
    return {
      ownerId: normalizeSavedSettlementsOwnerId(owner),
      generation: Number(cacheGeneration) || 0,
    };
  }, [cacheGeneration, cacheOwnerId, owner]);

  const setSaves = useCallback(
    (rows, hydration = renderHydration) => commitSaves(rows, hydration),
    [commitSaves, renderHydration],
  );

  useEffect(() => useStore.subscribe(
    state => ({
      ownerId: state.savedSettlementsOwnerId,
      rows: state.savedSettlements,
    }),
    snapshot => {
      if (
        normalizeSavedSettlementsOwnerId(snapshot.ownerId)
        === normalizeSavedSettlementsOwnerId(ownerRef.current)
      ) {
        setLibrary({
          owner: normalizeSavedSettlementsOwnerId(snapshot.ownerId),
          rows: snapshot.rows || EMPTY_SAVES,
        });
      }
    },
  ), [owner]);

  /**
   * Refresh the shared cache for the owner captured when the request starts.
   *
   * The resolved rows are returned for callers that need to await the fetch,
   * even when a later auth boundary prevents those rows from being committed.
   * The shared cache—not the return value—remains the source of rendered truth.
   */
  const reloadSaves = useCallback(async () => {
    const requestOwner = ownerRef.current;
    const hydration = captureSavedSettlementsHydration(useStore.getState(), requestOwner);
    if (!hydration) return EMPTY_SAVES;
    const rows = await savesService.list();
    if (ownerRef.current === requestOwner) commitSaves(rows, hydration);
    return rows;
  }, [commitSaves]);

  useEffect(() => {
    let cancelled = false;
    // THE EVICTION'S GIVE-BACK (unit B3-2, ENGINE-CURE 10): the same account signing in again in
    // this tab has just been given back the save open on screen; its mark is spent here, at this
    // hook's first boundary after it, whatever it answers. It keeps the id only on an owner change
    // while mounted, for that account, that save and that town (evictedSaveMemory.takeGivenBackFor).
    // Every other boundary, any other owner's above all, clears exactly as it always has.
    const atBoundary = useStore.getState();
    const keptSaveId = boundarySeenRef.current
      ? takeGivenBackFor({ ownerId: owner, activeSaveId: atBoundary.activeSaveId, townId: atBoundary.settlement?.id })
      : takeGivenBackFor();
    boundarySeenRef.current = true;
    /* eslint-disable react-hooks/set-state-in-effect -- owner boundary starts a new cache load */
    if (keptSaveId == null) clearSavedSettlements(owner);
    else clearSavedSettlements(owner, { keepActiveSaveId: keptSaveId });
    setLibrary({ owner, rows: EMPTY_SAVES });
    setSavesLoading(true);
    // ENGINE-CURE 14, unit 1: while a write of the kept save waits in the outbox, the stored row
    // lacks a commit this page made, so the Library is not asked to reopen the save from it: the
    // town on screen (which holds that commit) is kept, and the id is kept as above.
    if (keptSaveId == null || writeOfSaveWaiting(keptSaveId)) onOwnerBoundary?.();
    else onOwnerBoundary?.({ keptSaveId });
    /* eslint-enable react-hooks/set-state-in-effect */

    const hydration = captureSavedSettlementsHydration(useStore.getState(), owner);
    if (!hydration) {
      return () => {
        cancelled = true;
      };
    }

    savesService.list()
      .then(rows => {
        if (!cancelled && ownerRef.current === owner && commitSaves(rows, hydration) !== false) {
          setSavesLoading(false);
        }
      })
      .catch(error => {
        if (
          cancelled
          || ownerRef.current !== owner
          || !isCurrentSavedSettlementsHydration(useStore.getState(), hydration)
        ) return;
        onLoadError?.(error);
        setSavesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clearSavedSettlements, commitSaves, onLoadError, onOwnerBoundary, owner]);

  return { reloadSaves, saves, savesLoading, setSaves };
}
