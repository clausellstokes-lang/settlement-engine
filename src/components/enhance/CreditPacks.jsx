import { useEffect, useState } from 'react';
import { getActivePacks } from '../../config/pricing.js';
import { ENHANCE_CHOICES } from '../../config/enhanceChoices.js';
import { ENHANCE, creditsWords } from '../../copy/enhance.js';
import { purchasesOpen } from '../../lib/launchGate.js';
import { keepOrder, dropOrder } from '../../lib/enhanceReturn.js';
import { viewToPath } from '../../lib/routes.js';
import { t } from '../../copy/index.js';
import { FS } from '../theme.js';
import AvailableAtLaunchPill from '../primitives/AvailableAtLaunchPill.jsx';
import { SheetAlert, SheetButton, SheetPlainButton } from '../auth/sheetControls.jsx';

/** The packs on sale, the smallest first. */
export const packsOnSale = () => Object.values(getActivePacks()).sort((a, b) => a.credits - b.credits);

/** The pack that is chosen at first: the smallest that is enough where credits are short (the largest, where none is), else the middle one. */
export function firstPack(packs, /** @type {number | null} */ short) {
  if (short != null) return packs.find((p) => p.credits >= short) ?? packs[packs.length - 1];
  return packs[Math.floor((packs.length - 1) / 2)];
}

/** What a pack buys of this settlement's enhancements, in whole ones; a choice it does not reach is left out. */
const reachOf = (credits, /** @type {Record<string, number>} */ choices) => ENHANCE_CHOICES
  .map((c) => ({ name: c.name, n: choices[c.key] > 0 ? Math.floor(credits / choices[c.key]) : 0 })).filter((c) => c.n > 0);

/** The mark of what is sold only from the opening on, under the press it closes: the site's own words, on a line of its own with no box. */
export function AtLaunch() {
  return purchasesOpen() ? null : <p className="enh-launch"><AvailableAtLaunchPill style={{ fontSize: FS['14'] }} /></p>;
}

/**
 * enhance/CreditPacks.jsx: THE PACKS OF CREDITS, THEIR PRESS AND ITS WORDS, as both pop-ups draw them ("Purchase credits", and "Your order" where
 * the credits are too few). A real group of radio buttons, straight rows; the press names the price and opens Stripe's page, and what was being
 * ordered is kept in this browser for the way back (lib/enhanceReturn.js).
 *
 * @param {{ saveId: string | null, settlementName: string, choice: string, had: number | null, order?: boolean, short?: number | null,
 *   choices?: Record<string, number>, beforeLeaving?: () => void, onClose: () => void, said: string }} props
 */
export default function CreditPacks({ saveId, settlementName, choice, had, order = false, short = null, choices = {}, beforeLeaving, onClose, said }) {
  const packs = packsOnSale();
  const [picked, setPicked] = useState(() => firstPack(packs, short)?.key);
  const [opening, setOpening] = useState(false);
  const [failed, setFailed] = useState(/** @type {string | null} */ (null));
  const pack = packs.find((p) => p.key === picked) ?? packs[0];
  const open = purchasesOpen();
  // back from Stripe's page by the browser's own Back, the page stands as it was left: its press can be made again
  useEffect(() => {
    const shown = (/** @type {PageTransitionEvent} */ e) => { if (e.persisted) setOpening(false); };
    window.addEventListener('pageshow', shown);
    return () => window.removeEventListener('pageshow', shown);
  }, []);

  const checkout = async () => {
    setFailed(null);
    setOpening(true);
    beforeLeaving?.();
    if (saveId != null) keepOrder({ saveId, choice, order, had });
    try {
      const { startCheckout } = await import('../../lib/stripe.js');
      await startCheckout(pack.key, saveId != null ? { returnTo: viewToPath('settlements', { id: saveId }) } : {});
    } catch (error) {
      console.error('[enhancement] the checkout', error);
      dropOrder();
      setFailed(/** @type {any} */ (error)?.message === 'account_inactive' ? t('errors.accountInactive') : ENHANCE.checkoutFailed);
      setOpening(false);
    }
  };

  return (
    <>
      <div className="enh-packs" role="radiogroup" aria-label={ENHANCE.packs}>
        {packs.map((p) => {
          const buys = reachOf(p.credits, choices);
          return (
            <label key={p.key} className="enh-pack" htmlFor={`enh-${p.key}`}>
              <input id={`enh-${p.key}`} aria-labelledby={`enh-${p.key}-words`} aria-describedby={`enh-${p.key}-more`} type="radio" name="enhance-pack" value={p.key} checked={p.key === pack.key} disabled={opening} onChange={() => setPicked(p.key)} />
              <span className="enh-pack__line" id={`enh-${p.key}-words`}><span className="enh-pack__name">{creditsWords(p.credits)}</span><span className="enh-pack__price">{p.price}</span></span>
              <span className="enh-pack__more" id={`enh-${p.key}-more`}>
                <span>{ENHANCE.each(p.perCredit)}</span>
                {buys.length > 0 && <span>{ENHANCE.buys(buys, settlementName)}</span>}
              </span>
            </label>
          );
        })}
      </div>
      {failed && <SheetAlert type="error">{failed}</SheetAlert>}
      <SheetButton onClick={checkout} disabled={!open || opening}>{opening ? ENHANCE.opening : ENHANCE.checkout(pack.price)}</SheetButton>
      <AtLaunch />
      <SheetPlainButton full onClick={onClose} disabled={opening}>{ENHANCE.notNow}</SheetPlainButton>
      <p className="sg-help-line">{said}</p>
    </>
  );
}
