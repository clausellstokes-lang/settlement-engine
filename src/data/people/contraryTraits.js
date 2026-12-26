/**
 * data/people/contraryTraits.js: THE TRAITS THAT DO NOT GO TOGETHER (TRAIT CHOICES; the owner's words of 2026-12-25: "it must not show the antithetical
 * of a temperament amongst the suggested to the flaw and vice versa"). THE LIST IS THE CHAIR'S, vetoable by the owner. Every word is one the forge
 * itself gives (`data/npcData.js :: NPC_PERSONALITY_TRAITS`), and births keep apart every pair of it (`FLAWS_DENIED_BY_TEMPERAMENT` is this table).
 *
 * It rules what a birth DEALS (the flaw stands and the temperament yields, `npcData.js :: temperamentAdmitting`) and what is OFFERED: a word contrary
 * to one that stands is not among the suggestions. What a maker types stands.
 * Without a row, contrary to no flaw: charismatic, clever, resourceful, scholarly, pious, intuitive, perceptive, discerning, astute. "stubborn" is
 * contrary to nothing.
 * @enforced-by tests/data/contraryTraits.test.js
 */

/** A temperament, and the flaws that are its contrary. @type {Readonly<Record<string, readonly string[]>>} */
export const FLAWS_CONTRARY_TO = Object.freeze({
  honest: Object.freeze(['deceitful', 'mendacious', 'corrupt', 'hypocritical', 'manipulative']),
  brave: Object.freeze(['cowardly']),
  compassionate: Object.freeze(['cruel', 'callous', 'cold-blooded', 'ruthless', 'vengeful', 'vindictive', 'dismissive']),
  wise: Object.freeze(['reckless']),
  loyal: Object.freeze(['self-serving']),
  generous: Object.freeze(['greedy', 'self-serving']),
  patient: Object.freeze(['wrathful', 'volatile', 'reckless']),
  humble: Object.freeze(['arrogant', 'vain', 'imperious', 'domineering', 'overbearing']),
  diligent: Object.freeze(['lazy']),
  'fair-minded': Object.freeze(['corrupt', 'hypocritical', 'self-serving']),
  optimistic: Object.freeze(['bitter', 'paranoid']),
  principled: Object.freeze(['corrupt', 'hypocritical', 'deceitful', 'mendacious', 'manipulative', 'self-serving']),
  protective: Object.freeze(['callous']),
  diplomatic: Object.freeze(['wrathful', 'volatile', 'dismissive', 'overbearing', 'domineering', 'imperious']),
  merciful: Object.freeze(['cruel', 'vengeful', 'vindictive', 'ruthless', 'cold-blooded', 'callous']),
  tenacious: Object.freeze(['lazy']),
  methodical: Object.freeze(['reckless']),
  steadfast: Object.freeze(['cowardly', 'volatile']),
  magnanimous: Object.freeze(['petty', 'vindictive', 'vengeful', 'envious', 'bitter', 'greedy', 'self-serving', 'cruel']),
  incorruptible: Object.freeze(['corrupt', 'greedy', 'self-serving']),
  'warm-hearted': Object.freeze(['cruel', 'callous', 'cold-blooded', 'ruthless', 'dismissive', 'vengeful', 'vindictive']),
  'level-headed': Object.freeze(['volatile', 'reckless', 'wrathful', 'paranoid']),
  forthright: Object.freeze(['deceitful', 'mendacious', 'manipulative', 'hypocritical']),
  prudent: Object.freeze(['reckless']),
  candid: Object.freeze(['deceitful', 'mendacious', 'manipulative', 'hypocritical']),
  gracious: Object.freeze(['cruel', 'callous', 'dismissive', 'petty', 'overbearing', 'imperious', 'domineering']),
  stalwart: Object.freeze(['cowardly']),
  equitable: Object.freeze(['corrupt', 'hypocritical', 'self-serving']),
  temperate: Object.freeze(['volatile', 'wrathful', 'reckless', 'greedy']),
  courteous: Object.freeze(['dismissive', 'overbearing', 'domineering', 'imperious']),
  dependable: Object.freeze(['lazy', 'reckless', 'volatile']),
  conscientious: Object.freeze(['lazy', 'reckless', 'corrupt']),
  'good-humoured': Object.freeze(['bitter', 'wrathful']),
  unflappable: Object.freeze(['volatile', 'wrathful', 'paranoid']),
  'plain-dealing': Object.freeze(['deceitful', 'mendacious', 'corrupt', 'hypocritical', 'manipulative']),
  hospitable: Object.freeze(['suspicious', 'paranoid', 'dismissive']),
});

/** Two flaws, or two temperaments, that are each other's contrary. @type {ReadonlyArray<readonly [string, string]>} */
export const CONTRARY_WITHIN_A_LINE = Object.freeze([
  Object.freeze(/** @type {const} */ (['cowardly', 'reckless'])),
  Object.freeze(/** @type {const} */ (['volatile', 'cold-blooded'])),
  Object.freeze(/** @type {const} */ (['wrathful', 'cold-blooded'])),
  Object.freeze(/** @type {const} */ (['reckless', 'paranoid'])),
  Object.freeze(/** @type {const} */ (['methodical', 'intuitive'])),
  Object.freeze(/** @type {const} */ (['diplomatic', 'forthright'])),
  Object.freeze(/** @type {const} */ (['diplomatic', 'candid'])),
]);

/** Every word with all it is contrary to, both ways. @type {Map<string, Set<string>>} */
const CONTRARY = new Map();
for (const [one, other] of [...Object.entries(FLAWS_CONTRARY_TO).flatMap(([t, flaws]) => flaws.map((f) => [t, f])), ...CONTRARY_WITHIN_A_LINE]) {
  for (const [a, b] of [[one, other], [other, one]]) CONTRARY.set(a, (CONTRARY.get(a) ?? new Set()).add(b));
}

/** Whether a word is contrary to any of some others. @param {string} word @param {ReadonlyArray<string>} others @returns {boolean} */
export const contraryToAny = (word, others) => { const against = CONTRARY.get(word); return !!against && others.some((o) => against.has(o)); };
