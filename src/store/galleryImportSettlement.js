/**
 * galleryImportSettlement.js — the body of campaignSlice's importGallerySettlement
 * action, extracted to a LAZY sibling so neither the gallery client, the
 * settlement migration chain (normalizeSettlement's transitive closure), nor this
 * cold-path logic ride the first-paint entry. campaignSlice keeps only a thin
 * `await import('./galleryImportSettlement.js')` wrapper; this runs on import-click.
 *
 * Clone a public, owner-opted-in gallery dossier into the caller's library. The
 * import_gallery_dossier RPC (048) is server-authoritative: it returns the payload
 * only for a gallery_importable dossier to a signed-in caller AND is premium-gated
 * server-side (current_user_has_premium_access, migration 120); the 014 BEFORE
 * INSERT trigger enforces the per-tier slot cap on save. The client tier check
 * here is the same UX affordance the map-import path uses (a clean message + no
 * wasted round-trip). The clone is the public-safe projection (DM-private content
 * already stripped server-side); cross-settlement refs and the generation seed are
 * dropped, and provenance is stamped. Returns the new save id.
 */

import { fetchDossierForImport } from '../lib/gallery.js';
import { openSettlement } from '../domain/openSettlement.js';
import { saves as savesService } from '../lib/saves.js';
import { activeSaveCount } from '../lib/saveAccess.js';
import { track, EVENTS } from '../lib/analytics.js';
import { createdAfter } from './lineAfter.js';
import {
  scrubImportedConfig, scrubImportedTreasury,
  scrubGalleryImportLivingContent, scrubImportedEditState, scrubGalleryImportOwnerMark,
} from '../lib/importScrub.js';
import { staffUnlocksPaidFeatures } from '../lib/staffEntitlements.js';

/** A refusal keeps its own words on the page; any other failure is told in the page's one line (hooks/useGalleryPageState.js). */
const refusal = (words, cause) => Object.assign(new Error(words, cause ? { cause } : undefined), { refusal: true });

export async function importGallerySettlementImpl(get, set, slug, maker = '') {
  const st = get();
  if (!st.auth?.user) throw refusal('Sign in to import settlements.');
  // Premium gate (parity with importGalleryMap): tier==='premium' covers both
  // Cartographer and Founder; developer/admin roles pass for testing. Sharing to
  // the gallery is free — this gate is on IMPORT only. The import RPC is the
  // server-authoritative gate; this is a clean message + no wasted round-trip.
  const canImport = st.auth?.tier === 'premium' || staffUnlocksPaidFeatures(st.auth?.role);
  if (!canImport) throw refusal('Importing comes with Cartographer.');
  // Slot pre-flight for a friendly message; the 014 trigger is the real gate.
  const max = (typeof st.maxSaves === 'function') ? st.maxSaves() : Infinity;
  const activeNow = activeSaveCount(st.savedSettlements);
  if (Number.isFinite(max) && activeNow + 1 > max) {
    throw refusal('Your library is full. Free up a slot or upgrade to import more settlements.');
  }
  const dossier = await fetchDossierForImport(slug);
  if (!dossier) throw refusal('That settlement is not available to import.');
  const src = (dossier.settlement && typeof dossier.settlement === 'object') ? dossier.settlement : {};
  const importedAt = new Date().toISOString();
  const entry = {
    name: `${dossier.name || src.name || 'Imported settlement'} (imported)`,
    tier: dossier.tier || src.tier,
    // Static clone of the public-safe projection. Strip cross-settlement refs
    // (they would re-trigger supabaseSave's back-link wiring into the importer's
    // unrelated saves) and scrub EVERY generation seed — top-level and the one
    // embedded in settlement.config — so an imported copy can NEVER regenerate the
    // unsanitized original via the deterministic engine.
    //
    // normalizeSettlement wraps the built clone — parity with the account-file
    // import (accountImport.js normalizes the exact same shape); the gallery path
    // was the omission. This canonicalizes BOTH the persisted row and the
    // in-memory savedSettlements push below.
    // …and the W-COIN state coin ledger goes with it (A1.8): an import arrives
    // COINLESS, because a foreign balance is coin no tick of THIS campaign ever
    // minted and the no-backfill law is enforced at the pulse writer, which never
    // sees an import. Reference-identical when there is no ledger to strip.
    // …and the two SOURCE-ACCOUNT custom-content exactness records go with it,
    // plus the living-content law marker that would otherwise leave this clone
    // claiming a scope record the public projection already dropped (DEF-1).
    // This boundary has no archive-backed identity map, so a drop is the honest
    // act; the account-file path, which does have one, remaps instead.
    settlement: scrubGalleryImportOwnerMark(scrubImportedEditState(scrubGalleryImportLivingContent(scrubImportedTreasury(openSettlement({ // point 124c (C): the owner's mark dropped
      ...src,
      neighbourNetwork: [],
      neighborRelationship: null,
      interSettlementRelationships: [],
      _seed: undefined,
      // Strip the seed AND the religion/faith embed bridge: an imported settlement
      // must arrive DORMANT — no foreign pantheon. The single-writer scrub drops the
      // seed, primaryDeityRef, primaryDeitySnapshot, cultDeitySnapshots, and the
      // faithProfile projection (store-4 — cultDeitySnapshots was previously missed
      // here, so DM-imposed cults imported live and activated the religion subsystem).
      config: scrubImportedConfig(src.config),
      importedFrom: { slug, sourceName: dossier.name || src.name || null, importedAt },
    }))))),
    config: null,
    seed: null,
    aiData: {},
    campaignState: { phase: 'draft', eventLog: [] },
    versionHistory: [],
  };
  let newSaveId;
  try {
    newSaveId = await savesService.save(entry);
  } catch (err) {
    // Surface the save-limit trigger's message verbatim (server-authoritative); any other failure is the page's one line.
    if (/save limit reached/i.test(err?.message || '')) throw refusal(err.message, err);
    throw new Error('The settlement was not imported. Try again.', { cause: err });
  }
  set(state => { state.savedSettlements.push({ ...entry, id: newSaveId, savedAt: Date.now() }); });
  createdAfter(get, newSaveId, 'gallery', null, maker);
  try { track(EVENTS.GALLERY_IMPORTED, { kind: 'settlement' }); } catch { /* analytics never affects import */ }
  return newSaveId;
}
