/**
 * legal/LegalPage.jsx — the shared frame for the /terms, /privacy, /refunds
 * pages, plus the small prose helpers those pages compose from.
 *
 * Composed in the site grammar (`src/styles/siteGrammar.css`, under `.sg`) on the
 * ground called the wash (`src/styles/siteWash.css`; the view is listed in
 * `VIEW_GROUNDS`): the page's own head set plain (kicker, title, deck), the
 * reading sheet, prose in the reading serif, each section parted from the last by
 * space alone (no rule: `src/styles/legalPages.css`) with its heading. A visible note under the head gives the
 * effective date and the version, both drawn from lib/policyVersion.js (never typed), so a reader always knows
 * this is a draft not yet reviewed. Type only: no box, no stripe, no ornament.
 *
 * The stylesheets are imported by the two pages' own modules (TermsPage.jsx,
 * PrivacyPage.jsx), so they arrive with the page's chunk and never with the
 * landing's first paint.
 */
import { Children } from 'react';
import { BODY } from '../theme.js';
import JumpTo from '../nav/JumpTo.jsx';
import useAboutHashScroll from '../about/useAboutHashScroll.js';
import { POLICY_VERSION, POLICY_EFFECTIVE } from '../../lib/policyVersion.js';

/** The effective date in the British order ("2 August 2026"), from the stored ISO day, read in UTC so the day is
 *  the stored day wherever the page is read. */
export const POLICY_EFFECTIVE_LABEL = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })
  .format(new Date(`${POLICY_EFFECTIVE}T00:00:00Z`));

/** A titled prose section, parted by space alone. Its id is the heading's (the /refunds address opens at one). `short`: its name in the row
 *  of ways to the sections, where the heading is too long for a button. */
export function LegalSection({ heading, id, children }) {
  return (
    <section aria-labelledby={id} className="sg-prose sg-legal">
      <h2 id={id}>{heading}</h2>
      {children}
    </section>
  );
}

/** A prose paragraph in the reading column. */
export function LegalP({ children }) {
  return <p>{children}</p>;
}

/**
 * A link in the running text: the body's ink, underlined, as the house sets a link
 * in prose (P1, 2026-12-06: before this the four links on Terms and Privacy carried
 * no colour of their own and drew in the browser's own blue on the painted ground).
 */
export function LegalLink({ href, children }) {
  return (
    <a href={href} style={{ color: BODY, textDecoration: 'underline', textUnderlineOffset: 3 }}>
      {children}
    </a>
  );
}

/** A bulleted list of prose points. */
export function LegalList({ items }) {
  return (
    <ul>
      {items.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ul>
  );
}

export default function LegalPage({ eyebrow, title, subtitle, children }) {
  // A link to a part of either page (/privacy#privacy-lapse) lands on that part.
  useAboutHashScroll();
  const sections = Children.toArray(children).filter((c) => c.type === LegalSection).map(({ props }) => ({ id: props.id, word: props.short || props.heading }));
  return (
    <div className="sg">
      <div className="sg-sheet">
        <div className="sg-head">
          {eyebrow && <div className="sg-kicker">{eyebrow}</div>}
          <h1>{title}</h1>
          {subtitle && <p className="sg-deck">{subtitle}</p>}
        </div>

        {/* Under the title and its one opening line, where every page has its row. */}
        <JumpTo items={sections} />

        {/* The note under the head: the date and the version, each drawn from its stored value. */}
        <div role="note" className="sg-notice">
          Last updated {POLICY_EFFECTIVE_LABEL}. Version {POLICY_VERSION}, a draft not yet reviewed by a lawyer.
        </div>

        {children}
      </div>
    </div>
  );
}
