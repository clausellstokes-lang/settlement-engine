import { useEffect, useRef, useState } from 'react';
import { getActivePacks } from '../../config/pricing.js';
import { packRate } from '../../config/pricingDisplay.js';
import { enhanceChoiceOf } from '../../config/enhanceChoices.js';
import { ENHANCE, creditsWords } from '../../copy/enhance.js';
import { useCreditsOpen, useEnhanceDesk } from '../../store/enhanceDesk.js';
import { keepOrder, dropOrder } from '../../lib/enhanceReturn.js';
import { viewToPath } from '../../lib/routes.js';
import { chosePack, sawCredits } from '../../lib/enhanceEvents.js';
import { t } from '../../copy/index.js';
import { SheetAlert, SheetButton } from '../auth/sheetControls.jsx';

/** The packs on sale, the smallest first. */
export const packsOnSale = () => Object.values(getActivePacks()).sort((a, b) => a.credits - b.credits);

/** The smallest pack that is enough where an order waits (the largest, where none is); without an order the buyer chooses. */
export const firstPack = (packs, /** @type {number | null} */ short) => (short == null ? null : packs.find((p) => p.credits >= short) ?? packs[packs.length - 1]);

/**
 * enhance/CreditPacks.jsx: THE PACKS OF CREDITS, THEIR PRESS AND ITS WORDS, as both pop-ups draw them ("Purchase credits", and "Your order" where
 * the credits are too few). A real group of radio buttons, straight rows; the press names the price and opens Stripe's page, and what was being
 * ordered is kept in this browser for the way back (lib/enhanceReturn.js). The pop-up closed while the way there is being prepared, nobody is taken there.
 *
 * @param {{ saveId: string | null, name: string, choice: string, credits: number | null, had: number | null, order?: boolean, short?: number | null,
 *   band: string, beforeLeaving?: () => void }} props
 *   `band`: the balance as it is counted (lib/enhanceEvents.js); `name`: the settlement's; `credits`: what the scribe chosen on the page costs for it
 */
export default function CreditPacks({ saveId, name, choice, credits, had, band, order = false, short = null, beforeLeaving }) {
  const packs = packsOnSale();
  const scribe = enhanceChoiceOf(choice)?.name;
  const [picked, setPicked] = useState(() => firstPack(packs, short)?.key ?? null);
  const [opening, setOpening] = useState(false);
  const [failed, setFailed] = useState(/** @type {string | null} */ (null));
  const pack = packs.find((p) => p.key === picked) ?? null;
  const open = useCreditsOpen();
  const openToMe = useEnhanceDesk((s) => s.openToMe);
  const seen = useRef(false);
  useEffect(() => { if (!seen.current) { seen.current = true; sawCredits(order ? 'order' : 'page', band); } }, [order, band]);
  const stands = useRef(true);
  useEffect(() => { stands.current = true; return () => { stands.current = false; }; }, []);
  // back from Stripe's page by the browser's own Back, the page stands as it was left: its press can be made again
  useEffect(() => {
    const shown = (/** @type {PageTransitionEvent} */ e) => { if (e.persisted) setOpening(false); };
    window.addEventListener('pageshow', shown);
    return () => window.removeEventListener('pageshow', shown);
  }, []);

  const checkout = async () => {
    if (!pack) return;
    setFailed(null);
    setOpening(true);
    beforeLeaving?.();
    if (saveId != null) keepOrder({ saveId, choice, order, had });
    try {
      const { startCheckout } = await import('../../lib/stripe.js');
      await startCheckout(pack.key, { ...(saveId != null ? { returnTo: viewToPath('settlements', { id: saveId }) } : {}), boughtFrom: order ? 'order' : 'page', openToMe, stillWanted: () => stands.current });
      if (!stands.current) dropOrder();
    } catch (error) {
      dropOrder();
      if (!stands.current) return;
      console.error('[enhancement] the checkout', error);
      setFailed(/** @type {any} */ (error)?.message === 'account_inactive' ? t('errors.accountInactive') : ENHANCE.checkoutFailed);
      setOpening(false);
    }
  };

  return (
    <>
      <div className="enh-packs" role="radiogroup" aria-label={ENHANCE.packs}>
        {packs.map((p) => {
          const reach = credits && scribe && name ? Math.floor(p.credits / credits) : 0;
          const { each, lowest } = packRate(p);
          return (
            <label key={p.key} className="enh-pack" htmlFor={`enh-${p.key}`}>
              <input id={`enh-${p.key}`} aria-labelledby={`enh-${p.key}-words`} aria-describedby={`enh-${p.key}-more`} type="radio" name="enhance-pack" value={p.key} checked={p.key === picked} disabled={opening} onChange={() => { setPicked(p.key); chosePack(p.key); }} />
              <span className="enh-pack__line" id={`enh-${p.key}-words`}><span>{creditsWords(p.credits)}</span><span>{p.price}</span></span>
              <span className="enh-pack__more" id={`enh-${p.key}-more`}>
                {reach > 0 && <span className="enh-pack__buys">{ENHANCE.enough(reach, name, /** @type {string} */ (scribe))}</span>}
                <span>{ENHANCE.each(each, lowest)}</span>
              </span>
            </label>
          );
        })}
      </div>
      {failed && <SheetAlert type="error">{failed}</SheetAlert>}
      <SheetButton onClick={checkout} disabled={!open || opening || !pack}>{opening ? ENHANCE.opening : pack ? ENHANCE.checkout(pack.price) : ENHANCE.checkoutFirst}</SheetButton>
      <p className="sg-help-line">{ENHANCE.foot}</p>
    </>
  );
}
