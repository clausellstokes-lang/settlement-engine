/**
 * awaitPaidPdf.js: THE WAIT FOR A SAVED SETTLEMENT'S PAID PDF (MEND 1, units (L2) and (O)). The same wait every other purchase has
 * (checkoutReconcile.js), with the page's own words, handed in by App.jsx. A yes is this very payment's own row, then the right the
 * PDF is opened with. Where the wait runs out the mark (paidReturn.js) stands; where a second one does, Support is the way.
 */
import { reconcileCheckout, OUTCOME } from './checkoutReconcile.js';
import { fetchPaidDossierSaveId } from './dossierEntitlements.js';
import { WAITS_BEFORE_SUPPORT, endPaidReturn, paidReturn, tellPaidReturn } from './paidReturn.js';

/**
 * @param {{ verifySession: (sessionId: string) => Promise<any>, store: any, toast: (t: { text: string, persistent: boolean, onPage?: string }|null) => void,
 *   stopped: () => boolean, words: { waiting: string, notYetConfirmed: string, unconfirmed: string, unlocked: string } }} deps
 */
export async function awaitPaidPdf({ verifySession, store, toast, stopped, words }) {
  const sessionId = paidReturn()?.sessionId ?? null;
  const say = (text, next) => { toast({ text, persistent: true }); tellPaidReturn({ says: text, ...next }); };
  say(words.waiting, { over: false });
  const { outcome } = await reconcileCheckout({ product: 'single_dossier', sessionId: sessionId ?? undefined }, {
    // the payment service's own "paid" is remembered: from there the mark ends with the right alone, or at sign-out
    verifySession: async (sid) => {
      const said = await verifySession(sid);
      // and so is its last word that the payment is on its way
      if (said && paidReturn()?.sessionId === sessionId) {
        tellPaidReturn({ onItsWay: !said.verified && said.status === 'processing', ...(said.verified ? { paid: true } : null) });
      }
      return said;
    },
    fetchDossierRight: async () => {
      const saveId = await fetchPaidDossierSaveId(sessionId);
      return !!saveId && store.getState().refreshDossierEntitlement(saveId);
    },
  });
  if (stopped()) return;
  const mark = paidReturn();
  if (!mark || mark.sessionId !== sessionId) { toast(null); return; } // signed out meanwhile
  if (outcome === OUTCOME.PROCESSING || (outcome === OUTCOME.FAILED && mark.paid)) {
    const runs = mark.runs + 1;
    say(outcome === OUTCOME.PROCESSING && runs < WAITS_BEFORE_SUPPORT ? words.notYetConfirmed : words.unconfirmed, { runs, over: true });
    return;
  }
  endPaidReturn();
  if (outcome === OUTCOME.FAILED) { toast({ text: words.unconfirmed, persistent: true }); return; }
  // no clock on it: it stands until they leave the page it was said on (sheet 7 of the second pass, row 760)
  toast({ text: words.unlocked, persistent: false, onPage: window.location.pathname });
}
