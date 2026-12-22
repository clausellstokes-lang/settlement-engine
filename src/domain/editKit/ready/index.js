/**
 * domain/editKit/ready/index.js: THE READY TEXTS OF ONE FIELD (QUILLS 2; the owner, 2026-12-22, 08:21 UTC: "you can choose to pick
 * from a pool of both NPCs and text for that section or write it yourself").
 *
 * One door, `readyTexts`: for the text a quill stands beside, up to five others the engine could have forged for THIS settlement.
 * The addresses are the table's (docs/chair/2026-12-21/twenty-fifth/second-pass/QUILL-PARTS.md). The settlement is read and never
 * changed; the same call gives the same five. An address without ready texts, or one the settlement does not hold, answers an empty
 * list and throws nothing.
 *
 * NOTHING LOADED WITH THE SITE MAY IMPORT A KIND'S FILE: each reaches the engine, so each is asked for here, when it is wanted
 * (tests/domain/editKit/readyTextsLate.test.js).
 */

/** @typedef {{ field: Array<string|number>, words: string }} Laid  one field and the words a pick puts in it; '' empties a place of a list */
/** @typedef {{ lay: Laid[], words: string, lead?: string, choice?: Record<string, string|null> }} ReadyText  what a pick lays, the text the page prints, the name it
 *  opens with, if it does, and the change a pick makes in the card itself, where it makes one (townPages/usePairChoice.js) */
/** @typedef {{ settlement: any, houses: any[], address: string, id: string, field: Array<string|number> }} Asked  `houses`: those that stand, a ruined one left out, in `settlement` too */

/** Each kind's address (its own id, if it has one, is what follows) and its file. @type {ReadonlyArray<readonly [string, () => Promise<{ ready: (asked: Asked) => ReadyText[] }>]>} */
const KINDS = Object.freeze([
  ['card:event:', () => import('./event.js')],
  ['card:tension:', () => import('./tension.js')],
  ['part:history.founding', () => import('./founding.js')],
  ['part:history.character', () => import('./character.js')],
  ['part:overview.arrival', () => import('./arrival.js')],
  ['part:overview.origin', () => import('./origin.js')],
  ['part:overview.pressure', () => import('./pressure.js')],
  ['card:faction:', () => import('./power.js')],
  ['card:conflict:', () => import('./quarrel.js')],
  ['card:relationship:', () => import('./tie.js')],
  ['part:power.conflict', () => import('./recentConflict.js')],
  ['part:defense.order', () => import('./safety.js')],
  ['part:defense.guard', () => import('./safety.js')],
  ['item:economicState.safetyProfile.plotHooks:', () => import('./safety.js')],
  ['item:economicState.incomeSources:', () => import('./income.js')],
  ['item:economicState.safetyProfile.crimeTypes:', () => import('./crimePattern.js')],
  ['item:economicViability.plotHooks:', () => import('./outlookHook.js')],
  ['item:powerStructure.factionRelationships:', () => import('./powerTie.js')],
]);

/**
 * Up to five ready texts for the field that holds the writing mark.
 * @param {{ settlement: unknown, address: string, field: Array<string|number>|string, turn?: number, said?: unknown, own?: ReadonlyArray<string> }} asked
 *   `turn` 1, 2 and on: the next five; `said`: the record with the maker's own words laid in it, whose words are offered nowhere either;
 *   `own`: the maker's words on this very part, which are, so that the one in use stands among the others
 * @returns {Promise<{ texts: ReadyText[], more: boolean }>} `more`: whether a next five holds any
 */
export async function readyTexts({ settlement, address, field, turn = 0, said = null, own = [] }) {
  const kind = typeof address === 'string' && settlement && typeof settlement === 'object'
    ? KINDS.find(([at]) => (at.endsWith(':') ? address.startsWith(at) && address.length > at.length : address === at)) : null;
  if (!kind) return { texts: [], more: false };
  const [{ ready }, { handfulOf, housesOf }] = await Promise.all([kind[1](), import('./handful.js')]);
  const houses = housesOf(settlement);
  const asked = { settlement: { .../** @type {any} */ (settlement), institutions: houses }, houses, address, id: address.slice(kind[0].length), field: Array.isArray(field) ? field : [field] };
  return handfulOf({ ...asked, said, own }, ready(asked), Number.isInteger(turn) && turn > 0 ? turn : 0);
}
