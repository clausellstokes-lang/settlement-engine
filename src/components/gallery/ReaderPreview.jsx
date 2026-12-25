/**
 * ReaderPreview.jsx: "PREVIEW AS READER" AS THE SETTLEMENT'S OWN PAGE (EDIT PAGE 6, unit (V); the owner's words of 2026-12-19,
 * ruled by the twenty-third chair as (V1) to (V10)). Where the maker's page stood, the reader's page of the way chosen draws the
 * server's answer and nothing else: on Public as the Gallery's page draws a dossier (PublicDossierView), on Private as the players'
 * page draws it (PartyLinkView, its own line over the dossier, always the player view). Handed the answer alone, the one action
 * "Exit preview" and the bar's one word "Preview": no prop, context or read of the maker's save. No Community group, nothing that
 * edits or acts but "Exit preview" (PartyLinkView draws no report here).
 */
import React from 'react'; import { lazyAgain as lazy } from '../../lib/lazyAgain.js';
import { PREVIEW_WORD, EXIT_PREVIEW } from '../../copy/sharing.js';
import { FS, MUTED, sans } from '../theme.js';

const PublicDossierView = lazy(() => import('../PublicDossierView.jsx'));
const PartyLinkView = lazy(() => import('../PartyLinkView.jsx'));

/** @param {{ way: 'gallery' | 'link', dossier: any, onExit: () => void }} props */
export default function ReaderPreview({ way, dossier, onExit }) {
  const acts = [{ id: 'exit-preview', words: EXIT_PREVIEW, onAction: onExit }];
  return (
    <div data-reader-preview={way}>
      <React.Suspense fallback={<p style={{ color: MUTED, fontFamily: sans, fontSize: FS.sm }}>Opening the settlement…</p>}>
        {way === 'gallery'
          ? <PublicDossierView dossier={dossier} showHeader={false} rail={{ visit: { acts } }} barWord={PREVIEW_WORD} />
          : <PartyLinkView dossier={dossier} auth={null} onReport={() => {}} reportBusy={false} preview={{ acts, barWord: PREVIEW_WORD }} />}
      </React.Suspense>
    </div>
  );
}
