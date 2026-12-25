/**
 * domain/display/incomeSoldAway.js: AN INCOME THAT SAYS A GOOD IS SOLD AWAY ASKS THE EXPORTS (ROUND 2, wealth; new words, vetoable by the owner).
 *
 * "Weavers and fullers here turn it into cloth that sells across the region." stood on the roster alone, beside a street where none of the cloth was
 * going anywhere. Each line below says a good leaves the place, so it is held against the list the Economics page prints as Exports, less what only
 * passes through; where that list names no such good, the line's twin claims the trade at home and no more. One reader, asked by the forge when the
 * record is finished (`generators/economy/incomeLineSiblings.js :: trueIncomeDesc`) and by the page, the printed dossier and the edit kit when they
 * print (`economicsCrisisMarks.js :: incomeDescShown`), so an export taken off later and a town saved before are answered too.
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round2Wealth.test.js
 */
import { canonExports } from '../canonicalAccessors.js';
import { TIMBER_PLAIN_LINE } from './incomeOrdinaryLines.js';

export const GRAIN_SURPLUS_LINE = 'Surplus from local harvest, sold to nearby settlements and passing merchants. How much there is depends on the season.';
export const GRAIN_SOLD_HERE_LINE = 'Grain from local fields, sold here. How much there is depends on the season.';
export const ALCHEMY_TRADE_LINE = 'Reagents, remedies, and healing potions. People come from nearby settlements to buy them.';
export const ALCHEMIST_SUPPLEMENTS_LINE = 'Herbal remedies and a few potions, made and sold by the local alchemist.';
export const REMEDIES_LINE = 'A small trade in remedies and simple preparations, made here.';
export const WOOL_LOCAL_LINE = 'Local flocks give the wool. Weavers and fullers here turn it into cloth that sells across the region.';
export const WOOL_LOCAL_WORKED_LINE = 'Local flocks provide raw wool, and some of it is worked into cloth here.';
export const FISH_EXPORT_LINE = 'Catch landed and sold fresh or preserved. Much of the salt fish goes to other settlements in the region.';
export const FISH_LANDED_LINE = 'Catch landed here and sold fresh or preserved.';
export const QUARRY_LINE = 'Local quarry provides dressed stone to builders nearby, and the income is steady.';
export const QUARRY_OWN_LINE = 'Stone is quarried here for the place\'s own building.';
export const TIMBER_SOLD_HERE_LINE = 'Local forest is cut, and the timber is sold here.';

/** The line that says a good is sold away, how the exports name that good, and what is true where they do not. */
const SOLD_AWAY = new Map(/** @type {ReadonlyArray<readonly [string, { sold: RegExp, else: string }]>} */ ([
  [GRAIN_SURPLUS_LINE, { sold: /\b(?:grain|flour)\b/i, else: GRAIN_SOLD_HERE_LINE }],
  [ALCHEMY_TRADE_LINE, { sold: /\b(?:remed(?:y|ies)|potions?|elixirs?|reagents?|alchemical)\b/i, else: ALCHEMIST_SUPPLEMENTS_LINE }], // the forge writes the line only where an alchemist stands
  [WOOL_LOCAL_LINE, { sold: /\b(?:cloth|textiles?|linen)\b/i, else: WOOL_LOCAL_WORKED_LINE }],
  [FISH_EXPORT_LINE, { sold: /\bsalt(?:ed)? fish\b/i, else: FISH_LANDED_LINE }],
  [QUARRY_LINE, { sold: /\b(?:stone|marble|granite|slate)\b/i, else: QUARRY_OWN_LINE }],
  [TIMBER_PLAIN_LINE, { sold: /\b(?:timber|lumber|planks|firewood|fuel wood)\b/i, else: TIMBER_SOLD_HERE_LINE }],
]));
const PASSES_THROUGH = /\(transit\)/i;
/** The row of a good the maker asked for by name (`economicState.js :: ownGoodLine`). */
const OWN_GOOD = /^Money from the sale of local (.+) to merchants and nearby settlements\.$/;

/**
 * @param {unknown} desc the income's line @param {{ exports: ReadonlyArray<unknown> }} asked the exports
 * @returns {unknown} the line, or its twin where nothing of the good is sold away
 */
export function soldAwayLine(desc, { exports }) {
  if (typeof desc !== 'string') return desc;
  const labels = exports.map((x) => String(typeof x === 'string' ? x : /** @type {{ name?: unknown } | null} */ (x)?.name ?? '')).filter((x) => !PASSES_THROUGH.test(x));
  const own = OWN_GOOD.exec(desc)?.[1];
  if (own) return labels.some((x) => x.toLowerCase().includes(own.toLowerCase())) ? desc : `Money from the sale of local ${own} here.`;
  const row = SOLD_AWAY.get(desc);
  if (!row || labels.some((x) => row.sold.test(x))) return desc;
  return row.else;
}

/** @param {unknown} desc @param {unknown} town the settlement's record @returns {unknown} */
export function soldAwayLineIn(desc, town) {
  const record = /** @type {Parameters<typeof canonExports>[0]} */ (town);
  if (!Array.isArray(/** @type {{ economicState?: { primaryExports?: unknown } } | null} */ (town)?.economicState?.primaryExports)) return desc; // no list held: nothing to ask
  return soldAwayLine(desc, { exports: canonExports(record) });
}
