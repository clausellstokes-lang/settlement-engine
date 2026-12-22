/**
 * domain/display/houseWork.js: TWO FACTS OF A HOUSE THAT ITS SMALL PAGE ALONE PRINTED, for the house's entry on Institutions
 * (LINKS 2, point B; the small page is gone; the chair's ruling of 04:06 UTC on 2026-12-22):
 *   - the goods that are made only where such a house stands (the goods tables' `requiredInstitution`, the row of this
 *     settlement's own size), by their printed names, A to Z;
 *   - its kind of defence, by the very words the Defence page heads that kind with, read as that page reads it
 *     (`deriveArmedForces`: no ruined house, and no arcane defence where magic does not work).
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/houseWork.test.js
 */
import { GOODS_MODIFIERS_BY_TIER } from '../../data/goods/chains.js';
import { deriveArmedForces } from './defenseDisplay.js';
import { goodNamePrinted } from './goodNamesPrinted.js';
import { orderByName } from '../../design/organic/lookOrder.js';

/** @typedef {{ name?: string }} WorkingHouse */
/** @typedef {NonNullable<Parameters<typeof deriveArmedForces>[0]> & { tier?: string }} WorkingTown */

/**
 * The goods that need this house to be made, as the page prints them, A to Z; none where there is none.
 * @param {WorkingHouse | null | undefined} house
 * @param {{ tier?: string } | null | undefined} settlement
 * @returns {string[]}
 */
export function goodsNeeding(house, settlement) {
  const name = String(house?.name || '');
  const goods = /** @type {Record<string, Record<string, { requiredInstitution?: unknown } | null>>} */ (GOODS_MODIFIERS_BY_TIER)[String(settlement?.tier || '')] || {};
  if (!name) return [];
  return orderByName(Object.keys(goods).filter((good) => goods[good]?.requiredInstitution === name).map((good) => String(goodNamePrinted(good))), (good) => good);
}

/** The Defence page's groups of forces (`deriveArmedForces`), each with the head that page prints over it. */
const DEFENCE_KINDS = Object.freeze(/** @type {const} */ ([
  ['fortifications', 'Fortifications'],
  ['standing', 'Standing forces'],
  ['contracted', 'Contracted forces'],
  ['charter', 'Monster response (charter)'],
  ['arcane', 'Arcane defence'],
]));

/**
 * This house's kind of defence in the Defence page's own word, or null where that page lists no such house.
 * @param {WorkingHouse | null | undefined} house
 * @param {WorkingTown | null | undefined} settlement
 * @returns {string | null}
 */
export function defenceKindOf(house, settlement) {
  if (!house?.name) return null;
  const forces = deriveArmedForces(settlement);
  const kind = DEFENCE_KINDS.find(([group]) => forces[group].some((force) => force?.name === house.name));
  return kind ? kind[1] : null;
}
