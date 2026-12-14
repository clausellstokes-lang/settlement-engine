/**
 * legal/LegalPage.jsx — the shared frame for the /terms, /privacy, /refunds
 * pages, plus the small prose helpers those pages compose from.
 *
 * Composed in the site grammar (`src/styles/siteGrammar.css`, under `.sg`) on the
 * ground called the wash (`src/styles/siteWash.css`; the view is listed in
 * `VIEW_GROUNDS`): the page's own head set plain (kicker, title, deck), the
 * reading sheet, prose in the reading serif, each section parted from the last by
 * space alone (no rule: `src/styles/legalPages.css`) with its heading. A visible "under review" note is stamped with POLICY_STATUS + the
 * effective date, so a reader always knows this is an honest working draft, not
 * reviewed legal text. Type only: no box, no stripe, no ornament.
 *
 * The stylesheets are imported by the two pages' own modules (TermsPage.jsx,
 * PrivacyPage.jsx), so they arrive with the page's chunk and never with the
 * landing's first paint.
 */
import { BODY } from '../theme.js';
import { POLICY_STATUS, POLICY_EFFECTIVE } from '../../lib/policyVersion.js';

/** A titled prose section, parted by space alone. Its id is the heading's (the /refunds address opens at one). */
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
  return (
    <div className="sg">
      <div className="sg-sheet sg-sheet--reading">
        <div className="sg-head">
          {eyebrow && <div className="sg-kicker">{eyebrow}</div>}
          <h1>{title}</h1>
          {subtitle && <p className="sg-deck">{subtitle}</p>}
        </div>

        {/* Under-review note — this is a first honest draft, version-stamped so a
            reader never mistakes it for reviewed legal text. */}
        <div role="note" className="sg-notice">
          <strong>{POLICY_STATUS}.</strong>{' '}
          This page is a working draft written from how the product actually
          behaves. It is not yet reviewed legal text. Last updated {POLICY_EFFECTIVE}.
        </div>

        {children}
      </div>
    </div>
  );
}
