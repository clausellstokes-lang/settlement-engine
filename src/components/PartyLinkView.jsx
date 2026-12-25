/**
 * PartyLinkView.jsx — the players' page: what a party link (an unlisted slug,
 * `/gallery/<unlisted_slug>` or `/gallery?slug=<unlisted_slug>`) renders.
 *
 * THE OWNER'S WORD (2026-11-09, SW-B7 row (b)): "the private view/link for players
 * doesn't have any of the vote and comment stuff that shows on the gallery since
 * it's not for showing publicly and for voting." So this page carries NO social
 * chrome — no votes, comments, reactions, view count, share-to-social, Import or
 * "more by this creator". It keeps the title, the author's name, the dossier in
 * the player view (PublicDossierView, ALWAYS the player view — the party link never
 * widens, VEIL-FIX R1 of 2026-11-10: "Reveal DM content" is the gallery's, never the
 * players'; the veil applied upstream in sanitizeDossier) and a quiet Report link
 * (moderation covers unlisted rows, migration 171).
 *
 * GalleryDetail routes here when `dossier.unlisted` is set; the gallery's own
 * detail page is untouched for listed dossiers.
 */
import React from 'react'; import { lazyAgain as lazy } from '../lib/lazyAgain.js';

import { t } from '../copy/index.js';
import { FS, MUTED, SP, sans } from './theme.js'; import { DOSSIER_MAX } from './dossier/dossierMax.js';
import { ActionLine } from './organic/ActionLine.jsx';
import './gallery/galleryVisit.css';
import GalleryReportDialog from './gallery/GalleryReportDialog.jsx';
import MakerLink from './gallery/MakerLink.jsx';

const PublicDossierView = lazy(() => import('./PublicDossierView.jsx'));

// `preview` (EDIT PAGE 6, unit (V)): the maker's preview of this page: its one action and the bar's word handed on, no report.
export default function PartyLinkView({ dossier, auth, onReport, reportBusy, said = null, notice = null, preview = null, onSignIn = null }) {
  const title = dossier?.name || dossier?.settlement?.name || t('gallery.untitled');
  const author = typeof dossier?.authorName === 'string' && dossier.authorName.trim() ? dossier.authorName.trim() : null;
  // R1: the players' page never enters DM mode, whatever the dossier says.
  const playerDossier = React.useMemo(() => (dossier ? { ...dossier, shareDm: false } : dossier), [dossier]);
  // THE LINE ON THE PAPER, THE NAME ON THE DARK BAR AS ON A LISTED PAGE (NEW WORDS 4, row 265): nothing stands on the painting
  const line = (
    <>
      {/* MAKERS 1 (d): the maker's public name, one link, in the line's own ink (not in the maker's preview) */}
      {author ? <>Shared by {preview ? author : <MakerLink name={author} style={{ color: 'inherit' }} />}. </> : 'Shared by private link. '}
      Not listed in the Gallery.
      {notice}
    </>
  );
  // "Report", a plain line in the bookmark's Actions, as on a listed page (row 266); the maker's preview has its own one act
  const acts = preview ? preview.acts : [{ id: 'gv-report', apart: true, node: auth?.user ? (
    <>
      <GalleryReportDialog dossier={dossier} auth={auth} disabled={reportBusy} onReport={onReport}
        trigger={({ onClick, disabled }) => <ActionLine words="Report" onClick={onClick} disabled={!!disabled} />} />
      {said}
    </>
  ) : <ActionLine words="Report" onClick={() => onSignIn?.()} /> }];
  return (
    <div data-testid="party-link-view" style={{ maxWidth: DOSSIER_MAX, margin: '0 auto', padding: `var(--sheet-host-room, ${SP.lg}px) 0`, minWidth: 0 }}>
      <React.Suspense fallback={<p style={{ color: MUTED, fontFamily: sans, fontSize: FS.sm }}>Opening the settlement…</p>}>
        <PublicDossierView dossier={playerDossier} showHeader={false} barVisit={{ name: title, line }}
          rail={{ visit: { acts, ...(preview ? { band: true } : null) } }} {...(preview ? { barWord: preview.barWord } : null)} />
      </React.Suspense>
    </div>
  );
}
