/**
 * traditionProse.js — THE TRADITIONS wave (Engine Lift #4, slice T-5): the NEWS +
 * PLOT-HOOK prose variant pools. A PURE DATA leaf (src/data): frozen vocabulary
 * tables only, ZERO behaviour — the seeded selection lives one layer up in
 * domain/traditions/prose.js (the data-schema purity discipline: data holds fields,
 * the engine holds draws). No imports at all.
 *
 * THE LAWS (mirrors eventProse.js; enforced by tests/domain/traditionProse.test.js):
 *  1. CANONICAL-AT-ZERO. Index 0 of every pool is the EXACT pre-existing string the
 *     T-2 mover produced, so a falsy/absent seed reduces to a stable canonical string
 *     and the seeded path only VARIES the phrasing. Interpolated semantic tokens
 *     (the outcome verb `phrase`, the settlement/tradition NAMES, the owner clause)
 *     thread through unchanged — framing varies, meaning never drifts.
 *  2. NO CALAMITY SUBSTRINGS (flood/fire/quake/storm) — the eventProse bucket-
 *     neutrality law, so a later promotion into the news registry stays safe.
 *  3. PORTABLE SPECIFICITY. No canon proper nouns; the only names are the world's own
 *     (the settlement / tradition), interpolated by the caller.
 *
 * Everything here is TASTE-ADJACENT and vetoable (the outcome register, the hook
 * framing). DESIGN_TRADITIONS §10/§11.
 */

/**
 * @typedef {string | ((interp: Record<string, unknown>) => string)} TraditionProseVariant
 */

// ════════════════════════════════════════════════════════════════════════════════════
// OUTCOME NEWS — the tradition beat (traditionsKernel.traditionBeat). Index 0 of each
// pool is the exact canonical string the T-2 mover emitted.
// ════════════════════════════════════════════════════════════════════════════════════

/**
 * The outcome verb PHRASE, per held/cancelled outcome. Index 0 == the pre-existing
 * OUTCOME_PHRASE map, so a seedless caller is byte-identical. Threaded into both the
 * headline and the held summary, so one seeded pick varies both consistently.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
// Every variant is HEADLINE-SAFE: it reads cleanly in `${name} ${phrase} in ${town}`.
export const TRAD_OUTCOME_PHRASE = Object.freeze({
  triumph:   Object.freeze(['was a triumph', 'was a triumph to remember', 'went splendidly']),
  good:      Object.freeze(['was well kept', 'was kept in good faith', 'went well']),
  modest:    Object.freeze(['was modestly kept', 'was kept quietly', 'passed modestly']),
  troubled:  Object.freeze(['passed under a shadow', 'was troubled', 'went uneasily']),
  failure:   Object.freeze(['failed', 'fell flat', 'came to nothing']),
  cancelled: Object.freeze(['was set aside', 'went unheld', 'was quietly set aside']),
});

/**
 * The held-outcome SUMMARY sentence. Interp {town, name, phrase, ownerBit}. Index 0 is
 * the exact canonical string. Every variant keeps the same meaning; only the vantage rotates
 * (the owner's style law of 2026-11-07 §8: the plain line, the traveller, the local, the newcomer;
 * same facts. No official vantage: the record holds no keeper beyond `ownerBit`, which every
 * variant already carries).
 * @type {ReadonlyArray<TraditionProseVariant>}
 */
export const TRAD_HELD_SUMMARY = Object.freeze([
  (x) => `In ${x.town}, ${x.name} ${x.phrase} this year.${x.ownerBit}`, // canonical (the plain line)
  (x) => `Ask in ${x.town} about ${x.name} and you will hear that it ${x.phrase} this year.${x.ownerBit}`, // the traveller
  (x) => `The talk in ${x.town} is of ${x.name}, which ${x.phrase} this year.${x.ownerBit}`, // the local
  (x) => `Anyone new to ${x.town} soon hears that ${x.name} ${x.phrase} this year.${x.ownerBit}`, // the newcomer
]);

/**
 * The cancelled-outcome SUMMARY sentence. Interp {town, name, ownerBit}. Index 0 canonical.
 * @type {ReadonlyArray<TraditionProseVariant>}
 */
export const TRAD_CANCELLED_SUMMARY = Object.freeze([
  (x) => `In ${x.town}, ${x.name} was set aside this year: times were too hard to hold it.${x.ownerBit}`, // canonical (the plain line)
  (x) => `Ask after ${x.name} in ${x.town} and you will hear it was set aside this year; the times were too hard to hold it.${x.ownerBit}`, // the traveller
  (x) => `In ${x.town} this year, ${x.name} went unheld: the season left no room for it.${x.ownerBit}`, // the local
  (x) => `Anyone new to ${x.town} this year will not have seen ${x.name}: it was set aside, the times too hard to hold it.${x.ownerBit}`, // the newcomer
]);

// ════════════════════════════════════════════════════════════════════════════════════
// PLOT HOOKS — outcome- and relation-conditioned seeds for the dossier hook corpus
// (collectPlotHooks). Interp {name, town, owner}. Index 0 is the plainest canonical
// hook; the seeded pick rotates the framing per tradition. No calamity substrings.
// ════════════════════════════════════════════════════════════════════════════════════

/** @type {Readonly<Record<string, ReadonlyArray<TraditionProseVariant>>>} */
export const TRAD_HOOKS = Object.freeze({
  // lastOutcome === 'failure' — a botched festival breeds blame + discontent.
  failure: Object.freeze([
    (x) => `${x.name} failed badly this year, and the townsfolk are looking for someone to blame.`, // canonical
    (x) => `Since ${x.name} failed this year, people in ${x.town} are blaming each other and taking sides.`,
    (x) => `${x.name} came apart this year. Someone profited from the disgrace, or arranged it.`,
  ]),
  // lastOutcome === 'cancelled' — a rite set aside reads as an omen to the anxious.
  cancelled: Object.freeze([
    (x) => `${x.town} set aside ${x.name} this year, and the older folk call it an ill omen.`, // canonical
    (x) => `For the first time anyone remembers, ${x.town} did not hold ${x.name}, and people worry about what will come of it.`,
    (x) => `${x.name} was not held this year. Those who always resented it now want it gone for good, and others need it kept.`,
  ]),
  // lastOutcome === 'triumph' — a great festival draws envy, crowds, and opportunists.
  triumph: Object.freeze([
    (x) => `${x.name} was a triumph this year, and ${x.town} is full of visitors with money to spend, and of cut-purses.`, // canonical
    (x) => `${x.name} was such a triumph that the neighbours of ${x.town} are jealous, and someone means to spoil it.`,
    (x) => `On the strength of ${x.name}'s triumph, a bold claim is being made in ${x.town}. A rival is already moving to answer it.`,
  ]),
  // suppressedBy — a rite traded away under an overlord smoulders as resistance.
  suppressed: Object.freeze([
    (x) => `${x.name} was traded away under the overlord and now survives only in secret.`, // canonical
    (x) => `The banned rite of ${x.name} is still kept behind closed doors in ${x.town}, and word of it has reached the wrong ears.`,
    (x) => `Since ${x.name} was banned, the people in ${x.town} who miss it have been resisting in secret. The overlord wants names.`,
  ]),
  // a recent 'restoration' mutationLog entry — a liberated rite returns, and reckonings with it.
  restored: Object.freeze([
    (x) => `With the occupation ended, ${x.town} keeps ${x.name} openly again for the first time in years. Old scores are being settled under cover of the celebration.`, // canonical
    (x) => `${x.name} is back in ${x.town} now the overlord is gone, and it has people asking who collaborated and who resisted.`,
    (x) => `Exiles have come home to ${x.town} now that ${x.name} is kept again. Some want to forgive, and some want to settle scores.`,
  ]),
  // adoptedFrom — a transplanted rite frays against the older custom.
  adopted: Object.freeze([
    (x) => `Newcomers brought ${x.name} to ${x.town}, and those who keep the older custom do not like it.`, // canonical
    (x) => `The settlers' rite of ${x.name} has grown too large for the old families of ${x.town} to ignore.`,
    (x) => `${x.name} came with the newcomers and now rivals the town's own rites. Someone in ${x.town} wants it stopped, and someone else wants it to come first.`,
  ]),
});
