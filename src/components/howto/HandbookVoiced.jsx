/**
 * components/howto/HandbookVoiced.jsx — V-26b: the HOUSE-VOICE draft of the Keeper's
 * Handbook's NARRATIVE prose, staged dark behind the `handbookVoice` flag.
 *
 * This module carries ONLY the voice-bearing surfaces — the handbook header and the
 * QuickTab "why it works this way" concept essay — rewritten in the covenant/chronicler
 * register the About manifesto and the Chronicler's Letter already speak. It coexists
 * with the plain original in HowToUse.jsx: flag OFF renders the original byte-identical,
 * flag ON renders this. It is imported ONLY by the (already-lazy) HowToUse module, so it
 * contributes ZERO first-paint bytes.
 *
 * THE CLARITY CLAUSE binds this rewrite: the numbered how-to STEPS, the Reference
 * lifeline, and the billing FAQ are clarity-mandated and are NOT voiced — they stay plain
 * in both states (mandated plainness stays plain). The facts here are unchanged from the
 * plain copy — same mechanisms, same claims — only the voice differs (claims-parity).
 */

import { GOLD, serif_, FS, swatch } from '../theme.js';

/** The voiced handbook header — the eyebrow / title / subtitle strings. The Compendium
 *  LINK stays present and plain (findability is clarity, not voice). */
export const VOICED_HEADER = Object.freeze({
  title: 'Guide',
  subtitleLead: 'The Keeper’s Handbook: keeping a world, day to day. Every rule and catalog is in the ',
  subtitleTail: '.',
});

/**
 * The voiced concept essay — the "why it works this way" coda in house voice. Same panel
 * shape as the plain original (the dark parchment card), same facts, house register.
 */
export function VoicedConceptIntro() {
  return (
    <div style={{ padding: '12px 14px', background: 'linear-gradient(135deg,#1c1409 0%,#2d1f0e 100%)', marginBottom: 14 }}>
      <div style={{ fontFamily: serif_, fontSize: FS['16'], fontWeight: 600, color: GOLD, marginBottom: 6 }}>
        A generator that keeps a world inside your bounds.
      </div>
      <p style={{ fontSize: FS.sm, color: swatch['#C8B098'], lineHeight: 1.7, margin: '0 0 8px' }}>
        The town is simulated, so each piece explains the others. Every institution, every guarded secret, every
        power&rsquo;s grudge and the reach of its trade is settled by the
        same mechanical pressures that governed real towns.
      </p>
      <p style={{ fontSize: FS.sm, color: swatch['#C8B098'], lineHeight: 1.7, margin: '0 0 8px' }}>
        <strong style={{ color: GOLD }}>Constraint</strong> is the whole method. You set the bounds of the town that can
        exist: a slider, a stress, a forced institution, the terrain at
        its gates, the temper of its neighbours. The settlement that emerges
        stands inside all of them at once. That is a different act from rolling dice or
        choosing from a list.
      </p>
      <p style={{ fontSize: FS.sm, color: swatch['#C8B098'], lineHeight: 1.7, margin: '0 0 8px' }}>
        <strong style={{ color: GOLD }}>Coherence</strong> follows from constraint. A hungry frontier town told
        to fear its criminals will have a bought guard, a weak wall, a black market, and people whose secrets answer
        that pressure, because every one of those answers is drawn from the same set of bounds.
      </p>
      <p style={{ fontSize: FS.sm, color: swatch['#C8B098'], lineHeight: 1.7, margin: '0 0 8px' }}>
        <strong style={{ color: GOLD }}>The Narrative Refinement Layer</strong> is powered by AI, and it waits under a single
        button. When you want table-ready prose, the layer gathers the whole simulated
        state (the power tensions, the strain on the purse, the character earned by its history, the texture
        of a working day) into one voice that says only what the engine already holds.
      </p>
      <p style={{ fontSize: FS.sm, color: swatch['#C8B098'], lineHeight: 1.7, margin: 0 }}>
        <strong style={{ color: GOLD }}>The Narrative AI Prompt</strong> is for deeper work. The export packs the full
        brief (economy, power, every goal and secret, the standing stresses, the history) as a structured
        prompt for any outside tool. Because the brief is coherent, an outside assistant has the same facts each time
        you ask. Hand it over and ask it anything about the town.
      </p>
    </div>
  );
}

// A stable anchor string the pin uses to assert the voiced register is genuinely distinct
// from the plain original: the voiced essay's second sentence. Both registers now open on
// the same line ("The town is simulated, so each piece explains the others."), RULED-1 C1.
export const VOICED_ANCHOR = 'Every institution, every guarded secret';
