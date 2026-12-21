/**
 * ShareToGallery.jsx: the share settings of a saved settlement (SHARE MODEL, S2 (b); migration 222).
 *
 * ONE WAY AT A TIME. A saved settlement is shared Public (listed in the Gallery), by a Private link (for the
 * players), or not at all. The panel shows three choices ("Stop sharing" only while shared); only the chosen
 * option's controls are drawn, and one apply button does what the choice asks: Public by `publish_settlement`
 * (a private link it had is parked behind the public page), Private link by `share_settlement_unlisted` (which
 * ends Public itself and brings a parked link back), Stop sharing by `stop_sharing_settlement`. No switch clears
 * another choice (G8, G9): the old remove path, which cleared the hides, the import switch and the mode, is gone.
 *
 * Under Public only: the Gallery title, the Summary, the Description, the cover image and its description, the
 * tags, "Reveal DM-private content", "Allow others to import", per-member visibility, Snapshot or Live, and the
 * line of what a public page shows. Under Private link only: Copy link, New link, Update open pages live. Under
 * both, once shared: the narrated switch and "Hidden from readers".
 *
 * THE FIRST PUBLIC SHARE writes the share's veil marker with an EMPTY delta list
 * (galleryVeil.js :: writeShareVeil): the one default set (defaultVeilFor)
 * applies from that moment, every default an eye the DM may flip.
 *
 * Visibility: hidden for anonymous users and in readOnly mode. The share's state is round-tripped to the server
 * via src/lib/gallery.js; this component owns no truth.
 */

import { useMemo, useState } from 'react';
import { Globe, Lock, Copy, Check, AlertCircle } from 'lucide-react';
import { useStore } from '../store/index.js';
import {
  publishSettlement, updateGalleryMetadata,
  shareSettlementUnlisted, rotateSettlementUnlistedSlug, stopSharingSettlement,
} from '../lib/gallery.js';
import UnlistedShareBar from './gallery/UnlistedShareBar.jsx';
import usePartyLiveSwitch from '../hooks/usePartyLiveSwitch.js';
import { t } from '../copy/index.js';
import { SHARE_SETTINGS as W, SUMMARY_LIMIT, shareErrorWords } from '../copy/shareSettings.js';
import { CULTURE_LABELS } from './gallery/galleryUtils.js';
import { resourceDisplayName } from '../domain/display/resourceDisplayName.js';
import { validateDossier } from '../domain/validation/consistency.js';
import { resolveTerrain } from '../domain/resolveTerrain.js';
import { buildRealmArcSummary } from '../domain/display/realmArcSummary.js';
import { settlementWarStatus } from '../domain/display/warStatus.js';
import { computeAliveness } from '../lib/galleryAliveness.js';
import GalleryDescriptionEditor from './GalleryDescriptionEditor.jsx';
import CoverImageField from './gallery/CoverImageField.jsx';
import GalleryMemberVisibility from './GalleryMemberVisibility.jsx';
import HiddenFromReaders, { GalleryModeRow } from './gallery/ManageGallery.jsx';
import Button from './primitives/Button.jsx';
import { readShareVeil, writeShareVeil, clampHeldSnapshot } from '../domain/display/galleryVeil.js';
import { keepRowHides } from '../domain/display/rumorLift.js';
import { readRowOverrides } from '../lib/saves.js';
import useGalleryShareControls from '../hooks/useGalleryShareControls.js';
import { BORDER, CARD, sans, SP, FS, GREEN, RED, INK, swatch } from './theme.js';
import useIsMobile from '../hooks/useIsMobile.js';
// THE NEW LOOK (LOOK PANELS 7, unit (c)): the panel stands on the paper. Its notes, its details body, its three options and
// the "Public" mark carry no fill and no edge box; their inks are read from the root (`organicVars.css`). PRESENTATION
// ALONE: every condition, call, handler and word is unchanged. Pinned in tests/components/lookPanelsSharePanel.test.jsx.
import { chromeFontSize, proseFontSize } from '../design/proseScale.js';

const _BODY  = swatch['#4A3B22'];

function publicUrlFor(slug) {
  const path = `/gallery?slug=${encodeURIComponent(slug)}`;
  if (typeof window === 'undefined') return path;
  return `${window.location.origin}${path}`;
}

function isCampaignCanonized(campaignState) {
  if (!campaignState) return true;
  return Boolean(
    campaignState.phase === 'canon' ||
    campaignState.canonizedAt ||
    campaignState.worldState?.canonizedAt
  );
}

export function suggestedTagsFor(settlement = {}) {
  // Read the attributes the engine actually persists (config.terrainType via
  // resolveTerrain, the governing faction name, config.culture) — the old paths
  // (config.terrain, powerStructure.governmentType, viability.stability) were
  // never written, so every suggested-tag list silently dropped them.
  return [
    settlement.tier,
    resolveTerrain(settlement.config),
    settlement.config?.magicLevel ? `${settlement.config.magicLevel} magic` : null,
    // The words the dossier prints, never the code names (the word table's row 32).
    settlement.config?.culture ? (CULTURE_LABELS[settlement.config.culture] || settlement.config.culture) : null,
    settlement.powerStructure?.government || settlement.powerStructure?.governingName,
    settlement.config?.nearbyResources?.[0] ? resourceDisplayName(settlement.config.nearbyResources[0]) : null,
  ].filter(Boolean).slice(0, 6);
}

function Field({ label, hint = null, htmlFor, children }) {
  const mobile = useIsMobile();
  return (
    // eslint-disable-next-line jsx-a11y/label-has-for -- generic wrapper; association is via the htmlFor prop wired at each call site, which the static rule can't verify.
    <label htmlFor={htmlFor} style={{ display: 'grid', gap: 4, minWidth: 0 }}>
      <span style={{ color: 'var(--oc-ink-deepest)', fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </span>
      {hint && (
        <span style={{ color: 'var(--oc-ink-secondary)', fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile) }}>{hint}</span>
      )}
      {children}
    </label>
  );
}

export default function ShareToGallery({
  saveId,
  isPublic: isPublicProp,
  publicSlug: slugProp,
  // V-20 UNLISTED SHARING — optional round-trip of the party-link state from the
  // saved row. Callers that don't thread it still work (the unlisted state is
  // entered via the button; persistence-across-reload is the light follow-on).
  visibility: visibilityProp = 'public',
  unlistedSlug: unlistedSlugProp = null,
  campaignState = null,
  settlement = null,
  galleryDescription = '',
  gallerySummary = '',
  galleryTitle = '',
  galleryImageUrl = '',
  galleryImageAlt = '',
  galleryTags = [],
  galleryShareNarrated = false,
  galleryShareDm = false,
  galleryImportable = false,
  galleryMemberOverrides = null,
  onSaved = null,
}) {
  const mobile = useIsMobile();
  // The three free-text gallery fields render as one control: title, image alt and
  // tags are the same input at the same step, so they read from one style rather
  // than three copies that can drift apart.
  const textFieldStyle = {
    minHeight: 32, border: `1px solid ${BORDER}`, background: CARD, color: INK,
    fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), padding: '6px 8px',
  };
  const auth = useStore(s => s.auth);
  const updateSavedSettlement = useStore(s => s.updateSavedSettlement);
  // The public gallery strips every AI overlay (sanitizePublicSettlement in
  // lib/gallery.js), so a published dossier is always the RAW simulation. Read
  // the save's AI data so we can say plainly when the prose won't be included.
  const liveAiData = useStore(s => (saveId ? (s.savedSettlements || []).find(x => x.id === saveId)?.aiData : null));
  // §S4 — the campaign this save belongs to, for the public-safe realm-arc digest
  // and the live at-war facet (which the gallery row cannot recompute on its own).
  const owningCampaign = useStore(s => {
    if (!saveId) return null;
    return (s.campaigns || []).find(c => (c.settlementIds || []).map(String).includes(String(saveId))) || null;
  });
  const allSaves = useStore(s => s.savedSettlements);

  const [isPublic, setIsPublic] = useState(Boolean(isPublicProp));
  const [slug, setSlug]         = useState(slugProp || null);
  // V-20 unlisted (party-link) state.
  // SW-B7 row (g): the party link is independent of the listing — linked iff a slug exists.
  const [isUnlisted, setIsUnlisted]   = useState(Boolean(unlistedSlugProp) || visibilityProp === 'unlisted');
  const [unlistedSlug, setUnlistedSlug] = useState(unlistedSlugProp || null);
  const [unlistedCopied, setUnlistedCopied] = useState(false);
  // LIVE (migration 215): "Update open pages live" for the party link, off by default.
  const partyLive = usePartyLiveSwitch(saveId, isUnlisted && !!unlistedSlug);
  // SHARE MODEL: the choice the panel shows; at first the way it is shared, none when it is not.
  const [choice, setChoice] = useState(() => ((isPublicProp && slugProp) ? 'public' : ((unlistedSlugProp || visibilityProp === 'unlisted') ? 'link' : null)));
  const [description, setDescription] = useState(galleryDescription || '');
  const [summary, setSummary] = useState(gallerySummary || '');
  // Gallery display title (migration 147) — empty falls back to the settlement
  // name at the server chokepoint (the 148 tile-rows coalesce).
  const [title, setTitle] = useState(galleryTitle || '');
  const [imageUrl, setImageUrl] = useState(galleryImageUrl || '');
  const [imageAlt, setImageAlt] = useState(galleryImageAlt || '');
  const [tagsInput, setTagsInput] = useState((galleryTags?.length ? galleryTags : suggestedTagsFor(settlement)).join(', '));
  const [busy, setBusy]         = useState(false);
  const [error, setError]       = useState(null);
  const [copied, setCopied]     = useState(false);
  const [savedDetails, setSavedDetails] = useState(false);
  // Opt-in: publish the AI-narrated dossier instead of the raw simulation.
  const [shareNarrated, setShareNarrated] = useState(Boolean(galleryShareNarrated));
  // Opt-in: publish the full DM view (secrets, hooks, notes, compass) unstripped.
  const [shareDm, setShareDm] = useState(Boolean(galleryShareDm));
  // Opt-in: let other users import (clone) this public dossier into their library.
  const [importable, setImportable] = useState(Boolean(galleryImportable));
  // Per-member (per-NPC) visibility overrides (migration 092/093). Each NPC
  // inherits the settlement shareDm flag unless explicitly overridden here; we
  // store ONLY the deltas so the column stays minimal and un-overridden members
  // keep following the settlement flag as it changes.
  const [memberOverrides, setMemberOverrides] = useState(() => (
    galleryMemberOverrides && typeof galleryMemberOverrides === 'object' && !Array.isArray(galleryMemberOverrides)
      ? galleryMemberOverrides
      : {}
  ));
  // SHARE MODEL: the way it is shared now, read from the saved state.
  const way = (isPublic && slug) ? 'public' : ((isUnlisted && unlistedSlug) ? 'link' : 'none');
  // X-24 / X-21: snapshot or live, curate (the hook owns those writes). "Hidden from readers" is drawn under the
  // way it is shared, once shared.
  const watching = way !== 'none' && choice === way;
  const {
    mode, curating, setCurating, veil, share, visitorCopy, veilModel, rumorRows,
    modeRecord, handleMode, handleRefreshSnapshot, handleCurateDone,
  } = useGalleryShareControls({
    saveId, settlement, shareDm, savedShareDm: Boolean(galleryShareDm), memberOverrides, setMemberOverrides, importable, setImportable,
    isPublic, watching, updateSavedSettlement, onSaved, setBusy, setError, galleryMemberOverrides,
  });
  const canonReady = isCampaignCanonized(campaignState);
  // §S4 — derive the public-safe realm-arc digest from the owning campaign's LIVE
  // war/pantheon ledgers. Empty for a no-war/no-deity campaign (the field is then
  // omitted). This is a DERIVED scalar, never the raw chronicle.
  const realmArcSummary = useMemo(() => {
    if (!owningCampaign) return '';
    const ids = new Set((owningCampaign.settlementIds || []).map(String));
    const settlements = (allSaves || [])
      .filter(sv => ids.has(String(sv.id)))
      .map(sv => ({ id: sv.id, name: sv.name || sv.settlement?.name, settlement: sv.settlement }));
    return buildRealmArcSummary({
      worldState: owningCampaign.worldState,
      regionalGraph: owningCampaign.regionalGraph || owningCampaign.worldState?.regionalGraph,
      settlements,
    });
  }, [owningCampaign, allSaves]);
  // Gallery facet snapshot (migration 063). Read from the REAL settlement
  // attributes (not the owner tags): culture + prosperity + patron deity from the
  // persisted data, and the live at-war flag from the owning campaign's war
  // ledger. Captured here so the gallery row can filter on them without
  // recomputing live campaign state. Empty/absent ⇒ omitted (the column nulls).
  const facets = useMemo(() => {
    const warStatus = owningCampaign
      ? settlementWarStatus({
          settlementId: saveId,
          worldState: owningCampaign.worldState,
          regionalGraph: owningCampaign.regionalGraph || owningCampaign.worldState?.regionalGraph,
        })
      : null;
    return {
      facetCulture: settlement?.config?.culture || '',
      facetProsperity: settlement?.economicState?.prosperity || '',
      facetDeity: settlement?.config?.primaryDeitySnapshot?.name || '',
      facetAtWar: warStatus?.atWar === true,
      // GALLERY-2 phase 2 (migration 147): the aliveness snapshot — pulse-history
      // depth + world age band from the owning campaign's LIVE worldState (the
      // same "cannot recompute" posture as atWar). null when campaign-less.
      facetAliveness: computeAliveness(owningCampaign),
    };
  }, [owningCampaign, saveId, settlement]);
  const metadata = useMemo(() => ({
    description,
    summary,
    title,
    imageUrl,
    imageAlt,
    tags: tagsInput,
    shareNarrated,
    shareDm,
    importable,
    // LL-6: with "Reveal DM-private content" off, the held frozen copy is saved clamped to its
    // own public projection (galleryVeil.js :: clampHeldSnapshot; never re-taken from the town).
    memberOverrides: clampHeldSnapshot(memberOverrides, shareDm),
    realmArcSummary,
    ...facets,
  }), [description, summary, title, imageAlt, imageUrl, tagsInput, shareNarrated, shareDm, importable, memberOverrides, realmArcSummary, facets]);

  const hasNarrative = !!(liveAiData?.aiSettlement) || liveAiData?.narrativeMode === 'narrated';
  const hasDailyLife = !!(liveAiData?.aiDailyLife);
  const aiKinds = [hasNarrative && 'narrative', hasDailyLife && 'daily-life'].filter(Boolean).join(' and ');
  // Shown when an AI overlay exists, so the user knows the gallery publishes
  // the raw simulation, not the narrated version.
  const aiOverlayNote = aiKinds ? (
    <div style={{
      width: '100%', display: 'flex', alignItems: 'flex-start', gap: 6,
      padding: '7px 0', marginTop: SP.xs,
      color: 'var(--oc-ink-body)',
      fontFamily: sans, fontSize: proseFontSize(FS.xxs, mobile), lineHeight: 1.45,
    }}>
      {shareNarrated && hasNarrative
        ? <Globe size={12} style={{ marginTop: 1, flexShrink: 0, color: GREEN }} />
        : <Lock size={12} style={{ marginTop: 1, flexShrink: 0, color: 'var(--oc-ink-secondary)' }} />}
      <span>
        {shareNarrated && hasNarrative
          // The chair, 14:05 UTC: under Public with "Reveal DM-private content" on, the last clause is not true, so it goes.
          ? (choice === 'public' && shareDm
            ? <>The page will show your <strong>AI-narrated dossier</strong>. Readers see the narrated prose.</>
            : <>The page will show your <strong>AI-narrated dossier</strong>. Readers see the narrated prose; DM-private content (secrets, hooks, notes) is still removed.</>)
          : <>The page shows the <strong>settlement as simulated</strong>. Your AI {aiKinds} prose stays private and is not included.</>}
      </span>
    </div>
  ) : null;

  if (!auth?.user) return null;
  if (!saveId) {
    return (
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '6px 10px',
        background: 'transparent', color: 'var(--oc-ink-secondary)',
        fontSize: chromeFontSize(FS.xs, mobile), fontFamily: sans, fontStyle: 'italic',
      }}>
        <Lock size={12} /> {W.saveFirst}
      </div>
    );
  }

  async function handlePublish() {
    if (!canonReady) {
      setError(t('errors.shareCanonFirst', { action: t('canon.markCanon') }));
      return;
    }
    // Trust gate (feature doc §1b): never publish a dossier whose facts
    // contradict across surfaces — public content must be internally consistent.
    const { blocking } = validateDossier(settlement);
    if (blocking.length > 0) {
      setError(t('errors.publishBlocked', {
        count: blocking.length,
        issues: blocking.length === 1 ? 'issue' : 'issues',
        details: blocking.map(b => b.description).join(' · '),
      }));
      return;
    }
    setBusy(true); setError(null);
    try {
      // THE FIRST EXPORT: the veil marker with the deltas already held (none after a removal),
      // so the one default set applies; the chosen mode; a live page is view only.
      // 6e: the export saves the switch in this same write, so it freezes by the switch it saves.
      const pageOverrides = writeShareVeil(memberOverrides, readShareVeil(memberOverrides).deltas, modeRecord(mode, shareDm));
      // L1f (READER 3): the row read as it stands; the hides it holds that this export did not open are kept; refused, nothing
      const rowNow = await readRowOverrides(saveId);
      const exportOverrides = rowNow === undefined ? pageOverrides : keepRowHides(rowNow, memberOverrides, pageOverrides);
      const exportImportable = mode === 'live' ? false : importable;
      const newSlug = await publishSettlement(saveId, { ...metadata, memberOverrides: exportOverrides, importable: exportImportable });
      setMemberOverrides(exportOverrides);
      setImportable(exportImportable);
      setSlug(newSlug);
      setIsPublic(true);
      // ONE WAY AT A TIME: a private link it had is parked behind the public page (222).
      setIsUnlisted(false);
      setUnlistedSlug(null);
      setChoice('public');
      // Best-effort: update the cached saved-settlement row so other
      // surfaces (Settlements panel, AccountPage) see the new state
      // without a refetch. updateSavedSettlement may not be defined
      // in older builds — fall through silently if so.
      try {
        updateSavedSettlement?.(saveId, {
          is_public: true,
          public_slug: newSlug,
          visibility: 'public',
          unlisted_slug: null,
          gallery_description: description,
          gallery_summary: summary,
          gallery_title: title,
          gallery_image_url: imageUrl,
          gallery_image_alt: imageAlt,
          gallery_tags: tagsInput.split(',').map(tag => tag.trim()).filter(Boolean),
          gallery_share_dm: shareDm,
          gallery_share_narrated: shareNarrated,
          gallery_importable: exportImportable,
          gallery_member_overrides: exportOverrides,
        });
      } catch { /* non-fatal */ }
    } catch (e) {
      setError(shareErrorWords(e, W.shareFailed));
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveDetails() {
    if (!saveId) return;
    setBusy(true);
    setError(null);
    setSavedDetails(false);
    try {
      await updateGalleryMetadata(saveId, metadata);
      // Patch the cached save with EVERY field just persisted — including the two
      // share toggles, which were previously omitted. This keeps the cached save
      // truthful for the surfaces that re-render ShareToGallery straight from it
      // (OutputContainer / SettlementDetail) without waiting for a cloud refetch.
      // (This patch is NOT what fixed the disappearing gallery card — that card
      // gates on public_slug, which the Object.assign merge always preserves; the
      // reload below is what fixes it.)
      // ⚠ NOT ONLY CACHE HYGIENE SINCE 6e (the ledger-leak cure): `gallery_share_dm` here comes
      // back to this dialog as the prop `galleryShareDm`, the row's SAVED switch, by which the
      // share hook freezes a refresh or a mode change and clamps curate Done
      // (useGalleryShareControls.js :: savedShareDm). Without it, "untick, Save gallery details,
      // Refresh snapshot now" would store a DM-wide copy under a switch just saved off. Pinned by
      // tests/components/shareToGalleryHeldCopy.test.jsx (R14).
      updateSavedSettlement?.(saveId, {
        gallery_description: description,
        gallery_summary: summary,
        gallery_title: title,
        gallery_image_url: imageUrl,
        gallery_image_alt: imageAlt,
        gallery_tags: tagsInput.split(',').map(tag => tag.trim()).filter(Boolean),
        gallery_share_dm: shareDm,
        gallery_share_narrated: shareNarrated,
        gallery_importable: importable,
        gallery_member_overrides: metadata.memberOverrides,
      });
      setSavedDetails(true);
      setTimeout(() => setSavedDetails(false), 1600);
      // Contextual refresh: only the gallery-detail owner card passes onSaved,
      // which re-fetches the public dossier in place so the live view reflects
      // the new narrated / DM-visibility choices. (A full page reload would land
      // on a fresh gallery URL with no saves hydrated, dropping the owner card —
      // see GalleryDetail.) The dossier/settlement editor usages omit onSaved.
      onSaved?.();
    } catch (e) {
      setError(shareErrorWords(e, W.saveFailed));
    } finally {
      setBusy(false);
    }
  }


  function handleCopy() {
    if (!slug || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(publicUrlFor(slug))
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => { /* clipboard refused; nothing to do */ });
  }

  // ── V-20 UNLISTED SHARING (party link) ────────────────────────────────────
  // PRIVATE LINK: share_settlement_unlisted ends Public itself and brings a parked link back (222). The narrated
  // switch, drawn under both choices, is saved with it.
  async function handleShareLink() {
    setBusy(true); setError(null);
    try {
      if (hasNarrative) await updateGalleryMetadata(saveId, { shareNarrated });
      const newSlug = await shareSettlementUnlisted(saveId);
      setUnlistedSlug(newSlug);
      setIsUnlisted(true);
      setIsPublic(false);
      setChoice('link');
      try {
        updateSavedSettlement?.(saveId, { is_public: false, visibility: 'unlisted', unlisted_slug: newSlug, gallery_share_narrated: shareNarrated });
      } catch { /* non-fatal */ }
    } catch (e) {
      setError(shareErrorWords(e, W.linkFailed));
    } finally {
      setBusy(false);
    }
  }

  // Shared by a private link: "Save" keeps the one choice drawn under it that is saved with the share.
  async function handleSaveLink() {
    setBusy(true); setError(null); setSavedDetails(false);
    try {
      await updateGalleryMetadata(saveId, { shareNarrated });
      try { updateSavedSettlement?.(saveId, { gallery_share_narrated: shareNarrated }); } catch { /* non-fatal */ }
      setSavedDetails(true);
      setTimeout(() => setSavedDetails(false), 1600);
    } catch (e) {
      setError(shareErrorWords(e, W.saveFailed));
    } finally {
      setBusy(false);
    }
  }

  async function handleRotateUnlisted() {
    setBusy(true); setError(null);
    try {
      const newSlug = await rotateSettlementUnlistedSlug(saveId);
      setUnlistedSlug(newSlug);
      try { updateSavedSettlement?.(saveId, { unlisted_slug: newSlug }); } catch { /* non-fatal */ }
    } catch (e) {
      setError(shareErrorWords(e, W.newLinkFailed));
    } finally {
      setBusy(false);
    }
  }

  // STOP SHARING: neither address opens it; nothing is deleted and no other choice is cleared (222, G3, G5, G8).
  async function handleStop() {
    setBusy(true); setError(null);
    try {
      await stopSharingSettlement(saveId);
      setIsPublic(false);
      setIsUnlisted(false);
      setUnlistedSlug(null);
      setChoice(null);
      try { updateSavedSettlement?.(saveId, { is_public: false, visibility: 'public', unlisted_slug: null }); } catch { /* non-fatal */ }
    } catch (e) {
      setError(shareErrorWords(e, W.stopFailed));
    } finally {
      setBusy(false);
    }
  }

  function handleCopyUnlisted() {
    if (!unlistedSlug || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(publicUrlFor(unlistedSlug))
      .then(() => {
        setUnlistedCopied(true);
        setTimeout(() => setUnlistedCopied(false), 2000);
      })
      .catch(() => { /* clipboard refused */ });
  }

  // THE APPLY BUTTON, by what the choice asks.
  const applyWords = choice === 'stop' ? W.applyStop
    : way === 'none' ? W.applyShare
      : choice === way ? W.applySave
        : (choice === 'public' ? W.applyToPublic : W.applyToLink);
  function handleApply() {
    if (choice === 'stop') return handleStop();
    if (choice === 'public') return way === 'public' ? handleSaveDetails() : handlePublish();
    if (choice === 'link') return way === 'link' ? handleSaveLink() : handleShareLink();
    return undefined;
  }
  const applyDisabled = choice === 'public' && way !== 'public' && !canonReady;

  const CHOICES = [
    { id: 'public', words: W.choicePublic, note: W.choicePublicNote },
    { id: 'link', words: W.choiceLink, note: W.choiceLinkNote },
    ...(way !== 'none' ? [{ id: 'stop', words: W.choiceStop, note: W.choiceStopNote }] : []),
  ];
  const noteStyle = { color: 'var(--oc-ink-secondary)', fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile) };
  const choices = (
    <div role="radiogroup" aria-label="Share" style={{ display: 'grid', gap: SP.sm, width: '100%' }}>
      {CHOICES.map(c => (
        <label key={c.id} htmlFor={`share-choice-${c.id}`} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer' }}>
          <input
            id={`share-choice-${c.id}`}
            aria-label={c.words}
            type="radio"
            name={`share-choice-${saveId}`}
            checked={choice === c.id}
            onChange={() => { setChoice(c.id); setError(null); }}
            style={{ marginTop: 3, flexShrink: 0 }}
          />
          <span style={{ display: 'grid', gap: 2 }}>
            <strong style={{ color: 'var(--oc-ink-deepest)', fontFamily: sans, fontSize: chromeFontSize(FS.sm, mobile) }}>{c.words}</strong>
            <span style={noteStyle}>{c.note}</span>
          </span>
        </label>
      ))}
    </div>
  );
  // The notes on a switch (the seating's ruling (i)).
  const switchNote = (way === 'link' && choice === 'public') ? W.toPublicNote
    : (way === 'public' && choice === 'link') ? W.toLinkNote : null;

  const publicControls = choice === 'public' && (
    <div style={{ width: '100%', display: 'grid', gap: SP.sm }}>
      {way === 'public' && (
        <Button
          variant="gold"
          size="sm"
          onClick={handleCopy}
          icon={copied ? <Check size={12} /> : <Copy size={12} />}
          style={{ justifySelf: 'start' }}
        >
          {copied ? W.copied : W.copyLink}
        </Button>
      )}
      <Field label={W.galleryTitle} hint={W.galleryTitleNote} htmlFor="share-to-gallery-title">
        <input
          id="share-to-gallery-title"
          aria-label={W.galleryTitle}
          value={title}
          maxLength={120}
          onChange={event => setTitle(event.target.value)}
          placeholder={settlement?.name || 'Settlement name'}
          style={textFieldStyle}
        />
      </Field>
      <Field label={W.summary} hint={W.summaryNote} htmlFor="share-to-gallery-summary">
        <textarea
          id="share-to-gallery-summary"
          aria-label={W.summary}
          value={summary}
          maxLength={SUMMARY_LIMIT}
          rows={3}
          onChange={event => setSummary(Array.from(event.target.value).slice(0, SUMMARY_LIMIT).join(''))}
          style={{ ...textFieldStyle, resize: 'vertical' }}
        />
        <span style={{ justifySelf: 'end', color: 'var(--oc-ink-secondary)', fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile) }}>
          {Array.from(summary).length} / {SUMMARY_LIMIT}
        </span>
      </Field>
      <Field label={W.description} hint={W.descriptionNote}>
        <GalleryDescriptionEditor value={description} onChange={setDescription} />
      </Field>
      <Field label="Cover image">
        <CoverImageField
          value={imageUrl}
          onChange={setImageUrl}
          ownerId={auth?.user?.id}
          settlementId={saveId}
          alt={imageAlt || settlement?.name || ''}
        />
      </Field>
      <Field label={W.imageDescription} hint={W.imageDescriptionNote} htmlFor="share-to-gallery-image-alt">
        <input
          id="share-to-gallery-image-alt"
          aria-label={W.imageDescription}
          value={imageAlt}
          onChange={event => setImageAlt(event.target.value)}
          placeholder={settlement?.name ? `Image for ${settlement.name}` : 'Image description'}
          style={textFieldStyle}
        />
      </Field>
      <Field label="Gallery tags" htmlFor="share-to-gallery-tags">
        <input
          id="share-to-gallery-tags"
          aria-label="Gallery tags"
          value={tagsInput}
          onChange={event => setTagsInput(event.target.value)}
          placeholder="frontier, high magic, unstable"
          style={textFieldStyle}
        />
      </Field>
      {/* Owner opt-in: expose the full DM-private layer publicly. Off by default. */}
      <label htmlFor="share-to-gallery-dm" style={{
        display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer',
        padding: `${SP.sm}px 0`,
      }}>
        <input
          id="share-to-gallery-dm"
          type="checkbox"
          aria-label="Reveal DM-private content"
          checked={shareDm}
          onChange={event => setShareDm(event.target.checked)}
          style={{ marginTop: 2, flexShrink: 0 }}
        />
        <span style={{ color: 'var(--oc-ink-body)', fontFamily: sans, fontSize: proseFontSize(FS.xxs, mobile), lineHeight: 1.45, display: 'flex', alignItems: 'flex-start', gap: 5 }}>
          <AlertCircle size={12} style={{ marginTop: 1, flexShrink: 0, color: shareDm ? RED : 'var(--oc-ink-secondary)' }} />
          <span>
            <strong style={{ color: shareDm ? RED : 'var(--oc-ink-deepest)' }}>Reveal DM-private content</strong>. Secrets, plot hooks, NPC goals and relationships, your DM notes, and the DM Compass become <strong>publicly visible</strong> to anyone who opens this gallery page. Off by default; save details (or re-share) to apply.
          </span>
        </span>
      </label>
      {/* Owner opt-in: allow other users to import (clone) this public dossier. */}
      <label htmlFor="share-to-gallery-importable" style={{
        display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer',
        padding: `${SP.sm}px 0`,
      }}>
        <input
          id="share-to-gallery-importable"
          type="checkbox"
          aria-label="Allow others to import this settlement"
          checked={importable && mode !== 'live'}
          disabled={mode === 'live'}
          onChange={event => setImportable(event.target.checked)}
          style={{ marginTop: 2, flexShrink: 0 }}
        />
        <span style={{ color: 'var(--oc-ink-body)', fontFamily: sans, fontSize: proseFontSize(FS.xxs, mobile), lineHeight: 1.45 }}>
          <strong style={{ color: 'var(--oc-ink-deepest)' }}>Allow others to import this settlement</strong>. Let other DMs clone the public version into their own library. Private DM content (secrets, notes) is never included in an import. Off by default; save details (or re-share) to apply.
          {mode === 'live'
            ? <> A live page is view only: import stays off.</>
            : <> An import copies the public dossier, which still includes what you hide from visitors. It copies the settlement as it is today, not the frozen copy.</>}
        </span>
      </label>
      {/* Per-member (per-NPC) visibility (migration 092/093). Self-hides when the
          settlement has no member NPCs. Each member defaults to the settlement's
          DM-reveal and import flags; a per-member toggle overrides just that NPC. */}
      <GalleryMemberVisibility
        settlement={settlement}
        shareDm={shareDm}
        importable={importable}
        memberOverrides={memberOverrides}
        setMemberOverrides={setMemberOverrides}
      />
      <GalleryModeRow mode={mode} onMode={handleMode} share={share} onRefresh={handleRefreshSnapshot} busy={busy} exported={way === 'public'} />
      <span style={noteStyle}>
        {canonReady
          ? 'Your email stays private. Your settlement’s event chronicle (event titles and summaries) is publicly visible on the Gallery page.'
          : `${t('canon.markCanon')} before sharing the dossier publicly.`}
      </span>
    </div>
  );

  const linkControls = choice === 'link' && way === 'link' && (
    <UnlistedShareBar copied={unlistedCopied} busy={busy} onCopy={handleCopyUnlisted} onRotate={handleRotateUnlisted}
      live={partyLive.live} liveBusy={partyLive.busy} liveError={partyLive.error} onLive={partyLive.toggle} />
  );

  // Under both choices: the narrated switch (with what the page will show), and, once shared that way, what is hidden.
  const bothControls = (choice === 'public' || choice === 'link') && (
    <div style={{ width: '100%', display: 'grid', gap: SP.sm }}>
      {hasNarrative && (
        <label htmlFor="share-to-gallery-narrated" style={{
          display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer',
          padding: `${SP.sm}px 0`,
        }}>
          <input
            id="share-to-gallery-narrated"
            type="checkbox"
            aria-label="Share the AI-narrated version"
            checked={shareNarrated}
            onChange={event => setShareNarrated(event.target.checked)}
            style={{ marginTop: 2, flexShrink: 0 }}
          />
          <span style={{ color: 'var(--oc-ink-body)', fontFamily: sans, fontSize: proseFontSize(FS.xxs, mobile), lineHeight: 1.45 }}>
            <strong style={{ color: 'var(--oc-ink-deepest)' }}>Share the AI-narrated version</strong> instead of the settlement as simulated. Readers see your narrated prose; DM-private content is removed{choice === 'public' ? ' unless you enable the option below' : ''}.
          </span>
        </label>
      )}
      {aiOverlayNote}
      {watching && (
        <HiddenFromReaders veil={veil} veilModel={veilModel} visitorCopy={visitorCopy}
          curating={curating} setCurating={setCurating} onCurateDone={handleCurateDone} rumors={rumorRows} />
      )}
    </div>
  );

  return (
    <div style={{ display: 'grid', gap: SP.sm, fontFamily: sans, width: '100%' }}>
      {choices}
      {switchNote && <strong style={{ color: 'var(--oc-ink-deepest)', fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile) }}>{switchNote}</strong>}
      {linkControls}
      {publicControls}
      {bothControls}
      {error && (
        <span role="alert" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: chromeFontSize(FS.xs, mobile), color: RED }}>
          <AlertCircle size={11} /> {error}
        </span>
      )}
      {choice && (
        <Button
          variant="gold"
          size="sm"
          onClick={handleApply}
          busy={busy}
          disabled={applyDisabled}
          icon={choice === 'public' ? <Globe size={12} /> : null}
          style={{ justifySelf: 'start' }}
        >
          {savedDetails && choice === way ? W.saved : applyWords}
        </Button>
      )}
    </div>
  );
}
