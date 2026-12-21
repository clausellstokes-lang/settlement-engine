/**
 * WizardOutputToolbar.jsx: the made draft's dark bar, the head of the sheet (it scrolls with the page).
 *
 * ON A MADE DRAFT THE BAR CARRIES THE TOWN'S NAME ALONE (DRAFT ACTIONS 8, S4: it draws no control, and no "Back"): the name first
 * on the dark, the tier and population under it. The three quiet utilities ("How it was made", "Forge again", "New Draft") left the
 * bar (the twentieth chair's T-37 point 2 (b)) and stand among the dossier's bookmarks' actions (organic/DraftActions.jsx), after
 * the save, the purchase and the export, in the bar's old order. The two verbs this file owns are exported below (`ForgeAgain`,
 * `NewDraft`) with their own words, titles and states, and drawn there with the control they are handed (`as`); the drawer's
 * trigger is the drawer's own. Values arrive via props. NO PINNED STATE (the owner's word of 2026-12-15; DOSSIER GROUND 6): the bar
 * does not stick or float, and so does not hide on scroll.
 *
 * SimulationDrawer is lazy so the drawer (and its PipelineRail import graph)
 * stays off this toolbar's synchronous path — the wizard chunk must not
 * statically re-absorb the dossier drawer.
 */

import { INK, INK_DEEP, sans, serif_, SP } from '../theme.js';
import Button from '../primitives/Button.jsx';
import { formatCount } from '../../domain/formatNumber.js';
import { emblem } from '../../design/organic/ornament/compose.js';
import { TIER_LABELS } from '../new/design.js';

const BAR_GROUND = `linear-gradient(to right, ${INK}, ${INK_DEEP})`;

// THE LOOK'S TOKENS FOR THE NAME AND ITS LINE (the page's eager variables, styles/organicVars.css): the reading and label sizes,
// the bar's gold and its quiet ink (the mock's `--lk-bar-gold` and `--lk-bar-quiet` carry the same two tones).
const LOOK_READING = 'var(--oc-type-body)';
// CENSUS 3, the floors (row i-20): the line at 14 px on a phone too; from 640 the token is 14 already, so no wider width moves.
const LOOK_LABEL = 'max(var(--oc-type-uiS), 0.875rem)';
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
    <Control variant="secondary" size="md" onClick={() => handleNewSettlement()} title="Back to the start of Forge. The current draft is discarded.">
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
        // `--dark-bar-ground`, painted here unless the page's sheet lays it aside (`--dark-bar-paint`) and draws the ground
        // past the box, faded (styles/siteWash.css, 6). No shadow: the bar is the head of the sheet, in flow, not a lift
        // over it (CURES REDS 2, unit 5; the kill list's count of shadows).
        '--dark-bar-ground': BAR_GROUND,
        background: `var(--dark-bar-paint, ${BAR_GROUND})`,
        // Cap the toolbar to the dossier's column and centre it so on wide screens
        // its edges align to the PAGE_MAX dossier below instead of overhanging full
        // <main> width. Applied to the toolbar's OWN box, with no wrapper.
        maxWidth, marginLeft: 'auto', marginRight: 'auto', width: '100%',
        // THE HEAD OF THE SHEET, IN FLOW (the owner's word of 2026-12-15; DOSSIER GROUND 6): the bar no longer sticks or
        // floats and scrolls away with the page. zIndex 40 keeps it and its "⋯" menu above the dossier and the
        // feather's hang layer (35), and below the header (z:50), which wins the overlap as the page scrolls under it.
        // THE NAME FIRST ON THE DARK (DRAFT ACTIONS 8, S4; S1's rule on this tree): no "Back" before it, its left edge on the search
        // line's, the bar's left padding the search row's inset: the saved bar's (organic/dossierBar.css, clamp(1rem, 4%, 2.5rem),
        // since CURES REDS 1 moved the inset from 0.5rem), and the card's one-pixel edge, which this bar stands outside of
        // (CURES BROWSER 3; e2e/draft-bar-name-first.spec.js).
        paddingLeft: 'calc(1px + clamp(1rem, 4%, 2.5rem))',
        position: 'relative', zIndex: 40,
      }}
    >

      <div style={{ flex: 1, minWidth: 0 }}>
        {/* THE NAME AND ITS LINE IN THE MOCK'S FORM (START-DRAFT-ACTIONS-2 unit 4, DRAFT ACTIONS 4; the mock's `.lk-bar__name` and
            `.lk-bar__sub`): the name in the look's reading size at 700 in the bar's gold; the line in the look's label size (12 px
            at a phone, the chrome floor), in the bar's quiet ink (sentence case since unit (27) w12). Both by the look's eager tokens. */}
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
        {/* THE LINE IN THE SAVED BAR'S WORDS (CURES LOOK 3, unit (27) w12; the chair's words of 11:06 UTC on 2026-12-16): the kind's
            word from the same TIER_LABELS the saved page's bar reads (organic/DossierBar.jsx), then "population", in sentence case
            with no letter-spacing; its face, size and quiet ink kept; the "?" for a missing population kept. */}
        <div style={{ fontFamily: sans, fontSize: LOOK_LABEL, color: LOOK_BAR_QUIET }}>
          {TIER_LABELS[settlement.tier] || settlement.tier || 'Settlement'} &middot; population {settlement.population != null ? formatCount(settlement.population) : '?'}
        </div>
      </div>

    </div>
  );
}
