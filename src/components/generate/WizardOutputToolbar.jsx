/**
 * WizardOutputToolbar.jsx: the made draft's back-navigation bar, the head of the sheet (it scrolls with the page).
 *
 * ON A MADE DRAFT THE BAR CARRIES BACK AND THE TOWN'S NAME (the twentieth chair's T-37 point 2 (b), START-DRAFT-ACTIONS-2 unit 2):
 * the three quiet utilities ("How it was made", "Forge again", "New Draft") left the bar and stand among the dossier's bookmarks'
 * actions (organic/DraftActions.jsx), after the save, the purchase and the export, in the bar's order. The two verbs this file
 * owns are exported below (`ForgeAgain`, `NewDraft`) with their own words, titles and states, and drawn there with the control
 * they are handed (`as`); the drawer's trigger is the drawer's own. The history below tells how the bar came to hold them.
 *
 * Extracted byte-for-byte from GenerateWizard.jsx, then grown a right-hand
 * utility cluster: the toolbar above the generated dossier carries
 * Back, the settlement name + tier/pop summary, and the quiet utilities —
 * "How this was simulated" (SimulationDrawer trigger), Regenerate, and New.
 * Values and handlers arrive via props; the only local state is presentational
 * chrome: the mobile overflow-menu open flag.
 *
 * DESKTOP keeps the three utilities visible in a right-aligned cluster. MOBILE
 * (order W2-f) compacts to ONE row — Back + name + an "⋯" overflow menu holding
 * the same three utilities. The single `utilities` fragment feeds both layouts so
 * the two never drift. NO PINNED STATE (the owner's word of 2026-12-15; DOSSIER
 * GROUND 6): the bar no longer sticks or floats, and so no longer hides on scroll.
 *
 * SimulationDrawer is lazy so the drawer (and its PipelineRail import graph)
 * stays off this toolbar's synchronous path — the wizard chunk must not
 * statically re-absorb the dossier drawer.
 */

import { INK, INK_DEEP, sans, serif_, SP } from '../theme.js';
import Button from '../primitives/Button.jsx';
import { formatCount } from '../../domain/formatNumber.js';
import { emblem } from '../../design/organic/ornament/compose.js';

const BAR_GROUND = `linear-gradient(to right, ${INK}, ${INK_DEEP})`;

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
  maxWidth,
}) {
  return (
    <div
      // THE DARK BAR'S HOOK (FIRST SCREEN 4): the dossier's bookmarks pin under the foot of a pinned bar that carries it.
      data-dark-bar=""
      style={{
        display: 'flex', alignItems: 'center', gap: SP.md, flexWrap: 'wrap',
        padding: `${SP.md}px ${SP.lg}px`,
        // THE GROUND FADES ON A SETTLEMENT'S PAGE (DOSSIER GROUND 5; T-49 point 9 (a)): the bar's ground is
        // `--dark-bar-ground`, painted here and cast with its shadow unless the page's sheet lays both aside
        // (`--dark-bar-paint`, `--dark-bar-shadow`) and draws the ground past the box, faded (styles/siteWash.css, 6).
        '--dark-bar-ground': BAR_GROUND,
        background: `var(--dark-bar-paint, ${BAR_GROUND})`,
        boxShadow: 'var(--dark-bar-shadow, 0 2px 8px rgba(0,0,0,0.25))',
        // Cap the toolbar to the dossier's column and centre it so on wide screens
        // its edges align to the PAGE_MAX dossier below instead of overhanging full
        // <main> width. Applied to the toolbar's OWN box, with no wrapper.
        maxWidth, marginLeft: 'auto', marginRight: 'auto', width: '100%',
        // THE HEAD OF THE SHEET, IN FLOW (the owner's word of 2026-12-15; DOSSIER GROUND 6): the bar no longer sticks or
        // floats and scrolls away with the page. zIndex 40 keeps it and its "⋯" menu above the dossier and the
        // feather's hang layer (35), and below the header (z:50), which wins the overlap as the page scrolls under it.
        // THE NAME FIRST ON THE DARK (DRAFT ACTIONS 8, S4; S1's rule on this tree): no "Back" before it, its left edge on the search
        // line's, the bar's left padding the search row's inset.
        paddingLeft: '0.5rem',
        position: 'relative', zIndex: 40,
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
