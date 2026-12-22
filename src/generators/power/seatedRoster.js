/**
 * power/seatedRoster.js: THE ROSTER UNDER THE GRID'S LAW (seat law 3; GOVERNMENT TWO 3 and TWO 7). One power holds the seat
 * and stands as one marked row; its government is a name beside it and never a row.
 *
 * `rulingStructure.js :: generatePowerStructure` calls it, under law 3 alone, at two points:
 *   `officeRowOf`   the office stands as the marked row while the crisis is reckoned, so that what a crisis does to whoever
 *                   governs reaches the office and no power twice;
 *   `seatTheRoster` once the crisis is reckoned: the crisis's councils leave the list (they are governments), the occupiers
 *                   join it as a power, the contest is told its weights, and the office goes to the power in the seat.
 * WHO HOLDS IT. With no seat handed (`seat` null: the power step's first answer, and the deciding pass before it decides)
 * the contest answers (`domain/seat/seatContest.js`). With a seat handed (the decided one, replayed) nothing is asked.
 *
 * Draw-free. Mutates the roster it is handed, as the power step's other writers do.
 */
import { houselessPowersOf } from './rulerKin.js';
import { BASE_POWER_WORDS } from '../../data/basePowerNames.js';
import { CRISIS_GOVERNMENTS, KIND_OF_POWER } from '../../data/governmentGrid.js';
import { OFFICE_PRINTED, OFFICE_WEIGHT, seatOf, strongMagicWeight } from '../../domain/seat/seatContest.js';
import { nativeSemanticName } from '../../domain/content/customContentSemanticAuthority.js';

/** @typedef {import('../../data/governmentGrid.js').GridPower} GridPower */
/** @typedef {Record<string, any> & { faction: string, power: number, isGoverning?: boolean }} Row */

/** The power's row name -> its row of the grid. @type {Readonly<Record<string, GridPower>>} */
const GRID_POWER_OF_ROW = Object.freeze({
  Merchants: 'merchants', Nobility: 'nobility', Gentry: 'nobility', Manor: 'nobility', Military: 'military', Religion: 'religion',
  Artisans: 'artisans', Mages: 'mages', 'Organized Crime': 'crime', Elders: 'folk', Officials: 'folk', 'The Occupiers': 'occupiers',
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
const HOLDER_LINES = Object.freeze({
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

/** The office as the marked row, while the crisis is reckoned. @param {string} tier @returns {Row} */
export const officeRowOf = (tier) => ({ faction: rowNameOf('folk', tier), modifier: null, power: OFFICE_PRINTED[tier] ?? OFFICE_PRINTED.town, desc: '', category: 'government', isGoverning: true });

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
 * @property {number} officePart    the office's part of the seat's row
 * @property {number} crisisPart    the crisis's council's part of it
 * @property {{ power: GridPower, officePart: number }} standing  the standing seat's own row and the office's part of it, were it to hold the seat now
 * @property {Partial<Record<GridPower, number>>} own  each power's own weight, only those that count
 * @property {{ modifiers: string[], tail: string }} said  what the crisis says of whoever governs: the government's words
 */

/**
 * @param {Row[]} factions the roster, the office's row marked, the crisis reckoned
 * @param {{ tier: string, seat: SeatHeld | null, institutions: Array<any>, legitimacy: number, crisis: string[], magic: number }} at
 *   institutions: the native roster; legitimacy: the band's factor; crisis: the types that stand; magic: 0 to 100
 * @returns {SeatedRoster}
 */
export function seatTheRoster(factions, { tier, seat, institutions, legitimacy, crisis, magic }) {
  const councils = CRISIS_GOVERNMENTS.map((c) => c.name);
  const office = /** @type {Row} */ (factions.find((f) => f.isGoverning));
  const said = { modifiers: /** @type {string[]} */ (office.modifiers || []), tail: String(office.desc || '').trim() };
  for (let i = factions.length - 1; i >= 0; i -= 1) if (factions[i] === office || councils.includes(factions[i].faction)) factions.splice(i, 1);
  for (const f of factions) if (f.faction === 'Occupation Authority') Object.assign(f, { faction: 'The Occupiers', category: 'military' });
  for (const f of factions) if (f.faction === 'Mages') f.power = Math.round(f.power + strongMagicWeight(magic, tier));

  /** @type {Partial<Record<GridPower, number>>} */ const own = {};
  const houseless = houselessPowersOf(factions, institutions);
  for (const f of factions) {
    const power = Object.hasOwn(GRID_POWER_OF_ROW, f.faction) ? GRID_POWER_OF_ROW[f.faction] : null;
    if (power && power !== 'occupiers' && !houseless.has(f.faction)) own[power] = f.power;
  }
  const eased = office.power / (OFFICE_PRINTED[tier] ?? OFFICE_PRINTED.town);
  const answer = seat ? null : seatOf({
    own, office: (OFFICE_WEIGHT[tier] ?? OFFICE_WEIGHT.town) * eased, houses: institutions.map((i) => String(nativeSemanticName(i))), legitimacy, crisis,
  });
  const holder = /** @type {GridPower} */ (answer ? answer.power : GRID_POWER_OF_ROW[/** @type {SeatHeld} */ (seat).power] ?? 'folk');
  const name = seat ? seat.power : rowNameOf(holder, tier);
  let row = factions.find((f) => f.faction === name);
  if (!row) factions.push(row = { faction: name, power: 0, desc: '', ...(CATEGORY[holder] ? { category: CATEGORY[holder] } : {}) });
  const council = holder === 'occupiers' ? 0 : Math.max(0, ...CRISIS_GOVERNMENTS.filter((c) => crisis.includes(c.kind)).slice(0, 1).map((c) => c.points));
  const mine = row.power;
  row.power = mine + office.power + council;
  row.isGoverning = true;
  if (holder !== 'occupiers') row.desc = HOLDER_LINES[holder];
  const standing = answer ? answer.standing : holder;
  const theirs = own[standing] ?? 0;
  return {
    holder, answer, own, said,
    officePart: row.power > 0 ? office.power / row.power : 0,
    crisisPart: row.power > 0 ? council / row.power : 0,
    standing: { power: standing, officePart: office.power / Math.max(1, theirs + office.power) },
  };
}

/** The archetype stored on the seat for a power of the grid. @param {GridPower} power @returns {string} */
export const seatKindOf = (power) => KIND_OF_POWER[power];
