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
import { useStore } from '../../store/index.js';
import { isSaveActive } from '../../lib/saveAccess.js';

/**
 * NO PRESS LEADS NOWHERE (EDIT PAGE 2, the chair's ruling (4b)): a town the plan has locked has no page of its own that opens,
 * so its press goes to the Library, with no ask in the address, where its card carries the door that ends its share
 * (LockedShareStop.jsx). An active town (or one not in the library's list) goes on as built.
 * @param {{ saveId?: string | null }} props
 */
export default function SharingPress({ saveId }) {
  const save = useStore((st) => (saveId ? (st.savedSettlements || []).find((x) => String(x.id) === String(saveId)) : null));
  if (!saveId) return null;
  const locked = !!save && !isSaveActive(save);
  return <ActionLine words={SHARING.tab} onClick={() => (locked ? navigate('settlements')
    : navigate('settlements', { params: { id: saveId }, search: SHARE_ON_ARRIVAL }))} />;
}
