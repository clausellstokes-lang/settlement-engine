/**
 * domain/display/chainHouses.js — THE HOUSES THAT WORK A CHAIN HERE, as a reader is told them
 * (R2-CODE-B item 1; the cold list REVIEW-W2A-3, MEDIUM #269 #444: "Craft guilds (5-15) · Bowyers &
 * fletchers (guild)" on a metropolis whose roster holds "Craft guilds (100-150+)").
 *
 * An active chain's `processingInstitutions` are the chain definition's PATTERNS that matched the
 * roster (generators/computeActiveChains.js), not the roster's own houses: a pattern names one rung
 * of a ladder, and the join matches the other rungs too. Printed as it stands, a chain card named a
 * rank of a house the town does not hold, with the catalogue's count range. This leaf names each
 * pattern by the seam's house label (institutionDisplayName.js :: institutionHouseLabel: no count
 * range, no catalogue gate), so a pattern and the rank the roster holds of the same house read as
 * the one house they are. Nothing else is re-read: a pattern names what it named before, and a house
 * named twice is named once. `present` is the card's old first-word read, unchanged. Pure: no draw,
 * no write; the record does not move.
 */
import { institutionHouseLabel } from './institutionDisplayNameShown.js'; import { houseNameShownIn } from './churchLinesElsewhere.js'; // row 336: the names here are compared, so the straight mark stays; the card prints the curled one
import { resourceDisplayName } from './resourceDisplayName.js';
import { idOfHouse, sourceStoryOf, ventureMarkText } from '../facts/supplyStory.js';
import { ventureHouseOf } from '../facts/houseInputAtHand.js'; // PDF-CURE AR-14b: the failed venture, as the page reads it
import { SOURCE_GROUNDS } from '../facts/houseKinds.js';
import { resourceShortageImport } from '../resourceSemantics.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

/** A regular-expression literal of a plain string. @param {string} s */
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * THE HOUSES THAT DO A CHAIN'S WORK HERE (R2-CODE-B-SIDE item 3; round three's #506 HIGH "Merchant guilds (3-8) ·
 * Merchant guilds (15-40)" over a roster holding "Merchant guilds (50-100+)", #1370 HIGH, #368, #931, #1157, the
 * increment's "Cartographer's guild" where the roster holds "Cartographer's workshop"). A chain's
 * `processingInstitutions` are the chain TEMPLATE's patterns that matched the roster, and a template name is not a
 * house: printed as it stood, the card named ranks the town lacks ("Adventurers' guild" beside the town's one
 * charter hall) and houses it does not hold ("Annual fair" for its "Major annual fairs"). THE RULING: the card
 * names the houses on the town's live roster that do that work, each by its label (institutionHouseLabel); where the
 * roster holds a house of the same trade under another name, that house is named; where it holds none, no house
 * is named as present. The trade is read as the generator reads it (computeActiveChains.js ::
 * fuzzyProcessorMatch: the pattern's first twelve letters), held to the start of a word, so "Mill" is not read
 * into "Sawmill". A house named twice is named once; every name is a roster house, so `present` is always true.
 * OVERLAP, NAMED FOR THE JOIN: the third leaves lane holds a reader of "which roster houses finish a good" (its
 * finisher rule, on its own branch, not on this tree); this leaf answers the chain card's narrower question from
 * the names alone and copies none of it: the seat that joins the lanes makes them one. Pure: no draw, no write; the record does not move.
 * LEFT-CHAIN L18, THE CHAIR'S RULING BR10 (3) (2026-11-17; the seventeen mines of the census's 720): A CHAIN CARD DOES NOT
 * LIST, AS WORKING A SPENT GROUND, A SOURCE HOUSE THAT THE SUPPLY RULE READS AT WORK ON ANOTHER GROUND. Handed the card's
 * chain and its town (`onCard`), a card whose ground is spent (`resourceDepleted`, the "(depleted)" its From prints) leaves
 * out a source house WHOSE OWN GROUNDS (`houseKinds.js :: SOURCE_GROUNDS`) HOLD THE CARD'S SPENT GROUND and whose story is
 * `local` (`supplyStory.js :: sourceStoryOf`: at work, on another ground of its own: a mine on spent iron beside live coal).
 * BR10 (3) AMENDED BY THE CHAIR (2026-11-17, 19:09 UTC: the narrower reading is the rule): a source house that makes the
 * chain's goods on a ground of its own (a charcoal burner on a spent coal card, a salt works on a spent fishery's card, a
 * quarry on a spent mining card) is true on the card and stays. A source house on its only, spent ground (worked out, or
 * buying in) is listed as before, and so is every house that is no source house. Without `onCard` the reading is the one
 * before. Pure: no draw, no write; the stored `processingInstitutions` do not move.
 * NAMES BUILD 4, unit 2 (CN-4; the chair's N-8 point 4 (a)): each house is named through the door
 * (`institutionDisplayNameShown.js :: institutionHouseLabelShownIn`), handed the card's town, so a town of the five or a
 * blend prints its culture's name where the door's table holds one; without a town, the label as before.
 * @param {ReadonlyArray<unknown>} patterns the chain's `processingInstitutions`
 * @param {ReadonlyArray<unknown>} instNames the settlement's institution names, raw
 * @param {{ chain?: unknown, town?: unknown } | null} [onCard] the card's chain (as the record holds it) and its town
 * @returns {Array<{ name: string, present: boolean }>}
 */
export function chainHousesOf(patterns, instNames, onCard = null) {
  const atWorkElsewhere = workersOfAnotherGround(onCard);
  const abandoned = abandonedVentureOf(onCard); // AR-14b: the town's abandoned venture leaves the card's houses
  const shownIn = /** @type {Parameters<typeof houseNameShownIn>[1]} */ (onCard && onCard.town && typeof onCard.town === 'object' ? onCard.town : null); // the door's record
  let abandonedHere = false;
  const rawNames = (Array.isArray(instNames) ? instNames : []).map((n) => String(n || '')).filter(Boolean);
  /** @type {Array<{ name: string, present: boolean }>} */
  const out = [];
  const seen = new Set();
  for (const pattern of Array.isArray(patterns) ? patterns : []) {
    const p = String(pattern || '').toLowerCase();
    if (!p) continue;
    // THE CHAIR'S RULING (e) (2026-11-13 19:05; W2-C-LEAVES' #195 #196): a house the roster holds ONLY as a road to
    // another place's ("Access to external mill", "Access to parish church") is not worked here; the card names the
    // roster's own row, in the words the page already uses for it. An "Access to …" pattern names that row alone;
    // any other pattern names the roster's own houses of its trade, and the access row only where it is all there is.
    let houses;
    if (p.startsWith('access to')) houses = rawNames.filter((n) => n.toLowerCase() === p);
    else {
      const trade = new RegExp(`(?:^|[\\s'"(-])${escapeRe(p.slice(0, 12))}`, 'i');
      const ofTrade = rawNames.filter((n) => trade.test(n));
      const own = ofTrade.filter((n) => !n.toLowerCase().startsWith('access to'));
      houses = own.length ? own : ofTrade;
    }
    for (const house of houses) {
      if (atWorkElsewhere(house)) continue;
      if (abandoned && house === abandoned.name) { abandonedHere = true; continue; }
      const name = houseNameShownIn(house, shownIn);
      if (seen.has(name)) continue;
      seen.add(name);
      out.push({ name, present: true });
    }
  }
  // AR-14b: a chain left with no house but the abandoned venture names that house with the venture's mark, the page's words
  if (abandonedHere && out.length === 0 && abandoned) out.push({ name: `${houseNameShownIn(abandoned.name, shownIn)} (${abandoned.mark})`, present: true });
  return out;
}

/**
 * PDF-CURE AR-14b (the fifteenth chair's ruling, 2026-12-04; ACCEPT A STOP-16; vetoable by the owner): THE TOWN'S ABANDONED
 * VENTURE, read on a card (`houseInputAtHand.js :: ventureHouseOf`): the house and its mark (`supplyStory.js ::
 * ventureMarkText`); null where the card has no town, the town no venture, or the venture is only FAILING (a failing house
 * still trades, and stays a chain's house). A chain lists every roster house its patterns match (`computeActiveChains`),
 * whatever that house's own input, so an abandoned house stood on a card as a working link; it leaves the card's houses.
 * @param {{ chain?: unknown, town?: unknown } | null | undefined} onCard
 * @returns {{ name: string, mark: string } | null}
 */
function abandonedVentureOf(onCard) {
  const town = onCard && onCard.town && typeof onCard.town === 'object' ? onCard.town : null;
  const v = town ? ventureHouseOf(/** @type {Parameters<typeof ventureHouseOf>[0]} */ (town)) : null;
  const mark = v ? ventureMarkText(v) : null;
  return v && mark && mark === ventureMarkText(/** @type {Parameters<typeof ventureMarkText>[0]} */ ({ ...v, venture: 'abandoned' })) ? { name: String(v.name), mark } : null;
}

/**
 * AR-14b: whether a chain's only houses here are the town's abandoned venture (the card then prints no state, no outputs and
 * no export: `chainStateShown.js :: chainAsShown`). False where the venture is not on the card or another house works it.
 * @param {unknown} chain one of `economicState.activeChains` @param {unknown} town the settlement record
 * @returns {boolean}
 */
export function chainRunsOnlyThroughAbandoned(chain, town) {
  const abandoned = abandonedVentureOf({ town });
  if (!abandoned || !chain || typeof chain !== 'object') return false;
  const names = (Array.isArray(/** @type {{ institutions?: unknown }} */ (town)?.institutions) ? /** @type {Array<{ name?: unknown }>} */ (/** @type {{ institutions: unknown[] }} */ (town).institutions) : [])
    .map((i) => (i && typeof i === 'object' ? String(i.name ?? '') : '')).filter(Boolean);
  const patterns = /** @type {{ processingInstitutions?: unknown }} */ (chain).processingInstitutions;
  const all = chainHousesOf(Array.isArray(patterns) ? patterns : [], names, null);
  return all.length > 0 && all.every((h) => h.name === institutionHouseLabel(abandoned.name));
}

/**
 * BR10 (3)'s test of one roster house on one card (see `chainHousesOf`): true where the card's ground is spent, the house
 * is a source house of that ground, and the supply rule reads it at work. Without a chain and its town: never.
 * @param {{ chain?: unknown, town?: unknown } | null | undefined} onCard
 * @returns {(house: string) => boolean}
 */
function workersOfAnotherGround(onCard) {
  const chain = /** @type {{ resourceDepleted?: unknown, resourceKey?: unknown } | null} */ (onCard && typeof onCard.chain === 'object' ? onCard.chain : null);
  const town = /** @type {Parameters<typeof liveInstitutions>[0] | null} */ (onCard && onCard.town && typeof onCard.town === 'object' ? onCard.town : null);
  if (!chain || !town || chain.resourceDepleted !== true || typeof chain.resourceKey !== 'string' || !chain.resourceKey) return () => false;
  const ground = chain.resourceKey;
  // the live roster (a ruined or closed house is at work on no ground): the ruin filter's one reading
  const roster = /** @type {Array<{ name?: unknown, catalogId?: unknown }>} */ (liveInstitutions(town));
  return (house) => {
    const inst = roster.find((i) => !!i && typeof i === 'object' && i.name === house);
    if (!inst) return false;
    const id = idOfHouse(inst);
    if (!Object.prototype.hasOwnProperty.call(SOURCE_GROUNDS, id) || !SOURCE_GROUNDS[id].includes(ground)) return false; // a house of that ground (BR10 (3) amended)
    return sourceStoryOf(/** @type {Parameters<typeof sourceStoryOf>[0]} */ (town), inst, resourceShortageImport)?.story === 'local';
  };
}

/**
 * THE GROUND A CHAIN DRAWS ON, as a reader is told it (R2-CODE-B round 3, ruling (d); the first seat's #804:
 * "Hunting grounds" printed as an entrepôt fur chain's "From" in a town the record says has none). A chain
 * carries its resource's own condition (`resourceCondition`, written by the chain model): "absent" says the
 * ground is not here, the goods come in by trade. The card then names no ground for it; the trade it runs on
 * stays where the card already says it (its imports, its entrepôt line). A depleted ground is still the
 * town's and keeps its "(depleted)" (the card's own read). A record older than the condition field reads the
 * input's own flag the same way: no input here, and not depleted. Pure: no draw, no write.
 * COMPOSED WITH COHERENCE-AGREE-6 F1 (R2-CODE-B-7, at the merge of the line 976db5b19): `printed` is what the page's
 * one rename leaf says the chain prints under (chainPrintName.js :: chainPrintName(chain, town)). Where it renamed the
 * source (a toll's "Harbour traffic" on a port), the record's condition belongs to the catalogue's ground it replaced
 * (crossroads_position, `absent` off a crossroads), and the access the rename names is the town's own (the leaf
 * renames only where the town has it): the source is that access. Given nothing printed, or nothing renamed, the
 * ruling above reads the record, unchanged.
 * @param {unknown} chain an active chain, as the record holds it (never one already renamed by the leaf)
 * @param {{ resource?: unknown } | null} [printed] chainPrintName(chain, town) of the same chain
 * @returns {string | null} the resource to print as the chain's source, or null
 */
export function chainSourceOf(chain, printed = null) {
  if (!chain || typeof chain !== 'object') return null;
  const c = /** @type {{ resource?: unknown, resourceCondition?: unknown, resourceInputAvailable?: unknown, resourceDepleted?: unknown, substituteActive?: unknown, resourceInputKey?: unknown, resourceInputCondition?: unknown }} */ (chain);
  const resource = typeof c.resource === 'string' && c.resource ? c.resource : null;
  if (!resource) return null;
  if (printed && printed.resource !== resource) return typeof printed.resource === 'string' && printed.resource ? printed.resource : null;
  if (c.resourceCondition === 'absent') return substituteOf(c);
  if (c.resourceCondition == null && c.resourceInputAvailable === false && !c.resourceDepleted) return null;
  return resource;
}

/**
 * THE SUBSTITUTE A CHAIN RUNS ON (R2-CODE-B-13, the reader's M11; a count falling is not a cure): where the catalogue's
 * ground is absent, the chain model may run the chain on another input the town HAS (`substituteActive`, with
 * `resourceInputKey` the input and `resourceInputCondition` 'available': Livestock & Dairy on alpine pastures,
 * r2r-hamlet-2; fishing on river fisheries, r2r-hamlet-16). That input is the chain's true "From", named in the
 * Resources tab's words (resourceDisplayName). Anything less than an available substitute names nothing, as before.
 * @enforced-by tests/domain/chainSourceSubstitute.test.js
 * @param {{ substituteActive?: unknown, resourceInputKey?: unknown, resourceInputAvailable?: unknown, resourceInputCondition?: unknown }} c
 * @returns {string | null}
 */
function substituteOf(c) {
  if (c.substituteActive !== true || c.resourceInputAvailable !== true || c.resourceInputCondition !== 'available') return null;
  return typeof c.resourceInputKey === 'string' && c.resourceInputKey ? (resourceDisplayName(c.resourceInputKey) || null) : null;
}
