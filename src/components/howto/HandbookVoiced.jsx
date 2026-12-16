/**
 * components/howto/HandbookVoiced.jsx — V-26b: the HOUSE-VOICE header of the Guide, behind the `handbookVoice` flag.
 * STRICT I 1 (2026-12-16): the voiced "why it works this way" essay left the Guide with the plain one (the account of
 * why the thing works is another page's work, the strict pass's unit I, item (d)); the header is all this module holds.
 * It is imported ONLY by the (already-lazy) HowToUse module, so it contributes ZERO first-paint bytes.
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
  subtitleLead: 'Every rule and list is in the ',
  subtitleTail: '.',
});
