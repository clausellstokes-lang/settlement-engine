/**
 * SharingPress.jsx: THE ONE PRESS THAT LEADS TO "Sharing" (EDIT PAGE 1, unit U2b; the chair's ruling of 17:10 UTC, its point 2).
 * Where the old share panel stood beside a dossier that is not the town's own page (the Gallery page's owner card, the made
 * page's band), one press in the word "Sharing" opens the town's own page with the Community tab's Sharing open, by the
 * address a made draft's "Share" already uses (settlementDetail/shareOnArrival.js). It writes nothing.
 */
import { ActionLine } from '../organic/ActionLine.jsx';
import { navigate } from '../../hooks/useRoute.js';
import { SHARE_ON_ARRIVAL } from '../settlementDetail/shareOnArrival.js';
import { SHARING } from '../../copy/sharing.js';

/** @param {{ saveId?: string | null }} props */
export default function SharingPress({ saveId }) {
  if (!saveId) return null;
  return <ActionLine words={SHARING.tab} onClick={() => navigate('settlements', { params: { id: saveId }, search: SHARE_ON_ARRIVAL })} />;
}
