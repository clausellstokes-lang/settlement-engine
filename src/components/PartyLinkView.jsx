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
import React from 'react';

import { t } from '../copy/index.js';
import { BORDER, FS, INK, MUTED, PAGE_MAX, SP, sans, serif_ } from './theme.js';
import useIsMobile from '../hooks/useIsMobile.js';
import { chromeFontSize } from '../design/proseScale.js';
import GalleryReportDialog from './gallery/GalleryReportDialog.jsx';
import MakerLink from './gallery/MakerLink.jsx';

const PublicDossierView = React.lazy(() => import('./PublicDossierView.jsx'));

// `preview` (EDIT PAGE 6, unit (V)): the maker's preview of this page: its one action and the bar's word handed on, no report.
export default function PartyLinkView({ dossier, auth, onReport, reportBusy, statusLine = null, preview = null }) {
  const mobile = useIsMobile();
  const title = dossier?.name || dossier?.settlement?.name || t('gallery.untitled');
  const author = typeof dossier?.authorName === 'string' && dossier.authorName.trim() ? dossier.authorName.trim() : null;
  // R1: the players' page never enters DM mode, whatever the dossier says.
  const playerDossier = React.useMemo(() => (dossier ? { ...dossier, shareDm: false } : dossier), [dossier]);
  return (
    <div data-testid="party-link-view" style={{ maxWidth: PAGE_MAX, margin: '0 auto', padding: `${SP.lg}px ${SP.lg}px`, display: 'grid', gap: SP.lg }}>
      {statusLine}
      <header style={{ display: 'grid', gap: SP.xs, borderBottom: `1px solid ${BORDER}`, paddingBottom: SP.md }}>
        <h1 style={{ margin: 0, color: INK, fontFamily: serif_, fontSize: FS['36'], lineHeight: 1.05, fontWeight: 750 }}>
          {title}
        </h1>
        <p style={{ margin: 0, color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700 }}>
          {/* MAKERS 1 (d): the maker's public name, one link, in the line's own ink (not in the maker's preview) */}
          {author ? <>Shared with the players by {preview ? author : <MakerLink name={author} style={{ color: 'inherit' }} />}. </> : 'Shared with the players. '}
          This private link is not listed in the Gallery.
        </p>
      </header>
      <section style={{ minWidth: 0 }}>
        <React.Suspense fallback={<p style={{ color: MUTED, fontFamily: sans, fontSize: FS.sm }}>Opening the settlement…</p>}>
          <PublicDossierView dossier={playerDossier} showHeader={false} {...(preview ? { rail: { visit: { acts: preview.acts, band: true } }, barWord: preview.barWord } : null)} />
        </React.Suspense>
      </section>
      {!preview && (
        <footer style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <GalleryReportDialog dossier={dossier} auth={auth} disabled={reportBusy} onReport={onReport} />
        </footer>
      )}
    </div>
  );
}
