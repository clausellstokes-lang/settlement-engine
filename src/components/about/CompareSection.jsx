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
 * ⛔ THE RUNGS NAME THE TOOLS THE ROUTES NAME (2026-09-18). The split moved this
 * copy byte-identically, and the copy named NO competitor: /compare/kanka,
 * /compare/worldographer and /compare/chatgpt all landed on "vs AI prose
 * generators", "vs map-first tools" and "vs campaign wikis", under a lead-in
 * promising "three honest, side-by-side breakdowns". A reader who followed a link
 * naming a tool arrived at a page that would not say the name, and a promised
 * side-by-side breakdown was three paragraphs. The rungs now name the tool each
 * route names, and the lead-in promises what the section delivers: three honest
 * comparisons.
 *
 * VERIFIED 2026-09-18, and the claims are held to what is checkable: Kanka has no
 * native settlement generation and no time simulation; Worldographer generates
 * maps and populates cities with NPCs and shops, and does not advance time or
 * explain its outputs; ChatGPT's prose is freeform, non-deterministic and not
 * persisted between asks. Nothing here disparages a tool and nothing here claims
 * anything about anyone's price.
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
    // inbound anchor on this page — every /compare, /compare-chatgpt,
    // /compare-worldographer and /compare-kanka URL in the world redirects onto it —
    // so a landing that parks the heading under the sticky arrow is exactly the
    // link equity the redirect was built to keep.
    <>
      <hr className="sg-rule" />
      <section id={anchorFor('compare')} className="sg-prose" style={{ scrollMarginTop: ANCHOR_OFFSET }}>
        <h2>
          How SettlementForge compares
        </h2>
      <Insight heading="Worldographer and map-first tools">
        Worldographer is a first-class map and hex editor, and it will populate a city with NPCs
        and shops as it draws. What it does not do is move time forward or tell you why the place
        is the way it is. Draw the world there, then let SettlementForge
        simulate the economies, power structures, and history inside its settlements, with every fact
        carrying the cause it came from.
      </Insight>
      <Insight heading="Kanka and campaign wikis">
        Kanka is excellent at organizing and cross-linking the lore you already have. It does not
        generate settlements, and it
        does not run time forward. Use SettlementForge to <strong>forge</strong> coherent
        settlements and export the brief, then store and interlink them in Kanka as your living
        campaign bible.
      </Insight>
      </section>
    </>
  );
}
