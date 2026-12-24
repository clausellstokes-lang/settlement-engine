/**
 * useGalleryCardVote.js: THE THUMB ON A CARD, for the lists that keep their own cards (a collection, a maker's page, "From the
 * maker"; NEW WORDS 3, the second pass's rows 107 and 121). One behaviour: the press likes that settlement and moves its count,
 * a failure is told under the card that was pressed (`failedId`), and a signed-out press opens the sign-in.
 */
import { useCallback, useState } from 'react'; import { usedTool } from '../lib/usage.js';
import { toggleGalleryVote } from '../lib/gallery.js';
import { useStore } from '../store/index.js';

/**
 * @param {(update: (rows: any[]) => any[]) => void} setItems the list's own setter
 */
export function useGalleryCardVote(setItems) {
  const user = useStore((s) => s.auth?.user);
  const setAuthModalOpen = useStore((s) => s.setAuthModalOpen);
  const [busyId, setBusyId] = useState(null);
  const [failedId, setFailedId] = useState(null);
  const voteOn = useCallback(async (item) => {
    if (!user) { setAuthModalOpen?.(true); return; }
    if (!item?.id || busyId) return;
    setBusyId(item.id);
    setFailedId(null);
    try {
      const result = await toggleGalleryVote(item.id); usedTool('shared_page', 'liked');
      setItems((rows) => rows.map((row) => (row.id === item.id ? { ...row, netVotes: result.netVotes, voted: result.voted } : row)));
    } catch {
      setFailedId(item.id); usedTool('shared_page', 'failed');
    } finally {
      setBusyId(null);
    }
  }, [user, busyId, setItems, setAuthModalOpen]);
  return { voteOn, busyId, failedId };
}
