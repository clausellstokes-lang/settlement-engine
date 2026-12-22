import React from 'react';

import { t } from '../../copy/index.js';
import {
  BODY, FS, MUTED, PAGE_MAX, SP, sans } from '../theme.js';
import { formatDate, formatNumber, GALLERY_RESPONSIVE_CSS, shareGalleryDossier, voteCountLabel } from './galleryUtils.js';
import { tagWords } from './listingWords.js';
import { useStore } from '../../store/index.js';
import { sanitizeGalleryHtml } from '../../lib/sanitizeGalleryHtml.js';
import { resolveSettlementTerrain } from '../../domain/resolveTerrain.js';
import { setSharedDossierMeta } from '../../lib/seoDossier.js';
import { setViewStateTitle } from '../../lib/seo.js';
import { NOT_OPEN_TITLE, NOT_OPEN_WHY, SHARE_LINK_NOT_AVAILABLE } from '../../hooks/useGalleryPageState.js';
import { backgroundImageUrl } from '../../config/pageBackgrounds.js';

/** (56) the Gallery's own painting, under the page of a settlement that does not open */
const GALLERY_PAINTING = backgroundImageUrl('gallery');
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

const PublicDossierView = React.lazy(() => import('../PublicDossierView.jsx'));
// The players' page (SW-B7 row (b)): a party link renders here, never the gallery's
// social chrome below.
const PartyLinkView = React.lazy(() => import('../PartyLinkView.jsx'));
/** A word in the sheet's case: its first letter up. */
const sheetCase = (w) => (w ? String(w)[0].toUpperCase() + String(w).slice(1) : w);
/** The comments' address (in the Community tab's "Comments" page). */
const COMMENTS_ID = 'gallery-comments';

/** One plain line beside the press it belongs to: a failure in the alert lines' ink, a result in the body's. No box. */
function Said({ error, notice }) {
  if (!error && !notice) return null;
  return error ? <p role="alert" className="gv-fail">{error}</p> : <p role="status" aria-live="polite" className="gv-told">{notice}</p>;
}

export default function GalleryDetail({
  dossier,
  loading,
  error,
  actionError,
  actionNotice,
  actionAt = null,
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
  const setAuthModalOpen = useStore(s => s.setAuthModalOpen);
  // What the share did, said as it is: the device's sheet shared it, or the link was copied.
  const [shared, setShared] = React.useState(null);
  const onShare = async () => {
    const r = await shareGalleryDossier({ slug: dossier?.slug, name: dossier?.name || dossier?.settlement?.name });
    if (r.ok) { setShared(r.method); setTimeout(() => setShared(null), 1600); }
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
  // The tab's title through the head's one writer (lib/seo.js), so the route's own title never writes over it: the settlement's
  // name, or that it does not open.
  const tabTitle = loading ? null : (error || !dossier) ? NOT_OPEN_TITLE : (dossier.name || dossier.settlement?.name || null);
  React.useEffect(() => {
    setViewStateTitle('gallery', tabTitle);
    return () => { setViewStateTitle('gallery', null); };
  }, [tabTitle]);

  if (loading) {
    // The wait is one plain line, announced politely (the bordered plate that stood over it is gone: the site draws no boxed panels).
    return (
      <p role="status" aria-live="polite" style={{ maxWidth: PAGE_MAX, margin: '0 auto', padding: SP.lg, color: BODY, fontFamily: sans, fontSize: FS['14'], textAlign: 'center' }}>
        Opening the settlement…
      </p>
    );
  }

  // A SETTLEMENT THAT DOES NOT OPEN (GALLERY VISITOR 1, (55) and (56); the chair's orders of 12:21 and 12:38 UTC on 2026-12-16): one
  // page on every road: the paper sheet on the Gallery's own painting (no settlement's picture, no dark bar, no name), its title and
  // the same two presses. Never a word of an error: its likeliest reasons, and while both share doors are closed the doors' sentence.
  if (error || !dossier) {
    // the title on every road, its likeliest reasons under it; while both share doors are closed, with the doors' own sentence
    const line = error === SHARE_LINK_NOT_AVAILABLE ? SHARE_LINK_NOT_AVAILABLE : NOT_OPEN_WHY;
    return (
      <div className="gv-page sg gv-gone">
        <div className="gv-ground gv-gone__ground" aria-hidden="true" style={{ backgroundImage: GALLERY_PAINTING }} />
        {/* the site's paper (the chair's ruling of 13:05 UTC, choice 53 struck): the Gallery's own generated outline, drawn as the
            wash draws its paper on every page that stands on a painting */}
        <div className="page-wash gv-gone__wash" data-wash="gallery" data-sheet="reading">
        <div className="sg-sheet gv-gone__sheet" role="alert">
          <h1 className="gv-gone__title">{NOT_OPEN_TITLE}</h1>
          <p className="gv-gone__line">{line}</p>
          <p className="gv-gone__acts">
            <Button variant="primary" onClick={onBack}>Go to the Gallery</Button>
            <Button variant="secondary" onClick={() => window.location.reload()}>Try again</Button>
          </p>
        </div>
        </div>
      </div>
    );
  }

  // THE PLAYERS' PAGE (the owner's word, SW-B7 row (b)): a party link (an unlisted
  // slug) is not a gallery listing — no votes, comments, reactions, view count,
  // share-to-social, Import or "more by this creator". PartyLinkView keeps the
  // title, the author's name, the dossier in the player view and a quiet Report.
  if (dossier.unlisted) {
    const statusLine = (actionError || actionNotice) ? <Said error={actionError} notice={actionNotice} /> : null;
    return (
      <React.Suspense fallback={<p role="status" style={{ color: MUTED, fontFamily: sans, fontSize: FS.sm, textAlign: 'center' }}>Opening the settlement…</p>}>
        <PartyLinkView dossier={dossier} auth={auth} onReport={onReport} reportBusy={reportBusy} statusLine={statusLine} />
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
    end: [dossier.publishedAt ? `Shared ${formatDate(dossier.publishedAt)}` : null, `${formatNumber(dossier.viewCount)} ${formatNumber(dossier.viewCount) === '1' ? 'view' : 'views'}`,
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
  // doesn't already own. A non-premium viewer still sees "Import" with the plan's name
  // beside it, an upgrade next-step (not a dead-end) that routes to pricing.
  const importEligible = dossier.importable && auth?.user && !ownedSave;
  // Purchases stay closed until launch (lib/launchGate.js): while they are, no Import line is drawn at all (U5 (A), below), so
  // the step that names the plan, toward pricing stands only once they open.
  const purchasesAreOpen = purchasesOpen();
  const signedIn = !!auth?.user;
  // THE OWNER'S RULE (X-4 point 2 (c)): an action that needs an account keeps its words for a signed-out reader, and its press
  // opens the sign-in pop-up that exists.
  const signIn = () => setAuthModalOpen?.(true);

  // THE BOX'S ACTIONS (X-5 point 2 (b), points 5 to 7, and its two decisions), in this order: Import (where the maker allows a
  // copy), Like with its mark and count, Copy link, and Report a little apart. "How it was made" leaves every page (the owner's word
  // of 19:48 UTC on 2026-12-20; the chair's M-ACT (2)).
  // IMPORT HIDDEN WHILE PURCHASES ARE CLOSED (EDIT PAGE 3, U5 (A); EDIT PAGE 1's start file, P4): the Import line, in every form,
  // is not drawn until purchases open, and comes back by itself when they do (read from purchasesOpen() alone).
  const first = !purchasesAreOpen ? null : importEligible && isPremium
    ? { id: 'gv-import', words: imported ? 'Imported' : 'Import', onAction: () => onImport?.(dossier), busy: !!importBusy, disabled: !!imported,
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
  // What a press said stands under its own line; one that names no press, at the end of the list.
  const saidAt = (at) => ((actionError || actionNotice) && actionAt === at
    ? [{ id: `gv-said-${at}`, node: <Said error={actionError} notice={actionNotice} /> }] : []);
  const known = ['import', 'like', 'pick', 'report'].includes(actionAt);
  const visit = {
    acts: [
      ...(first ? [first] : []),
      ...saidAt('import'),
      { id: 'gv-vote', words: <>Like<InkMark kind="thumb" className="gv-vote" /></>, state: String(votes), pressed: voted,
        disabled: !!voteBusy, label: `${voteName} (${voteCountLabel(votes)})`, onAction: signedIn ? () => onVote?.(dossier) : signIn },
      ...saidAt('like'),
      { id: 'gv-copy', words: 'Share', state: shared === 'copy' ? 'Link copied' : shared ? 'Shared' : null, onAction: onShare },
      // EDIT PAGE 1 (U2b): on the maker's own settlement, one press leads to its own page with Sharing open; no one is offered to
      // report their own.
      ...(ownedSave ? [{ id: 'gv-sharing', node: <SharingPress saveId={ownedSave.id} /> }] : [{ id: 'gv-report', apart: true, node: signedIn ? (
        <GalleryReportDialog dossier={dossier} auth={auth} disabled={reportBusy} onReport={onReport}
          trigger={({ onClick, disabled }) => <ActionLine words="Report" onClick={onClick} disabled={!!disabled} />} />
      ) : <ActionLine words="Report" onClick={signIn} /> }]),
      ...saidAt('report'),
      ...(known || !(actionError || actionNotice) ? [] : [{ id: 'gv-said', node: <Said error={actionError} notice={actionNotice} /> }]),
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
      {dossier.tags?.length > 0 && <p className="gv-community__quiet">{dossier.tags.map(tagWords).join(' \u00B7 ')}</p>}
    </Surface>
  ) : null;
  const comments = (
    <Surface as="article" className="lk-page gv-community">
      {/* (48) READERS SAY at the comments' head: the six phrases picked by readers, one pick an account; the maker picks nothing */}
      <div id="gv-readers-part" data-lk-mark="Readers say">
        <ReadersSay state={dossier.reactionState} signedIn={signedIn} isMaker={!!ownedSave} itemId={dossier.id} busyKey={reactionBusyKey}
          onPick={(key) => onReact?.(dossier, key)} onSignIn={signIn} />
        {actionAt === 'pick' && <Said error={actionError} notice={actionNotice} />}
      </div>
      <div id="gv-comments-part" data-lk-mark="Comments">
        <GalleryComments id={COMMENTS_ID} dossier={dossier} auth={auth} onCountChange={onCommentCountChange} onSignIn={signIn} isMaker={!!ownedSave} />
      </div>
    </Surface>
  );
  const others = (dossier.moreByCreator || []).filter((item) => item?.slug);
  const fromMaker = others.length > 0 ? (
    <Surface as="article" className="lk-page gv-community">
      <SectionHead id="gv-from-maker">From the maker</SectionHead>
      <FromTheMaker slug={dossier.slug} first={others} onOpen={onOpen} />
    </Surface>
  ) : null;
  visit.community = [
    description && { id: 'community_description', label: 'Description', node: description },
    { id: 'community_comments', label: 'Comments', node: comments },
    fromMaker && { id: 'community_maker', label: 'From the maker', node: fromMaker },
  ].filter(Boolean);

  return (
    <div className="gv-page">
      <style>{GALLERY_RESPONSIVE_CSS}</style>
      <div className="gv-ground" aria-hidden="true" style={ground ? { backgroundImage: `url("${String(ground).replace(/"/g, '%22')}")` } : undefined} />
      <div className="gv-body" style={{ maxWidth: PAGE_MAX }}>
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
