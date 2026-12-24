/**
 * domain/seat/whyThisGovernment.js: THE LINE THAT SAYS WHY (the governments, TWO 9; ruling R-13).
 *
 * `powerStructure.seat.why` holds keys: `seat`, how the holder came to hold it, and `way`, at most two reasons that
 * moved the one roll. `whyLineOf` lays the words (`data/governmentWhyLines.js`) on the record AS IT NOW STANDS:
 *   - no line for a seat with no stored `why`: a folded old place, and a seat or a government that has changed since;
 *   - a reason the record no longer bears out is not said (the academy was taken out, the event is not printed, the
 *     printed shares deny it); with none left the line is the seat's reason alone;
 *   - where no reason stands beside the way, the way alone is not said: the page's line above says how this government rules;
 *   - it never quotes the government's name, so a renamed government keeps its line.
 *
 * ANOTHER READER'S LINE is worked out on the reader's own record: hand in the served record (the reader's face laid,
 * hidden houses and rows gone). A house or a row that is not in it is never named. Handed a record whose seat still
 * shows a criminal power, the reader's line is empty: that record was not faced.
 *
 * Pure. No roll, no clock.
 */
import {
  CRISIS_WHY_LINES, FAVOURITE_WAY, LONG_AGO_YEARS, REASON_LINES, REASON_SPEAKS_FOR, SEAT_WHY_LINES, SEAT_WHY_NOBODY_STRONGER,
  WAY_WHY_COMMON, WAY_WHY_LINES,
} from '../../data/governmentWhyLines.js';
import { basePowerWordsOf } from '../../data/basePowerNames.js';
import { powerNameWithArticle, powerVerb } from '../../data/people/powerSentenceName.js';
import { defenseFactsOf } from '../defense/defenseFacts.js';
import { activeCrisisTypes } from '../facts/crisisKind.js';
import { liveInstitutionNames } from '../facts/liveInstitutionNames.js';
import { hasInstitution } from '../facts/institutions.js'; import { waterOf } from '../facts/water.js';
import { prosperityLabelOf } from '../prosperityRank.js';
import { KIND_OF_POWER } from '../../data/governmentGrid.js';
import { eventOfReason } from './pastReasons.js';
import { oldOrderOf, whyOnTheList } from './seatContest.js';
import { MAKEUP_BOUNDS } from './wayOfRuling.js'; // the rule's own bounds, so that the reason a page gives never drifts from it

/** A reason is named only where it added at least this much to the odds of the way that was drawn. */
export const LEAST_WORTH = 0.02;
/** At most this many reasons are named. */
export const MOST_REASONS = 2;

/** @typedef {{ key: string, years?: number }} WayReason */
/** @typedef {{ faction?: string, name?: string, power?: number, isGoverning?: boolean, of?: string }} PowerRow */

/**
 * THE REASONS WORTH NAMING. The odds are asked again without each leaning; what it added to the way that was drawn is its
 * worth. Only a leaning that speaks for that way, and only from two points up; the best two, the stronger first.
 * @param {object} roll
 * @param {string} roll.way the way that was drawn
 * @param {ReadonlyArray<WayReason>} roll.holding every leaning that held
 * @param {(holding: ReadonlyArray<WayReason>) => number} roll.oddsOfTheWay the odds (0 to 1) of that way under those leanings
 * @returns {WayReason[]}
 */
export function reasonsWorthNaming({ way, holding, oddsOfTheWay }) {
  if (way === 'steward') return [];
  const whole = oddsOfTheWay(holding);
  return holding
    .filter((r) => REASON_SPEAKS_FOR[r.key]?.includes(way))
    .map((r) => ({ r, worth: whole - oddsOfTheWay(holding.filter((o) => o !== r)) }))
    .filter(({ worth }) => worth >= LEAST_WORTH - 1e-9)
    .sort((a, b) => b.worth - a.worth || (a.r.key < b.r.key ? -1 : 1))
    .slice(0, MOST_REASONS)
    .map(({ r }) => (typeof r.years === 'number' ? { key: r.key, years: r.years } : { key: r.key }));
}

const SMALL = Object.freeze(['thorp', 'hamlet', 'village']);
/** @param {any} s @returns {string} */
const tierOf = (s) => String(s?.tier ?? s?.config?.tier ?? '');
/** @param {any} s @returns {string} */
const placeWord = (s) => ([...SMALL, 'town', 'city', 'metropolis'].includes(tierOf(s)) ? tierOf(s) : 'place');

/** The key of the way's words: the seat's kind, and the Elders or the Officials where no other power holds it. @param {any} s @param {string} kind */
function wordsKeyOf(s, kind) {
  if (Object.hasOwn(WAY_WHY_LINES, kind)) return kind;
  return SMALL.includes(tierOf(s)) ? 'folkSmall' : 'folkLarge';
}

/**
 * The powers and their printed shares: the seat's own (the crisis's part aside), and the others, strongest first.
 * Blocs and movements lean on a power and are not counted. `held` is the stored seat itself, read here and handed on.
 * @param {any} s @returns {{ held: any, seat: { name: string, share: number }|null, others: Array<{ name: string, share: number }> }}
 */
function sharesOf(s) {
  const rows = /** @type {PowerRow[]} */ (Array.isArray(s?.powerStructure?.factions) ? s.powerStructure.factions : []);
  const nameOf = (/** @type {PowerRow} */ r) => String(r.faction ?? r.name ?? '').trim();
  const row = rows.find((r) => r?.isGoverning);
  const held = s?.powerStructure?.seat;
  const part = Number(held?.crisis?.part) || 0;
  return {
    held,
    seat: row && nameOf(row) ? { name: nameOf(row), share: (Number(row.power) || 0) * (1 - part) } : null,
    others: rows.filter((r) => r && !r.isGoverning && !r.of && nameOf(r))
      .map((r) => ({ name: nameOf(r), share: Number(r.power) || 0 }))
      .sort((a, b) => b.share - a.share || (a.name < b.name ? -1 : 1)),
  };
}

/** The mages' houses the roll reads, by the catalogue's own names: the great ones, and the one that stands alone. */
const GREAT_HOUSES = Object.freeze(['Academy of magic', "Mages' district"]);
const LONE_HOUSES = Object.freeze(["Wizard's tower", 'Hedge wizard']);

/** Does the record as it stands bear this reason out? @param {any} s @param {WayReason} reason @returns {boolean} */
export function reasonHolds(s, reason) {
  const { seat, others } = sharesOf(s);
  const next = others[0]?.share ?? 0;
  const houses = () => liveInstitutionNames(s);
  const house = (/** @type {RegExp} */ re) => houses().some((/** @type {string} */ n) => re.test(n));
  const stands = (/** @type {ReadonlyArray<string>} */ names) => houses().some((/** @type {string} */ n) => names.includes(n));
  switch (reason?.key) {
    case 'far_ahead': return !!seat && others.length > 0 && next <= seat.share * MAKEUP_BOUNDS.farAhead;
    case 'near_equal': return !!seat && others.length > 0 && next >= seat.share * MAKEUP_BOUNDS.nearEqual;
    case 'many_small': return !!seat && others.length >= 4 && next > seat.share * MAKEUP_BOUNDS.farAhead && Math.max(seat.share, next) <= MAKEUP_BOUNDS.manySmall * 100;
    case 'walls': return Boolean(defenseFactsOf(s).hasWalls) || house(/\bcitadel\b/i);
    case 'garrison': return Boolean(defenseFactsOf(s).hasGarrison);
    case 'monsters': return s?.config?.monsterThreat === 'plagued' || raided(s);
    case 'port': return waterOf(s).navigable && (hasInstitution(s, 'docks') || house(/\bshipyard|\bnavy\b/i));
    case 'crossroads': return s?.config?.tradeRouteAccess === 'crossroads';
    case 'wealth': return ['Prosperous', 'Wealthy'].includes(prosperityLabelOf(s?.economicState?.prosperity));
    case 'academy': return stands(GREAT_HOUSES);
    case 'lone_tower': return stands(LONE_HOUSES) && !stands([...GREAT_HOUSES, "Mages' guild"]);
    default: return eventOfReason(s?.history?.historicalEvents, reason) !== null;
  }
}

/** @param {any} s @returns {boolean} */
const raided = (s) => activeCrisisTypes(s).includes('monster_pressure');
/** A siege stands. @param {any} s @returns {boolean} */
const besieged = (s) => activeCrisisTypes(s).includes('under_siege');

/** The keys that say nobody is stronger: none of them stands where the printed shares show a stronger power. */
const NOBODY_STRONGER_KEYS = Object.freeze(['alone', 'strongest', 'none_stronger', 'old_order']);
/**
 * THE SEAT'S KEY, READ AGAIN FROM THE LAST SHARES: where they show a stronger power and the key says there is none, the
 * holder rules by the place's trust (`good_name`, while the band of its rulers' standing speaks for them) or by use
 * (`old_order_over`). Every other key stays, and a record that stores none gets none.
 * @template {string|null|undefined} K @param {any} s @param {K} key @returns {K|'good_name'|'old_order_over'}
 */
export function seatKeyOnTheShares(s, key) {
  if (!key || !NOBODY_STRONGER_KEYS.includes(key)) return key;
  const { seat, others } = sharesOf(s);
  if (!seat || !others[0] || others[0].share <= seat.share) return key;
  return Number(s?.powerStructure?.publicLegitimacy?.govMultiplier) > 1 ? 'good_name' : 'old_order_over';
}

/**
 * `why` with every reason struck that the record denies, and the seat's key read again: what the assembly stores once the
 * last share stands. The same object where nothing changes.
 * @template {{ seat: string|null, way: WayReason[] }|null|undefined} W
 * @param {any} settlement @param {W} why @returns {W}
 */
export function whyTheRecordBears(settlement, why) {
  if (!why || !Array.isArray(why.way)) return why;
  const way = why.way.filter((r) => reasonHolds(settlement, r));
  const seat = seatKeyOnTheShares(settlement, why.seat);
  return way.length === why.way.length && seat === why.seat ? why : /** @type {W} */ ({ ...why, seat, way });
}

/** @param {string} line @param {Record<string, string>} words @returns {string} */
const lay = (line, words) => line.replace(/\{(\w+)\}/g, (whole, key) => words[key] ?? whole);
/** @param {string} name */
const rivalWords = (name) => ({ rival: powerNameWithArticle(name), are: powerVerb(name, 'is', 'are') });
/** "still trusts them", but "it" for a power that is a thing and not its people: Religion, Organized Crime. @param {string} name */
const themOf = (name) => (basePowerWordsOf(name)?.article === false ? 'it' : 'them');

/** @param {any} s @param {{ name: string }} seat @param {{ name: string, share: number }[]} others @param {string} key @param {number} seatShare */
function seatSentence(s, seat, others, key, seatShare) {
  const rival = others[0];
  const over = !!rival && rival.share > seatShare;
  // what the figures of the page deny is not said: a tie is no lead, and nobody is "as strong" beside a stronger power
  if (over && ['strongest', 'none_stronger', 'old_order'].includes(key)) return '';
  const said = key === 'strongest' && rival?.share === seatShare ? 'none_stronger' : key;
  const line = (over ? undefined : SEAT_WHY_NOBODY_STRONGER[said]) ?? SEAT_WHY_LINES[said];
  if (!line) return '';
  return lay(line, {
    power: powerNameWithArticle(seat.name, true), rules: powerVerb(seat.name, 'rules', 'rule'), them: themOf(seat.name), place: placeWord(s),
    ...(rival ? rivalWords(rival.name) : {}),
  });
}

/** The words of the reasons that hold, joined. @param {any} s @param {WayReason[]} reasons @returns {string} */
function reasonWords(s, reasons) {
  const keys = new Set(reasons.map((r) => r.key));
  const wallsAndSoldiers = keys.has('walls') && keys.has('garrison');
  /** @type {string[]} */ const said = [];
  const { seat, others } = sharesOf(s);
  const houses = liveInstitutionNames(s);
  const citadel = houses.some((/** @type {string} */ n) => /\bcitadel\b/i.test(n));
  const wall = citadel ? 'the citadel' : defenseFactsOf(s).hasPalisade ? 'the palisade' : 'the walls';
  for (const r of reasons) {
    const years = Number(r.years);
    const aged = (/** @type {'tyranny'|'siege_held'} */ key) => (years > LONG_AGO_YEARS ? REASON_LINES[`${key}_old`] : years === 1 ? REASON_LINES[`${key}_year`] : REASON_LINES[key]);
    const commanderSaid = said.some((w) => w.includes('one commander'));
    if (r.key === 'garrison' && wallsAndSoldiers && commanderSaid) continue;
    let line = REASON_LINES[/** @type {keyof typeof REASON_LINES} */ (r.key)];
    if (r.key === 'tyranny' || r.key === 'siege_held') line = aged(r.key);
    if ((r.key === 'walls' || r.key === 'garrison') && wallsAndSoldiers) line = REASON_LINES.walls_garrison;
    if (r.key === 'monsters' && raided(s)) line = REASON_LINES.monsters_raids;
    if ((r.key === 'port' || r.key === 'crossroads') && besieged(s)) line = REASON_LINES[`${/** @type {'port' | 'crossroads'} */ (r.key)}_shut`];
    if (r.key === 'near_equal' && (others[0]?.share ?? 0) > (seat?.share ?? 0)) line = REASON_LINES.near_equal_over;
    if (!line) continue;
    const event = r.key === 'magic_disaster' ? eventOfReason(s?.history?.historicalEvents, r) : null;
    const words = lay(line, {
      wall, need: wall === 'the walls' ? 'need' : 'needs', n: String(years), event: String(event?.name ?? '').replace(/^The /, 'the '),
      ...(others[0] ? rivalWords(others[0].name) : {}),
    });
    if (!said.includes(words)) said.push(words);
  }
  return said.join(', and ');
}

/**
 * THE LINE THAT SAYS WHY, or null where none is owed.
 * @param {any} settlement the record as it stands (for another reader, the SERVED record)
 * @param {{ audience?: 'owner'|'reader' }} [options]
 * @returns {string|null}
 */
export function whyLineOf(settlement, { audience = 'owner' } = {}) {
  const seat = settlement?.powerStructure?.seat;
  const why = seat?.why;
  if (!why || seat.from === 'folded' || !seat.way) return null;
  const kind = String(seat.kind ?? '');
  if (audience === 'reader' && kind === 'criminal') return null;
  const { seat: holder, others } = sharesOf(settlement);
  if (!holder) return null;
  // "No other power stands here" is said only of a page that shows none.
  const stored = seatKeyOnTheShares(settlement, why.seat);
  const seatKey = stored && !(stored === 'alone' && others.length) ? stored : others.length ? 'strongest' : 'alone';
  const first = seatSentence(settlement, holder, others, seatKey, holder.share);
  if (seatKey === 'occupied') return first || null;
  const words = wordsKeyOf(settlement, kind);
  const ways = WAY_WHY_LINES[words][seat.way] ?? WAY_WHY_COMMON[seat.way];
  if (!ways) return first || null;
  // a power whose name is one ("Organized Crime") has leaders: "They" would have nobody to stand for
  const plain = basePowerWordsOf(holder.name)?.plural === false ? ways.replace(/^They /, 'Its leaders ') : ways;
  const held = seat.way === 'steward' ? [] : (Array.isArray(why.way) ? why.way : []).filter((/** @type {WayReason} */ r) => reasonHolds(settlement, r)).slice(0, MOST_REASONS);
  const reasons = held.length ? reasonWords(settlement, held) : '';
  const favourite = !reasons && FAVOURITE_WAY[/** @type {keyof typeof FAVOURITE_WAY} */ (words)] === seat.way;
  // the page has said how this government rules in the line above: the bare way is not said a second time
  const second = first && !reasons && !favourite ? '' : `${plain}${reasons ? ` because ${reasons}` : favourite ? `, ${WAY_WHY_LINES[words].like}` : ''}.`;
  return [seat.crisis ? CRISIS_WHY_LINES[seat.crisis.kind] : '', first, second].filter(Boolean).join(' ');
}

/**
 * WHY THE SEAT IS HELD, ASKED AGAIN ON THE FINISHED RECORD (the chair, 2026-12-23): after the last power has joined the list, the last share
 * has moved and the ruler's place has cut the trust. The contest's own rule answers (`seatContest.js :: whyOnTheList`), on the
 * printed shares and the printed trust. No draw. Mutates in place, and writes nothing where the reason stands.
 * @param {any} settlement
 */
export function settleSeatWhyToRecord(settlement) {
  const { held, seat, others } = sharesOf(settlement);
  if (!held?.why?.seat || !seat) return;
  const why = whyOnTheList(held.why.seat, {
    own: seat.share, others: others.map((o) => o.share),
    trusted: Number(settlement.powerStructure.publicLegitimacy?.govMultiplier) > 1,
    kept: held.kind === KIND_OF_POWER[oldOrderOf(liveInstitutionNames(settlement))],
  });
  if (why !== held.why.seat) settlement.powerStructure = { ...settlement.powerStructure, seat: { ...held, why: { ...held.why, seat: why } } };
}
