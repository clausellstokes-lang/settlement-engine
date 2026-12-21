/**
 * AccountSection.jsx — shared card-section chrome for the Account page.
 *
 * Extracted verbatim from AccountPage.jsx during decomposition so the
 * extracted Profile / Subscription / Support sub-components can each render
 * the same titled card without re-implementing it. Pure presentational
 * wrapper; no behavior change.
 *
 * `tone` drives the perceivable-level hierarchy (P4/P5). Every section sits on an
 * opaque card so its text is legible against the painted account background (the
 * earlier borderless "top-rule only" default tone washed out over account.jpg).
 * The hierarchy is carried by the header treatment rather than box-vs-no-box:
 *   - feature  — the ONE conversion section (Subscription) keeps a tinted, ruled
 *                header strip + heavier serif title, so it stands out as the
 *                single distinct surface P5 reserves the strong treatment for.
 *   - default  — utility sections share the same card with a PLAIN header (no
 *                tint, lighter title). The serif title stays the scan anchor and
 *                the page-level space-7 gaps (set in AccountPage) carry grouping,
 *                so the page still reads as page header → feature card → quiet
 *                utility cards rather than six co-equal boxes.
 */
// THE PAPER SHEET (ACCOUNT SHEET 1): a section stands straight on the page's paper. No box, no frame, no ground and
// no tinted header strip: the title takes the site grammar's section head (styles/siteGrammar.css, `.sg h2`) and a
// hairline parts one section from the next (styles/accountSheet.css). `tone` is still accepted so no caller changes.
export default function Section({ title, icon: _icon, tone: _tone = 'default', as = 'h2', children }) {
  const Title = as;
  return (
    <div className="acct-section">
      <Title className="acct-section__title">{title}</Title>
      <div className="acct-section__body">
        {children}
      </div>
    </div>
  );
}
