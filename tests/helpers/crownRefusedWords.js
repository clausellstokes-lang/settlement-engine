/**
 * tests/helpers/crownRefusedWords.js: THE WORDS NO SENTENCE ABOUT A CROWN MAY HOLD (GOVERNMENT TWO 1 and TWO 9). A crown is a
 * title and never a class (the owner, on the Wizard King): no name, title, line or reason of a crown says, implies OR DENIES
 * that its ruler casts spells, prays, fights or trades, or is a mage, a priest, a soldier or a merchant. The words are of what
 * a ruler DOES or IS; those who stand behind the seat (the mages, the soldiers, the merchants' money) may be named. There is
 * no exception by name.
 */
export const CROWN_REFUSED_WORDS = Object.freeze([
  /\b(?:cast|casts|casting|spells?|sorcer\w*|spellcast\w*|enchant\w*|conjur\w*)\b/i,
  /\b(?:pray|prays|praying|prayers?|preach\w*|sermons?|ordain\w*)\b/i,
  /\b(?:fight|fights|fighting|fought|duels?|wields?|swordplay)\b/i,
  /\b(?:trades?|trading|sells?|selling|sold|buys|buying|haggl\w*)\b/i,
  /\bone (?:mage|wizard|priest|priestess|soldier|warrior|commander|merchant|trader|guildmaster|master)\b/i,
  /\b(?:is|are|was|be|being|as) (?:a|an|no|not a) (?:mage|wizard|priest|priestess|cleric|soldier|warrior|merchant|trader|crafts\w+)\b/i,
  /\bmagic(?:al|ally)?\b/i,
]);
