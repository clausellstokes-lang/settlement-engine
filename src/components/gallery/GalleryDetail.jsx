import React from 'react';

import { t } from '../../copy/index.js';
import {
  BLUE, BLUE_BG, BORDER, CARD, CARD_ALT, FS, GOLD, GREEN, GREEN_BG, INK, MUTED, PAGE_MAX, RED, RED_BG, SP, sans } from '../theme.js';
import { formatDate, formatNumber, GALLERY_RESPONSIVE_CSS, human, shareGalleryDossier, voteCountLabel } from './galleryUtils.js';
import { useStore } from '../../store/index.js';
import { sanitizeGalleryHtml } from '../../lib/sanitizeGalleryHtml.js';
import { resolveSettlementTerrain } from '../../domain/resolveTerrain.js';
import { setSharedDossierMeta } from '../../lib/seoDossier.js';
import { setViewStateTitle } from '../../lib/seo.js';
import { NOT_OPEN_TITLE, SHARE_ENDED, SHARE_LINK_NOT_AVAILABLE } from '../../hooks/useGalleryPageState.js';
import { backgroundImageUrl } from '../../config/pageBackgrounds.js';

/** (56) the Gallery's own painting, under the page of a settlement that does not open */
const GALLERY_PAINTING = backgroundImageUrl('gallery');
import useIsMobile from '../../hooks/useIsMobile.js';
import { settlementCardImage } from '../../domain/display/tierStockImage.js';
import { ActionLine } from '../organic/ActionLine.jsx';
import InkMark from '../primitives/InkMark.jsx';
import Button from '../primitives/Button.jsx';
import { purchasesOpen } from '../../lib/launchGate.js';
import SharingPress from './SharingPress.jsx';
import GalleryComments from './GalleryComments.jsx';
import FromTheMaker from './FromTheMaker.jsx';
import PublicAvatar from '../primitives/PublicAvatar.jsx';
import MakerLink from './MakerLink.jsx';
import { servedMakerName } from '../../lib/publicIdentity.js';
import { SectionHead } from '../organic/Devices.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import ReadersSay from './ReadersSay.jsx';
import GalleryReportDialog from './GalleryReportDialog.jsx';
import './galleryVisit.css';
import '../../styles/wash/wash-gallery.css';
import { staffUnlocksPaidFeatures } from '../../lib/staffEntitlements.js';
import { chromeFontSize } from '../../design/proseScale.js';

const PublicDossierView = React.lazy(() => import('../PublicDossierView.jsx'));
// The players' page (SW-B7 row (b)): a party link renders here, never the gallery's
// social chrome below.
const PartyLinkView = React.lazy(() => import('../PartyLinkView.jsx'));
/** A word in the sheet's case: its first letter up. */
const sheetCase = (w) => (w ? String(w)[0].toUpperCase() + String(w).slice(1) : w);
/** The comments' address (in the Community tab's "Comments" page). */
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
  const setAuthModalOpen = useStore(s => s.setAuthModalOpen);
  // what the press came to: the device's sheet took it, the link was copied, or neither (NEW WORDS 4, rows 237 and 243)
  const [shared, setShared] = React.useState(/** @type {'share'|'copy'|'no'|null} */ (null));
  const onShare = async () => {
    const r = await shareGalleryDossier({ slug: dossier?.slug, name: dossier?.name || dossier?.settlement?.name });
    if (r.ok) { setShared(r.method); setTimeout(() => setShared(null), 1600); } else if (!r.cancelled) setShared('no');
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
    // a private link's page takes no more than its name in the tab (row 259)
    if (dossier?.slug && !dossier.unlisted) setSharedDossierMeta(dossier);
  }, [dossier]);
  // THE TAB NAMES THE SETTLEMENT (row 259): kept as the page's own title, so the route's head, set after, does not wipe it
  const tabName = dossier?.name || dossier?.settlement?.name || null;
  React.useEffect(() => {
    setViewStateTitle('gallery', tabName);
    return () => { setViewStateTitle('gallery', null); };
  }, [tabName]);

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
          Opening the settlement…
        </div>
      </div>
    );
  }

  // A SETTLEMENT THAT DOES NOT OPEN (GALLERY VISITOR 1, (55) and (56); the chair's orders of 12:21 and 12:38 UTC on 2026-12-16): one
  // page on every road: the paper sheet on the Gallery's own painting (no settlement's picture, no dark bar, no name), its title and
  // the same two presses. Never a word of an error: the shared link's line while both share doors are closed, else the page's own.
  if (error || !dossier) {
    // the title on every road; while both share doors are closed, the shared link's line under it (the chair's ruling of 13:05 UTC)
    const line = error === SHARE_LINK_NOT_AVAILABLE || error === SHARE_ENDED ? error : null;
    return (
      <div className="gv-page sg gv-gone">
        <div className="gv-ground gv-gone__ground" aria-hidden="true" style={{ backgroundImage: GALLERY_PAINTING }} />
        {/* the site's paper (the chair's ruling of 13:05 UTC, choice 53 struck): the Gallery's own generated outline, drawn as the
            wash draws its paper on every page that stands on a painting */}
        <div className="page-wash gv-gone__wash" data-wash="gallery" data-sheet="reading">
        <div className="sg-sheet gv-gone__sheet" role="alert">
          <h1 className="gv-gone__title">{NOT_OPEN_TITLE}</h1>
          {line && <p className="gv-gone__line">{line}</p>}
          <p className="gv-gone__acts">
            <Button variant="primary" onClick={onBack}>Go to the Gallery</Button>
            <Button variant="secondary" onClick={() => window.location.reload()}>Try again</Button>
          </p>
        </div>
        </div>
      </div>
    );
  }

  // THE OWNER'S RULE (X-4 point 2 (c)): an action that needs an account keeps its words for a signed-out reader, and its press
  // opens the sign-in pop-up that exists.
  const signIn = () => setAuthModalOpen?.(true);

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
      <React.Suspense fallback={<p role="status" style={{ color: MUTED, fontFamily: sans, fontSize: FS.sm, textAlign: 'center' }}>Opening the settlement…</p>}>
        <PartyLinkView dossier={dossier} auth={auth} onReport={onReport} reportBusy={reportBusy} statusLine={statusLine} onSignIn={signIn} />
      </React.Suspense>
    );
  }

  // THE BAR'S VISITOR FACTS (X-5 point 2 (b), point 3): what the card over the dossier printed of the listing, now on the dark bar:
  // the listing's title, the terrain, and at its right end the day it was shared and the count of views. THE ONE terrain read
  // (domain/resolveTerrain.js), as the card's line read it.
  const commentCount = Math.max(0, Number(dossier.commentCount) || 0);
  const barVisit = {
    name: dossier.name || dossier.settlement?.name || t('gallery.untitled'),
    // the living world's figure is not printed (the owner's word of 2026-12-16, "Also remove the living world # from each gallery view and settlement view"; GALLERY VISITOR 1, (51))
    // the chair's order of 09:32 UTC on 2026-12-16: the terrain as the sheet names it (its resource reading's word), else the one read
    facts: [dossier.settlement?.resourceAnalysis?.terrain || sheetCase(resolveSettlementTerrain(dossier.settlement))].filter(Boolean),
    // V2 (the chair's order of 01:07 UTC on 2026-12-16): the count of views stands beside the day it was shared, in its letters:
    // the count the lower sheet printed, from the same field, in the same words.
    // (53): and the count of comments, which opens the Community tab at its comments
    end: [dossier.publishedAt ? `Shared ${formatDate(dossier.publishedAt)}` : null, Number(dossier.viewCount) === 1 ? '1 view' : `${formatNumber(dossier.viewCount)} views`,
      { key: 'comments', words: commentCount === 1 ? '1 comment' : `${formatNumber(commentCount)} comments`, tab: 'community_comments' }].filter(Boolean),
    // (53) THE MAKER: "by", the public name and the picture, where the listed read serves a name the maker chose to show (lib/gallery.js,
    // by publicIdentityOf alone); else nothing, and the day, the views and the comments stand alone
    maker: dossier.maker?.displayName ? { name: dossier.maker.displayName,
      mark: <PublicAvatar identity={dossier.maker} rung="micro" size={32} ring="gold" eager />,
      // MAKERS 1 (d): the name and the picture together, ONE link to the person's settlements, in the bar's link form
      // READER 1's rule: the link takes the served public name alone (servedMakerName), never another name of the account
      link: (inner) => <MakerLink name={servedMakerName(dossier.maker)} className="lk-db__endlink">{inner}</MakerLink> } : null,
  };

  // Importing another DM's settlement is a premium feature (parity with map
  // import); sharing your own to the gallery is free. tier==='premium' covers
  // Cartographer + Founder; dev/admin pass for testing.
  const isPremium = auth?.tier === 'premium' || staffUnlocksPaidFeatures(auth?.role);
  // Base eligibility: an owner-opted-in importable dossier the signed-in viewer
  // doesn't already own. A non-premium viewer still sees an "Import (premium)"
  // upgrade next-step (not a dead-end) that routes to pricing.
  const importEligible = dossier.importable && auth?.user && !ownedSave;
  // Purchases stay closed until launch (lib/launchGate.js): while they are, no Import line is drawn at all (U5 (A), below), so
  // the non-premium "Import (premium)" step toward pricing stands only once they open.
  const purchasesAreOpen = purchasesOpen();
  const signedIn = !!auth?.user;

  // THE BOX'S ACTIONS (X-5 point 2 (b), points 5 to 7, and its two decisions), in this order: Import (where the maker allows a
  // copy), Like with its mark and count, Copy link, and Report a little apart. "How it was made" leaves every page (the owner's word
  // of 19:48 UTC on 2026-12-20; the chair's M-ACT (2)).
  // IMPORT HIDDEN WHILE PURCHASES ARE CLOSED (EDIT PAGE 3, U5 (A); EDIT PAGE 1's start file, P4): the Import line, in every form,
  // is not drawn until purchases open, and comes back by itself when they do (read from purchasesOpen() alone).
  const first = !purchasesAreOpen ? null : importEligible && isPremium
    ? { id: 'gv-import', answersHere: true, words: imported ? 'Imported' : 'Import', onAction: () => onImport?.(dossier), busy: !!importBusy, disabled: !!imported,
      quiet: !!imported, hint: imported ? null : 'Adds the version readers see to your Library.' }
    : importEligible
      ? { id: 'gv-import', words: 'Import', state: 'Cartographer', onAction: () => onNavigate?.('pricing') }
      : dossier.importable && !signedIn && !ownedSave
        ? { id: 'gv-import', words: 'Import', onAction: signIn }
        // No import path, NO FIRST LINE: the owner's word of about 05:40 UTC on 2026-12-16 ("No:" to this page keeping a "Forge
        // your own" of its own; GALLERY VISITOR 1, (45)(b)). The list begins with Like.
        : null;
  const votes = Math.max(0, Number(dossier.netVotes) || 0);
  const voted = !!dossier.voteState?.voted;
  const voteName = signedIn ? (voted ? 'Remove like' : 'Like') : 'Like, sign in to like';
  const visit = {
    acts: [
      ...(first ? [first] : []),
      { id: 'gv-vote', answersHere: true, words: <>Like<InkMark kind="thumb" className="gv-vote" /></>, state: String(votes), pressed: voted,
        disabled: !!voteBusy, label: `${voteName} (${voteCountLabel(votes)})`, onAction: signedIn ? () => onVote?.(dossier) : signIn },
      { id: 'gv-copy', answersHere: true, words: 'Share', state: shared === 'copy' ? 'Link copied' : shared === 'share' ? 'Shared' : null,
        reason: shared === 'no' ? <span role="alert">The link was not copied. Copy it from the address bar.</span> : null, onAction: onShare },
      { id: 'gv-report', apart: true, node: signedIn ? (
        <GalleryReportDialog dossier={dossier} auth={auth} disabled={reportBusy} onReport={onReport}
          trigger={({ onClick, disabled }) => <ActionLine words="Report" onClick={onClick} disabled={!!disabled} />} />
      ) : <ActionLine words="Report" onClick={signIn} /> },
    ],
  };
  // THE GROUND (X-5 point 2 (b), point 2): the picture the card drew, by the same precedence (the maker's own, else the tier's).
  const ground = settlementCardImage(dossier.imageUrl, dossier.tier);

  // THE COMMUNITY TAB (GALLERY VISITOR 1, unit (53); the owner's design of 2026-12-16): the lower sheet's matter as the dossier's
  // last tab, on a listed settlement's page alone, in three pages, each shown only with something to show: "Description" (the
  // maker's description and its quiet tags line), "Comments" ("Readers say" at its head, then the comments) and "From the maker"
  // (the maker's other listed settlements, drawn as the Gallery's own cards; they print no maker's name).
  const description = dossier.description ? (
    <Surface as="article" className="lk-page gv-community">
      <SectionHead id="gv-description">Description</SectionHead>
      <div className="sf-rich gv-community__words" dangerouslySetInnerHTML={{ __html: sanitizeGalleryHtml(dossier.description) }} />
      {dossier.tags?.length > 0 && <p className="gv-community__quiet" style={{ textTransform: 'capitalize' }}>{dossier.tags.map(human).join(' \u00B7 ')}</p>}
    </Surface>
  ) : null;
  const comments = (
    <Surface as="article" className="lk-page gv-community">
      {/* (48) READERS SAY at the comments' head: the six phrases picked by readers, one pick an account; the maker picks nothing */}
      <div id="gv-readers-part" data-lk-mark="Readers say">
        <ReadersSay state={dossier.reactionState} signedIn={signedIn} isMaker={!!ownedSave} itemId={dossier.id} busyKey={reactionBusyKey}
          onPick={(key) => onReact?.(dossier, key)} onSignIn={signIn} />
      </div>
      <div id="gv-comments-part" data-lk-mark="Comments">
        <GalleryComments id={COMMENTS_ID} dossier={dossier} auth={auth} onCountChange={onCommentCountChange} onSignIn={signIn} isMaker={!!ownedSave} />
      </div>
    </Surface>
  );
  const others = (dossier.moreByCreator || []).filter((item) => item?.slug);
  const fromMaker = others.length > 0 ? (
    <Surface as="article" className="lk-page gv-community">
      <SectionHead id="gv-from-maker">By this maker</SectionHead>
      <FromTheMaker slug={dossier.slug} first={others} onOpen={onOpen} />
    </Surface>
  ) : null;
  visit.community = [
    description && { id: 'community_description', label: 'Description', node: description },
    { id: 'community_comments', label: 'Comments', node: comments },
    fromMaker && { id: 'community_maker', label: 'By this maker', node: fromMaker },
  ].filter(Boolean);

  return (
    <div className="gv-page">
      <style>{GALLERY_RESPONSIVE_CSS}</style>
      <div className="gv-ground" aria-hidden="true" style={ground ? { backgroundImage: `url("${String(ground).replace(/"/g, '%22')}")` } : undefined} />
      <div className="gv-body" style={{ maxWidth: PAGE_MAX }}>
        {actionError && <StatusMessage tone="danger">{actionError}</StatusMessage>}
        {actionNotice && <StatusMessage tone="success">{actionNotice}</StatusMessage>}
        {ownedSave && (
          <div style={{ border: `1px solid ${GOLD}`, background: CARD_ALT, padding: SP.md, display: 'grid', gap: SP.sm }}>
            <div style={{ color: INK, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 950, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Gallery listing
            </div>
            {/* EDIT PAGE 1 (U2b; the chair's ruling of 17:10 UTC, point 2): the old share panel goes, a second door with no press;
                one press leads to the town's own page with the Community tab's Sharing open. */}
            <SharingPress saveId={ownedSave.id} />
          </div>
        )}
        <section style={{ minWidth: 0 }}>
          <React.Suspense fallback={<p style={{ color: MUTED, fontFamily: sans, fontSize: FS.sm }}>Opening the settlement…</p>}>
            <PublicDossierView dossier={dossier} showHeader={false} rail={{ visit }} barVisit={barVisit} />
          </React.Suspense>
        </section>
        {/* Where the dossier cannot draw (no settlement), the Community tab's pages stand under it, so the comments are never lost. */}
        {!dossier.settlement && <>{description}{comments}{fromMaker}</>}
      </div>
    </div>
  );
}
