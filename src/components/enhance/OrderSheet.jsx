import { useEffect, useRef, useState } from 'react';
import SheetDialog from './SheetDialog.jsx';
import CreditPacks from './CreditPacks.jsx';
import { useCreditsOpen } from '../../store/enhanceDesk.js';
import { Price } from './ScribeChoices.jsx';
import { SheetAlert, SheetButton } from '../auth/sheetControls.jsx';
import { ENHANCE, creditsWords } from '../../copy/enhance.js';
import { leftOrder, sawOrder } from '../../lib/enhanceEvents.js';

/** How long a payment is waited for before the order says that it is not here yet: the site's own wait (lib/checkoutReconcile.js) and a little. */
const PAID_WAIT_MS = 20_000;

/**
 * enhance/OrderSheet.jsx: THE POP-UP "YOUR ORDER" (the owner's order of 2026-12-26: "a confirmation pop up detailing what they are ordering"). What is
 * enhanced, by whom, with which instructions, what comes with it, the price, the credits before and after. Its gold button is the only press that
 * spends. Where the credits are too few, the packs stand under the rows; back from the checkout, it waits until the credits are here.
 *
 * @param {{ place: string, choice: { key: string, name: string, by: string }, words: string, continues: string | null, credits: number | null,
 *   balance: number | null, unlimited: boolean, risen: boolean, fromGone: boolean, refusal: string | null, pressing: boolean, paid: { had: number | null } | null,
 *   onPress: () => void, onClose: () => void, packs: import('react').ComponentProps<typeof CreditPacks> }} props
 *   `continues`: the day and the scribe of the enhancement it goes on from; `refusal`: why the last press sent nothing
 */
export default function OrderSheet({ place, choice, words, continues, credits, balance, unlimited, risen, fromGone, refusal, pressing, paid, onPress, onClose, packs }) {
  const price = credits ?? 0;
  const open = useCreditsOpen();
  const known = credits != null && (unlimited || balance != null);
  const short = known && !unlimited && /** @type {number} */ (balance) < price ? price - /** @type {number} */ (balance) : 0;
  // PAID AND NOT HERE YET: while the count has not risen, no pack is offered a second time
  const waits = short > 0 && !!paid && balance === paid.had;
  const [late, setLate] = useState(false);
  const seen = useRef(false);
  useEffect(() => {
    if (!known || seen.current) return;
    seen.current = true;
    sawOrder({ choice: choice.key, credits: price, enough: !short, words });
  }, [known, choice.key, price, short, words]);
  const close = () => { if (!pressing) leftOrder(choice.key, known && !short); onClose(); };
  useEffect(() => {
    if (!waits) return undefined;
    const id = setTimeout(() => setLate(true), PAID_WAIT_MS);
    return () => clearTimeout(id);
  }, [waits]);

  const w = ENHANCE.rows;
  /** @type {[string, import('react').ReactNode, boolean?][]} */
  const rows = [
    [w.settlement, place],
    [w.scribe, <>{choice.name}<span className="enh-order__under">{choice.by}</span></>],
    ...(continues ? [/** @type {[string, string]} */ ([w.continues, continues])] : []),
    [w.instructions, ENHANCE.instructions(words)],
    [w.pdfs, ENHANCE.pdfs],
    [w.price, credits == null ? ENHANCE.working : <Price credits={price} />, true],
    [w.have, unlimited ? ENHANCE.unlimited : balance == null ? '…' : creditsWords(balance), true],
    ...(known && !unlimited && !short ? [/** @type {[string, string, boolean]} */ ([w.left, creditsWords(/** @type {number} */ (balance) - price), true])] : []),
  ];
  return (
    <SheetDialog title={ENHANCE.orderTitle} onClose={close}>
      <dl className="enh-order">
        {rows.map(([label, value, figure]) => (
          <div key={label} className={figure ? 'enh-order__row enh-order__row--figure' : 'enh-order__row'}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      {fromGone && <SheetAlert type="info">{ENHANCE.fromGone}</SheetAlert>}
      {risen && credits != null && <SheetAlert type="error">{ENHANCE.priceNow(creditsWords(price))}</SheetAlert>}
      {refusal && <SheetAlert type="error">{refusal}</SheetAlert>}
      {waits ? (
        <SheetAlert type="info">{late ? ENHANCE.notConfirmed : ENHANCE.confirming}</SheetAlert>
      ) : short > 0 ? (
        <>
          <p className="sg-signin-prose enh-short">{ENHANCE.needMore(short)}</p>
          <CreditPacks key={short} {...packs} order short={short} />
        </>
      ) : (
        <>
          <SheetButton onClick={onPress} disabled={!open || !known || pressing}>
            {pressing ? ENHANCE.starting : credits == null ? ENHANCE.working : ENHANCE.confirm(creditsWords(price))}
          </SheetButton>
          <p className="sg-help-line">{ENHANCE.taken}</p>
        </>
      )}
    </SheetDialog>
  );
}
