/**
 * forge-sample/weights.mjs: what people are likely to pick on the Create page. NOBODY'S FIGURES: the site has not opened, so each weight
 * is a judgement with its reason beside it. After the opening this one table is to be replaced by the usage totals.
 */

/** How many settings a person picks by hand. */
export const PICKS = Object.freeze([[0, 20, 'many press the button as the page stands'], [1, 32, 'one thing in mind, most often the size'], [2, 28, 'a size and a place'], [3, 20, 'a settlement for tonight']]);

/** Which setting is picked. */
export const PICKED = Object.freeze([
  ['size', 30, 'the first choice on the page, and what a table needs to know'],
  ['culture', 14, 'the name on the page follows it'],
  ['terrain', 10, 'the party is somewhere already'],
  ['route', 8, 'second on the page; a port is wanted by name'],
  ['threat', 6, 'one of three words'],
  ['archetype', 10, 'a named character, one press'],
  ['crisis', 7, 'inside a fold, and still the plot of the evening'],
  ['name', 6, 'the settlement has a name in the campaign'],
  ['magic', 3, 'few worlds have none'],
  ['theme', 2, 'the form stands on Grounded, which suits most'],
  ['age', 2, 'seldom known'],
  ['sliders', 4, 'five to move, for the patient'],
  ['resources', 2, 'inside a fold'],
  ['institutions', 3, 'behind the last fold, for one house by name'],
  ['services', 1, 'behind the last fold'],
  ['goods', 1, 'behind the last fold'],
]);

/** Which size, when a size is picked. */
export const SIZES = Object.freeze([
  ['thorp', 6, 'little to play in'], ['hamlet', 10, 'a stop on the road'], ['village', 27, 'where a campaign starts'], ['town', 30, 'the middle of the list, and a base'],
  ['city', 16, 'a campaign of its own'], ['metropolis', 6, 'few need one'], ['custom', 5, 'a head count from a book'],
]);

/** How the forge is pressed. */
export const PRESSED = Object.freeze([['form', 80, 'the button of the form'], ['first', 20, 'the one press of the first screen, which rolls the priorities']]);

/** How many changes are made afterwards. */
export const CHANGES = Object.freeze([[1, 40, 'a name or a house'], [2, 25, 'two things'], [3, 15, 'three'], [5, 10, 'an evening of shaping'], [8, 6, 'a town for years'], [12, 4, 'everything']]);

/** Names a person types. */
export const TYPED_NAMES = Object.freeze(['Millbrook', 'Raven Hollow', 'Oakhaven', 'St. Cuthbert', "King's Landing", 'Dun Aldred', 'Old Harbor', 'Three Rivers', 'Karak Vel', 'Nyr', 'Ashford-on-the-Wold', 'Port Meridian of the East']);

/** Lines a DM types of their own, by the field; one of each is longer than a field takes, one is empty, one holds marks. */
export const TYPED_LINES = Object.freeze({
  role: ['the lamplighter', 'keeper of the old bridge', 'an exiled duke', 'the ratcatcher\'s apprentice'],
  temperament: ['patient', 'quick to laugh', 'grave'], flaw: ['vain', 'cannot keep a secret', 'drinks'],
  secret: ['They sold the bell and hung a painted one.', 'The real heir works in their kitchen.'], presentation: ['Speaks softly & never sits with their back to a door.', 'Waves you in before you knock.'],
  hook: ['They will pay for a map that nobody else has seen.', 'A letter came for them, and they are afraid to open it.'], goal: ['Buy back the family mill.', 'See the bridge finished before winter.'],
  constraint: ['Cannot leave the walls until the trial is over.', 'Swore never to draw steel again.'], name: ['Mira of the Reeds'], tie: [''],
  any: ['A line of the DM\'s own.', '', 'x'.repeat(260)],
  rumour: ['They say the well was dug twice.', 'Nobody has seen the miller\'s brother since the fair.'], truth: ['True.', 'Wrong. He is in the next town.'],
  power: ['The Lantern Court', 'House Vane', 'The Quiet Hands', 'The Rivermen'], government: ['Council of Lanterns', 'The Long Table', 'Regency of the Reeds'],
});
