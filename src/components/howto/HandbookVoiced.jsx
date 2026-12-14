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


/** The voiced handbook header — the eyebrow / title / subtitle strings. The Compendium
 *  LINK stays present and plain (findability is clarity, not voice). */
export const VOICED_HEADER = Object.freeze({
  title: 'Guide',
  subtitleLead: 'The Keeper’s Handbook: keeping a world, day to day. Every rule and catalog is in the ',
  subtitleTail: '.',
});

/**
 * The voiced concept essay — the "why it works this way" coda in house voice: same facts, house register.
 * SITE-PAGE GUIDE (the seventeenth chair's rebuild): set in the site grammar's prose (the Guide's `.sg`
 * sheet), the dark card's fill gone and its words kept; its title line a bold paragraph.
 */
export function VoicedConceptIntro() {
  return (
    <>
      <p>
        The town is simulated, so each piece explains the others. Every institution, every guarded secret, every
        power&rsquo;s grudge and the reach of its trade is settled by the
        same mechanical pressures that governed real towns.
      </p>
      <p>
        <strong>Constraint</strong> is the whole method. You set the bounds of the town that can
        exist: a slider, a stress, a forced institution, the terrain at
        its gates, the temper of its neighbours. The settlement that emerges
        stands inside all of them at once.
      </p>
      <p>
        <strong>Coherence</strong> follows from constraint. A hungry frontier town told
        to fear its criminals will have a bought guard, a weak wall, a black market, and people whose secrets answer
        that pressure, because every one of those answers is drawn from the same set of bounds.
      </p>
      <p>
        <strong>The Narrative Refinement Layer</strong> is powered by AI. When you want table-ready prose,{' '}
        <strong>Polish with AI</strong> gathers the whole simulated state (the power tensions, the strain on the purse,
        the character earned by its history, the texture of a working day) into one voice that says only what the
        simulator already holds.
      </p>
    </>
  );
}

// A stable anchor string the pin uses to assert the voiced register is genuinely distinct
// from the plain original: the voiced essay's second sentence. Both registers now open on
// the same line ("The town is simulated, so each piece explains the others."), RULED-1 C1.
export const VOICED_ANCHOR = 'Every institution, every guarded secret';
