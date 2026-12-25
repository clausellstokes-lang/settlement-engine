/**
 * domain/compendium/tiesOfPeople.js: EVERY KIND OF TIE BETWEEN TWO PEOPLE, WITH ITS ONE LINE. The names are the engine's
 * (`data/npcData.js`, printed on the Relationships page); a line says what the kind's own sentences there have in common.
 * A generator's input: the Compendium prints it from `compendiumData.generated.js`.
 * @enforced-by tests/domain/compendium/compendiumEngineRows.test.js (every kind the engine can make has a line, and no other)
 */
import { STRESS_ECONOMIC_EFFECTS } from '../../data/npcData.js';
import { orderByName } from '../display/nameOrder.js';
import { slugify } from '../../kernel/slugify.js';
import { tieKindShown } from '../relationships/cardTies.js';

/** @type {Readonly<Record<string, string>>} by the engine's key */
export const TIE_READINGS = Object.freeze({
  secret_between: 'One knows what the other keeps hidden, and has told nobody.',
  mil_crim_suppression: 'One is out to break the other’s criminal business, and the other fights back.',
  mag_crim_market: 'One makes magical goods and false papers in secret, for a criminal business.',
  econ_crim_blur: 'An honest trader lends a criminal a good name, and both profit.',
  mil_crim_corruption: 'One takes a criminal’s money to leave the business alone.',
  conscience_counsel: 'One asks the other what is right.',
  family_complication: 'They are family, and it suits neither of them.',
  gov_econ_dependence: 'One governs on money borrowed from the other, and can’t cross them.',
  genuine_respect: 'They argue, and trust each other’s judgement.',
  rel_crim_fraud: 'A place of worship hides a criminal’s money.',
  gov_mil_friction: 'Both claim the right to give the orders.',
  long_acquaintance: 'They have known each other for years, and get on.',
  mentor_legacy: 'One taught the other, or made their career.',
  money_on_account: 'One owes the other money, for goods or a loan.',
  mutual_leverage: 'Each holds something over the other.',
  old_debt: 'One owes the other a great deal, in favours or in coin.',
  patron_favour: 'One does the favours, and the other owes loyalty for them.',
  wary_alliance: 'They work together because fighting would cost both more.',
  peer_rivalry: 'They compete for the same thing.',
  econ_crim_exploitation: 'One pays the other to be left alone.',
  precedence_rivals: 'Both want the higher place in the same power.',
  rel_mil_crusader: 'One preaches, and the other enforces it.',
  econ_mil_contract: 'One pays the other’s armed people to keep their goods safe.',
  shared_allegiance: 'They stand for the same power.',
  shared_calling: 'They do the same kind of work.',
  elder_counsel: 'One comes to the other for advice.',
  bitter_history: 'They fell out long ago, and neither has forgiven it.',
});

/**
 * Every kind, A to Z by its printed name. `address`: the end of its page's address, from the engine's own name for the kind, so a kind
 * that is printed under another name keeps the address it had. @returns {Array<{ id: string, label: string, address: string, reading: string }>}
 */
export const tieRows = () => orderByName(
  Object.entries(/** @type {Record<string, { label: string }>} */ (STRESS_ECONOMIC_EFFECTS)).map(([id, { label }]) => ({ id, label: tieKindShown(label), address: slugify(label), reading: TIE_READINGS[id] })),
  (row) => row.label,
);
