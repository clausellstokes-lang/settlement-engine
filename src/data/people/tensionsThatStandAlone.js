/**
 * data/people/tensionsThatStandAlone.js: WHICH SECOND SENTENCES OF A TIE CAN BE SAID WITHOUT THE FIRST (R2 PERSONS, class 8). The Overview may
 * tell a tie by its second sentence alone, and "She has asked him why at last" says nothing to one who has not read what stands before it.
 *
 * Every row was read by itself, one mark a row, in the order of the kind's second sentences: `y` where it names the two and points to nothing
 * that only the first sentence tells (a debt, a fee, an arrangement, a side, a "why"), `n` where the first has to come first. A kind that is
 * not here, the hidden ones among them, is told with both. A row added to a kind wants its mark: the test counts them.
 *
 * A leaf of the data layer: no import, pure.
 * @enforced-by tests/domain/coherence/round2Persons.test.js
 */

/** @type {Readonly<Record<string, string>>} the kind of the tie, and a mark for each of its second sentences */
export const TENSIONS_ALONE = Object.freeze({
  econ_crim_blur: 'yynnynnn',
  econ_crim_exploitation: 'nnnyynyy',
  mil_crim_corruption: 'ynnyyyyy',
  mil_crim_suppression: 'ynyyyyyy',
  econ_mil_contract: 'nnynnnny',
  rel_mil_crusader: 'nynyyyyy',
  rel_crim_fraud: 'nnnyyyyn',
  mag_crim_market: 'nynnyyyy',
  gov_econ_dependence: 'yynynnyy',
  gov_mil_friction: 'yyyyyyyy',
  peer_rivalry: 'yynyyyyyny',
  mentor_legacy: 'ynyyyynyny',
  mutual_leverage: 'nynnyyyynnnyy',
  wary_alliance: 'yynynynnnn',
  genuine_respect: 'yyyyyyyy',
  old_debt: 'nnnnnnyyyy',
  family_complication: 'ynnnnyyn',
  bitter_history: 'ynyynyyy',
  patron_favour: 'nyyyyynn',
  elder_counsel: 'yynnyynn',
  shared_calling: 'nnyyyynn',
  shared_allegiance: 'nnnnynnn',
  precedence_rivals: 'nynnnynn',
  long_acquaintance: 'yyyyyyyy',
  conscience_counsel: 'yyynynyy',
  money_on_account: 'nnnnnnyy',
  secret_between: 'nnnnnnyn',
});
