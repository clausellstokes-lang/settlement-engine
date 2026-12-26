import React from 'react'; import { lazyAgain as lazy } from '../../lib/lazyAgain.js'; import { usedTool } from '../../lib/usage.js';

import { terrainPrinted } from '../../domain/display/printedNames.js';
import { t } from '../../copy/index.js';
import {
  BODY, FS, sans } from '../theme.js'; import { DOSSIER_MAX } from '../dossier/dossierMax.js';
import { formatDate, formatNumber, GALLERY_RESPONSIVE_CSS, shareGalleryDossier, voteCountLabel } from './galleryUtils.js';
import { tagWords } from './listingWords.js';
import { useStore } from '../../store/index.js';
import { sanitizeGalleryHtml } from '../../lib/sanitizeGalleryHtml.js';
import { resolveSettlementTerrain } from '../../domain/resolveTerrain.js';
import { setSharedDossierMeta } from '../../lib/seoDossier.js';
import { setViewStateTitle } from '../../lib/seo.js';
import { LIVE_UPDATED_NOTICE, NOT_OPEN_TITLE, NOT_OPEN_WHY, READ_FAILED_TITLE, SHARE_LINK_NOT_AVAILABLE } from '../../hooks/useGalleryPageState.js';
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
import { servedMakerName } from '../../lib/publicIdentity.js'; import { paperEdge, skinSide } from '../../lib/edgeTurn.js';
import { SectionHead } from '../organic/Devices.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import ReadersSay from './ReadersSay.jsx';
import GalleryReportDialog from './GalleryReportDialog.jsx';
import './galleryVisit.css';
import '../../styles/wash/wash-gallery.css';
import '../../styles/wash/wash-dossier.css'; // the page where a settlement does not open keeps the footer's torn head too, though no dossier loads there
import { staffUnlocksPaidFeatures } from '../../lib/staffEntitlements.js';
import { orderByName } from '../../design/organic/lookOrder.js';

const PublicDossierView = lazy(() => import('../PublicDossierView.jsx'));
// The players' page (SW-B7 row (b)): a party link renders here, never the gallery's
// social chrome below.
const PartyLinkView = lazy(() => import('../PartyLinkView.jsx'));
/** A word in the sheet's case: its first letter up. */
const sheetCase = (w) => (w ? String(w)[0].toUpperCase() + String(w).slice(1) : w);
/** The comments' address (in the Community tab's "Comments" page). */
const COMMENTS_ID = 'gallery-comments';

/** What a press came to, plain on the paper with no box (NEW WORDS 4, row 256): a failure in red and at once, a result in the ink. */
function Said({ failed = false, children }) {
  return <p role={failed ? 'alert' : 'status'} aria-live={failed ? 'assertive' : 'polite'} className={failed ? 'gv-said gv-said--bad' : 'gv-said'}>{children}</p>;
}

/** The site's paper on the Gallery's own painting (the chair's ruling of 13:05 UTC, choice 53 struck): the Gallery's own generated outline,
 *  drawn as the wash draws its paper on every page that stands on a painting. `within`: on a page that already shows a painting.
 *  @param {{ role?: string, within?: boolean, children: React.ReactNode }} props */
function GonePaper({ role, within = false, children }) {
  return (
    <div className={within ? 'sg gv-gone gv-gone--within' : 'gv-page sg gv-gone'}>
      {!within && <div className="gv-ground gv-gone__ground" aria-hidden="true" style={{ backgroundImage: GALLERY_PAINTING }} />}
      <div className="page-wash gv-gone__wash" data-wash="gallery" data-sheet="reading" data-skin={skinSide(paperEdge('/gallery#gone'))} style={paperEdge('/gallery#gone')}>
        <div className="sg-sheet gv-gone__sheet" role={role}>{children}</div>
      </div>
    </div>
  );
}

/** The wait is one plain line, announced politely, on the same paper as a settlement that does not open: no word stands on a painting. */
function Opening({ within = false }) {
  return (
    <GonePaper within={within}>
      <p role="status" aria-live="polite" style={{ margin: 0, color: BODY, fontFamily: sans, fontSize: FS['14'] }}>Opening the settlement…</p>
    </GonePaper>
  );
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
  // what the share came to: the device's sheet took it, the link was copied, or neither (NEW WORDS 3 and 4, rows 117, 237 and 243)
  const [shared, setShared] = React.useState(/** @type {'share'|'copy'|'no'|null} */ (null));
  const onShare = async () => {
    const r = await shareGalleryDossier({ slug: dossier?.slug, name: dossier?.name || dossier?.settlement?.name });
    if (r.ok) { usedTool('shared_page', 'link_passed'); setShared(r.method); setTimeout(() => setShared(null), 1600); } else if (!r.cancelled) { usedTool('shared_page', 'failed'); setShared('no'); }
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
  // THE TAB NAMES THE SETTLEMENT, or that it does not open (rows 115 and 259): kept as the page's own title through the head's one
  // writer (lib/seo.js), so the route's head, set after, does not wipe it
  const tabTitle = loading ? null : (error || !dossier) ? (error === READ_FAILED_TITLE ? READ_FAILED_TITLE : NOT_OPEN_TITLE) : (dossier.name || dossier.settlement?.name || null);
  React.useEffect(() => {
    setViewStateTitle('gallery', tabTitle);
    return () => { setViewStateTitle('gallery', null); };
  }, [tabTitle]);

  if (loading) {
    return <Opening />;
  }

  // A SETTLEMENT THAT DOES NOT OPEN (GALLERY VISITOR 1, (55) and (56); the chair's orders of 12:21 and 12:38 UTC on 2026-12-16): one
  // page on every road: the paper sheet on the Gallery's own painting (no settlement's picture, no dark bar, no name), its title and
  // the same two presses. Never a word of an error: its likeliest reasons, and while both share doors are closed the doors' sentence.
  if (error || !dossier) {
    // the title on every road, its likeliest reasons under it; while both share doors are closed, with the doors' own sentence
    const failed = error === READ_FAILED_TITLE; // the read failed: nothing is known of its maker
    const line = error === SHARE_LINK_NOT_AVAILABLE ? SHARE_LINK_NOT_AVAILABLE : NOT_OPEN_WHY;
    return (
      <GonePaper role="alert">
          <h1 className="gv-gone__title">{failed ? READ_FAILED_TITLE : NOT_OPEN_TITLE}</h1>
          {!failed && <p className="gv-gone__line">{line}</p>}
          <p className="gv-gone__acts">
            <Button variant="primary" onClick={onBack}>Go to the Gallery</Button>
            <Button variant="secondary" onClick={() => window.location.reload()}>Try again</Button>
          </p>
      </GonePaper>
    );
  }

  // THE OWNER'S RULE (X-4 point 2 (c)): an action that needs an account keeps its words for a signed-out reader, and its press
  // opens the sign-in pop-up that exists.
  const signIn = () => setAuthModalOpen?.(true);

  // WHAT A PRESS CAME TO STANDS BESIDE IT (rows 137, 140 and 256): the page's one answer, drawn at the press it belongs to (actionAt)
  const said = (actionError || actionNotice) ? (
    <>
      {actionError && <Said failed>{actionError}</Said>}
      {actionNotice && <Said>{actionNotice}</Said>}
    </>
  ) : null;
  // no press of this page behind it (a live link's "Updated just now."): on the paper, under the bar
  const onPaper = !actionAt || actionNotice === LIVE_UPDATED_NOTICE;
  const saidAt = (/** @type {string} */ at) => (actionAt === at && !onPaper ? said : null);

  // THE PLAYERS' PAGE (the owner's word, SW-B7 row (b)): a party link (an unlisted
  // slug) is not a gallery listing — no votes, comments, reactions, view count,
  // share-to-social, Import or "more by this creator". PartyLinkView keeps the
  // title, the author's name, the dossier in the player view and a quiet Report.
  if (dossier.unlisted) {
    return (
      <React.Suspense fallback={<Opening />}>
        <PartyLinkView dossier={dossier} auth={auth} onReport={onReport} reportBusy={reportBusy} said={saidAt('report')} notice={onPaper ? said : null} onSignIn={signIn} />
      </React.Suspense>
    );
  }

  // THE BAR'S VISITOR FACTS (X-5 point 2 (b), point 3): what the card over the dossier printed of the listing, now on the dark bar:
  // the listing's title, the terrain, and at its right end the day it was shared and the count of views. THE ONE terrain read
  // (domain/resolveTerrain.js), as the card's line read it.
  const commentCount = Math.max(0, Number(dossier.commentCount) || 0);
  const barVisit = {
    line: onPaper ? said : null,
    name: dossier.name || dossier.settlement?.name || t('gallery.untitled'),
    // the living world's figure is not printed (the owner's word of 2026-12-16, "Also remove the living world # from each gallery view and settlement view"; GALLERY VISITOR 1, (51))
    // the chair's order of 09:32 UTC on 2026-12-16: the terrain as the sheet names it (its resource reading's word), else the one read
    facts: [terrainPrinted(dossier.settlement?.resourceAnalysis?.terrain) || terrainPrinted(sheetCase(resolveSettlementTerrain(dossier.settlement)))].filter(Boolean),
    // V2 (the chair's order of 01:07 UTC on 2026-12-16): the count of views stands beside the day it was shared, in its letters:
    // the count the lower sheet printed, from the same field, in the same words.
    // (53): and the count of comments, which opens the Community tab at its comments
    // A SAMPLE DRAWN FROM ITS OWN RECORD (SAMPLE WORDS I; lib/gallery.js `fromRecord`): the server has no row there, so nothing that only a row has is drawn
    end: dossier.fromRecord ? [] : [dossier.publishedAt ? `Shared ${formatDate(dossier.publishedAt)}` : null, Number(dossier.viewCount) === 1 ? '1 view' : `${formatNumber(dossier.viewCount)} views`,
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
  // the same answer as its own entry, right under the line it belongs to
  const saidUnder = (/** @type {string} */ at) => (saidAt(at) ? [{ id: `gv-said-${at}`, node: saidAt(at) }] : []);
  const visit = {
    acts: [
      ...(first ? [first] : []),
      ...saidUnder('import'),
      ...(dossier.fromRecord ? [] : [{ id: 'gv-vote', answersHere: true, words: <>Like<InkMark kind="thumb" className="gv-vote" /></>, state: String(votes), pressed: voted,
        disabled: !!voteBusy || (signedIn && dossier.voteState === null), label: `${voteName} (${voteCountLabel(votes)})`, onAction: signedIn ? () => onVote?.(dossier) : signIn }]),
      ...saidUnder('like'),
      { id: 'gv-copy', answersHere: true, words: 'Share', state: shared === 'copy' ? 'Link copied' : shared === 'share' ? 'Shared' : null,
        reason: shared === 'no' ? <span role="alert">The link was not copied. Copy it from the address bar.</span> : null, onAction: onShare },
      // EDIT PAGE 1 (U2b) and row 257: on the maker's own settlement, one press leads to its own page with Sharing open, a line like
      // every other, no card; no one is offered to report their own.
      ...(dossier.fromRecord ? [] : ownedSave ? [{ id: 'gv-sharing', node: <SharingPress saveId={ownedSave.id} /> }] : [{ id: 'gv-report', apart: true, node: signedIn ? (
        <GalleryReportDialog dossier={dossier} auth={auth} disabled={reportBusy} onReport={onReport} onSignIn={signIn}
          trigger={({ onClick, disabled }) => <ActionLine words="Report" onClick={onClick} disabled={!!disabled} />} />
      ) : <ActionLine words="Report" onClick={signIn} /> }]),
      ...saidUnder('report'),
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
      {dossier.tags?.length > 0 && <p className="gv-community__quiet">{orderByName(dossier.tags.map(tagWords), (w) => w).join(' \u00B7 ')}</p>}
    </Surface>
  ) : null;
  const comments = (
    <Surface as="article" className="lk-page gv-community">
      {/* (48) READERS SAY at the comments' head: the six phrases picked by readers, one pick an account; the maker picks nothing */}
      <div id="gv-readers-part" data-lk-mark="Readers say">
        <ReadersSay state={dossier.reactionState} signedIn={signedIn} isMaker={!!ownedSave} itemId={dossier.id} busyKey={reactionBusyKey}
          onPick={(key) => onReact?.(dossier, key)} onSignIn={signIn} />
        {saidAt('pick')}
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
    !dossier.fromRecord && { id: 'community_comments', label: 'Comments', node: comments },
    fromMaker && { id: 'community_maker', label: 'By this maker', node: fromMaker },
  ].filter(Boolean);

  return (
    <div className="gv-page">
      <style>{GALLERY_RESPONSIVE_CSS}</style>
      <div className="gv-ground" aria-hidden="true" style={ground ? { backgroundImage: `url("${String(ground).replace(/"/g, '%22')}")` } : undefined} />
      <div className="gv-body" style={{ maxWidth: DOSSIER_MAX }}>
        <section style={{ minWidth: 0 }}>
          <React.Suspense fallback={<Opening within />}>
            <PublicDossierView dossier={dossier} showHeader={false} rail={{ visit }} barVisit={barVisit} sample />
          </React.Suspense>
        </section>
        {/* Where the dossier cannot draw (no settlement), the Community tab's pages stand under it, so the comments are never lost. */}
        {!dossier.settlement && !dossier.fromRecord && <>{description}{comments}{fromMaker}</>}
      </div>
    </div>
  );
}
