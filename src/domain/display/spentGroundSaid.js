/**
 * domain/display/spentGroundSaid.js: WHAT LIVES ON A GROUND THAT IS WORKED OUT SAYS SO (docs/chair/2026-12-25/round-1/STATE-economy.md, R2-4). The account of goods knows how
 * little such a ground gives, and marks whoever has too little of it. Two things it does not reach: a chain that goes on because its raw good is brought in now, whose card
 * said "Running" as if nothing had happened; and the grazing on a common, a service of no ware at all.
 *
 * Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/coherence/round1EconomyGoods.test.js
 */
import { GOODS_TABLE } from '../../data/goodsTable.js';
import { SUPPLY_GROUNDS } from '../../data/supplyRecipes.js';
import { chainMagicallySustained } from '../magicReliance.js';
import { wareBroughtIn } from '../supply/broughtIn.js';
import { wentOnWithoutGround } from '../supply/chainHeld.js';
import { waresOfLabel } from '../supply/goodsTownInputs.js';
import { nativeResourceConditionRecords } from '../resourceSemantics.js';
import { magicNoteStanding } from './magicProvisionShown.js';

/** @typedef {Record<string, unknown> & { magicNote?: unknown, status?: unknown, config?: Record<string, unknown> | null, economicState?: { activeChains?: unknown } | null }} Rec */

/** What a card's name for the fruit of a field or a palm stands for, where the account has no such ware. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
const FRUIT_OF = Object.freeze({ 'Agricultural produce': ['grain'], 'Surplus food': ['grain'], 'Palm sugar': ['dates'], 'Preserved fruit': ['dates'] });
/** What comes of a beast that is slaughtered. */
const OF_BEASTS = Object.freeze(['raw_hides', 'meat', 'tallow']);

/** The wares and what goes into them, step by step: boots, leather, hides. @param {ReadonlyArray<string>} wares @returns {Set<string>} */
function madeFrom(wares) {
  const seen = new Set(wares);
  let edge = [...wares];
  while (edge.length > 0) {
    edge = edge.flatMap((ware) => (Object.hasOwn(GOODS_TABLE, ware) ? GOODS_TABLE[ware].of || [] : []).flatMap(({ any }) => any)).filter((ware) => !seen.has(ware));
    for (const ware of edge) seen.add(ware);
  }
  if (OF_BEASTS.some((ware) => seen.has(ware))) seen.add('livestock');
  return seen;
}

/**
 * Whether a chain's own ground is worked out, or gone, and what it gave, for the goods on its card, is brought in now. Where another ground stands in, or magic makes up
 * for it and the card says so, it is not asked. @param {Rec} s @param {Rec} chain @param {ReadonlyArray<string>} goods what its card names @returns {boolean}
 */
export function fedFromOutside(s, chain, goods) {
  const ground = String(chain.resourceKey ?? '');
  if ((chain.resourceDepleted !== true && !wentOnWithoutGround(chain)) || chain.substituteActive === true || !Object.hasOwn(SUPPLY_GROUNDS, ground) || magicNoteStanding(chain, s)) return false;
  const wanted = madeFrom(goods.flatMap((good) => (Object.hasOwn(FRUIT_OF, good) ? FRUIT_OF[good] : waresOfLabel(good))));
  return SUPPLY_GROUNDS[ground].gives.some((ware) => wanted.has(ware) && wareBroughtIn(s, ware) !== null);
}

/** The grounds a common is grazed on. */
const PASTURES = Object.freeze(['grazing_land', 'alpine_pasture', 'fertile_floodplain', 'camel_herds']);
/** Whether every pasture near is grazed bare, and no magic keeps one up. @param {Rec} s @returns {boolean} */
export function pastureSpent(s) {
  const near = nativeResourceConditionRecords(s.config || {}).filter(({ key }) => PASTURES.includes(key));
  const chains = Array.isArray(s.economicState?.activeChains) ? s.economicState.activeChains : [];
  return near.length > 0 && near.every(({ condition }) => condition === 'depleted')
    && !chains.some((/** @type {Rec} */ c) => c && chainMagicallySustained(c) && near.some(({ key }) => key === c.resourceKey));
}
