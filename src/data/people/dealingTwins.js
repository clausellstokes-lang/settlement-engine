/**
 * data/people/dealingTwins.js: THE SECOND SAYING OF A "HOW THEY DEAL" LINE, keyed by its row's impression
 * (data/people/titleSecretsPresentations.js :: TITLE_LINE_TWINS says when the forge deals it). A leaf of its own, so a page
 * that prints a person reads these few lines without the titles' whole tables. `own` is the row's own line as its hash
 * (`kernel/proseHash.js :: fnv1a32`), so that sentence stands in one place (held by tests/domain/display/dealingShown.test.js).
 *
 * @typedef {Readonly<{ needs?: readonly string[], excludes?: readonly string[], own: number, behaviour: string }>} DealingTwin
 * @type {Readonly<Record<string, DealingTwin>>}
 */
export const DEALING_TWINS = Object.freeze({
  'Cheerful in the cold and the stink of the market. Knows every regular by name and by order.': Object.freeze({
    needs: Object.freeze(['trade at work: fish taken here']), excludes: Object.freeze(['crisis: under_siege']),
    own: 2718152109,
    behaviour: 'Talks about the price of fish, where any can be had and who has been in today; a good ear for news.',
  }),
  // while a siege stands a title whose three lines all rest on a visitor keeps its look and says what is true at a shut gate
  'Polite in a practised way. Every question has a fee attached to the answer.': Object.freeze({
    excludes: Object.freeze(['crisis: under_siege']),
    own: 2340270441,
    behaviour: 'Answers questions for a coin; small favours have small prices.',
  }),
  'Leaning on the gate with a cash box at their feet. Names the toll before you have stopped.': Object.freeze({
    excludes: Object.freeze(['crisis: under_siege']),
    own: 3167112269,
    behaviour: 'Remembers who paid the toll without a word, and who argued.',
  }),
  'Weathered and slow-spoken, with arms like cables and a calm way of handling the boat.': Object.freeze({
    excludes: Object.freeze(['crisis: under_siege']),
    own: 548955739,
    behaviour: 'Talks about the river and the people who have crossed it.',
  }),
  'Cheerful and noisy, with news of every ship that has come and gone.': Object.freeze({
    excludes: Object.freeze(['crisis: under_siege']),
    own: 200665349,
    behaviour: 'Talks about the ships that have come and gone, and what they carried.',
  }),
  'Polite and careful; checks every name against a list before answering.': Object.freeze({
    excludes: Object.freeze(['crisis: under_siege']),
    own: 4238801425,
    behaviour: 'Asks who means to travel, and writes the names down for the next party out.',
  }),
});
