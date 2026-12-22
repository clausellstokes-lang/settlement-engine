/**
 * domain/seat/governmentRecord.js: THE ONE FUNCTION THAT LAYS A GOVERNMENT ON A RECORD, and the few readers a page needs.
 *
 * One power holds the seat and stands as ONE marked row with one share. The government is how that power rules: a name beside the
 * row (`powerStructure.government`) with its facts on `powerStructure.seat`, and never a row. `layGovernment` writes exactly that.
 *
 * THE OFFICE IS A PART, NOT POINTS. Every later pass rescales the rows, the marked one with them, so a number of points would be
 * false after the first of them. `seat.officePart` and `seat.crisis.part` are parts (0 to 1) of the marked row's own share.
 * Whoever moves the power's OWN weight calls `withOwnMoved`.
 *
 * THE KIND IS THE SEAT's. `seat.kind` is an archetype of `factionArchetypes.js`. It is never written over the row's `category`,
 * which is another list (the Mages carry `magic`, the Merchants and the Artisans `economy`) and which other readers ask by its word.
 *
 * A FOLDED RECORD (`from: 'folded'`) was saved while the government still stood as a row. That row is kept as it was born on
 * `seat.born`, which no page prints and no reader is served, so that `weighedRows` can hand the old rows to whoever reckons a
 * figure: opening a saved place moves none.
 *
 * Pure: no roll, no clock, no store, nothing from `src/generators`.
 *
 * @guarded-by tests/domain/seat/governmentRecord.test.js
 */

import { sharesOfPrinted } from '../display/wholeShares.js';
import { isOldPowerShape, keepOneDominant, powerLabelOf } from '../factions/powerBands.js';

/** @typedef {'crown' | 'office' | 'council' | 'assembly' | 'steward'} Way */

/**
 * One government, whoever wears it: the standing one, the crisis one, the reader's one.
 * @typedef {Object} Government
 * @property {Way | null} way           null: an old name that the grid does not hold
 * @property {string | null} box        the grid's key, 'mages.large.crown'
 * @property {string} name              already in the ruler's form ("Wizard Queen")
 * @property {string | null} title      the ruler's title where ONE person rules; null under a council or an assembly
 * @property {string | null} desc
 * @property {string | null} modifier
 * @property {string[]} modifiers
 * @property {{ ruler: string, body: boolean, office: object | null, form: object } | null} verdicts  the four governing words, stored
 */

/** @typedef {{ kind: string, part: number, government: Government }} SeatCrisis */
/** @typedef {{ power: string, kind: string, sex: string | null, officePart: number, government: Government }} StandingSeat */
/** @typedef {{ seat: string | null, way: Array<{ key: string, years?: number }> }} SeatWhy */

/**
 * @typedef {Object} SeatFacts
 * @property {'born' | 'folded'} from   'folded': no box was rolled, no reason is known, no line why is printed
 * @property {string} kind              the archetype of the power in the seat
 * @property {'male' | 'female' | null} sex  set only where the box has two forms
 * @property {number} officePart        0 to 1: the office's part of the seat's OWN row, never points
 * @property {SeatCrisis | null} crisis
 * @property {StandingSeat | null} standing  set only under an occupation: whom the town goes back to
 * @property {Government} folk          the box of the Officials or the Elders at this size and way (the reader's face)
 * @property {SeatWhy | null} why       keys, never sentences; null once the seat has changed
 * @property {boolean} vacant
 * @property {object | null} captureState
 */

/** @typedef {Government & SeatFacts & { power: string }} SeatDecision  `power`: the row in the seat; where none stands it is made */

/**
 * The row a government stood as before the fold, and the seat's own row beside it.
 * @typedef {Object} BornSeat
 * @property {number} at                the old row's place in the list
 * @property {PowerRow} row             the old row, whole but for its name (the government's name is `powerStructure.government`)
 * @property {{ power?: unknown, powerLabel?: unknown, rawPower?: unknown } | null} own  the power's own row; null where the office held itself
 */

/** @typedef {Government & SeatFacts & { v: 1, born?: BornSeat }} SeatRecord */

/**
 * @typedef {Object} PowerRow
 * @property {string} [faction]
 * @property {string} [name]
 * @property {unknown} [power]
 * @property {unknown} [rawPower]
 * @property {unknown} [backsShift]
 * @property {unknown} [powerLabel]
 * @property {string | null} [category]
 * @property {string | null} [desc]
 * @property {boolean} [isGoverning]
 * @property {unknown} [legitimacyCrisis]
 * @property {unknown} [crisisNote]
 */

/** @typedef {{ pair?: unknown }} Tie */
/** @typedef {{ parties?: unknown }} Quarrel */
/**
 * @typedef {Object} SeatedPowerStructure
 * @property {PowerRow[]} [factions]
 * @property {string | null} [governingName]
 * @property {string | null} [government]
 * @property {SeatRecord} [seat]
 * @property {Tie[]} [factionRelationships]
 * @property {Quarrel[]} [conflicts]
 */
/** @typedef {{ powerStructure?: SeatedPowerStructure | null }} SeatedSettlement */

/** The category of a row this leaf has to make, by the kind in the seat. No other row's category is ever touched. */
const CATEGORY_OF_KIND = Object.freeze(/** @type {Record<string, string>} */ ({
  noble: 'noble', merchant: 'economy', craft: 'economy', religious: 'religious', military: 'military', arcane: 'magic',
  criminal: 'criminal', government: 'government', civic: 'government', occupation: 'military',
}));

/** @param {unknown} value @returns {value is number} */
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);
/** Takes the dust of a division off, so that a whole number comes back whole. @param {number} value */
const clean = (value) => Math.round(value * 1e6) / 1e6;
/** @param {unknown} value */
const part = (value) => (isNumber(value) ? Math.max(0, Math.min(1, value)) : 0);
/** @param {PowerRow | null | undefined} row */
const nameOf = (row) => String(row?.faction || row?.name || '').trim();
/** @param {SeatedPowerStructure | null | undefined} ps @returns {PowerRow[]} */
const rowsOf = (ps) => (Array.isArray(ps?.factions) ? ps.factions.filter((row) => !!row && typeof row === 'object') : []);
/** The part of the seat's row that is not the power's own: the office's and the crisis's. @param {Pick<SeatFacts, 'officePart' | 'crisis'> | null | undefined} seat */
const seatPart = (seat) => Math.min(1, part(seat?.officePart) + part(seat?.crisis?.part));

/** @param {SeatedPowerStructure | null | undefined} ps @returns {PowerRow | null} */
function markedRowOf(ps) {
  const rows = rowsOf(ps);
  return rows.find((row) => row.isGoverning) || rows.find((row) => !!nameOf(row) && nameOf(row) === String(ps?.governingName || '')) || null;
}

/** @param {PowerRow} row @param {ReadonlyArray<string>} keys @returns {PowerRow} */
function without(row, keys) {
  if (!keys.some((key) => key in row)) return row;
  return Object.fromEntries(Object.entries(row).filter(([key]) => !keys.includes(key)));
}

/** What a marked row says of the seat rather than of the power: it moves with the mark. */
const SEAT_WORDS = Object.freeze(['legitimacyCrisis', 'crisisNote']);

/**
 * Every power's word set again from its share, by the one band table (as a change of ruler does). A row without a word gains none.
 * @param {PowerRow[]} rows @returns {PowerRow[]}
 */
function worded(rows) {
  const next = rows.map((row) => ('powerLabel' in row && isNumber(row.power) ? { ...row, powerLabel: powerLabelOf(row.power) } : row));
  keepOneDominant(/** @type {Array<{ power?: number, powerLabel?: string }>} */ (next));
  return next;
}

/**
 * The ties after the old row went: its name says the power, a power has none with itself, and one pair has one tie.
 * @param {Tie[]} ties @param {string} from @param {string} to @returns {Tie[]}
 */
function tiesOf(ties, from, to) {
  /** @param {unknown} pair */
  const said = (pair) => (Array.isArray(pair) ? pair.map((name) => (from && name === from ? to : name)) : null);
  /** @param {unknown[]} pair */
  const key = (pair) => JSON.stringify([...pair].map(String).sort());
  const own = new Set(ties.filter((tie) => Array.isArray(tie?.pair) && !(from && tie.pair.includes(from))).map((tie) => key(/** @type {unknown[]} */ (tie.pair))));
  return ties.flatMap((tie) => {
    const pair = said(tie?.pair);
    if (!pair) return [tie];
    if (pair.length > 1 && pair.every((name) => name === pair[0])) return [];
    if (!(from && /** @type {unknown[]} */ (tie.pair).includes(from))) return [tie];
    // the old row's tie with a third power: where the power has a tie of its own with it, that one stands
    return own.has(key(pair)) ? [] : [{ ...tie, pair }];
  });
}

/** @param {Quarrel[]} quarrels @param {string} from @param {string} to @returns {Quarrel[]} */
function quarrelsOf(quarrels, from, to) {
  return quarrels.flatMap((quarrel) => {
    if (!Array.isArray(quarrel?.parties)) return [quarrel];
    const parties = quarrel.parties.map((name) => (from && name === from ? to : name));
    if (parties.length > 1 && parties.every((name) => name === parties[0])) return [];
    return [from && quarrel.parties.includes(from) ? { ...quarrel, parties } : quarrel];
  });
}

/** The sum of two figures of one field, where either is one. @param {unknown} a @param {unknown} b @returns {unknown} */
const summed = (a, b) => (isNumber(a) || isNumber(b) ? (isNumber(a) ? a : 0) + (isNumber(b) ? b : 0) : a ?? b);

/**
 * Lay a decided government on a power structure: ONE marked row, the power; the government only a name beside it.
 * Returns a NEW structure. Laying the same decision twice gives the same bytes. Never adds a law marker.
 *
 * THE SHARE of the power's row, before the whole is brought to 100:
 *   - a marked row stands that is not the power (an old record's council): the power's own figure and that row's, and the row goes;
 *     where the decision's own power had no row, the new row takes the old one's place;
 *   - the structure carries a `seat` already: the parts of the outgoing seat are lifted off its row, and the row in the seat now is
 *     its own weight over (1 less the decision's two parts); a power with no weight of its own takes the office's points as they are;
 *   - neither (a birth): the row's figure is the power's own, and the same division gives the whole. A power whose whole figure is
 *     the office's (parts of 1) stands with the figure its row was handed with.
 * @param {SeatedPowerStructure} ps the roster, with or without a marked council row
 * @param {SeatDecision} decision
 * @returns {SeatedPowerStructure}
 */
export function layGovernment(ps, decision) {
  const { power, ...facts } = decision;
  const { v: _v, born: _born, ...said } = /** @type {Partial<SeatRecord>} */ (facts);
  const rows = rowsOf(ps);
  const old = ps?.seat && typeof ps.seat === 'object' ? ps.seat : null;
  const marked = markedRowOf(ps);
  const found = rows.find((row) => nameOf(row) === power) || null;
  // an unfolded record's marked row is the government itself, unless it already is the power
  const council = !old && marked && marked !== found ? marked : null;
  const parts = seatPart(decision);

  /** @type {PowerRow} */
  const seatRow = found || {
    faction: power, power: 0, desc: '', category: CATEGORY_OF_KIND[decision.kind] || 'other',
    ...(council && 'rawPower' in council ? { rawPower: 0 } : {}),
    ...(council && 'powerLabel' in council ? { powerLabel: council.powerLabel } : {}),
  };
  const words = council || marked;
  /** @param {PowerRow} row @returns {PowerRow} the row without the outgoing seat's parts */
  const ownRow = (row) => {
    if (!old || row !== marked || !isNumber(row.power)) return row;
    const lifted = seatPart(old);
    return lifted < 1 ? { ...row, power: clean(row.power * (1 - lifted)) } : row === found ? row : { ...row, power: 0 };
  };
  const mine = ownRow(seatRow);
  const whole = council ? summed(mine.power, council.power) : wholeOf();
  /** The seat's whole figure where no old row stands beside it. @returns {unknown} */
  function wholeOf() {
    if (!isNumber(mine.power)) return mine.power;
    const stays = !!old && marked === found;
    if (stays && seatPart(old) === parts && part(old.crisis?.part) === part(decision.crisis?.part)) return seatRow.power;
    if (parts < 1) return clean(mine.power / (1 - parts));
    // a power whose whole figure is the office's: it keeps the office's points, or takes those of the seat before it
    if (!old || !marked || !isNumber(marked.power)) return mine.power;
    const office = marked.power * (stays ? 1 - part(old.crisis?.part) : seatPart(old));
    const left = 1 - part(decision.crisis?.part);
    return clean((stays ? office : mine.power + office) / (left > 0 ? left : 1));
  }

  /** @type {PowerRow} */
  const laid = {
    ...without(mine, SEAT_WORDS),
    power: whole,
    ...(council && ('rawPower' in council || 'rawPower' in mine) ? { rawPower: summed(mine.rawPower, council.rawPower) } : {}),
    ...(council && 'backsShift' in council ? { backsShift: summed(mine.backsShift, council.backsShift) } : {}),
    isGoverning: true,
    ...Object.fromEntries(SEAT_WORDS.filter((key) => words && key in words).map((key) => [key, /** @type {Record<string, unknown>} */ (words)[key]])),
  };
  const bare = rows.flatMap((row) => {
    if (row === found) return [laid];
    if (row === council) return found ? [] : [laid];
    const own = ownRow(row);
    return [row.isGoverning || row === marked ? without(own, ['isGoverning', ...SEAT_WORDS]) : own];
  });
  if (!bare.includes(laid)) bare.unshift(laid);

  const shares = isOldPowerShape(bare) ? null : sharesOfPrinted(bare, 'power');
  const factions = shares ? worded(bare.map((row, i) => (row.power === shares[i] ? row : { ...row, power: shares[i] }))) : bare;

  const born = said.from === 'folded' ? bornOf({ council, own: found, at: council ? rows.indexOf(council) : -1, old, moved: marked !== found, kind: decision.kind }) : null;
  const from = council ? nameOf(council) : '';
  return {
    ...ps,
    factions,
    governingName: power,
    government: said.crisis ? said.crisis.government.name : /** @type {string} */ (said.name),
    seat: /** @type {SeatRecord} */ ({ v: 1, ...said, ...(born ? { born } : {}) }),
    ...(Array.isArray(ps?.factionRelationships) ? { factionRelationships: tiesOf(ps.factionRelationships, from, power) } : {}),
    ...(Array.isArray(ps?.conflicts) ? { conflicts: quarrelsOf(ps.conflicts, from, power) } : {}),
  };
}

/**
 * The old row kept beside a folded seat: taken at the fold, carried after it. When the seat later passes to another power, the row
 * it is weighed as takes that power's kind for its category, as a change of ruler wrote it before the fold.
 * @param {{ council: PowerRow | null, own: PowerRow | null, at: number, old: SeatRecord | null, moved: boolean, kind: string }} at
 * @returns {BornSeat | null}
 */
function bornOf({ council, own, at, old, moved, kind }) {
  if (council) {
    return {
      at,
      row: without(council, ['faction', 'name', 'isGoverning', ...SEAT_WORDS]),
      own: own ? { power: own.power, ...('powerLabel' in own ? { powerLabel: own.powerLabel } : {}), ...('rawPower' in own ? { rawPower: own.rawPower } : {}) } : null,
    };
  }
  if (!old?.born) return null;
  return moved ? { ...old.born, row: { ...old.born.row, category: kind }, own: {} } : old.born;
}

/**
 * The power's OWN weight moves by `points` (a push, an event): its row moves by them, and the office and the crisis keep the points
 * they had, so their parts are set anew. The other rows are left to the caller's own rescale, which the parts survive.
 * @param {SeatedPowerStructure} ps @param {number} points @returns {SeatedPowerStructure}
 */
export function withOwnMoved(ps, points) {
  const seat = ps?.seat;
  const row = markedRowOf(ps);
  if (!seat || !row || !isNumber(row.power) || !isNumber(points) || points === 0) return ps;
  const office = row.power * part(seat.officePart);
  const crisis = row.power * part(seat.crisis?.part);
  const own = Math.max(0, row.power - office - crisis + points);
  const power = clean(own + office + crisis);
  /** @param {number} held */
  const partOf = (held) => (power > 0 ? held / power : 0);
  return {
    ...ps,
    factions: rowsOf(ps).map((each) => (each === row ? { ...each, power } : each)),
    seat: { ...seat, officePart: partOf(office), crisis: seat.crisis ? { ...seat.crisis, part: partOf(crisis) } : seat.crisis },
  };
}

/** @param {Government} from @returns {Government} */
const governmentIn = (from) => ({
  way: from.way, box: from.box, name: from.name, title: from.title, desc: from.desc, modifier: from.modifier, modifiers: from.modifiers, verdicts: from.verdicts,
});

/**
 * The decision that stands on a structure, as `layGovernment` takes it: laid again it gives the same bytes. null without a seat.
 * @param {SeatedPowerStructure | null | undefined} ps @returns {SeatDecision | null}
 */
export function decisionOf(ps) {
  const row = markedRowOf(ps);
  if (!ps?.seat || !row) return null;
  const { v: _v, born: _born, ...facts } = ps.seat;
  return { ...facts, power: nameOf(row) };
}

/**
 * The seat under a crisis's government (its part is a part of the row as it will stand). It leaves by `withoutCrisis`.
 * @param {SeatedPowerStructure} ps @param {SeatCrisis} crisis @returns {SeatedPowerStructure}
 */
export function withCrisis(ps, crisis) {
  const decision = decisionOf(ps);
  if (!decision) return ps;
  // the office keeps its points beside the crisis's: its part is taken of what the crisis leaves
  const left = (1 - part(crisis.part)) / (1 - part(decision.crisis?.part) || 1);
  return layGovernment(ps, { ...decision, officePart: decision.officePart * left, crisis });
}

/**
 * The crisis is over: its part leaves with it and the standing government is back, with no roll.
 * @param {SeatedPowerStructure} ps @returns {SeatedPowerStructure}
 */
export function withoutCrisis(ps) {
  const decision = decisionOf(ps);
  if (!decision?.crisis) return ps;
  const left = 1 - part(decision.crisis.part);
  return layGovernment(ps, { ...decision, officePart: left > 0 ? decision.officePart / left : 0, crisis: null });
}

/**
 * The occupation is over: the seat goes back to the power, the way and the title it had, with no roll. Why it holds is no longer told.
 * @param {SeatedPowerStructure} ps @returns {SeatedPowerStructure}
 */
export function withStandingBack(ps) {
  const decision = decisionOf(ps);
  const back = decision?.standing;
  if (!decision || !back) return ps;
  return layGovernment(ps, {
    ...decision, ...back.government, power: back.power, kind: back.kind,
    sex: /** @type {'male' | 'female' | null} */ (back.sex), officePart: back.officePart, crisis: null, standing: null, why: null,
  });
}

// ── The readers ────────────────────────────────────────────────────────────

/** @param {SeatedSettlement | null | undefined} s @returns {SeatRecord | null} */
const seatOf = (s) => (s?.powerStructure?.seat && typeof s.powerStructure.seat === 'object' ? s.powerStructure.seat : null);

/** The government's name as the record holds it: the crisis's while a crisis rules. '' where there is none. @param {SeatedSettlement | null | undefined} s @returns {string} */
export function governmentNameOf(s) {
  const ps = s?.powerStructure;
  const seat = seatOf(s);
  return String(ps?.government || seat?.crisis?.government?.name || seat?.name || ps?.governingName || nameOf(markedRowOf(ps)) || '').trim();
}

/**
 * The government that rules when nothing presses: without the crisis's, and under an occupation the one the town goes back to.
 * @param {SeatedSettlement | null | undefined} s @returns {Government | null}
 */
export function standingGovernmentOf(s) {
  const seat = seatOf(s);
  return seat ? governmentIn(seat.standing ? seat.standing.government : seat) : null;
}

/** The way that rules today; null where the record holds none. @param {SeatedSettlement | null | undefined} s @returns {Way | null} */
export function wayOf(s) {
  const seat = seatOf(s);
  return seat?.crisis?.government?.way || seat?.way || null;
}

/** The name of the power in the seat; '' where no row is marked. @param {SeatedSettlement | null | undefined} s @returns {string} */
export function seatPowerOf(s) {
  return nameOf(markedRowOf(s?.powerStructure));
}

/** The ruler's title. A crisis leaves it be: only a regent brings a new one. @param {SeatedSettlement | null | undefined} s @returns {string | null} */
export function rulerTitleOf(s) {
  const seat = seatOf(s);
  return seat?.crisis?.government?.title || seat?.title || null;
}

/** Does the seat stand empty? @param {SeatedSettlement | null | undefined} s @returns {boolean} */
export function seatVacantOf(s) {
  return seatOf(s)?.vacant === true;
}

/**
 * THE ROWS A FIGURE IS RECKONED FROM, and no page's rows. A place saved before the government left the list of powers is weighed as it
 * was born: the office parted from the power again, in the place and with the words it had. Every other record: its rows as they stand.
 * @param {SeatedSettlement | null | undefined} s @returns {PowerRow[]}
 */
export function weighedRows(s) {
  const ps = s?.powerStructure;
  const rows = rowsOf(ps);
  const seat = seatOf(s);
  const born = seat?.from === 'folded' ? seat.born : null;
  const row = markedRowOf(ps);
  if (!seat || !born || !row) return rows;
  const named = { faction: governmentNameOf(s) };
  const words = Object.fromEntries(SEAT_WORDS.filter((key) => key in row).map((key) => [key, /** @type {Record<string, unknown>} */ (row)[key]]));
  if (!isNumber(row.power)) {
    const kept = { ...named, ...born.row, isGoverning: true, ...words };
    return placed(rows.flatMap((each) => (each !== row ? [each] : born.own ? [{ ...without(row, ['isGoverning', ...SEAT_WORDS]), ...born.own }] : [])), kept, born.at);
  }
  const office = born.own ? Math.round(row.power * seatPart(seat)) : row.power;
  const own = row.power - office;
  const unmoved = office === born.row.power && (!born.own || own === born.own.power);
  /** @param {PowerRow} each @param {number} power @returns {PowerRow} */
  const at = (each, power) => ({ ...each, power, ...('powerLabel' in each && !unmoved ? { powerLabel: powerLabelOf(power) } : {}) });
  const council = { ...named, ...at(born.row, office), isGoverning: true, ...words };
  return placed(rows.flatMap((each) => {
    if (each !== row) return [each];
    if (!born.own) return [];
    return [at({ ...without(row, ['isGoverning', ...SEAT_WORDS]), ...born.own }, own)];
  }), council, born.at);
}

/** @param {PowerRow[]} rows @param {PowerRow} row @param {number} at @returns {PowerRow[]} */
function placed(rows, row, at) {
  const place = Math.max(0, Math.min(rows.length, at));
  return [...rows.slice(0, place), row, ...rows.slice(place)];
}
