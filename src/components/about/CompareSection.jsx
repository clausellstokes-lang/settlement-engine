/**
 * about/CompareSection.jsx — "How SettlementForge compares", the positioning ladder.
 *
 * Extracted verbatim from the Keeper's Handbook's former `compare` TAB when the
 * About page split (docs/DESIGN_ABOUT_PAGES.md §1). It moved across the split
 * because the mapping rule assigns the POSITIONING LADDER to the conceptual page:
 * this is an argument about what the simulator is, not an instruction for driving
 * it. It is the one cross-half assignment, and aboutMapping.js records it as such.
 *
 * Every /compare* URL still in the world redirects here (App's redirect effect →
 * /about/what-this-is#how-we-compare), so the honest side-by-side framing keeps
 * its inbound links.
 *
 * ⛔ THE RUNGS NAME NO PEER (the owner, 2026-12-16: "don't name our peers, be general about where they
 * stand"; the chair's order to STRICT A 1 of 03:43 UTC). Each rung is the KIND of tool it compares, said generally
 * and fairly; no claim about any one product's price, features or limits. The old compare addresses still lead here
 * (lib/routes.js), and the lead-in promises what the section delivers.
 */
import { ANCHOR_OFFSET } from '../theme.js';
import { anchorFor } from '../../lib/aboutMapping.js';

// THE SITE GRAMMAR (SITE-PAGE ABOUT, 2026-12-08): the section stands under the grammar's
// rule with its heading; each comparison that stood in a gold-striped box is its label,
// as the grammar's capitals head, over its paragraph in the reading prose. The stripe,
// the box and its tint are gone; the words stand in place and in order.
function Insight({ heading, children }) {
  return (
    <>
      <h3 className="sg-label">{heading}</h3>
      <p>{children}</p>
    </>
  );
}

export default function CompareSection() {
  return (
    // scrollMarginTop (theme.js ANCHOR_OFFSET: the painted arrow's header and hang plus
    // one gutter, never a spelled number): #how-we-compare is the busiest
    // inbound anchor on this page — every old compare address in the world redirects onto it —
    // so a landing that parks the heading under the sticky arrow is exactly the
    // link equity the redirect was built to keep.
    <>
      <hr className="sg-rule" />
      <section id={anchorFor('compare')} className="sg-prose" style={{ scrollMarginTop: ANCHOR_OFFSET }}>
        <h2>
          How SettlementForge compares
        </h2>
      <Insight heading="Map-first tools">
        A map-first tool is a fine map and hex editor, and some will fill a city with NPCs and
        shops as they draw. Most do not move time forward or tell you why the place is the way it
        is. Draw the world there, then let SettlementForge
        simulate the economies, power structures, and history inside its settlements, with every fact
        carrying the cause it came from.
      </Insight>
      <Insight heading="Campaign wikis">
        A campaign wiki is excellent at organizing and cross-linking the lore you already have. It does
        not build settlements for you, and it
        does not run time forward. Use SettlementForge to <strong>forge</strong> coherent
        settlements and export the brief, then store and interlink them in your wiki as your living
        campaign bible.
      </Insight>
      </section>
    </>
  );
}
