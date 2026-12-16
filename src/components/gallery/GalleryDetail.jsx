import React from 'react';

import { t } from '../../copy/index.js';
import {
  BLUE, BLUE_BG, BODY, BORDER, CARD, CARD_ALT, FS, GOLD, GREEN, GREEN_BG, INK, MUTED, PAGE_MAX, RED, RED_BG, SP, sans } from '../theme.js';
import { formatDate, formatNumber, GALLERY_RESPONSIVE_CSS, human, shareGalleryDossier, voteCountLabel } from './galleryUtils.js';
import { useStore } from '../../store/index.js';
import { sanitizeGalleryHtml } from '../../lib/sanitizeGalleryHtml.js';
import { resolveSettlementTerrain } from '../../domain/resolveTerrain.js';
import { setSharedDossierMeta } from '../../lib/seoDossier.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { clampAliveness } from '../../lib/galleryAliveness.js';
import { settlementCardImage } from '../../domain/display/tierStockImage.js';
import { ActionLine } from '../organic/ActionLine.jsx';
import Button from '../primitives/Button.jsx';
import AvailableAtLaunchPill from '../primitives/AvailableAtLaunchPill.jsx';
import { purchasesOpen } from '../../lib/launchGate.js';
import DesktopOnlyGate from '../primitives/DesktopOnlyGate.jsx';
import ShareToGallery from '../ShareToGallery.jsx';
import GalleryComments from './GalleryComments.jsx';
import GalleryMoreByCreator from './GalleryMoreByCreator.jsx';
import GalleryReactionChips from './GalleryReactionChips.jsx';
import GalleryReportDialog from './GalleryReportDialog.jsx';
import './galleryVisit.css';
import { staffUnlocksPaidFeatures } from '../../lib/staffEntitlements.js';
import { chromeFontSize } from '../../design/proseScale.js';

const PublicDossierView = React.lazy(() => import('../PublicDossierView.jsx'));
// The players' page (SW-B7 row (b)): a party link renders here, never the gallery's
// social chrome below.
const PartyLinkView = React.lazy(() => import('../PartyLinkView.jsx'));
// "How it was made" (the drawer the strip over the dossier opened) is a line of the box's actions on a visitor's page.
const SimulationDrawer = React.lazy(() => import('../dossier/SimulationDrawer.jsx'));
/** The drawer's own press, drawn as an action line (the drawer hands its press `onClick` and its words). */
function SimLine({ onClick, children }) { return <ActionLine words={children} onClick={onClick} />; }
/** The comments' address: the box's last "Jump to" entry points at it. */
const COMMENTS_ID = 'gallery-comments';

function StatusMessage({ tone = 'info', children }) {
  const mobile = useIsMobile();
  const cfg = tone === 'success'
    ? { border: GREEN, bg: GREEN_BG, color: GREEN }
    : tone === 'danger'
      ? { border: RED, bg: RED_BG, color: RED }
      : { border: BLUE, bg: BLUE_BG, color: BLUE };
  return (
    // Announce to screen readers, matching GalleryList's StatusMessage (this
    // detail-page copy was silent): an error is assertive, success/info polite.
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      aria-live={tone === 'danger' ? 'assertive' : 'polite'}
      style={{ border: `1px solid ${cfg.border}`, background: cfg.bg, color: cfg.color, padding: SP.sm, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 850 }}
    >
      {children}
    </div>
  );
}

export default function GalleryDetail({
  dossier,
  loading,
  error,
  actionError,
  actionNotice,
  onBack,
  onOpen,
  onVote,
  onReact,
  onReport,
  onImport,
  onCommentCountChange,
  voteBusy,
  reactionBusyKey,
  reportBusy,
  importBusy,
  imported,
  auth,
  onNavigate,
}) {
  // Mobile is a read + light-act surface for a dossier: the public view, Import,
  // Vote, Share, and Report stay live, but the owner's ShareToGallery listing
  // editor (a full authoring form) defers to desktop.
  const mobile = useIsMobile();
  const isMobile = useIsMobile();
  const setAuthModalOpen = useStore(s => s.setAuthModalOpen);
  const [shared, setShared] = React.useState(false);
  const onShare = async () => {
    const r = await shareGalleryDossier({ slug: dossier?.slug, name: dossier?.name || dossier?.settlement?.name });
    if (r.ok) { setShared(true); setTimeout(() => setShared(false), 1600); }
  };
  // §4 — owner controls. The viewer owns this dossier iff one of their saved
  // settlements is published under this slug (saves carry public_slug). Pure
  // client; the public dossier itself is anonymized.
  const savedSettlements = useStore(s => s.savedSettlements);
  const ownedSave = (auth?.user && dossier?.slug)
    ? (savedSettlements || []).find(sv => sv.public_slug && sv.public_slug === dossier.slug)
    : null;

  // Rich unfurl for the share loop: once the (already public, sanitized) dossier
  // is loaded, upgrade the document head to the settlement's real name + coarse
  // facts and emit its CreativeWork JSON-LD. applyDocumentHead already pointed
  // og:image at the dynamic card from the slug; this adds the named title so the
  // share reads as THIS settlement, not the generic gallery. The next route
  // change's applyDocumentHead resets everything.
  React.useEffect(() => {
    if (dossier?.slug) setSharedDossierMeta(dossier);
  }, [dossier]);

  if (loading) {
    // Skeleton the dossier open so the detail load reads as a page, not a bare
    // sentence: an aria-hidden hero placeholder (mirrors the GalleryImage hero
    // height) inside the page container, with the polite announce on the wrapper.
    return (
      <div role="status" aria-live="polite" style={{ maxWidth: PAGE_MAX, margin: '0 auto', padding: `${SP.lg}px ${SP.lg}px`, display: 'grid', gap: SP.lg }}>
        {/* The loading plate is a rule-framed block, not a lifted card — depth is
            ink, never elevation. The z-axis shadow and its rgba are struck; the
            1px rule already tells the eye where the plate ends. */}
        <div aria-hidden="true" style={{ border: `1px solid ${BORDER}`, background: CARD, minHeight: 310 }} />
        <div style={{ color: MUTED, fontFamily: sans, fontSize: FS.sm, textAlign: 'center' }}>
          Opening settlement...
        </div>
      </div>
    );
  }

  if (error || !dossier) {
    return (
      <div style={{ maxWidth: PAGE_MAX, margin: '0 auto', padding: SP.xl, display: 'grid', gap: SP.md }}>
        <Button variant="ghost" onClick={onBack} style={{ justifySelf: 'start' }}>
          {t('gallery.backToList')}
        </Button>
        <div style={{ border: `1px solid ${BORDER}`, background: CARD, color: BODY, padding: SP.xl, textAlign: 'center' }}>
          {error || 'This settlement is not available.'}
        </div>
      </div>
    );
  }

  // THE PLAYERS' PAGE (the owner's word, SW-B7 row (b)): a party link (an unlisted
  // slug) is not a gallery listing — no votes, comments, reactions, view count,
  // share-to-social, Import or "more by this creator". PartyLinkView keeps the
  // title, the author's name, the dossier in the player view and a quiet Report.
  if (dossier.unlisted) {
    const statusLine = (actionError || actionNotice) ? (
      <>
        {actionError && <StatusMessage tone="danger">{actionError}</StatusMessage>}
        {actionNotice && <StatusMessage tone="success">{actionNotice}</StatusMessage>}
      </>
    ) : null;
    return (
      <React.Suspense fallback={<p role="status" style={{ color: MUTED, fontFamily: sans, fontSize: FS.sm, textAlign: 'center' }}>Opening settlement...</p>}>
        <PartyLinkView dossier={dossier} auth={auth} onReport={onReport} reportBusy={reportBusy} statusLine={statusLine} />
      </React.Suspense>
    );
  }

  // THE BAR'S VISITOR FACTS (X-5 point 2 (b), point 3): what the card over the dossier printed of the listing, now on the dark bar:
  // the listing's title, the terrain, the living world's figure, and at its right end the day it was shared and the count of views. THE ONE terrain read
  // (domain/resolveTerrain.js), as the card's line read it.
  const living = clampAliveness(dossier.aliveness);
  const barVisit = {
    name: dossier.name || dossier.settlement?.name || t('gallery.untitled'),
    facts: [resolveSettlementTerrain(dossier.settlement), living === null ? null : `Living world ${living}`].filter(Boolean),
    // V2 (the chair's order of 01:07 UTC on 2026-12-16): the count of views stands beside the day it was shared, in its letters:
    // the count the lower sheet printed, from the same field, in the same words.
    end: [dossier.publishedAt ? `shared ${formatDate(dossier.publishedAt)}` : null, `${formatNumber(dossier.viewCount)} views`].filter(Boolean),
  };

  // Importing another DM's settlement is a premium feature (parity with map
  // import); sharing your own to the gallery is free. tier==='premium' covers
  // Cartographer + Founder; dev/admin pass for testing.
  const isPremium = auth?.tier === 'premium' || staffUnlocksPaidFeatures(auth?.role);
  // Base eligibility: an owner-opted-in importable dossier the signed-in viewer
  // doesn't already own. A non-premium viewer still sees an "Import (premium)"
  // upgrade next-step (not a dead-end) that routes to pricing.
  const importEligible = dossier.importable && auth?.user && !ownedSave;
  // Purchases stay closed until launch (lib/launchGate.js): the non-premium
  // "Import (premium)" step toward pricing is inert and says it waits for launch.
  // A premium viewer's Import is not a purchase and is unchanged.
  const purchasesAreOpen = purchasesOpen();
  const signedIn = !!auth?.user;
  // THE OWNER'S RULE (X-4 point 2 (c)): an action that needs an account keeps its words for a signed-out reader, and its press
  // opens the sign-in pop-up that exists.
  const signIn = () => setAuthModalOpen?.(true);

  // THE BOX'S ACTIONS (X-5 point 2 (b), points 5 to 7, and its two decisions), in this order: Import (where the maker allows a
  // copy; else "Forge your own"), Vote with its up arrow and count, Copy link, How it was made, and Report a little apart.
  const first = importEligible && isPremium
    ? { id: 'gv-import', words: imported ? 'Imported' : 'Import', onAction: () => onImport?.(dossier), busy: !!importBusy, disabled: !!imported,
      quiet: !!imported, hint: imported ? null : 'Clone the public-safe version into your library' }
    : importEligible
      ? { id: 'gv-import', words: 'Import (premium)', onAction: () => onNavigate?.('pricing'), disabled: !purchasesAreOpen, launch: !purchasesAreOpen,
        hint: 'Cartographer can import settlements.' }
      : dossier.importable && !signedIn && !ownedSave
        ? { id: 'gv-import', words: 'Import', onAction: signIn }
        // No import path: the highest-intent page is never a dead-end (P9).
        : { id: 'gv-forge', words: t('gallery.forgeYourOwn'), onAction: () => onNavigate?.('generate') };
  const votes = Math.max(0, Number(dossier.netVotes) || 0);
  const voted = !!dossier.voteState?.voted;
  const voteName = signedIn ? (voted ? 'Remove upvote' : 'Upvote') : 'Sign in to vote';
  const visit = {
    acts: [
      first,
      { id: 'gv-vote', words: <>Vote<span className="gv-vote" aria-hidden="true">{'\u25B4'}</span></>, state: String(votes), pressed: voted,
        disabled: !!voteBusy, label: `${voteName} (${voteCountLabel(votes)})`, onAction: signedIn ? () => onVote?.(dossier) : signIn },
      { id: 'gv-copy', words: 'Copy link', state: shared ? 'Link copied' : null, onAction: onShare },
      { id: 'gv-made', node: (
        <React.Suspense fallback={<ActionLine words="How it was made" disabled />}>
          <SimulationDrawer settlement={dossier.settlement} as={SimLine} />
        </React.Suspense>
      ) },
      { id: 'gv-report', apart: true, node: signedIn ? (
        <GalleryReportDialog dossier={dossier} auth={auth} disabled={reportBusy} onReport={onReport}
          trigger={({ onClick, disabled }) => <ActionLine words="Report" onClick={onClick} disabled={!!disabled} />} />
      ) : <ActionLine words="Report" onClick={signIn} /> },
    ],
    tail: { href: `#${COMMENTS_ID}`, words: `Comments (${Math.max(0, Number(dossier.commentCount) || 0)})` },
  };
  // THE GROUND (X-5 point 2 (b), point 2): the picture the card drew, by the same precedence (the maker's own, else the tier's).
  const ground = settlementCardImage(dossier.imageUrl, dossier.tier);

  return (
    <div className="gv-page">
      <style>{GALLERY_RESPONSIVE_CSS}</style>
      <div className="gv-ground" aria-hidden="true" style={ground ? { backgroundImage: `url("${String(ground).replace(/"/g, '%22')}")` } : undefined} />
      <div className="gv-body" style={{ maxWidth: PAGE_MAX }}>
        <div className="gv-band" aria-hidden="true" />
        {actionError && <StatusMessage tone="danger">{actionError}</StatusMessage>}
        {actionNotice && <StatusMessage tone="success">{actionNotice}</StatusMessage>}
        {ownedSave && (
          <div style={{ border: `1px solid ${GOLD}`, background: CARD_ALT, padding: SP.md, display: 'grid', gap: SP.sm }}>
            <div style={{ color: INK, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 950, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Your gallery listing
            </div>
            {/* The listing editor (image crop, description, tags, visibility) is a
                full authoring form, so on mobile it defers to desktop. The public
                dossier below stays fully readable, and its actions stay live,
                so a mobile owner can still read and act on their listing. */}
            {isMobile ? (
              <DesktopOnlyGate
                title="Edit your listing on a larger screen"
                message={null}
              />
            ) : (
              <ShareToGallery
                saveId={ownedSave.id}
                isPublic={ownedSave.is_public}
                publicSlug={ownedSave.public_slug}
                visibility={ownedSave.visibility}
                unlistedSlug={ownedSave.unlisted_slug}
                campaignState={ownedSave.campaignState}
                settlement={ownedSave.settlement}
                galleryDescription={ownedSave.gallery_description}
                galleryTitle={ownedSave.gallery_title}
                galleryImageUrl={ownedSave.gallery_image_url}
                galleryImageAlt={ownedSave.gallery_image_alt}
                galleryTags={ownedSave.gallery_tags}
                galleryShareNarrated={ownedSave.gallery_share_narrated}
                galleryShareDm={ownedSave.gallery_share_dm}
                galleryImportable={ownedSave.gallery_importable}
                galleryMemberOverrides={ownedSave.gallery_member_overrides}
                // Re-fetch the dossier in place after a save so the public view
                // reflects the new narrated / DM-visibility choices — WITHOUT a full
                // page reload (which would land on a fresh gallery URL where saves
                // aren't hydrated, dropping this very card until you navigate away).
                onSaved={() => { if (dossier?.slug) onOpen?.(dossier.slug, { replace: true }); }}
              />
            )}
          </div>
        )}
        <section style={{ minWidth: 0 }}>
          <React.Suspense fallback={<p style={{ color: MUTED, fontFamily: sans, fontSize: FS.sm }}>Opening the dossier…</p>}>
            <PublicDossierView dossier={dossier} showHeader={false} rail={{ visit }} barVisit={barVisit} />
          </React.Suspense>
        </section>
        {/* V4 (the chair's message of 01:18 UTC on 2026-12-16): at the foot of the settlement's sheet ONE gold ink blot, the site's
            main button, carrying the SAME control as the box's first Actions line (`first`, above): its words, its handler, its
            state, shown wherever that line is; signed out, where the line opens the sign-in pop-up, so does this, by the same
            call. The line stays in the box. Waiting for launch it wears the site's own launch pill, as the page's button did. */}
        <div className="gv-make">
          <Button variant="primary" size="lg" onClick={first.onAction} busy={!!first.busy} disabled={!!first.disabled || !!first.busy}
            title={typeof first.hint === 'string' ? first.hint : undefined} style={first.launch ? { flexWrap: 'wrap' } : undefined}>
            {first.words}
            {first.launch && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
          </Button>
        </div>
        {/* THE LOWER SHEET (X-5 point 2 (b), point 8): after a gap of the ground, "From the maker" with the description, the tags,
            the reactions and the views, then the comments (X-5 point 2 (a)). */}
        <div className="gv-sheet">
          <h2 className="gv-sheet__title">From the maker</h2>
          {dossier.description ? (
            <div className="sf-rich gv-sheet__words" dangerouslySetInnerHTML={{ __html: sanitizeGalleryHtml(dossier.description) }} />
          ) : (
            <p className="gv-sheet__words" style={{ color: MUTED, fontStyle: 'italic' }}>
              No public creator description was added.
            </p>
          )}
          {dossier.tags?.length > 0 && <p className="gv-sheet__quiet" style={{ textTransform: 'capitalize' }}>{dossier.tags.map(human).join(' \u00B7 ')}</p>}
          {/* Structured reactions (GALLERY-2 phase 2) — the six fixed phrases.
              Rendered for everyone (anon included, counts visible); the press
              itself routes through the hook's sign-in guard — caps bind
              actions, never rendering. */}
          <GalleryReactionChips
            state={dossier.reactionState}
            itemId={dossier.id}
            busyKey={reactionBusyKey}
            onReact={key => onReact?.(dossier, key)}
          />
          <hr className="gv-sheet__rule" />
          <GalleryComments id={COMMENTS_ID} dossier={dossier} auth={auth} onCountChange={onCommentCountChange} onSignIn={signIn} />
          <GalleryMoreByCreator items={dossier.moreByCreator || []} onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}
