/**
 * data/people/linesOfASmallerHouse.js: THE FORGE'S OWN LINES FOR ONE WHO RUNS A SMALLER HOUSE IN A TRADE, whole: the place, the limits that say others in the trade are bigger or
 * come first, and the wants that go with them; today's words, and after them the older ones that a settlement saved before may hold (`generators/npcStructure.js`,
 * `data/npcStructureVariants.js`, `linesSaidBefore.js`). A line is one of these word for word, with whatever filled its places in brackets, or it is not theirs: a
 * maker who types "Her hand is already spoken for." is never taken for the forge.
 *
 * Data alone. @enforced-by tests/domain/people/cardPlaceShown.test.js (every line of the forge that names a bigger house stands here)
 */
export const PLACES_OF_A_SMALLER_HOUSE = Object.freeze([
  'Runs a smaller house behind the leading one.',
  'Runs a smaller house behind the leading one in the trade while the seat fails.',
  'Runs a smaller house in a trade where many pay the criminals to be left alone.',
  'Runs a smaller house in the trade, and has no say in who gets the food.',
  'Runs a smaller house, and is losing trade to the bigger ones.',
  "Runs a smaller house that sells to the seat's people and to those who doubt it.",
  'Keeps {house} going, one of the smaller houses in the trade.',
  'Runs a smaller house behind the leading one, in a place that sends out {export}.',
  'Runs a smaller house in the trade, and knows its customers by name.',
  'Runs one of the many smaller houses in the trade of a large place.',
  'Runs a smaller house behind the leading one, with its own regulars on market days.',
  'Runs one of the smaller houses in the guild.',
  'Runs one of the smaller trading houses here.',
  // before
  'Runs a smaller house behind the leading one in quiet times.',
  'Runs a smaller house in the trade while food is short, with no hand in who gets the food.',
  'Runs a smaller house while money is short and the bigger houses take more of the trade.',
  "Runs a smaller house that sells to the seat's people and to its doubters alike.",
  'Keeps {house} going in quiet times, a smaller house behind the leading one in the trade.',
  'Runs a smaller house behind the leading one; it keeps its own regulars on market days.',
  'Runs a smaller house in the guild, behind the leading one, in a steady season.',
  'Runs a smaller house in the trade, and business is steady.',
  'Runs a smaller house in the trade, second to the leading one, in a steady season.',
  'Runs one of the many smaller houses of a large place, behind the leading one in the trade.',
]);
export const LIMITS_OF_A_SMALLER_HOUSE = Object.freeze([
  'The leading house will not let a smaller one grow into its trade.',
  'The work the big houses leave alone is the work that pays least.',
  'Can only take on for {house} what the bigger houses leave alone.',
  'The best of the {export} trade is already spoken for.',
  "Must keep to the guild's rules on prices and hands, which the bigger houses mostly wrote.",
  'Must keep to the common rules on prices and hands, which the bigger houses mostly wrote.',
  'On market days buyers go to the biggest name first.',
  'Cannot afford to wait for a slow buyer, as the bigger houses can.',
  'There is custom enough here, but others have the pick of it.',
  'Too many small houses are after the same custom.',
  'Has little voice when the council sets the dues on trade.',
  // before
  "Growing into the leading house's trade invites a reply; staying out of it means staying small.",
  'Has less coin than the bigger houses to wait on a slow buyer, so it takes smaller, quicker deals.',
  'Has little voice when the council sets the dues on trade; the leading house speaks first.',
  'In a place this large there are many small houses after the same custom.',
  'In good years there is custom enough for all, but the best of it goes to the leading house first.',
  "Must keep to the guild's rules on prices and hands, rules the bigger houses had more say in writing.",
  'Sells on the same market days as the leading house, and buyers go to the bigger name first.',
  'The best of the {export} trade is already spoken for; the smaller houses take what is left.',
  'There is custom enough for all in good years, but others have the pick of it.',
  'What {house} can take on is limited to what the leading house leaves alone.',
]);
export const WANTS_OF_A_SMALLER_HOUSE = Object.freeze([
  'Take customers from the biggest house in the trade while the seat is too weak to care.',
  'Find something else to sell while the big dealers hold what food there is.',
  'Find the small trade the big houses will not bother to fight them for.',
  'Win more custom without treading on the biggest house in the trade.',
  // before
  'Find something else to sell while the food runs short and the big dealers hold it.',
]);

/** @param {readonly string[]} lines @returns {(line: unknown) => boolean} is this line, whole, one of these? */
const wholeOf = (lines) => {
  const plain = new Set(lines.filter((l) => !l.includes('{')));
  const filled = lines.filter((l) => l.includes('{')).map((l) => new RegExp(`^${l.split(/\{\w+\}/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[^.]+?')}$`));
  return (line) => typeof line === 'string' && (plain.has(line) || filled.some((re) => re.test(line)));
};
export const isPlaceOfASmallerHouse = wholeOf(PLACES_OF_A_SMALLER_HOUSE);
export const isLimitOfASmallerHouse = wholeOf(LIMITS_OF_A_SMALLER_HOUSE);
export const isWantOfASmallerHouse = wholeOf(WANTS_OF_A_SMALLER_HOUSE);
