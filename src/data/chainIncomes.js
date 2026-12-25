/**
 * data/chainIncomes.js: WHICH INCOME A SUPPLY CHAIN FEEDS, by the chain's id: the first of its incomes that the settlement has is the one its card names
 * ("Contributes to Toll revenue"). The first word of a chain's name says nothing of what it earns: a mill on the river feeds no river toll, and a toll at the
 * crossroads is no transit trade. A chain that stands in no row names no income. The goods lines agree with the reckoner's (`economy/incomeShares.js :: GOODS_LINE_CHAINS`).
 * @enforced-by tests/domain/coherence/round1EconomyMusts.test.js
 */
const TOLLS = Object.freeze(['Toll Revenue', 'River Tolls', 'Port Duties', 'Gate Tolls']), TRANSIT = Object.freeze(['Entrepôt Trade']);

/** @type {Readonly<Record<string, ReadonlyArray<string>>>} */
export const CHAIN_INCOMES = Object.freeze({
  // the goods, as the reckoner lays the shares
  grain: Object.freeze(['Grain Sales']), food_processing: Object.freeze(['Grain Sales']), brewing: Object.freeze(['Grain Sales']),
  textiles: Object.freeze(['Wool & Textile Trade']), textile_finishing: Object.freeze(['Wool & Textile Trade']),
  iron: Object.freeze(['Iron & Metalwork', 'Iron Ore Sales']), smelting: Object.freeze(['Iron & Metalwork', 'Iron Ore Sales']), weapons_armor: Object.freeze(['Iron & Metalwork']),
  precious_metals_mining: Object.freeze(['Precious Metal Sales', 'Iron & Metalwork']), petty_mining: Object.freeze(['Iron & Metalwork', 'Iron Ore Sales', 'Coal Sales']), fuel: Object.freeze(['Coal Sales']),
  timber: Object.freeze(['Timber Trade']), mountain_timber_harvest: Object.freeze(['Timber Trade']),
  fishing: Object.freeze(['Fish & Maritime Produce', 'Fish & Preserved Produce']), river_fishing: Object.freeze(['Fish & Preserved Produce']),
  salt: Object.freeze(['Salt Sales']),
  stone: Object.freeze(['Stone Quarrying', 'Building Stone Sales']), ceramics_brick: Object.freeze(['Clay Sales', 'Stone Quarrying']), clay: Object.freeze(['Clay Sales']),
  // what passes, and who takes a toll of it
  crossroads_trade: TOLLS, mountain_pass_trade: TOLLS, harbour_trade: Object.freeze(['Port Duties']),
  caravan_trade: TRANSIT, camel_caravan: TRANSIT, transit_finance: TRANSIT, warehouse_logistics: TRANSIT,
  spices_dyes: TRANSIT, silk_luxury_textiles: TRANSIT, furs_north: TRANSIT, wine_spirits: TRANSIT,
  // magic, and what is done out of sight
  alchemy: Object.freeze(['Apothecary & Alchemy']), spellcasting: Object.freeze(['Spellcasting Services']), magical_goods: Object.freeze(['Magical Trade Revenue']),
  smuggling: Object.freeze(['Smuggling Network Revenue']), black_market: Object.freeze(['Black Market Revenue']),
});
