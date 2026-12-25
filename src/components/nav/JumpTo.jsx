/**
 * nav/JumpTo.jsx: the row of ways to a page's sections, under its head (the owner, 2026-12-25: "at the top of every page there should be a
 * thematically appropriate jump to menu for each section in the about, guide, terms, privacy, roadmap and each page with sections in the
 * compendium ... they should be buttons and appropriately spaced out"). One ink blot a section, in the page's own order, each a true link
 * to the section's heading, so an address, the back button and a middle click work as they do on any link. A page with fewer than two
 * sections draws none. On a phone, where a row of many would fill the screen, more than six stand folded under their one word.
 * The look is styles/siteGrammar.css, device 12. @enforced-by tests/components/jumpTo.test.jsx
 */
import useIsMobile from '../../hooks/useIsMobile.js';

/** How many a phone shows unfolded. */
export const OPEN_ON_A_PHONE = 6;

/** @param {{ items: { id: string, word: string, count?: number }[], [rest: string]: unknown }} props `count`: how many entries stand there */
export default function JumpTo({ items, ...rest }) {
  const phone = useIsMobile(601);
  const row = (
    <div className="sg-jump-row">
      {items.map(({ id, word, count }) => (
        <a key={id} href={`#${id}`} className="sg-btn sg-btn--plain">{count == null ? word : `${word} (${count})`}</a>
      ))}
    </div>
  );
  if (items.length < 2) return null;
  if (phone && items.length > OPEN_ON_A_PHONE) {
    return <nav aria-label="Jump to" className="sg-jump" {...rest}><details><summary className="sg-label">Jump to</summary>{row}</details></nav>;
  }
  return <nav aria-label="Jump to" className="sg-jump" {...rest}><span aria-hidden="true" className="sg-label">Jump to</span>{row}</nav>;
}
