/**
 * NameOnlyCard.jsx: A CARD SERVED BY ITS NAME ALONE, DRAWN BY ITS NAME ALONE (EDIT PAGE 3; the chair's ruling of 22:03 UTC on
 * the readers' side, (A); G-P2). The name in the row's own type (the kit's entry lead), and nothing else: no fold, no chip, no
 * number, no empty box, no word of its own. A card with no name draws nothing. Each tab hands it a card that
 * `isNameOnlyCard` names, at the head of that card's draw; the maker's own page is never handed one.
 */
import '../../styles/nameOnlyCard.css';
import { nameOnlyOf, nameOnlyCardsOf } from '../../domain/display/nameOnlyCard.js';

// the helper's reads, handed on so that each tab takes one import line
export { isNameOnlyCard, openCardsOf, powerCardNamed } from '../../domain/display/nameOnlyCard.js';

/** @param {{ kind: string, card: unknown, className?: string }} props */
export function NameOnlyCard({ kind, card, className = '' }) {
  const name = nameOnlyOf(kind, card);
  if (!name) return null;
  return (
    <section className={['lk-entry', className].filter(Boolean).join(' ')}>
      <div className="lk-entry__body">
        <p className="lk-entry__lead"><span className="lk-entry__name">{townPrinted(name)}</span></p>
      </div>
    </section>
  );
}

/**
 * The name-only cards of a list, each by its name alone, under no heading. `keep` narrows them (a page's own filter).
 * @param {{ kind: string, cards: unknown, className?: string, keep?: (card: any) => boolean }} props
 */
export function NameOnlyCards({ kind, cards, className = '', keep = () => true }) {
  const shown = nameOnlyCardsOf(kind, cards).filter(keep);
  if (!shown.length) return null;
  return <>{shown.map((card, i) => <NameOnlyCard key={`${nameOnlyOf(kind, card)}-${i}`} kind={kind} card={card} className={className} />)}</>;
}

export default NameOnlyCard;
import { townPrinted } from '../../domain/display/townPrinted.js';
