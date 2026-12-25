/**
 * domain/supply/broughtIn.js: WHICH WARE THE LIST OF IMPORTS NAMES FOR ANOTHER. A settlement's account of goods knows that a ware comes from
 * outside; its list of imports is short, and often names the ware it is made of, or neither. A page that says "from outside" of a ware asks here
 * first, so that it never names a good its own list of imports doesn't have.
 *
 *   wareBroughtIn(settlement, ware)   the ware itself where an import brings it, else the ware it is made of that one brings, else null
 *   rawGoodsWonHereToo(imports, local)   the imports of a raw good that stands among what is produced here too
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/slipsEconomyWords.test.js
 */
import { GOODS_TABLE } from '../../data/goodsTable.js';
import { waresBroughtBy } from './goodsTownInputs.js';

/** How many steps of the making are followed: bread, flour, grain. */
const STEPS = 3;

/** The wares each list of imports brings, read once. @type {WeakMap<object, ReadonlySet<string>>} */
const BROUGHT = new WeakMap();

/** @param {unknown} settlement @returns {ReadonlySet<string>} */
function waresBrought(settlement) {
  const imports = /** @type {{ economicState?: { primaryImports?: unknown } | null } | null | undefined} */ (settlement)?.economicState?.primaryImports;
  if (!Array.isArray(imports)) return new Set();
  const known = BROUGHT.get(imports);
  if (known) return known;
  const wares = new Set(imports.flatMap((line) => (typeof line === 'string' ? waresBroughtBy(line) : [])));
  BROUGHT.set(imports, wares);
  return wares;
}

/**
 * @param {unknown} settlement @param {unknown} ware a ware of the account @returns {string | null}
 */
export function wareBroughtIn(settlement, ware) {
  const brought = waresBrought(settlement);
  const seek = (/** @type {string} */ w, /** @type {number} */ steps) => {
    if (brought.has(w)) return w;
    const from = steps > 0 && Object.hasOwn(GOODS_TABLE, w) ? GOODS_TABLE[w].of?.[0]?.any ?? [] : [];
    for (const one of from) { const found = /** @type {string | null} */ (seek(one, steps - 1)); if (found) return found; }
    return null;
  };
  return typeof ware === 'string' ? seek(ware, STEPS) : null;
}

/**
 * The imports of a raw good that the settlement also wins from its own ground: the ground gives some, and too little.
 * @param {ReadonlyArray<string>} imports the lines a page prints @param {ReadonlyArray<string>} local what it prints as produced here @returns {string[]}
 */
export function rawGoodsWonHereToo(imports, local) {
  const raw = (/** @type {string} */ line) => waresBroughtBy(line).filter((ware) => Object.hasOwn(GOODS_TABLE, ware) && !GOODS_TABLE[ware].of);
  const own = new Set(local.flatMap(raw));
  return imports.filter((line) => { const wares = raw(line); return wares.length > 0 && wares.some((ware) => own.has(ware)); });
}
