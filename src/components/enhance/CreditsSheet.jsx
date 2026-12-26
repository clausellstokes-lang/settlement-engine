import SheetDialog from './SheetDialog.jsx';
import CreditPacks from './CreditPacks.jsx';
import { ENHANCE, creditsWords } from '../../copy/enhance.js';

/**
 * enhance/CreditsSheet.jsx: THE POP-UP "PURCHASE CREDITS" (the owner's order of 2026-12-26), the one place inside the dossier where credits are bought.
 * @param {{ balance: number | null, onClose: () => void, packs: import('react').ComponentProps<typeof CreditPacks> }} props
 */
export default function CreditsSheet({ balance, onClose, packs }) {
  return (
    <SheetDialog title={ENHANCE.buyTitle} onClose={onClose}>
      {balance != null && <p className="sg-signin-prose">{ENHANCE.youHave(creditsWords(balance))}</p>}
      <CreditPacks {...packs} onClose={onClose} said={ENHANCE.thenBack} />
    </SheetDialog>
  );
}
