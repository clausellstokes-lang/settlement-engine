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
import { BASE_POWER_WORDS, bornNameOf } from '../../data/basePowerNames.js';
import { CRISIS_GOVERNMENTS, CRISIS_ROWS } from '../../data/governmentGrid.js';
import { FOLK_WEIGHT, OCCUPIER_ABOVE_FOLK, OFFICE_WEIGHT, seatOf, strongMagicWeight } from '../../domain/seat/seatContest.js';
import { nativeSemanticName } from '../../domain/content/customContentSemanticAuthority.js';

/** @typedef {import('../../data/governmentGrid.js').GridPower} GridPower */
/** @typedef {Record<string, any> & { faction: string, power: number, isGoverning?: boolean }} Row */

/** The power's row name -> its row of the grid. @type {Readonly<Record<string, GridPower>>} */
const GRID_POWER_OF_ROW = Object.freeze({
  Merchants: 'merchants', Nobility: 'nobility', Gentry: 'nobility', Manor: 'nobility', Military: 'military', Religion: 'religion',
  Artisans: 'artisans', Arcane: 'mages', 'Organized Crime': 'crime', Elders: 'folk', Officials: 'folk', 'The Occupiers': 'occupiers',
});
const SMALL = Object.freeze(['thorp', 'hamlet', 'village']);

/** The name a power's row wears at a size. @param {GridPower} power @param {string} tier @returns {string} */
export function rowNameOf(power, tier) {
  if (power === 'folk') return SMALL.includes(tier) ? 'Elders' : 'Officials';
  if (power === 'nobility') return tier === 'town' ? 'Gentry' : SMALL.includes(tier) ? 'Manor' : 'Nobility';
  if (power === 'crime') return 'Organized Crime';
  if (power === 'occupiers') return 'The Occupiers';
  return Object.keys(BASE_POWER_WORDS).find((name) => GRID_POWER_OF_ROW[name] === power) ?? 'Officials';
}

/** The category a made row takes. @type {Readonly<Partial<Record<GridPower, string>>>} */
const CATEGORY = Object.freeze({ folk: 'government', occupiers: 'military', nobility: 'noble', crime: 'criminal' });

/**
 * WHAT THE POWER IN THE SEAT IS, ON ITS OWN CARD: a power's own line says what a power has beside whoever governs, which
 * is not true of the one that governs. The government's words are the government's own.
 * @type {Readonly<Record<GridPower, string>>}
 */
export const HOLDER_LINES = Object.freeze({
  nobility: 'Hereditary landowners; the land, the rents and the last word are all theirs.',
  merchants: 'The ruling class and the merchant class are the same people; commercial decisions are political decisions and civic access is purchased.',
  religion: 'Religious law governs directly; clergy are administrators as much as priests, and doctrine shapes civic ordinance.',
  military: 'Those who bear arms for the place also decide for it; what its defence needs comes first.',
  mages: 'Magic is what everyone here needs and few can do; those few now decide the rest as well.',
  artisans: 'Those who make things here also set the rules; prices, standards and apprenticeships come before other business.',
  crime: 'The same people who run the black market decide what is allowed outside it.',
  folk: 'Ordinary residents trusted with the common business; they rule for no lord, guild or temple.',
  occupiers: 'An outside force that took the place and keeps it.',
});

/** What the office is weighed at while the crisis is reckoned, so that its factor reads to the thousandth. */
const OFFICE_SCALE = 1000;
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
 * @param {Row[]} factions the roster, the office's row marked, the crisis reckoned
 * @param {{ tier: string, seat: SeatHeld | null, settled: boolean, brought: ReadonlyArray<Row>, institutions: Array<any>, governmentHouse: boolean, legitimacy: number, crisis: string[], magic: number }} at
 *   brought: the rows the crisis pushed; settled: the density law settles the list at the birth's end; institutions: the native roster; governmentHouse: one stands; legitimacy: the band's factor; crisis: the types that stand;
 *   magic: 0 to 100
 * @returns {SeatedRoster}
 */
export function seatTheRoster(factions, { tier, seat, settled, brought, institutions, governmentHouse, legitimacy, crisis, magic }) {
  const councils = CRISIS_GOVERNMENTS.map((c) => c.name);
  settleCrisisRows(factions, brought);
  const office = /** @type {Row} */ (factions.find((f) => f.isGoverning));
  const said = { modifiers: /** @type {string[]} */ (office.modifiers || []), tail: String(office.desc || '').trim() };
  const eased = office.power / OFFICE_SCALE;
  for (let i = factions.length - 1; i >= 0; i -= 1) if (factions[i] === office || councils.includes(factions[i].faction)) factions.splice(i, 1);
  for (const f of factions) if (f.faction === 'Arcane') f.power = Math.round(f.power + strongMagicWeight(magic, tier));

  /** @type {Partial<Record<GridPower, number>>} */
  const own = { folk: Math.round((FOLK_WEIGHT[tier] ?? FOLK_WEIGHT.town) * eased) };
  // a power no house stands behind is taken off the finished list by the density law: it is no contender where that law runs
  const houseless = settled ? houselessPowersOf(factions, institutions) : new Set();
  for (const f of factions) if (Object.hasOwn(GRID_POWER_OF_ROW, f.faction) && !houseless.has(f.faction)) own[GRID_POWER_OF_ROW[f.faction]] = f.power;
  for (const f of factions) if (f.faction === 'Occupation Authority') Object.assign(f, {
    faction: 'The Occupiers', category: 'military',
    power: Math.max((FOLK_WEIGHT[tier] ?? FOLK_WEIGHT.town) + OCCUPIER_ABOVE_FOLK, ...factions.filter((x) => x !== f).map((x) => x.power)),
  });
  const answer = seat ? null : seatOf({
    own, office: (governmentHouse ? OFFICE_WEIGHT.housed : OFFICE_WEIGHT.bare) * eased, houses: institutions.map((i) => String(nativeSemanticName(i))), legitimacy, crisis,
  });
  const holder = /** @type {GridPower} */ (answer ? answer.power : GRID_POWER_OF_ROW[/** @type {SeatHeld} */ (seat).power] ?? 'folk');
  const name = seat ? seat.power : rowNameOf(holder, tier);
  let row = factions.find((f) => f.faction === name);
  if (!row) factions.push(row = { faction: name, power: holder === 'folk' ? own.folk ?? 0 : 0, desc: '', ...(CATEGORY[holder] ? { category: CATEGORY[holder] } : {}) });
  row.isGoverning = true;
  if (holder !== 'occupiers') row.desc = HOLDER_LINES[holder];
  if ((answer?.standing ?? holder) !== 'folk') delete own.folk; // the folk stand on the list while they hold the seat
  return { holder, answer, own, said };
}
