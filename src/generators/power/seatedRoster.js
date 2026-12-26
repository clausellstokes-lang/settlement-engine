/**
 * power/seatedRoster.js: THE ROSTER UNDER THE GRID'S LAW (seat law 3; GOVERNMENT TWO 3 and TWO 7). One power holds the seat
 * and stands as one marked row; its government is a name beside it and never a row.
 *
 * `rulingStructure.js :: generatePowerStructure` calls it, under law 3 alone, at two points:
 *   `officeRowOf`   the office stands as the marked row while the crisis is reckoned, so that what a crisis does to whoever
 *                   governs reaches the office and no power twice;
 *   `seatTheRoster` once the crisis is reckoned: the crisis's councils leave the list (they are governments), the occupiers
 *                   join it as a power, the contest is told its weights, and the holder's row is marked. The mark adds nothing
 *                   to a power's figure: the seat may stand first, second or lower.
 * WHO HOLDS IT. With no seat handed (`seat` null: the power step's first answer, and the deciding pass before it decides)
 * the contest answers (`domain/seat/seatContest.js`). With a seat handed (the decided one, replayed) nothing is asked.
 *
 * Draw-free. Mutates the roster it is handed, as the power step's other writers do.
 */
import { houselessPowersOf } from './rulerKin.js';
import { bornNameOf } from '../../data/basePowerNames.js';
import { CRISIS_GOVERNMENTS, CRISIS_ROWS, KIND_OF_POWER } from '../../data/governmentGrid.js';
import { RULER_KIND, hasItsFloor, powerOfCrisis, risingKinds, writtenMoves } from '../../domain/institutions/crisisMoves.js';
import { crisisFigures } from './crisisFigures.js';
import { FOLK_WEIGHT, OCCUPIER_ABOVE_FOLK, OFFICE_WEIGHT, oldOrderOf, seatOf, strongMagicWeight } from '../../domain/seat/seatContest.js';
import { nativeSemanticName } from '../../domain/content/customContentSemanticAuthority.js';
import { GRID_POWER_OF_ROW, rowNameOf } from '../../domain/seat/majorPowers.js';
import { isCriminalInstitution } from '../../domain/corruption.js';
import { backingRowFor } from '../../data/institutionBacking.js';

export { rowNameOf };

/** @typedef {import('../../data/governmentGrid.js').GridPower} GridPower */
/** @typedef {Record<string, any> & { faction: string, power: number, isGoverning?: boolean }} Row */

/** The category a made row takes. @type {Readonly<Partial<Record<GridPower, string>>>} */
const CATEGORY = Object.freeze({ folk: 'government', occupiers: 'military', nobility: 'noble', crime: 'criminal' });

/**
 * WHAT THE POWER IN THE SEAT IS, ON ITS OWN CARD: a power's own line says what a power has beside whoever governs, which
 * is not true of the one that governs. The government's words are the government's own.
 * @type {Readonly<Record<GridPower, string>>}
 */
export const HOLDER_LINES = Object.freeze({
  nobility: 'The people who hold land here also hold the seat; land and rents come before other business.',
  merchants: 'The ruling class and the merchant class are the same people; commercial decisions are political decisions and civic access is purchased.',
  religion: 'Religious law is the law here; the clergy run the place as well as its worship, and the faith decides what is allowed.',
  military: 'The people who bear arms for the place also run it, so its defence comes first.',
  mages: 'The few who can work magic, which everyone here needs, decide everything else too.',
  artisans: 'Craftspeople set the rules here, and prices, standards and apprenticeships come before other business.',
  crime: 'The same people who run the black market decide what is allowed outside it.',
  folk: 'Ordinary residents trusted with the common business; they rule for no lord, guild or temple.',
  occupiers: 'An outside force that took the place and keeps it.',
});

/**
 * THE SAME LINES IN THE WORDS THEY HAD BEFORE: a settlement saved then holds them, and whoever knows a ruler's line by its words (`ownLines.js`,
 * `claimStanding.js`) knows these too. Without that a power that lost the seat kept saying that it holds it.
 */
export const HOLDER_LINES_BEFORE = Object.freeze({
  nobility: 'Hereditary landowners; the land, the rents and the last word are all theirs.',
  artisans: 'Those who make things here also set the rules; prices, standards and apprenticeships come before other business.',
  mages: 'Magic is what everyone here needs and few can do; those few now decide the rest as well.',
  military: 'Those who bear arms for the place also decide for it; what its defence needs comes first.',
  religion: 'Religious law governs directly; clergy are administrators as much as priests, and doctrine shapes civic ordinance.',
});
/** The ruler's line a description opens with, in today's words or the older ones; null where it opens with none. @param {unknown} desc @returns {string | null} */
export const holderLineIn = (desc) => [...Object.values(HOLDER_LINES), ...Object.values(HOLDER_LINES_BEFORE)].find((line) => String(desc ?? '').startsWith(line)) ?? null;

/** WHAT INSTITUTIONS USUALLY GIVE EACH KIND OF POWER, by size: what a power's support is read against. @type {Readonly<Record<string, Readonly<Record<string, number>>>>} */
const USUAL_WEIGHT = Object.freeze({
  thorp: Object.freeze({ government: 2.4, noble: 0.8, merchant: 0.5, craft: 0, military: 0.1, religious: 1.2, arcane: 0 }),
  hamlet: Object.freeze({ government: 2.4, noble: 2.1, merchant: 2.2, craft: 0.8, military: 0.3, religious: 1.3, arcane: 0 }),
  village: Object.freeze({ government: 2.7, noble: 2.6, merchant: 3, craft: 4.1, military: 0.4, religious: 4.7, arcane: 0.2 }),
  town: Object.freeze({ government: 11.2, noble: 1.3, merchant: 10.2, craft: 12.5, military: 3.2, religious: 4.7, arcane: 0.9 }),
  city: Object.freeze({ government: 24.5, noble: 2.6, merchant: 26.2, craft: 25.4, military: 11.5, religious: 9.9, arcane: 5.4 }),
  metropolis: Object.freeze({ government: 33.2, noble: 6.7, merchant: 36.8, craft: 30.2, military: 12.1, religious: 14.4, arcane: 9.6 }),
});
/** The slider counts in full from three quarters of the usual weight (one institution's at least), and for a quarter where a power has next to none. */
const NEED = 0.75, WITHOUT_HOUSES = 0.25;
/** How much of the distance between a power's part of the support and the usual part its figure takes. */
const HOUSES_PULL = 0.6;

/**
 * A POWER'S FIGURE FOLLOWS ITS INSTITUTIONS (the owner's order of 2026-12-23; crime and what a crisis raises keep their own rules). The
 * slider's figure is counted as far as the power has institutions to act through, then moves by how far its part of all support stands
 * from the usual part for the size. No draw. In place.
 * @param {Row[]} factions @param {ReadonlyMap<Row, number>} calm @param {number} folk the Elders' or the Officials' own weight
 * @param {{ institutions: Array<any>, tier: string, magic: number }} at @returns {number} the folk's weight with their institutions
 */
function weighByHouses(factions, calm, folk, { institutions, tier, magic }) {
  const rows = factions.filter((f) => calm.has(f) && Object.hasOwn(GRID_POWER_OF_ROW, f.faction) && GRID_POWER_OF_ROW[f.faction] !== 'crime');
  const kindOf = (/** @type {Row} */ f) => String(KIND_OF_POWER[GRID_POWER_OF_ROW[f.faction]]);
  /** @type {Record<string, number>} */ const given = {};
  for (const house of institutions) {
    const row = isCriminalInstitution(house) ? null : backingRowFor(nativeSemanticName(house));
    for (const [kind, share] of Object.entries(row?.shares ?? {})) {
      const to = kind === 'arcane' && magic === 0 ? row?.fallback : kind;
      if (to && to !== 'criminal') given[to] = (given[to] || 0) + share * (row?.weight ?? 0);
    }
  }
  const sum = (/** @type {ReadonlyArray<number>} */ list) => list.reduce((a, b) => a + b, 0);
  const all = sum(Object.values(given));
  if (!(all > 0)) return folk;
  const usual = USUAL_WEIGHT[tier] ?? USUAL_WEIGHT.town, usualAll = sum(Object.values(usual));
  const counted = new Map(rows.map((f) => [f, f.power * Math.min(1, Math.max(WITHOUT_HOUSES, (given[kindOf(f)] || 0) / Math.max(1, NEED * (usual[kindOf(f)] || 0))))]));
  const whole = folk + sum([...counted.values()]);
  const weighed = (/** @type {number} */ own, /** @type {string} */ kind) => Math.max(1, Math.round(own + HOUSES_PULL * whole * ((given[kind] || 0) / all - (usual[kind] || 0) / usualAll)));
  for (const [f, own] of counted) f.power = weighed(own, kindOf(f));
  return weighed(folk, RULER_KIND);
}

/** What the office is weighed at while the crisis is reckoned, so that its factor reads to the thousandth. */
const OFFICE_SCALE = 1000;
/** The most an office counts for while a crisis raises another power: orders go out by it, and people look elsewhere too. A crisis that strikes at the rule itself leaves it less. */
const OFFICE_IN_A_CRISIS = 0.75;
/** The office as the marked row, while the crisis is reckoned. @param {string} tier @returns {Row} */
export const officeRowOf = (tier) => ({ faction: rowNameOf('folk', tier), modifier: null, power: OFFICE_SCALE, desc: '', category: 'government', isGoverning: true });

/**
 * @typedef {Object} SeatHeld  the seat as a replay is handed it
 * @property {string} power   the row's name
 * @property {string} kind
 * @property {string} name    the standing government's name, for the sentences
 * @property {string | null} way
 */
/**
 * @typedef {Object} SeatedRoster  what the deciding pass is told
 * @property {GridPower} holder
 * @property {import('../../domain/seat/seatContest.js').SeatAnswer | null} answer  null in a replay of a held seat
 * @property {Partial<Record<GridPower, number>>} own  each power's own weight, only those that count and stand
 * @property {{ modifiers: string[], tail: string }} said  what the crisis says of whoever governs: the government's words
 * @property {import('../../domain/institutions/crisisMoves.js').WrittenMove[]} moves  what every house decided in the crises that stand
 */

/**
 * The rows a crisis brought, settled into the powers that stand (`CRISIS_ROWS`): what neither stays nor joins goes. In place.
 * @param {Row[]} factions @param {ReadonlyArray<Row>} brought the rows the crisis step pushed
 */
export function settleCrisisRows(factions, brought) {
  for (const row of brought) {
    const name = String(bornNameOf(row.faction));
    if (CRISIS_ROWS.stays.includes(name)) continue;
    const joined = CRISIS_ROWS.joins[name] ? factions.find((f) => f !== row && bornNameOf(f.faction) === bornNameOf(CRISIS_ROWS.joins[name])) : undefined;
    if (joined) joined.power += row.power;
    factions.splice(factions.indexOf(row), 1);
  }
}

/**
 * WHAT THE HOUSES MOVED (R128): every standing power goes back to the figure it has without the crisis, then gives up what its own houses
 * turned away and gains what others brought it; a power the crisis raised of its own stands by what it was given, one point at least.
 * Organized Crime keeps the crisis's own rule, and a power that works in secret its own figure.
 * THE RISE IS CERTAIN, THE SEAT IS NOT (R131, R132; the owner, 2026-12-23: "within the top three powers ... could be weaker than the ruler, could be
 * stronger, could temporarily rule"): the call goes out again until the power the crisis calls for has its floor (`hasItsFloor`) or holds the seat.
 * What houses bring to whoever ruled when the crisis came is theirs in the contest.
 * @param {Row[]} factions the list, the office off it @param {ReadonlyMap<Row, number>} calm each standing row's figure without the crisis
 * @param {number} folk the Elders' or the Officials' weight without the crisis
 * @param {{ institutions: Array<any>, entries: ReadonlyArray<{ type: string }>, seed: unknown, place: { trust: number, unity: number }, old: GridPower, contest: (own: Partial<Record<GridPower, number>>) => import('../../domain/seat/seatContest.js').SeatAnswer, counts: (row: Row) => boolean }} at
 *   old: whose seat it was; contest: who would hold it on these weights; counts: the row is a contender
 * @returns {{ figures: Map<Row, number>, folk: number, occupier: number, moves: import('../../domain/institutions/crisisMoves.js').WrittenMove[] }} each row's figure and the folk's weight now, what houses gave to an occupier, and every house's answer
 */
function houseMovesOf(factions, calm, folk, { institutions, entries, seed, place, old, contest, counts }) {
  const standing = factions.filter((f) => calm.has(f) && GRID_POWER_OF_ROW[f.faction] !== 'crime');
  const all = folk + standing.reduce((sum, f) => sum + f.power, 0);
  const kindOf = (/** @type {Row} */ f) => KIND_OF_POWER[GRID_POWER_OF_ROW[f.faction]];
  const raised = (/** @type {string} */ type) => Boolean(powerOfCrisis(factions, type));
  /** What houses bring to a power's own weight. @param {import('./crisisFigures.js').Figures} at @param {GridPower} power @param {string} kind */
  const brought = (at, power, kind) => ((kind === RULER_KIND ? 0 : at.given(kind)) + (power === old ? at.given(RULER_KIND) : 0)) * all;
  /** @param {import('./crisisFigures.js').Figures} at @returns {Map<Row, number>} */
  const lay = (at) => {
    const now = new Map(standing.map((f) => [f, Math.round(f.power * at.left(kindOf(f)) + brought(at, GRID_POWER_OF_ROW[f.faction], kindOf(f)))]));
    for (const { type } of entries) {
      const row = type === 'occupied' ? undefined : powerOfCrisis(factions, type);
      if (row) now.set(row, Math.max(1, Math.round(at.given('own', type) * all)));
    }
    return now;
  };
  const folkOf = (/** @type {import('./crisisFigures.js').Figures} */ at) => Math.round(folk * at.left(RULER_KIND) + brought(at, 'folk', RULER_KIND));
  const figures = crisisFigures(institutions, entries, {
    seed, place, raised,
    enough: (type, at) => {
      const rising = risingKinds(type, raised(type));
      if (!rising.length) return true;
      const now = lay(at);
      const figureOf = (/** @type {Row} */ f) => now.get(f) ?? f.power;
      /** @type {Partial<Record<GridPower, number>>} */
      const own = { folk: folkOf(at) };
      for (const f of factions) if (counts(f)) own[GRID_POWER_OF_ROW[f.faction]] = figureOf(f);
      const holder = contest(own).standing;
      if (rising.includes(KIND_OF_POWER[holder])) return true;
      if (holder !== 'folk') delete own.folk; // the folk stand on the list while they hold the seat
      const strongest = Math.max(...rising.map((kind) => standing.filter((f) => kindOf(f) === kind).map(figureOf)[0] ?? at.given(kind, type) * all));
      return hasItsFloor(strongest, own[holder] ?? 0, Object.values(own));
    },
  });
  return { figures: lay(figures), folk: folkOf(figures), occupier: Math.round(figures.given('own', 'occupied') * all), moves: writtenMoves(figures.moves).crisisMoves };
}

/**
 * @param {Row[]} factions the roster, the office's row marked, the crisis reckoned
 * @param {{ tier: string, seat: SeatHeld | null, settled: boolean, calm: ReadonlyMap<Row, number>, entries: ReadonlyArray<{ type: string }>, seed: unknown, place: { trust: number, unity: number }, institutions: Array<any>, governmentHouse: boolean, legitimacy: number, trusted?: boolean, crisis: string[], magic: number }} at
 *   calm: the rows that stood before the crisis step, each with its figure then; entries: the crises that stand; place: how it stands when the crisis comes; settled: the density law settles the list at the birth's end; institutions: the native roster; governmentHouse: one stands; legitimacy: the band's factor; crisis: the types that stand;
 *   magic: 0 to 100
 * @returns {SeatedRoster}
 */
export function seatTheRoster(factions, { tier, seat, settled, calm, entries, seed, place, institutions, governmentHouse, legitimacy, trusted, crisis, magic }) {
  const councils = CRISIS_GOVERNMENTS.map((c) => c.name);
  settleCrisisRows(factions, factions.filter((f) => !calm.has(f)));
  const office = /** @type {Row} */ (factions.find((f) => f.isGoverning));
  const said = { modifiers: /** @type {string[]} */ (office.modifiers || []), tail: String(office.desc || '').trim() };
  const rises = entries.some(({ type }) => risingKinds(type, Boolean(powerOfCrisis(factions, type))).length > 0);
  const eased = Math.min(rises ? OFFICE_IN_A_CRISIS : Infinity, office.power / OFFICE_SCALE);
  for (let i = factions.length - 1; i >= 0; i -= 1) if (factions[i] === office || councils.includes(factions[i].faction)) factions.splice(i, 1);
  if (entries.length) for (const f of factions) if (calm.has(f) && GRID_POWER_OF_ROW[f.faction] !== 'crime') f.power = /** @type {number} */ (calm.get(f));
  for (const f of factions) if (f.faction === 'Arcane') f.power = Math.round(f.power + strongMagicWeight(magic, tier));
  const folk = weighByHouses(factions, calm, FOLK_WEIGHT[tier] ?? FOLK_WEIGHT.town, { institutions, tier, magic });
  // a power no house stands behind is taken off the finished list by the density law: it is no contender where that law runs
  const houseless = settled ? houselessPowersOf(factions, institutions) : new Set();
  const counts = (/** @type {Row} */ f) => Object.hasOwn(GRID_POWER_OF_ROW, f.faction) && !houseless.has(f.faction);
  const houses = institutions.map((i) => String(nativeSemanticName(i)));
  const contest = (/** @type {Partial<Record<GridPower, number>>} */ weights) => seatOf({ own: weights, office: (governmentHouse ? OFFICE_WEIGHT.housed : OFFICE_WEIGHT.bare) * eased, houses, legitimacy, trusted, crisis });
  const moved = entries.length ? houseMovesOf(factions, calm, folk, { institutions, entries, seed, place, old: oldOrderOf(houses), contest, counts }) : { figures: new Map(), folk, occupier: 0, moves: [] };
  for (const [f, power] of moved.figures) f.power = power;

  /** @type {Partial<Record<GridPower, number>>} */
  const own = { folk: moved.folk };
  for (const f of factions) if (counts(f)) own[GRID_POWER_OF_ROW[f.faction]] = f.power;
  for (const f of factions) if (f.faction === 'Occupation Authority') Object.assign(f, {
    faction: 'The Occupiers', category: 'military',
    power: Math.max(folk + OCCUPIER_ABOVE_FOLK, ...factions.filter((x) => x !== f).map((x) => x.power)) + moved.occupier, // its own soldiers, and what houses give it
  });
  const answer = seat ? null : contest(own);
  const holder = /** @type {GridPower} */ (answer ? answer.power : GRID_POWER_OF_ROW[/** @type {SeatHeld} */ (seat).power] ?? 'folk');
  const name = seat ? seat.power : rowNameOf(holder, tier);
  let row = factions.find((f) => f.faction === name);
  if (!row) factions.push(row = { faction: name, power: holder === 'folk' ? own.folk ?? 0 : 0, desc: '', ...(CATEGORY[holder] ? { category: CATEGORY[holder] } : {}) });
  row.isGoverning = true;
  if (holder !== 'occupiers') row.desc = HOLDER_LINES[holder];
  if ((answer?.standing ?? holder) !== 'folk') delete own.folk; // the folk stand on the list while they hold the seat
  return { holder, answer, own, said, moves: moved.moves };
}
