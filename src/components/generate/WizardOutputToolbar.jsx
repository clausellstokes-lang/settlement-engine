/**
 * WizardOutputToolbar.jsx — sticky back-navigation toolbar.
 *
 * ON A MADE DRAFT THE BAR CARRIES THE TOWN'S NAME ALONE, FIRST ON THE DARK (DRAFT ACTIONS 8, S4): "Back" is no longer drawn; the way
 * back to the form is the bookmarks' line "Change settings" (organic/DraftActions.jsx), drawn where a form stands to go back to.
 * BEFORE THAT THE BAR CARRIED BACK AND THE TOWN'S NAME (the twentieth chair's T-37 point 2 (b), START-DRAFT-ACTIONS-2 unit 2):
 * the three quiet utilities ("How it was made", "Forge again", "New Draft") left the bar and stand among the dossier's bookmarks'
 * actions (organic/DraftActions.jsx), after the save, the purchase and the export, in the bar's order. The two verbs this file
 * owns are exported below (`ForgeAgain`, `NewDraft`) with their own words, titles and states, and drawn there with the control
 * they are handed (`as`); the drawer's trigger is the drawer's own. The history below tells how the bar came to hold them.
 *
 * Extracted byte-for-byte from GenerateWizard.jsx, then grown a right-hand
 * utility cluster: the sticky toolbar above the generated dossier carries
 * Back, the settlement name + tier/pop summary, and the quiet utilities —
 * "How this was simulated" (SimulationDrawer trigger), Regenerate, and New.
 * Values and handlers arrive via props; the only local state is presentational
 * chrome — the mobile overflow-menu open flag and the hide-on-scroll flag.
 *
 * DESKTOP keeps the three utilities visible in a right-aligned cluster. MOBILE
 * (order W2-f) compacts to ONE row — Back + name + an "⋯" overflow menu holding
 * the same three utilities — and auto-hides the bar on scroll-down / reveals it
 * on scroll-up (and always reveals it on keyboard focus, so no control is ever
 * unreachable). The single `utilities` fragment feeds both layouts so the two
 * never drift.
 *
 * SimulationDrawer is lazy so the drawer (and its PipelineRail import graph)
 * stays off this toolbar's synchronous path — the wizard chunk must not
 * statically re-absorb the dossier drawer.
 */

import { useState, useEffect, useRef } from 'react';
import { INK, INK_DEEP, sans, serif_, SP, HEADER_H } from '../theme.js';
import Button from '../primitives/Button.jsx';
import { formatCount } from '../../domain/formatNumber.js';
import { emblem } from '../../design/organic/ornament/compose.js';

// THE PIN AT THE HEADER'S PAINTED FOOT (the twentieth chair's T-41 point 7): the header's band is painted soft at its foot, so its
// last pixels are not whole; pinned at the header's full length the bar left that seam over the page, which showed through as the
// page scrolled. The bar's top stands this many px up under the header's foot, and the header (z 50) paints over it.
const HEADER_SEAM_PX = 2;

// THE LOOK'S TOKENS FOR THE NAME AND ITS LINE (the page's eager variables, styles/organicVars.css): the reading and label sizes,
// the bar's gold and its quiet ink (the mock's `--lk-bar-gold` and `--lk-bar-quiet` carry the same two tones).
const LOOK_READING = 'var(--oc-type-body)';
const LOOK_LABEL = 'var(--oc-type-uiS)';
const LOOK_BAR_GOLD = 'var(--oc-field-entry)';
const LOOK_BAR_QUIET = 'var(--oc-field-secondary)';

/**
 * "FORGE AGAIN": re-rolls a fresh draft from the same config (the current draft is discarded). Drawn with the control it is handed
 * (`as`, the house Button by default): among the bookmarks' actions on a made draft, a plain line by the kit's verb.
 * @param {{ handleGenerate: () => unknown, generating?: boolean, as?: import('react').ElementType }} props
 */
export function ForgeAgain({ handleGenerate, generating = false, as: Control = Button }) {
  return (
    <Control
      variant="secondary"
      size="md"
      onClick={() => { void handleGenerate(); }}
      disabled={generating}
      busy={generating}
      aria-label="Forge again"
      title="The same settings, a new draft. The current draft is discarded."
    >
      {generating ? 'Forging…' : 'Forge again'}
    </Control>
  );
}

/**
 * "NEW DRAFT": restarts from the Create landing with a clean slate (Create asks first where an unsaved draft would be lost). Drawn
 * with the control it is handed (`as`, the house Button by default).
 * @param {{ handleNewSettlement: () => void, as?: import('react').ElementType }} props
 */
export function NewDraft({ handleNewSettlement, as: Control = Button }) {
  return (
    <Control variant="secondary" size="md" onClick={() => handleNewSettlement()} title="Back to the start of Create. The current draft is discarded.">
      Start over
    </Control>
  );
}

export function WizardOutputToolbar({
  settlement,
  isMobile,
  maxWidth,
}) {
  // The hide-on-scroll flag: pure UI chrome; Back's action stays parent-owned.
  const [hidden, setHidden] = useState(false);
  const lastYRef = useRef(0);

  // Auto-hide on scroll-down, reveal on scroll-up (mobile only, where vertical
  // room is scarce). A small dead-zone avoids jitter; the bar never hides until
  // the reader has scrolled past the fold. Desktop keeps the bar always present.
  useEffect(() => {
    if (!isMobile || typeof window === 'undefined') return undefined;
    lastYRef.current = window.scrollY || 0;
    const onScroll = () => {
      const y = window.scrollY || 0;
      const last = lastYRef.current;
      if (y > last + 6 && y > 96) setHidden(true);
      else if (y < last - 6) setHidden(false);
      lastYRef.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isMobile]);

  return (
    <div
      // THE DARK BAR'S HOOK (FIRST SCREEN 4): the dossier's bookmarks pin under the foot of a pinned bar that carries it.
      data-dark-bar=""
      // Reveal the bar the moment a keyboard user tabs into any of its controls,
      // so hide-on-scroll never strands focus behind a hidden bar.
      onFocusCapture={() => setHidden(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: SP.md, flexWrap: 'wrap',
        padding: `${SP.md}px ${SP.lg}px`,
        background: `linear-gradient(to right, ${INK}, ${INK_DEEP})`,
        boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
        // Cap the toolbar to the dossier's column and centre it so on wide screens
        // its edges align to the PAGE_MAX dossier below instead of overhanging full
        // <main> width. Applied to the toolbar's OWN box — it must NOT be wrapped in
        // a height-collapsed parent, or it would lose its sticky containing block
        // and scroll away with the dossier.
        maxWidth, marginLeft: 'auto', marginRight: 'auto', width: '100%',
        // THE NAME FIRST ON THE DARK (DRAFT ACTIONS 8, S4; S1's rule on this tree): no "Back" before it, its left edge on the search
        // line's, the bar's left padding the search row's inset.
        paddingLeft: '0.5rem',
        // Pin flush below the painted arrow's shaft band on BOTH breakpoints: HEADER_H is
        // the header's own length (--sf-header-h, written by components/nav/ArrowHeader.jsx
        // from the page width), so the bar tracks the arrow's scale. zIndex 40 keeps it
        // above the dossier and ABOVE the feather's hang layer (35), so a pinned toolbar
        // covers the feather and its Back button stays visible, but below the header
        // (z:50), so the header always wins the overlap.
        position: 'sticky', top: `calc(${HEADER_H} - ${HEADER_SEAM_PX}px)`, zIndex: 40,
        // Mobile hide-on-scroll: slide up behind the header when scrolling down.
        // Desktop is always present. The painted
        // header is transparent around the nock and the arrowhead, so the slid-away bar
        // also turns invisible once the slide ends (the visibility change waits out the
        // transform, and shows at once on the way back).
        transform: (isMobile && hidden) ? 'translateY(-140%)' : 'none',
        visibility: (isMobile && hidden) ? 'hidden' : 'visible',
        transition: (isMobile && hidden) ? 'transform 0.25s ease, visibility 0s linear 0.25s' : 'transform 0.25s ease, visibility 0s',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* THE NAME AND ITS LINE IN THE MOCK'S FORM (START-DRAFT-ACTIONS-2 unit 4, DRAFT ACTIONS 4; the mock's `.lk-bar__name` and
            `.lk-bar__sub`): the name in the look's reading size at 700 in the bar's gold; the line in the look's label size (12 px
            at a phone, the chrome floor), capitals spaced 0.08em, in the bar's quiet ink. Both by the look's eager tokens. */}
        {/* THE SIGIL RIGHT OF THE NAME (the owner's word, the chair's message of 22:38 UTC on 2026-12-15, point 4): the saved bar's
            own seal (organic/DossierBar.jsx: `emblem(name, { mode: 'field', size: 38 })`), drawn from the name the bar holds, 0.75rem
            after it on its line; the name alone gives way where the line is short. */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
          <div style={{
            fontSize: LOOK_READING, fontWeight: 700, fontFamily: serif_, lineHeight: 1.2, minWidth: 0,
            color: LOOK_BAR_GOLD, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {settlement.name || 'Untitled Settlement'}
          </div>
          <span data-draft-seal="" aria-hidden="true" style={{ display: 'inline-flex', flex: 'none', lineHeight: 0 }}
            dangerouslySetInnerHTML={{ __html: emblem(settlement.name || 'settlement', { mode: 'field', size: 38 }) }} />
        </div>
        <div style={{ fontFamily: sans, fontSize: LOOK_LABEL, color: LOOK_BAR_QUIET, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {settlement.tier || 'Settlement'} &middot; Pop. {settlement.population != null ? formatCount(settlement.population) : '?'}
        </div>
      </div>

    </div>
  );
}
