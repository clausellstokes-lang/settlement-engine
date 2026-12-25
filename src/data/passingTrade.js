/**
 * data/passingTrade.js: THE GOODS THAT PASS THROUGH, AND THE INSTITUTIONS THAT OPEN THAT TRADE (the owner's word 194; E7).
 *
 * One row for each chain of `supplyChainData.js` that is flagged `entrepot` and carries a ware. A ware passes through a
 * settlement only where one of the row's trading institutions stands on a route where goods pass; an institution that only
 * MAKES the ware opens no passing trade: with its ground it makes the ware here, and without it nothing passes on its account.
 *
 *   trades   the institutions that trade or carry the ware, by their catalogue names (`institutionalCatalog.js`);
 *   makes    the chain's own institutions that only make it;
 *   neither  the chain's own institutions that do neither (a hiding place);
 *   wares    what passes, by its name: always a ware, never a service and never a sum of money;
 *   bought   the ware's own goods in `supplyGoods.js`: where a trade list brings one in, the chain's institutions work with
 *            bought goods. Empty where no such good is bought in;
 *   from     what a maker here works into the ware, and which makers do: where a trade list brings that in, the ware is made here
 *            and never told as only passing;
 *   arcane   the ware also comes by the arcane roads (a teleportation circle, planar traders, airships).
 *
 * The chains flagged `entrepot` that carry no ware (letters of credit, storage, a toll) stand in `NOT_WARES`: a service or a
 * sum of money never passes through.
 *
 * @enforced-by tests/data/passingTrade.test.js
 */

/** @typedef {{ trades: ReadonlyArray<string>, makes: ReadonlyArray<string>, neither: ReadonlyArray<string>, wares: ReadonlyArray<string>, bought: ReadonlyArray<string>, from: { by: ReadonlyArray<string>, goods: ReadonlyArray<string> } | null, arcane: boolean }} PassingRow */

const GUILDS = ['Merchant guilds (3-8)', 'Merchant guilds (15-40)', 'Merchant guilds (50-100+)'];
const FAIRS = ['Annual fair', 'Major annual fairs'];
const STORES = ['Merchant warehouses', 'Warehouse district'];
const BARGES = 'Barge and river transport company';
const TRADE_CENTRE = 'International trade center';
const LUXURY_QUARTER = 'Luxury goods quarter';

/** @param {string[]} wares @param {string[]} trades @param {{ makes?: string[], neither?: string[], bought?: string[], from?: { by: string[], goods: string[] } | null, arcane?: boolean }} [rest] @returns {PassingRow} */
const row = (wares, trades, { makes = [], neither = [], bought = [], from = null, arcane = false } = {}) => Object.freeze({
  wares: Object.freeze(wares), trades: Object.freeze(trades), makes: Object.freeze(makes), neither: Object.freeze(neither), bought: Object.freeze(bought), from: from && Object.freeze(from), arcane,
});

/** @type {Readonly<Record<string, PassingRow>>} */
export const PASSING_TRADE = Object.freeze({
  salt: row(['Salt'], [...GUILDS, ...STORES, BARGES, TRADE_CENTRE], { makes: ['Salt works'], bought: ['salt'] }),
  luxury_goods: row(['Fine metalwork and jewelry', 'Luxury manufactured goods'], [LUXURY_QUARTER, ...GUILDS, ...FAIRS, 'Auction house', TRADE_CENTRE],
    { makes: ['Specialized metalworkers'], bought: ['precious_metals'],
      from: { by: ['Specialized metalworkers'], goods: ['Precious metals', 'Precious metals and bullion', 'Luxury materials', 'Precious metals (local gold and silver veins exhausted)'] } }),
  spices_dyes: row(['Rare spices and exotic dyes'], [...GUILDS, LUXURY_QUARTER, ...FAIRS, TRADE_CENTRE], { bought: ['spices'] }),
  silk_luxury_textiles: row(['Silk', 'Fine textiles'], [LUXURY_QUARTER, ...GUILDS, ...FAIRS, TRADE_CENTRE]),
  furs_north: row(['Furs and pelts'], [...GUILDS, ...FAIRS, TRADE_CENTRE], { makes: ["Hunter's lodge", "Furrier's district"], bought: ['furs'],
    from: { by: ["Furrier's district"], goods: ['Raw furs and pelts'] } }),
  wine_spirits: row(['Wine'], [...GUILDS, ...STORES, BARGES, TRADE_CENTRE], { makes: ['Vintner', 'Brewer', 'Brewery'], bought: ['wine'],
    from: { by: ['Vintner'], goods: ['Grapes and must', 'Grapes'] } }),
  camel_caravan: row(['Draft camels', 'Camel leather', 'Camel wool'], ['Pack animal trader', "Caravaneer's post", "Caravan masters' exchange"], { bought: ['camels'] }),
  magical_goods: row(['Magic items'], ["Mages' district", TRADE_CENTRE], { makes: ["Wizard's tower", "Enchanter's shop", 'Scroll scribe', 'Academy of magic'], arcane: true }),
  planar: row(['Extraplanar goods'], ['Planar traders', 'Planar embassy'], { arcane: true }),
  smuggling: row(['Contraband goods'], ['Local fence', 'Fence (word of mouth)', 'Smuggling waypoint', 'Smuggling network', 'Smuggling operation', 'Black market', 'Black market bazaar'],
    { neither: ['Outlaw shelter'] }),
});

/** The chains flagged `entrepot` that carry no ware: a service sold or a toll taken. */
export const NOT_WARES = Object.freeze(['transit_finance', 'warehouse_logistics', 'crossroads_trade']);

/** The routes where goods pass. */
export const PASSING_ROUTES = Object.freeze(['crossroads', 'port', 'river']);

/** The passing wares nobody makes here, whoever sells them: contraband is carried in or it is not contraband. */
export const NEVER_MADE_HERE = Object.freeze(['Contraband goods']);
