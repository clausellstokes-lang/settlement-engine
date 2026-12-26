/**
 * domain/display/linesResaid.js: STORED LINES IN THE WORDS THEIR TABLES HOLD TODAY. A settlement saved before keeps the sentence its table had
 * then. Each of these said more than the settlement's other pages bear out, and its table says it otherwise now; the page's last step
 * (`townPrinted.js`) says the older one in today's words. The record is never written, and what a maker typed is not touched there.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/slipsEconomyWords.test.js
 */

/** What a stored line said -> what it says. @type {ReadonlyArray<readonly [string, string]>} */
export const LINES_RESAID = Object.freeze([
  ['There is coin to spare, but every new cost has to be argued for', 'There is coin to spend, but every new cost has to be argued for'],
  ['The route could be reopened, but someone with power prefers it stay closed', 'An old trade route could be reopened, but someone with power prefers it stay closed'],
  ['Some here say that the trade the settlement lives on is about to fail and that buyers are going elsewhere, and others say it is only rumour', 'Some here say that the people who buy from this place are going elsewhere, and others say it is only rumour'],
  ['The siege cut the trade the settlement lives on, and people are arguing about who should bear the loss', 'The siege cut off the trade there was, and people are arguing about who should bear the loss'],
  ['Workers afraid for their wages', 'Families who live by what is sold here'],
  ['Bolts of cloth and bales of wool fill the carts waiting on the road out.', 'Bolts of cloth fill the carts waiting on the road out.'],
  ['Bolts of cloth and bales of wool are stacked in the shops, and none of it is going anywhere.', 'Bolts of cloth are stacked in the shops, and none of it is going anywhere.'],
  ['Every household works just enough land to stay alive.', 'Every household works its own land, and eats from it first.'],
  ['Each family tills a small holding, all of it for the table.', 'Each family tills a small holding, and fills its own table first.'],
  ['Each household farms just enough land to feed itself.', 'Each household farms its own land, and feeds itself first.'],
  ['Salted, smoked and dried fish come in by cart whenever fish can be had, sold by weight and inspected for rot.', 'Salted, smoked and dried fish are sold by weight whenever fish can be had, and inspected for rot.'],
  ['selling salt fish and dried fish carted in by the barrel', 'selling salt fish and dried fish by the barrel'],
  ['carted barrels of salt fish are weighed out', 'barrels of salt fish are weighed out'],
  ['raw ore to refined metal. The mine sends its ore here, and the smithy buys the metal.', 'raw ore to refined metal, and the smithy buys the metal.'],
  ['Takes crude ore from the mine and refines it', 'Takes crude ore and refines it'],
  ['Payments in kind or coin from tenant farmers, the main income of a place this small.', 'Payments in kind or coin from tenant farmers.'],
  ["The mages' guild pays into the public purse.", 'Part of it goes into the public purse.'],
  ['Local flocks provide raw wool, and cloth is woven or finished here.', 'Local flocks provide raw wool, and some of it is worked into cloth here.'],
  ['Sells ore by the cart, from what the workings still give, and hires by the week.', 'Sells ore by the cart when there is any to sell, and hires by the week.'],
  ['Has kept back from the tally what ore the workings still give, and sold it to a smelter elsewhere', 'Has kept ore back from the tally, and sold it to a smelter elsewhere'],
  ['by the block and the cart, from what the quarry still gives, with', 'by the block and the cart when there is any to sell, with'],
  ['Watches the quarry face and the workers more than the visitor.', 'Watches the quarry face more than the visitor.'],
  ['There is no coin for the repairs and relief that people are asking for.', 'Cannot pay for all the repairs and relief that people are asking for.'], // ROUND 1, wealth
  ["Sells the hospital's medicines to an apothecary and treats the poor with cheaper ones", "Sells off the hospital's medicines and treats the poor with cheaper ones"],
  ['A few finished spearheads lie unsold on a workshop bench.', 'A few finished spearheads lie on a workshop bench.'],
  // two sides of a shortage, in a settlement where nothing costs more: their stored names are keys, and stay
  ['Those hoarding what they can', 'Those putting by what they can'],
  ['Those who cannot pay the prices', 'Those who fear they will go without'],
].map(([was, is]) => Object.freeze(/** @type {const} */ ([was, is]))));

/** Lines that name a place or a trade: the words round the name. @type {ReadonlyArray<readonly [RegExp, string]>} */
const NAMED = Object.freeze([
  // ROUND 2, trade 10: no patron is spoken of, and no carts come where no road goes; "a, b, or a patron" is "a or b"
  [/\bcarts from the country around it\b/g, 'the people of the country around it'],
  [/, (?![^,.]* through )([^,.]+), ([^,.]+), or the favour of a patron\b/g, ', $1, or $2'],
  [/, ([^,.]+), or the favour of a patron\b/g, ' or $1'],
  [/ or the favour of a patron\b/g, ''],
  [/\bA good share of what ([^.]+?) takes in comes from /g, 'Part of what $1 takes in comes from '],
  [/ takes in a good part of its living from /g, ' makes part of its living from '],
  [/ is one of the mainstays of ([^.]+)\./g, ' brings $1 money too.'],
  [/ are one of the mainstays of ([^.]+)\./g, ' bring $1 money too.'],
]);
/** A word every line above holds, so that a text without one is left at once. */
const ANY = /coin to spare|no coin for the repairs|just enough land|for the table\.|dried fish|barrels of salt fish|sends its ore here|crude ore from|settlement lives on|afraid for their|flocks provide|be reopened, but|bales of wool|this small|public purse|workings still|the quarry (?:still|face and)|an apothecary and|good share of|its living from|the mainstays of|favour of a patron|carts from the country around it|lie unsold on|^Those (?:hoarding|who cannot pay)/;

/** @param {string} text @returns {string} */
export function lineResaid(text) {
  if (!ANY.test(text)) return text;
  let out = text;
  for (const [was, is] of LINES_RESAID) {
    if (out.includes(was)) out = out.replaceAll(was, is);
    const curled = was.replaceAll("'", '\u2019');
    if (curled !== was && out.includes(curled)) out = out.replaceAll(curled, is.replaceAll("'", '\u2019'));
  }
  for (const [was, is] of NAMED) out = out.replace(was, is);
  return out;
}
