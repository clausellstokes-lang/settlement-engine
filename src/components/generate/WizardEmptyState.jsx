/**
 * WizardEmptyState.jsx — Create landing (no mode picked, no settlement).
 *
 * The empty state: HomeHero for anonymous visitors, the "Create a settlement"
 * PageHeader for signed-in, and the one way to the form (gated to signed-in; it opens
 * the form in Basic, the form's own switch chooses the mode) rendered as ONE quiet
 * parchment card. Presentational: every value and handler
 * arrives via props; state stays in the parent. Restores master's base-of-record
 * composition (LANDING_MAX frame, PageHeader, quiet ModeSelector).
 *
 * Walk W1 (owner order 2026-07-21, ledger — CREATE-PAGE DEMOTION): the two anon
 * proof exhibits (HomeSampleDossier "Hightower's Reach" + RegionWakeReplay "watch a
 * region wake up") were UNMOUNTED from this surface — "that job has been transferred
 * to the landing page," which now carries the proof-of-depth. The two component files
 * are left intact: they have no other runtime consumer, and they are DISTINCT modules
 * (not duplicates of the landing's own fixture artifacts), so the item's delete-only-
 * duplicates permission does not apply — they stay available to be re-homed. The
 * Instant World premium card was earlier unmounted the same way (C1r-d).
 */

import { BORDER, CARD, GOLD, MUTED, sans, SP, FS, LANDING_MAX } from '../theme.js';
import HomeHero from '../HomeHero.jsx';
import PageHeader from '../primitives/PageHeader.jsx';
import Button from '../primitives/Button.jsx';

export function WizardEmptyState({
  showHomeHero,
  showModePicker,
  setWizardMode,
  onSignIn,
  onNavigate,
  onPaper = false,
  forgeAtOnce = false,
}) {
  // The signed-in Create landing is ONE card now (owner order 2026-07-22): the
  // "Welcome back" instant-generator and the "Want full control?" mode picker were
  // two stacked parchment plates; they merge into a single plate split by a gold
  // rule (the SAME GOLD token the Generate button uses). Structure, not rewrite:
  // HomeHero renders `bare` (its plate chrome dropped) as the top section, and the
  // mode picker's content sits below the divider — both keep every behavior.
  const merged = showHomeHero && showModePicker;

  // The way to the form (one line + ONE control), rendered inside the merged card below the gold divider.
  // THE OWNER'S WORD (2026-12-09, SITE-PAGE CREATE FIRST 6): "we are replacing the two options of basic and advance to
  // one option since we now have a toggle option on the actual page". The two mode buttons (ModeSelector, which keeps
  // its other caller under a made town) leave this screen: ONE plain button opens the form in Basic, exactly the old
  // "Basic" button's act (`setWizardMode('basic')`); the form's own Basic | Advanced switch (ChangeModeBar) is the
  // only place a mode is chosen. The words are the owner's own (2026-12-09, by the chair): the line "Set the details
  // yourself." and the button "Designer mode". The heading over them left at the merge of 2026-12-15 (the chair's word:
  // a line the join removed for the plain surface stays removed, and the place the lane kept for it goes with it). The control is the product's Button in its plain face (`secondary`, as the note's
  // "Restore" on this screen; a new raw button is barred by the lint): the screen's one gold action stays the forge.
  // @enforced-by tests/components/createFirstOneControl.test.jsx
  // THE OWNER'S ORDER OF 2026-12-16 (CURES LOOK B 1, unit (26)), on a picture of this screen signed in: "Move forge a
  // town and designer mode to the same level remove the set the design yourself and remove the line in between them".
  // ON THE PAPER the button stands on the forge's own row (HomeHero's `beside`), the line is not printed, and neither
  // the gold rule nor the hero's foot rule is drawn; its word, its press and its act are unchanged. Off the paper (no
  // caller today) the screen is as it was.
  const designerButton = (
    <Button variant="secondary" size="lg" onClick={() => setWizardMode('basic')} style={{ minHeight: 44 }}>
      Designer mode
    </Button>
  );
  const modeSection = (
    <>
      <p style={{ margin: 0, fontSize: FS['14'], color: MUTED }}>
        Set the details yourself.
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', padding: `${SP.sm}px 0` }}>
        {designerButton}
      </div>
    </>
  );

  // ON THE PAPER (`onPaper`, Create's first screen on the wash; the owner's ruling of 2026-12-09, SITE-PAGE CREATE
  // FIRST 4): no plate of its own. The hero renders `bare` and the merged card keeps its sections and its gold rule
  // with no fill, no border and no padding; the column keeps its width. Every other caller keeps the plate.
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: SP.xl, maxWidth: LANDING_MAX, margin: '0 auto', padding: onPaper ? 0 : `${SP.xl}px 0` }}>
      {merged ? (
        <section
          aria-label="Forge a settlement"
          style={onPaper ? {
            maxWidth: LANDING_MAX, margin: '0 auto',
            fontFamily: sans,
            textAlign: 'center',
          } : {
            // ONE flat parchment plate holding both sections (the gold rule below
            // the instant-generator hero divides it from the mode picker).
            maxWidth: LANDING_MAX, margin: '0 auto',
            padding: `${SP.xxl}px ${SP.xl}px`,
            background: 'linear-gradient(180deg, #FBF5E6 0%, #F4EAD0 100%)',
            border: `1px solid ${BORDER}`,
            fontFamily: sans,
            textAlign: 'center',
          }}
        >
          {onPaper ? (
            <HomeHero onSignIn={onSignIn} onNavigate={onNavigate} forgeAtOnce={forgeAtOnce} bare beside={designerButton} />
          ) : (
            <>
              <HomeHero onSignIn={onSignIn} onNavigate={onNavigate} forgeAtOnce={forgeAtOnce} bare />
              {/* The divider — the SAME GOLD as the Generate button (the GOLD token,
                  never a new hex). */}
              <hr aria-hidden="true" style={{ border: 0, borderTop: `2px solid ${GOLD}`, maxWidth: 480, margin: `${SP.xl}px auto` }} />
              {modeSection}
            </>
          )}
        </section>
      ) : showHomeHero ? (
        <HomeHero onSignIn={onSignIn} onNavigate={onNavigate} forgeAtOnce={forgeAtOnce} bare={onPaper} />
      ) : (
        // The same plate as the configuration's opening block (GenerateWizard): no
        // header text bare on the painted page.
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, padding: `${SP.lg}px ${SP.lg}px 0` }}>
          <PageHeader
            title="Forge a settlement"
            size="lg"
          />
        </div>
      )}
    </div>
  );
}
