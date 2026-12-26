/**
 * domain/display/historyShown.js: A SETTLEMENT'S HISTORY AS ITS PAGES PRINT IT. The words of `history` are written into the
 * record when the settlement is forged and stay there letter for letter; a page and a document print the record this
 * function hands them. It changes, in the copy alone:
 *   1. two events' names that are plural where every line that names an event speaks of one thing ("The Plague Years" is
 *      "The Plague", "The Heresy Trials" "The Heresy Trial"), wherever the history names them. The event keeps the address
 *      its old name gave it (`eventIdFor`), so what the maker hid stays hidden and a link still lands;
 *   2. a past event told as if it went on today, told as past;
 *   3. a tension of today told as past (it took the sentence of its own event on the line of years), told in its kind's
 *      own words for the present (`byMemory.unanchored`), the names of the old sentence kept in their places;
 *   4. the British spelling of the few lines that hold another, and a small number of seasons in words;
 *   5. the sides of a tension as a place of this size has them (`tensionSidesHere.js`), and the founding's line on the crisis
 *      by what stands here (`crisisLinesHere.js`);
 *   6. a line that another line of the same history denies, in the words both bear (`historyBesideItself.js`);
 *   7. a lasting effect that claims an office, a court, a law or a second congregation of today, asked of the record (`standsToday.js`),
 *      and an event whose sentence told another moment than its name and its years (`data/historySaidOfToday.js`);
 *   8. a harbour, a river, a wood or a mountain trade that the land of today denies (`historyOnTheLand.js`).
 * A line the maker edited is never touched. The record handed back is the same object where nothing moves; memoised.
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/historyShown.test.js
 */
import { HISTORICAL_EVENTS_DATA, ownEventWords } from '../../data/historyData.js';
import { HISTORY_DESC_VARIANTS, SMALL_PLACE_CRIME_WAVE } from '../../data/historyDescVariants.js';
import { historyDescsBefore } from '../../data/historyDescBefore.js';
import { eventIdFor } from '../dossier/entityLinks.js';
import { characterBeside, effectBeside, eventAtItsMoment, eventHookBeside, eventLineBeside, legacyNoteBeside, occupiersBeside, officerBeside, trialBeside } from './historyBesideItself.js'; import { standsToday } from './standsToday.js';
import { placeLineShown } from './churchLinesElsewhere.js';
import { historyLineToday } from './historySiblingsShown.js';
import { founderBeside, originBeside } from './foundingBesideItself.js';
import { dangerBeside, sidesBeside, tensionHookBeside } from './tensionOfToday.js';
import { effectOfToday } from './effectsOfToday.js';
import { stressTypesOf } from '../people/stressPowerFaces.js';
import { effectHere, sidesHere } from './tensionSidesHere.js'; import { crisisLineHere } from './crisisLinesHere.js';
import { isEdited } from '../userEdits.js'; import { isMakersWords } from './makersWords.js'; import { asThePoolsSpell } from './poolSpelling.js';
import { madeFrom } from './storedRecord.js';
import { eventOnTheLand, reasonOnTheLand, trialOnTheLand } from './historyOnTheLand.js';

/** @typedef {Record<string, unknown>} Row */
/** @typedef {{ templateType?: unknown, description?: unknown }} EventRow */

/** The two plural names, and the name each prints by. @type {Readonly<Record<string, string>>} */
export const EVENT_NAMES_SHOWN = Object.freeze({ 'The Plague Years': 'The Plague', 'The Heresy Trials': 'The Heresy Trial' });
const NAMES_RE = /(\band (?:the )?)?(?:\b(Plague) Years\b|\b(Heresy Trial)s\b)( are\b)?/g; // with the verb the plural name took (facts/shapingEvent.js :: isOrAre): it follows the name to one thing where the event stands alone as the subject, never after "and"

/** The forged lines in another spelling, each by enough of its words to be that line and no other. */
/** @type {ReadonlyArray<readonly [RegExp, string]>} */
const SPELLINGS = Object.freeze([
  [/\brivals maneuvered quietly\b/g, 'rivals manoeuvred quietly'],
  [/\bis still closed off and warded\b/g, 'is still closed off'], // SLIPS (145): nobody here can keep a ward; the line's own words today
  [/\bcommon laborers\b/g, 'common labourers'],
  [/\blegal maneuvering\b/g, 'legal manoeuvring'],
  [/\brest stop for traveling\b/g, 'rest stop for travelling'],
  [/\bwaystation for travelers\b/g, 'waystation for travellers'],
  [/\bagricultural market center\b/g, 'agricultural market centre'],
  [/\bthe neighboring kingdom\b/g, 'the neighbouring kingdom'],
  [/\bto audit officials afterward\b/g, 'to audit officials afterwards'],
  [/\ba great trade house that outgrew every other settlement in the region\b/g, 'a great trade house that outgrew every rival in the region'], // round 3: a house outgrows no settlement
  [/\broyal decree, and a century of money forced into the place\b/g, "royal decree, with the crown's money behind it"], // round 3: no place is founded by a century
  [/\barmed negotiation\b/g, 'armed coercion'], // R2 PERSONS, class 1: the tension of today called it so already
]);

const SMALL_NUMBERS = Object.freeze(['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']);

/** @param {string} line @returns {string} the line spelled as the site spells, an event by its one name */
function spelled(line) {
  let out = line.replace(NAMES_RE, (_, and, plague, trial, are) => `${and || ''}${plague || trial}${are ? (and ? are : ' is') : ''}`);
  for (const [from, to] of SPELLINGS) out = out.replace(from, to);
  return out.replace(/\b(for|lingered) ([1-9]) seasons\b/gi, (_, lead, n) => `${lead} ${SMALL_NUMBERS[Number(n)]} season${n === '1' ? '' : 's'}`);
}

/** The past events' sentences that stand in the present, each told as past. @type {Readonly<Record<string, string>>} */
export const EVENT_TOLD_AS_PAST = Object.freeze({
  'The merchants are getting richer and the labourers are not, and the labourers have noticed':
    'The merchants were getting richer and the labourers were not, and the labourers had noticed',
  'Rich and poor have grown further apart here, and the poor resent it':
    'Rich and poor grew further apart here, and the poor resented it',
  'Common labourers are bitter that the merchants prosper while they fall behind':
    'Common labourers were bitter that the merchants prospered while they fell behind',
  'The young want to change how things are done, and the old will not let them':
    'The young wanted to change how things were done, and the old would not let them',
  'Old and young are quarrelling openly about how things should be done':
    'Old and young quarrelled openly about how things should be done',
  'The old want things left as they are, the young want changes, and neither side will listen':
    'The old wanted things left as they were, the young wanted changes, and neither side would listen',
  'Powerful people are resisting an inquiry into officials whose corruption has come to light':
    'Powerful people resisted an inquiry into officials whose corruption had come to light',
  'There is proof that officials took bribes, and the ones named are blocking any inquiry':
    'There was proof that officials had taken bribes, and the ones named were blocking any inquiry',
  'Corruption among officials has been exposed, but those in power are stifling the investigation':
    'Corruption among officials had been exposed, but those in power were stifling the investigation',
  'One side claims land here under an old charter, the other side lives on it, and both have a case':
    'One side claimed land here under an old charter, the other side lived on it, and both had a case',
  'An old charter grants land to one party that another now holds, and neither claim is easily dismissed':
    'An old charter granted land to one party that another then held, and neither claim was easily dismissed',
  'The people who hold the land now are not the ones a forgotten charter names, and each side has some law to point to':
    'The people who held the land then were not the ones a forgotten charter named, and each side had some law to point to',
  'Newcomers have come faster than they can be housed or given work, and the old families and the new now compete for the same jobs':
    'Newcomers had come faster than they could be housed or given work, and the old families and the new competed for the same jobs',
  'Season after season families have moved away, and the houses, fields and posts they left are hard to fill':
    'Season after season families had moved away, and the houses, fields and posts they left were hard to fill',
  'The last strong leader died or left, and nobody has yet managed to take their place':
    'The last strong leader had died or left, and nobody had yet managed to take their place',
});

/**
 * Those sentences as they stood before the wording pass of 2026-12-25, each with the key above that says it now: a settlement saved before
 * holds the old one. For the lookup alone; what is printed is always the table's. @type {Readonly<Record<string, string>>}
 */
export const EVENT_SAID_BEFORE = Object.freeze({
  "A widening gulf between the well-off and the working poor breeds lasting resentment":
    "Rich and poor have grown further apart here, and the poor resent it",
  "The merchant class prospers while common labourers fall behind, and the bitterness spreads":
    "Common labourers are bitter that the merchants prosper while they fall behind",
  "Established custom and new thinking pull the generations into open conflict":
    "Old and young are quarrelling openly about how things should be done",
  "The old defend tradition while the young press for change, and the two will not meet":
    "The old want things left as they are, the young want changes, and neither side will listen",
  "Evidence of official corruption has surfaced but powerful figures resist investigation":
    "Powerful people are resisting an inquiry into officials whose corruption has come to light",
  "Proof of official graft has come to light, and the implicated are blocking any inquiry":
    "There is proof that officials took bribes, and the ones named are blocking any inquiry",
  "A land claim from an old charter contradicts current occupation, with both sides legally plausible":
    "One side claims land here under an old charter, the other side lives on it, and both have a case",
  "A forgotten charter and the present occupation contradict each other, each side with law on its side":
    "The people who hold the land now are not the ones a forgotten charter names, and each side has some law to point to",
  "The last strong leader died or left, and no one has yet consolidated their position":
    "The last strong leader died or left, and nobody has yet managed to take their place",
});

/** The one kind whose own words for the present say "recently", which an old event makes untrue. */
export const FRICTION_TODAY = 'Newcomers and long-settled residents dislike each other, though it has not come to blows';

/**
 * A kind's past sentences as matchers, with its words for the present; null for a kind whose own sentence is told in the
 * present already. @typedef {{ live: string, past: ReadonlyArray<{ re: RegExp, slots: string[] }> }} Kind
 */
/** @type {Map<string, Kind | null>} */
const KINDS = new Map();

/** @param {string} type @returns {Kind | null} */
function kindOf(type) {
  const held = KINDS.get(type);
  if (held !== undefined) return held;
  const template = /** @type {{ description: string, byMemory?: { unanchored?: { description?: string } } } | undefined} */ (
    HISTORICAL_EVENTS_DATA.find((e) => e.type === type));
  const live = type === 'population_friction' ? FRICTION_TODAY : template?.byMemory?.unanchored?.description;
  const variants = /** @type {Readonly<Record<string, readonly string[]>>} */ (HISTORY_DESC_VARIANTS)[type] || [];
  const kind = template && live ? { live, past: [template.description, ...variants, ...(type === 'crime_wave' ? [SMALL_PLACE_CRIME_WAVE] : []), ...historyDescsBefore(type)].map((line) => {
    /** @type {string[]} */
    const slots = [];
    const source = line.split(/(\{\w+\})/).map((part) => {
      if (/^\{\w+\}$/.test(part)) { slots.push(part); return '(.+?)'; }
      return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\btown\b/g, '(?:thorp|hamlet|village|town|city|metropolis)'); // a stored line speaks the place's own size
    }).join('');
    return { re: new RegExp(`^${source}$`), slots };
  }) } : null;
  KINDS.set(type, kind);
  return kind;
}

/**
 * @param {Row} tension @param {unknown} timeline the past events: what the tension's own event was over, and by what means, is told of both alike
 * @returns {string} the tension's sentence, in the present
 */
function toldToday(tension, timeline) {
  const line = String(tension.description);
  const kind = kindOf(String(tension.type || ''));
  for (const { re, slots } of kind?.past || []) {
    const m = re.exec(line) || re.exec(spelled(line)) || re.exec(asThePoolsSpell(spelled(line))); // a settlement born before 2026-12-22 holds two lines in the other spelling
    if (!m) continue;
    const own = ownEventWords(String(tension.type || ''), /** @type {EventRow[]} */ (timeline));
    const said = slots.reduce((out, slot, i) => out.replace(slot, () => own[slot] ?? m[i + 1]), kind?.live || '');
    return /\{\w+\}/.test(said) ? line : said; // a name the old sentence does not hold: the line stays as it stands
  }
  return line;
}

/**
 * A row with its strings changed by `turn`, a line the maker edited left alone; the same row where none moves.
 * @template T @param {T} row @param {(line: string, key: string) => string} turn @param {(key: string) => boolean} edited @returns {T}
 */
function turned(row, turn, edited) {
  if (!row || typeof row !== 'object') return row;
  /** @type {Row | null} */
  let out = null;
  for (const [key, value] of Object.entries(/** @type {Row} */ (row))) {
    if (key === 'plotHooks' || key === '_userEdits' || edited(key)) continue;
    const next = typeof value === 'string' ? turn(value, key)
      : Array.isArray(value) && value.some((v) => typeof v === 'string' && turn(v, key) !== v)
        ? value.map((v) => (typeof v === 'string' ? turn(v, key) : v)) : value;
    if (next !== value) (out ??= { .../** @type {Row} */ (row) })[key] = next;
  }
  return /** @type {T} */ (out || row);
}

/** @param {unknown} rows @param {(row: Row) => Row} each @returns {unknown} the same list where no row moves */
function mapped(rows, each) {
  if (!Array.isArray(rows)) return rows;
  const out = rows.map((row) => (row && typeof row === 'object' ? each(row) : row));
  return out.some((row, i) => row !== rows[i]) ? out : rows;
}

/** An event keeps the address its stored name gave it. @param {Row} event @param {Row} h its history @param {unknown} s the settlement @returns {Row} */
function eventShown(event, h, s) {
  const row = turned(event, (line, key) => {
    if (isMakersWords(s, line)) return line;
    const said = key === 'lastingEffects' || key === 'description' ? eventOnTheLand(spelled(historyLineToday(line, s)), s) : spelled(line); // round 3: the land of today bears it
    if (key === 'lastingEffects') return effectHere(effectOfToday(effectBeside(said, event, standsToday(s)), s), s); // the place asks first whether the thing stands, then the wealth whether it is still kept up
    return key === 'description' ? occupiersBeside(eventAtItsMoment(eventLineBeside(EVENT_TOLD_AS_PAST[EVENT_SAID_BEFORE[said] || said] || said, event, h), event, standsToday(s)), stressTypesOf(s).has('occupied')) : said;
  }, (key) => isEdited(/** @type {never} */ (event), key));
  return row.name === event.name ? row : { ...row, id: eventIdFor(/** @type {never} */ (event)) };
}

/**
 * An event that is not in the record yet (one the editing page offers), told as the pages would print it here; its name stays the writer's.
 * @template {object} T @param {T} event @param {unknown} settlement @returns {T}
 */
export function eventAsPrinted(event, settlement) {
  const row = /** @type {Row} */ (event);
  const shown = eventShown(row, /** @type {Row} */ (/** @type {{ history?: unknown } | null} */ (settlement)?.history || {}), settlement);
  const plotHooks = Array.isArray(row.plotHooks) ? row.plotHooks.map((hook) => (typeof hook === 'string' ? eventHookBeside(hook, row) : hook)) : row.plotHooks;
  return /** @type {T} */ (/** @type {unknown} */ ({ ...row, description: shown.description, lastingEffects: shown.lastingEffects, plotHooks }));
}

/** The sides, each as the place bears it (`data/placeLines.js`). @param {unknown} sides @param {unknown} s the settlement @returns {unknown} */
function sidesInThePlace(sides, s) {
  if (!Array.isArray(sides)) return sides;
  const out = sides.map((side) => (typeof side === 'string' ? placeLineShown(side, /** @type {never} */ (s)) : side));
  return out.some((side, i) => side !== sides[i]) ? out : sides;
}

/** A tension with its sides and its hooks as they stand today; the same row where none moves. @param {Row} row @param {Row} h its history @param {unknown} s the settlement @returns {Row} */
function ofToday(row, h, s) {
  /** @param {unknown} was @param {unknown} is */
  const moved = (was, is) => Array.isArray(was) && Array.isArray(is) && is.some((x, i) => x !== was[i]);
  const factions = isEdited(/** @type {never} */ (row), 'factions') || (Array.isArray(row.factions) && row.factions.some((side) => isMakersWords(s, side))) ? row.factions : sidesInThePlace(sidesHere(sidesBeside(row.factions, row, h), row, s), s);
  const plotHooks = Array.isArray(row.plotHooks) ? row.plotHooks.map((hook) => (typeof hook === 'string' && !isMakersWords(s, hook) ? officerBeside(tensionHookBeside(hook, row, h), stressTypesOf(s).has('occupied')) : hook)) : row.plotHooks;
  if (!moved(row.factions, factions) && !moved(row.plotHooks, plotHooks)) return row;
  return { ...row, ...(moved(row.factions, factions) ? { factions } : {}), ...(moved(row.plotHooks, plotHooks) ? { plotHooks } : {}) };
}

/** The lines under "Settlement origin", beside the founding; null where none moves. @param {unknown} s the settlement @param {Row | null | undefined} founding @returns {{ settlementReason: unknown } | null} */
function originShown(s, founding) {
  const lines = /** @type {{ settlementReason?: unknown }} */ (s).settlementReason;
  if (!lines || isEdited(/** @type {never} */ (s), 'settlementReason')) return null;
  const crises = stressTypesOf(s);
  const shown = (/** @type {unknown} */ line) => (typeof line === 'string' && !isMakersWords(s, line) ? originBeside(line, founding, crises) : line);
  const next = Array.isArray(lines) ? lines.map(shown) : shown(lines);
  return Array.isArray(next) ? (next.some((line, i) => line !== /** @type {unknown[]} */ (lines)[i]) ? { settlementReason: next } : null) : next !== lines ? { settlementReason: next } : null;
}

/** @type {WeakMap<object, unknown>} */
const MEMO = new WeakMap();

/**
 * @template T @param {T} settlement the record a page or a document prints from @returns {T}
 */
export function withHistoryShown(settlement) {
  const s = /** @type {{ history?: Row | null } | null | undefined} */ (settlement);
  const h = s?.history;
  if (!s || !h || typeof h !== 'object') return settlement;
  const held = MEMO.get(s);
  if (held) return /** @type {T} */ (held);
  const mine = (/** @type {string} */ path) => isEdited(/** @type {never} */ (s), `history.${path}`);
  const own = turned(h, (line, key) => (key === 'historicalCharacter' && !isMakersWords(s, line) ? characterBeside(spelled(line), h, standsToday(s)) : spelled(line)), mine);
  const each = (/** @type {Row} */ event) => eventShown(event, h, s);
  const history = {
    ...own,
    ...('founding' in h ? { founding: turned(h.founding, (line, key) => (isMakersWords(s, line) ? line : key === 'initialChallenge' ? trialOnTheLand(trialBeside(spelled(line), /** @type {Row} */ (h.founding)), s) : key === 'reason' ? reasonOnTheLand(spelled(line), s) : key === 'foundedBy' ? founderBeside(spelled(line), /** @type {Row} */ (h.founding))
      : key === 'stressNote' ? crisisLineHere(spelled(line), s) : spelled(line)), (key) => mine(`founding.${key}`)) } : {}),
    ...('historicalEvents' in h ? { historicalEvents: mapped(h.historicalEvents, each) } : {}),
    ...('eventsTimeline' in h ? { eventsTimeline: mapped(h.eventsTimeline, each) } : {}),
    ...('legacyAnnotations' in h ? { legacyAnnotations: mapped(h.legacyAnnotations, (row) => turned(row, (line, key) => (key === 'annotation' ? legacyNoteBeside(spelled(line), row, standsToday(s)) : spelled(line)), () => false)) } : {}),
    ...('currentTensions' in h ? { currentTensions: mapped(h.currentTensions, (row) => ofToday(turned(row, (line, key) => (isMakersWords(s, line) ? line :
      key === 'description' ? eventOnTheLand(placeLineShown(dangerBeside(eventLineBeside(spelled(toldToday(row, h.historicalEvents)), {}, h), s), s), s) : key === 'lastingEffects' ? effectBeside(spelled(line), {}, standsToday(s)) : key === 'type' ? line : spelled(line)), (key) => isEdited(/** @type {never} */ (row), key)), h, s)) } : {}),
  };
  const told = Object.keys(history).some((key) => /** @type {Row} */ (history)[key] !== h[key]);
  const origin = originShown(s, /** @type {Row | null | undefined} */ (h.founding));
  const moved = told || Boolean(origin);
  const out = moved ? madeFrom(/** @type {T} */ (/** @type {unknown} */ ({ ...s, ...(told ? { history } : {}), ...origin })), s) : settlement;
  MEMO.set(s, out);
  if (moved) MEMO.set(/** @type {object} */ (/** @type {unknown} */ (out)), out);
  return out;
}
