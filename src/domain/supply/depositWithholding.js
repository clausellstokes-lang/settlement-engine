/**
 * domain/supply/depositWithholding.js: THE WITHHOLDING EXTENDED TO THE DEPOSITS (ENGINE STEP 1, unit 2; E-115 point 3 (g);
 * the engine step's measure, row M7).
 *
 * ONE QUESTION, the one the draw asks of the supply tables: does this land withhold this DEPOSIT house here? A house whose
 * recipe wins a deposit (`deposit: true` in `src/data/supplyRecipes.js`: the stone quarry, the mine, the open-cast mine,
 * the salt works) is withheld where the place's native grounds, IN ANY STATE, name none of the grounds it wins and no
 * ground that stands in for one (`SUPPLY_GROUNDS[key].standsInFor`). It is asked ON EVERY TERRAIN: unlike the land's own
 * law (`domain/landWithholding.js`, terrain-keyed), a deposit is never given by the lie of the land. It is the account's
 * own reading of a `wins` need with no cause but `noGround` (`supplyAccount.js :: causesFor`), asked before the house is
 * taken: so a house this refuses would have stood short of its own ground, a breach of law 1.
 *
 * The passes that add a catalogue house (the draw in `assembleInstitutions`, the cascade, the faction boost) ask it AFTER
 * their own draw, beside `landWithholdsHouse`, with the same land: a withheld house has consumed its draw, so no other
 * draw shifts. The tables are read here, under `src/domain/supply/`, and nowhere else in the engine.
 *
 * Pure: no randomness, no clock, no write.
 */
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../data/supplyRecipes.js';
import { catalogIdForName } from '../../data/institutionalCatalog.js';

/** @param {Readonly<Record<string, unknown>>} o @param {string} k */
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/**
 * The house's catalogue id: a roster row's `catalogId`, else its exact name; a custom row has none.
 * @param {{ name?: unknown, catalogId?: unknown, isCustom?: unknown, source?: unknown } | string | null | undefined} house
 * @returns {string | null}
 */
function idOf(house) {
  if (typeof house === 'string') return catalogIdForName(house) || null;
  if (!house || typeof house !== 'object') return null;
  if (house.isCustom === true || house.source === 'custom') return null;
  if (typeof house.catalogId === 'string' && house.catalogId) return house.catalogId;
  return catalogIdForName(String(house.name ?? '')) || null;
}

/**
 * Does this land withhold this deposit house here?
 * @param {{ nearbyResources?: ReadonlyArray<string> | null } | null | undefined} land the place's NATIVE nearby resource
 *   keys in any state (`nativeSemanticResourceKeys`, the list the draw reads); terrain and route are not read
 * @param {{ name?: unknown, catalogId?: unknown, isCustom?: unknown, source?: unknown } | string | null | undefined} house
 *   a roster or catalogue row, or a catalogue name
 * @returns {boolean}
 */
export function depositWithholdsHouse(land, house) {
  if (!land) return false;
  const id = idOf(house);
  if (!id || !own(SUPPLY_RECIPES, id)) return false;
  const recipe = /** @type {{ deposit?: boolean, wins?: ReadonlyArray<string> }} */ (SUPPLY_RECIPES[/** @type {keyof typeof SUPPLY_RECIPES} */ (id)]);
  if (recipe.deposit !== true) return false;
  const wins = recipe.wins || [];
  const near = (Array.isArray(land.nearbyResources) ? land.nearbyResources : []).map(String);
  if (near.some((key) => wins.includes(key))) return false;
  return !near.some((key) => own(SUPPLY_GROUNDS, key)
    && /** @type {{ standsInFor: ReadonlyArray<string> }} */ (SUPPLY_GROUNDS[/** @type {keyof typeof SUPPLY_GROUNDS} */ (key)]).standsInFor.some((w) => wins.includes(w)));
}
