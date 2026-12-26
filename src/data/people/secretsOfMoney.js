/**
 * data/people/secretsOfMoney.js: WHOSE SECRET SAYS THAT THE MONEY HAS RUN OUT, AND WHICH LINES OF A TIE SUPPOSE MONEY TO SPARE (R2 PERSONS,
 * class 10). A person who sells the tools of the shop to pay a debt does not say that they would rather be repaid in favours. Every secret
 * and every line of a tie was read by itself (2026-12-25) and marked here by its own words, or by its kind and number; nothing is found by a
 * pattern. A mark whose secret is no longer in its list reddens the test.
 *
 * A leaf of the data layer: no import, pure.
 * @enforced-by tests/domain/coherence/round2Persons.test.js
 */

/** The secrets of one who has no money left, or owes more than they have. A word in braces stands for a name. @type {ReadonlyArray<string>} */
export const MONEY_RUN_OUT = Object.freeze([
  'Owes so much to a lender that the yard and everything in it already belongs to someone else on paper',
  'Ran up gambling debts and has been selling the tools of the shop one by one to pay them',
  "Owes rent on the rope walk for two years, and has been paying the landlord's steward instead of the landlord",
  "Owes the cast a season's wages and has been paying them in promises",
  "Owes more to a rival crew than the gang could ever pay, and has been paying it with the gang's territory",
  'Owes the singers for the whole season, and keeps them going on flattery',
  'Owes a lender more than the forge is worth',
  'Owes the troupe money and keeps telling them the next town will pay',
  'Owes a great deal to a brewer who has been taking the debt in cheap malt',
  'Owes the boats for a month of fish and has told each one the others were paid first',
  'Owes a great deal to someone who would rather have the hold than the money',
  'Has been skimming from the {food} reserves to pay a personal debt that predates the siege',
  'Has been embezzling civic funds to pay a debt of their own, owed to the same creditors',
  'Sold commercial information that {power} confidential to a foreign merchant house, to cover an interest payment',
]);

/**
 * The lines of a tie that suppose money to spare, by kind and number, each with whose it is: `r`, whom the line names first, or `s`.
 * @type {Readonly<Record<string, Readonly<Record<number, 'r' | 's' | 'rs'>>>>}
 */
export const MONEY_TO_SPARE = Object.freeze({
  old_debt: Object.freeze({ 4: 'rs' }), // clears the rest in one payment; would rather be repaid in favours
  money_on_account: Object.freeze({ 7: 's' }), // is patient about what is owed
  long_acquaintance: Object.freeze({ 6: 'rs' }), // each would lend the other money without asking why
  conscience_counsel: Object.freeze({ 5: 's' }), // gives to charity with an open hand
  wary_alliance: Object.freeze({ 5: 's' }), // brings the money
  gov_econ_dependence: Object.freeze({ 3: 's', 7: 's' }), // the next loan, a new loan
  handler_partnership: Object.freeze({ 0: 'r' }), // spends it where people can see
  handler_leverage_debt: Object.freeze({ 0: 'r' }), // has found the money to pay in full
});
