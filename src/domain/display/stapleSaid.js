/**
 * domain/display/stapleSaid.js: THE DAILY FOOD IN THE PLACE'S OWN GRAIN. The pools say "bread", "a loaf", "flour" and "a crust" for what a household
 * eats each day. That is true where bread grain is the first grain. A place whose first grain is rice or maize, and one that lives on its fish, its
 * herds or its game, eats something else, and its other pages say so. The page's last step (`townPrinted.js`) hands every line here with the open
 * settlement's staple (`generators/stapleOf.js`, stored on the food record), and the line is said in that food.
 *
 * A house that stands here keeps its own work: the bakers bake, and their loaves are loaves, where the staple has left the bakers standing
 * (`BAKERS_OWN`). A mill grinds or husks whatever grain there is. What a maker typed never comes here. The record is never written.
 *
 * It imports one leaf: the staple's writer stands in the generator, which this layer does not read (tests/build/domainGeneratorsBoundary.test.js),
 * so the stored shares are read here by its two rules: a tie at the top keeps bread, and a grain is first where it stands above every other.
 * Pure: no randomness, no clock.
 * @enforced-by tests/domain/coherence/slipsEconomyWords.test.js
 */
/** @typedef {'rice' | 'maize' | 'food'} Daily what people here eat each day, where that is not bread; `food` where it is no one grain */
/** @typedef {Readonly<Record<Daily, string>>} Said */

/**
 * What stands where the pools say "bread", or null where bread is right: bread grain is the first grain, or an older settlement holds no staple.
 * @param {unknown} record the settlement @returns {Daily | null}
 */
export function dailyFoodOf(record) {
  const drawn = drawnForReader(record, 'reader:daily_food'); if (drawn !== undefined) return drawn === 'rice' || drawn === 'maize' || drawn === 'food' ? drawn : null;
  const food = /** @type {{ economicState?: { foodSecurity?: { foodRecord?: { staple?: unknown } | null } | null } | null } | null | undefined} */ (record)?.economicState?.foodSecurity?.foodRecord;
  const staple = /** @type {{ need?: unknown, mix?: Record<string, unknown> | null } | null | undefined} */ (food?.staple);
  if (staple?.need === 'substitute') return 'food';
  const [bread, rice, maize] = ['bread_grain', 'rice', 'maize'].map((grain) => Number(staple?.mix?.[grain]) || 0);
  if (bread >= rice && bread >= maize) return null;
  return rice === maize ? 'food' : rice > maize ? 'rice' : 'maize';
}

/** One text for each daily food. @param {string} rice @param {string} maize @param {string} food @returns {Said} */
const said = (rice, maize, food) => Object.freeze({ rice, maize, food });
/** The same words, whatever is eaten. @param {string} words */
const all = (words) => said(words, words, words);

/** Whole phrases that word for word would read badly. @type {ReadonlyArray<readonly [RegExp, Said]>} */
const PHRASES = Object.freeze(/** @type {Array<readonly [RegExp, Said]>} */ ([
  // what stands on the road in, and in the lanes
  [/\bAn oven is lit somewhere close, but there is barely a smell of bread/g, all('A hearth is lit somewhere close, but there is barely a smell of food')],
  [/\b(smells?) of (?:fresh )?bread\b/g, all('$1 of cooking')],
  [/\bsmells of the ovens, and the doorsteps are white with flour/g, all('smells of cooking, and the doorsteps are white with dust from the grain')],
  [/\bflour dust\b/g, all('grain dust')],
  [/\bSomeone has been baking\b/g, all('Someone has been cooking')],
  [/\bfor the ovens here\b/g, all('for the kitchens here')],
  [/\bLoaves of dark rye are carried home under arms, still warm from somebody(['’])s oven/g, all('Food is carried home under a cloth, still warm from somebody$1s hearth')],
  [/\bneighbours queue to bake together\b/g, all('neighbours come to cook together')],
  [/\bbefore the ovens are warm\b/g, all('before the hearths are warm')],
  [/\bthe guild ovens\b/g, all('the guild kitchens')],
  // the table
  [/\bgrain bread and turnip-and-onion stew\b/g, said('rice and turnip-and-onion stew', 'maize and turnip-and-onion stew', 'plain food and turnip-and-onion stew')],
  [/\bbread and broth\b/g, said('rice and broth', 'maize and broth', 'broth and greens')],
  [/\blive mostly on bread\b/g, said('live mostly on rice', 'live mostly on maize', 'live mostly on what the place gives')],
  [/\bNobody wastes bread here, and even the heel of the loaf gets eaten\b/g, all('Nobody wastes food here, and even the last of the pot gets eaten')],
  [/\bvery little bread with it\b/g, said('very little rice with it', 'very little maize with it', 'very little else with it')],
  [/\bAn ordinary meal is rye or barley bread, pottage\b/g, all('An ordinary meal is pottage')], [/\bBread, pulses, garden produce\b/g, said('Rice, pulses, garden produce', 'Maize, pulses, garden produce', 'Pulses, garden produce')],
  [/\boats or barley with dairy\b/g, all('oats with dairy')], [/\bBarley, wheat, and teff\b/g, all('Teff and other grain')],
  [/\bPottage, bread, and whatever\b/g, said('Pottage, rice, and whatever', 'Pottage, maize, and whatever', 'Pottage and whatever')],
  [/\bporridge and bread of the local grain\b/g, said('rice and porridge of the local grain', 'maize and porridge of the local grain', 'porridge of the local grain')],
  [/\bflour from the mill\b/g, said('rice from the mill', 'maize meal from the mill', 'grain from the mill')],
  [/\bmill(['’])s flour\b/g, said('mill$1s rice', 'mill$1s maize meal', 'mill$1s grain')],
  // the grain's own trades
  [/^Grain (?:&|and) bread\b/gi, said('Rice and other grain', 'Maize and other grain', 'Grain')],
  [/\bGrind grain into flour for bread and other foods\b/g, all('Mill grain for the kitchens here')],
  [/\bGrind grain into flour\b/g, all('Mill grain')],
  [/\bbrought back as flour\b/g, all('brought back milled')],
  [/\bMilled flour\b/g, said('Milled rice', 'Maize meal', 'Milled flour')], [/\bDaily bread\. Some of it\b/g, all('Bread, baked each morning. Some of it')],
  [/^Flour and meal\b/g, said('Milled rice and meal', 'Maize meal', 'Flour and meal')],
  [/\bAfter bread, nothing uses more grain\b/g, all('Nothing here but the kitchens uses more grain')],
  [/\bOnly bread takes more of the grain\b/g, all('Only the kitchens take more of the grain')],
  [/\bthan anything but bread\b/g, all('than anything but the kitchens')],
  [/\bsmelters, smiths(,?) and bakers\b/g, all('smelters, smiths$1 and kitchens')], [/\band the bake ovens\b/g, all('and the kitchens')],
  [/\bThe baker is the only one who buys more grain\b/g, all('Only the kitchens use more grain')], [/\bAdd a brewery or bakers\b/g, all('Add a brewery')],
  [/\bWheat, barley, and (?:oats|other grain)\b/g, said('Rice and other grain', 'Maize and other grain', 'Wheat, barley, and other grain')],
  [/\bGround grain for bread-making\b/g, said('Rice, milled and ready to cook', 'Maize, ground and ready to cook', 'Ground grain')],
  [/\bsmithing and baking\b/g, all('smithing and cooking')], [/\bsmithing, baking, and heating\b/g, all('smithing, cooking, and heating')],
  [/\bfor the forge, the oven, and the hearth\b/g, all('for the forge and the hearth')],
  [/\bsmiths and bakers burn\b/g, all('smiths and kitchens burn')], [/\bsmiths, bakers, and hearths\b/g, all('smiths and hearths')],
  // what the powers' people say, and the people of the street
  [/\bput in a bit more flour\b/g, all('put in a bit more')], [/\bFlour gets in everything\b/g, all('The dust gets in everything')],
  [/\bThey said our bread wouldn(['’])t rise, and it didn['’]t\b/g, all('They said our pot would boil over, and it did')],
  [/\bWe send a loaf over after\b/g, all('We send some food over after')],
  [/\bso we give them flour\b/g, said('so we give them boiled rice', 'so we give them boiled maize', 'so we give them water')],
  [/\bgrain that was meant for bread\b/g, all('grain that was meant for the table')],
  [/\bcutting the bread thinner\b/g, all('making the helpings smaller')], [/\bEvery loaf is cut thinner\b/g, all('Every helping is smaller')],
  [/\bWe weigh the bread by the slice\b/g, said('We weigh the rice by the spoonful', 'We weigh the maize by the spoonful', 'We weigh the food by the mouthful')],
  [/\bbread list\b/g, all('food list')], [/\bbread bill\b/g, all('food bill')],
  [/\bthe first loaf still\b/g, all('the first helping still')],
  [/\bI like a crust\b/g, all('I like the crisp bit at the bottom of the pot')], [/\bI make a good loaf\b/g, all('I make a good pot')],
  [/\bmilk and bread\b/g, said('milk and rice', 'milk and maize', 'milk and something to eat')], [/\bwoodsmoke, bread and livestock\b/g, all('woodsmoke, cooking and livestock')],
  [/\bEveryone who eats bread\b/g, all('Everyone who eats')], [/\bEggs and bread\b/g, said('Eggs and rice', 'Eggs and maize', 'Eggs and other food')],
  [/\bFlour in the creases\b/g, all('Dust from the grain in the creases')], [/\bCounts every loaf and coin\b/g, all('Counts every sack and coin')],
  // thieves, sellers and sieges
  [/\ba stolen loaf\b/g, all('stolen food')], [/\btravel in loaves\b/g, all('travel in baskets of food')],
  [/\bThe woman who baked a loaf\b/g, all('The woman who packed a basket of food')],
  [/\bthe last loaf from the rooftops, to make them think that there were more\b/g, all('the last of the food from the rooftops, to make them think that there was more')],
  [/\bheel of bread\b/g, said('mouthful of rice', 'mouthful of maize', 'mouthful of food')],
  [/\bso much as a crust\b/g, said('so much as a grain of rice', 'so much as a grain of maize', 'so much as a mouthful')], [/\ba dropped crust\b/g, all('a spilt bowl')],
  [/\bBakers reduce loaves\b/g, all('Sellers give smaller measures')],
]));

/** Word for word. @type {ReadonlyArray<readonly [RegExp, Said]>} */
const WORDS = Object.freeze(/** @type {Array<readonly [RegExp, Said]>} */ ([
  [/\bbread\b/g, said('rice', 'maize', 'food')], [/\bBread\b/g, said('Rice', 'Maize', 'Food')],
  [/\bflour\b/g, said('milled rice', 'maize meal', 'flour')], [/\bFlour\b/g, said('Milled rice', 'Maize meal', 'Flour')],
  [/\bloaf\b/g, said('bowl of rice', 'maize cake', 'meal')], [/\bloaves\b/g, said('bowls of rice', 'maize cakes', 'meals')],
  [/\b([Aa])n oven\b/g, all('$1 hearth')], [/\boven(s?)\b/g, all('hearth$1')],
  [/\bbarley\b/g, said('grain', 'grain', 'barley')], [/\bBarley\b/g, said('Grain', 'Grain', 'Barley')],
]));

/** Every word the rules above ask about; a line with none of them is handed back at once. */
const NAMES_BREAD = /\b(?:bread|flour|loaf|loaves|crusts?|ovens?|bak(?:e|ed|ers?|ing)|barley)\b/i;
/** The bakers' own lines, which stand only where the bakers do. */
const BAKERS_OWN = /\bbaker(?:s|y)?\b|\bbakehouses?\b|^Fresh bread|\bpastries\b|own dough|^Bakes loaves|^Bread baked for sale|^The town['’]s bread\b|^They bake the town|baked each morning|^Warm in every sense|cheapest loaves|^Knows every household by the bread/i;

/**
 * A line in the daily food of the place.
 * @param {string} text @param {Daily | null} daily as `dailyFoodOf` gives it @returns {string}
 */
export function stapleSaid(text, daily) {
  if (!daily || !NAMES_BREAD.test(text)) return text;
  const line = PHRASES.reduce((words, [was, is]) => words.replace(was, is[daily]), text);
  return BAKERS_OWN.test(line) ? line : WORDS.reduce((words, [was, is]) => words.replace(was, is[daily]), line);
}
import { drawnForReader } from './readersCopyMark.js'; // a reader's copy says what was drawn for it; at the end of the file, so no cited line moves
