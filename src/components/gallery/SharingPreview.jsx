/**
 * SharingPreview.jsx: "PREVIEW AS READER" DRAWN (EDIT PAGE 1, unit U2g; the chair's Z-3 point 2). The server's answer for the way
 * chosen (`preview_shared_page`, mapped by that way's own function in lib/gallery.js) drawn by that way's own page: the
 * Gallery's dossier view for Public, the players' page for Private. Nothing is cut or added here: the readers' own
 * components draw what the server would send, so no eye, quill or mark of an edit or a hide can show (Y-6).
 */
import React from 'react'; import { lazyAgain as lazy } from '../../lib/lazyAgain.js';
import { SHARING as W } from '../../copy/sharing.js';
import { FS, MUTED, sans } from '../theme.js';

const PublicDossierView = lazy(() => import('../PublicDossierView.jsx'));
const PartyLinkView = lazy(() => import('../PartyLinkView.jsx'));

/** @param {{ way: 'gallery' | 'link', dossier: any, auth?: any }} props */
export default function SharingPreview({ way, dossier, auth = null }) {
  return (
    <section className="ms-preview" aria-label={W.preview} data-sharing-preview={way}>
      <React.Suspense fallback={<p style={{ color: MUTED, fontFamily: sans, fontSize: FS.sm }}>Opening the settlement…</p>}>
        {way === 'gallery'
          ? <PublicDossierView dossier={dossier} showHeader={false} />
          : <PartyLinkView dossier={dossier} auth={auth} onReport={() => {}} reportBusy={false} />}
      </React.Suspense>
    </section>
  );
}
