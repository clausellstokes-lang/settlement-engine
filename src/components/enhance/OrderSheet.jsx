import { useEffect, useState } from 'react';
import SheetDialog from './SheetDialog.jsx';
import CreditPacks, { AtLaunch } from './CreditPacks.jsx';
import { SheetAlert, SheetButton, SheetPlainButton } from '../auth/sheetControls.jsx';
import { ENHANCE, creditsWords } from '../../copy/enhance.js';
import { purchasesOpen } from '../../lib/launchGate.js';

/** How long a payment is waited for before the order says that it is not here yet: the site's own wait (lib/checkoutReconcile.js) and a little. */
const PAID_WAIT_MS = 20_000;

/**
 * enhance/OrderSheet.jsx: THE POP-UP "YOUR ORDER" (the owner's order of 2026-12-26: "a confirmation pop up detailing what they are ordering"). What
 * is enhanced, by what, with which instructions, what comes with it, the price, the credits before and after. Its gold button is the only press
 * that spends. Where the credits are too few, the packs stand under the rows; back from the checkout, it waits until the credits are here.
 *
 * @param {{ place: string, choice: { name: string, by: string }, words: string, today: string, replaces: { day: string, kept: boolean } | null,
 *   cost: { credits: number | null, free: boolean }, balance: number | null, unlimited: boolean, risen: boolean, pressing: boolean,
 *   paid: { had: number | null } | null, onPress: () => void, onClose: () => void, packs: import('react').ComponentProps<typeof CreditPacks> }} props
 */
export default function OrderSheet({ place, choice, words, today, replaces, cost, balance, unlimited, risen, pressing, paid, onPress, onClose, packs }) {
  const { credits, free } = cost;
  const price = credits ?? 0;
  const known = credits != null && (unlimited || free || balance != null);
  const short = known && !unlimited && !free && /** @type {number} */ (balance) < price ? price - /** @type {number} */ (balance) : 0;
  // PAID AND NOT HERE YET: while the count has not risen, no pack is offered a second time
  const waits = short > 0 && !!paid && !(balance != null && paid.had != null && balance > paid.had);
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (!waits) return undefined;
    const id = setTimeout(() => setLate(true), PAID_WAIT_MS);
    return () => clearTimeout(id);
  }, [waits]);

  const w = ENHANCE.rows;
  const rows = [
    [w.settlement, place],
    [w.enhancement, ENHANCE.by(choice)],
    [w.instructions, ENHANCE.instructions(words)],
    [w.get, ENHANCE.pdfs(today)],
    [w.price, credits == null ? ENHANCE.working : free ? ENHANCE.freeFirst : creditsWords(price), true],
    [w.have, unlimited ? ENHANCE.unlimited : balance == null ? '…' : creditsWords(balance), true],
    ...(short > 0 ? [[w.need, ENHANCE.more(short), true]]
      : known && !unlimited ? [[w.left, creditsWords(/** @type {number} */ (balance ?? 0) - (free ? 0 : price)), true]] : []),
  ];
  return (
    <SheetDialog title={ENHANCE.orderTitle} onClose={onClose}>
      {replaces && <p className="sg-signin-prose">{ENHANCE.replaces(replaces.day)}{replaces.kept ? ` ${ENHANCE.staysKept}` : ''}</p>}
      <dl className="enh-order">
        {rows.map(([label, value, figure]) => (
          <div key={String(label)} className={figure ? 'enh-order__row enh-order__row--figure' : 'enh-order__row'}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      {risen && credits != null && <SheetAlert type="error">{ENHANCE.priceNow(creditsWords(price))}</SheetAlert>}
      {waits ? (
        <>
          <SheetAlert type="info">{late ? ENHANCE.notConfirmed : ENHANCE.confirming}</SheetAlert>
          <SheetPlainButton full onClick={onClose}>{ENHANCE.notNow}</SheetPlainButton>
        </>
      ) : short > 0 ? (
        <CreditPacks key={short} {...packs} order short={short} onClose={onClose} said={ENHANCE.backToOrder} />
      ) : (
        <>
          <SheetButton onClick={onPress} disabled={!purchasesOpen() || !known || pressing}>
            {pressing ? ENHANCE.starting : free ? ENHANCE.confirmFree : ENHANCE.confirm(creditsWords(price))}
          </SheetButton>
          <AtLaunch />
          <SheetPlainButton full onClick={onClose} disabled={pressing}>{ENHANCE.notNow}</SheetPlainButton>
          <p className="sg-help-line">{free ? ENHANCE.facts : `${ENHANCE.taken} ${ENHANCE.facts}`}</p>
        </>
      )}
    </SheetDialog>
  );
}
