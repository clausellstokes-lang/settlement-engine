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
 * A FOLDED RECORD (`from: 'folded'`) was saved while the government still stood as a row. The rows the fold took off the list are
 * kept as they were born on `seat.born`, which no page prints and no reader is served, so that `weighedRows` can hand the old rows
 * to whoever reckons a figure: opening a saved place moves none.
 *
 * THE POWER IN THE SEAT NEED NOT BE THE STRONGEST. The seat is the row that carries the mark, in whatever place it stands; nothing
 * here reads the first row for it, sorts the list, or lifts the holder. The office's part may be small, and may be nothing.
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
 * @property {string | null} [first]    under a council or an assembly, the stored title of its first member; absent: the grid's
 * @property {string | null} desc
 * @property {string | null} modifier
 * @property {string[]} modifiers
 * @property {{ ruler: string, body: boolean, office: object | null, form: object } | null} verdicts  the four governing words, stored
 */

/** @typedef {{ kind: string, part: number, government: Government }} SeatCrisis */
/** @typedef {{ power: string, kind: string, sex: string | null, officePart: number, government: Government, why?: SeatWhy | null }} StandingSeat  `why`: why it ruled */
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
 * A row the fold took off the list, as it was born.
 * @typedef {Object} BornRow
 * @property {'office' | 'crisis'} by    the government's own row, or a crisis council's (its points are the crisis's part)
 * @property {number} at                the row's place in the list
 * @property {PowerRow} row             the row, whole but for the mark; the office's row bears the name the government has now
 * @property {string} [on]              the row that bears its points, where that is not the seat's (an office that held itself, under an occupation), or
 *   where a crisis's council governs nothing (R89): the power it expresses, else the seat's
 * @property {number} [part]            such a council's part (0 to 1) of that row's figure
 */
/**
 * What a folded record keeps of the list it was born with.
 * @typedef {Object} BornSeat
 * @property {BornRow[]} rows           in the order of their places
 * @property {PowerRow | null} own      what the seat's own row was before the fold (its figures, its word); null where the office held itself
 * @property {number} [sum]             the old list's sum, where it was not a hundred
 * @property {Record<string, { at: unknown, power: unknown, powerLabel?: unknown }>} [others]  every power whose figure or word the
 *   laying moved: the figure it was laid with (`at`), and what it was born with
 * @property {{ governingName?: unknown, government?: unknown }} [names]  the two names as they were born, where one was not the row's
 * @property {unknown[]} [quarrels]     the quarrels of the government with its own power, which the fold dropped (a figure counts them)
 * @property {unknown[]} [townQuarrels] the same of the settlement's own list
 */

/** @typedef {Government & SeatFacts & { v: 1, born?: BornSeat, holder?: string | null }} SeatRecord  `holder`: on a weighed record alone */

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
 *   - at a fold, a marked row stands that is not the power (an old record's council): the power's own figure and that row's, and the row goes;
 *     where the decision's own power had no row, the new row takes the old one's place;
 *   - the structure carries a `seat` already: the parts of the outgoing seat are lifted off its row, and the row in the seat now is
 *     its own weight over (1 less the decision's two parts); a power with no weight of its own takes the office's points as they are;
 *   - neither (a birth): the mark moves and no row goes; the row's figure is the power's own, and the same division gives the whole. A power whose whole figure is
 *     the office's (parts of 1) stands with the figure its row was handed with.
 * @param {SeatedPowerStructure} ps the roster, with or without a marked council row
 * @param {SeatDecision} decision
 * @returns {SeatedPowerStructure}
 */
export function layGovernment(ps, decision) {
  const { power, ...facts } = decision;
  const { v: _v, born: handed, ...said } = /** @type {Partial<SeatRecord>} */ (facts);
  const rows = rowsOf(ps);
  const old = ps?.seat && typeof ps.seat === 'object' ? ps.seat : null;
  const marked = markedRowOf(ps);
  const found = rows.find((row) => nameOf(row) === power) || null;
  // an unfolded record's marked row is the government itself, unless it already is the power. At a birth no government is a row: a
  // marked row that the decision does not name is a power whose first answer did not hold, and it keeps its row and its figure
  const council = decision.from === 'folded' && !old && marked && marked !== found ? marked : null;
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

  const kept = said.from !== 'folded' ? null : handed || bornOf({ council, own: found, at: council ? rows.indexOf(council) : -1, old, moved: marked !== found, decision });
  const born = kept && !old ? { ...kept, ...laidBeside(bare, factions, laid) } : kept;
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
 * What the laying moved of the list it was handed: its sum where that was not a hundred, and each row whose figure or word is another.
 * @param {PowerRow[]} before @param {PowerRow[]} after @param {PowerRow} seat the row in the seat, which `own` tells
 * @returns {Pick<BornSeat, 'sum' | 'others'>}
 */
function laidBeside(before, after, seat) {
  const sum = clean(before.reduce((all, row) => all + (isNumber(row.power) ? row.power : 0), 0));
  /** @type {NonNullable<BornSeat['others']>} */
  const others = {};
  before.forEach((row, i) => {
    const moved = row.power !== after[i].power;
    if (row === seat ? moved : moved || row.powerLabel !== after[i].powerLabel) {
      others[nameOf(row)] = { at: after[i].power, power: row.power, ...(row !== seat && 'powerLabel' in row ? { powerLabel: row.powerLabel } : {}) };
    }
  });
  return { ...(sum === 100 || !sum || after === before ? {} : { sum }), ...(Object.keys(others).length ? { others } : {}) };
}

/** What the seat's own row was before a fold: its figures and its word. @param {PowerRow} row @returns {PowerRow} */
export const bornFiguresOf = (row) => Object.fromEntries(['power', 'powerLabel', 'rawPower'].filter((key) => key in row).map((key) => [key, /** @type {Record<string, unknown>} */ (row)[key]]));

/** A row as it stands on `seat.born`: without the mark and the words that go with it. @param {PowerRow} row @returns {PowerRow} */
export const bornRowOf = (row) => without(row, ['isGoverning', ...SEAT_WORDS]);

/**
 * The old rows kept beside a folded seat: taken at the fold, carried after it. When the seat later passes to another power, the row
 * the government is weighed as takes that power's kind for its category, as a change of ruler wrote it before the fold. A crisis's
 * row goes with the crisis.
 * @param {{ council: PowerRow | null, own: PowerRow | null, at: number, old: SeatRecord | null, moved: boolean, decision: SeatDecision }} at
 * @returns {BornSeat | null}
 */
function bornOf({ council, own, at, old, moved, decision }) {
  if (council) return { rows: [{ by: 'office', at, row: bornRowOf(council) }], own: own ? bornFiguresOf(own) : null };
  if (!old?.born) return null;
  const rows = decision.crisis ? old.born.rows : old.born.rows.filter((each) => each.by !== 'crisis' || !!each.on);
  if (!moved) return { ...old.born, rows };
  const back = old.standing?.power === decision.power;
  return {
    ...old.born,
    rows: back ? rows : rows.map((each) => (each.by === 'office' ? { ...each, row: { ...each.row, category: decision.kind } } : each)),
    own: seatPart(decision) >= 1 ? null : {},
  };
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
  way: from.way, box: from.box, name: from.name, title: from.title, ...(from.first ? { first: from.first } : {}), desc: from.desc, modifier: from.modifier, modifiers: from.modifiers, verdicts: from.verdicts,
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
    sex: /** @type {'male' | 'female' | null} */ (back.sex), officePart: back.officePart, crisis: null, standing: null, why: back.why ?? null,
  });
}

/**
 * Is the marked row the power itself? Yes where the record carries a seat; no on a weighed record, whose mark is the office's again,
 * nor on a record from before the government left the list.
 * @param {SeatedPowerStructure | null | undefined} ps @returns {boolean}
 */
export const markIsThePower = (ps) => !!ps?.seat && ps.seat.holder === undefined;

/**
 * What the power in the seat weighs without its office and without a crisis: its OWN weight. On any other record the marked row's figure.
 * @param {SeatedPowerStructure | null | undefined} ps @returns {number}
 */
export function ownWeightOf(ps) {
  const row = markedRowOf(ps);
  if (!row || !isNumber(row.power)) return 0;
  return markIsThePower(ps) ? row.power * (1 - seatPart(ps?.seat)) : row.power;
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

/**
 * The name of the power in the seat, by the mark and by nothing else: never the first row, never the strongest. '' where none is marked.
 * @param {SeatedSettlement | null | undefined} s @returns {string}
 */
export function seatPowerOf(s) {
  return nameOf(rowsOf(s?.powerStructure).find((row) => row.isGoverning === true));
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
  /** What the laying moved of a row, where the row still stands as it was laid. @param {PowerRow} each */
  const kept = (each) => { const held = born.others?.[nameOf(each)]; return held && held.at === each.power ? held : null; };
  /** A row's figure on the scale the list was born with. @param {PowerRow} each @returns {unknown} */
  const figure = (each) => {
    if (!isNumber(each.power)) return each.power;
    const held = kept(each);
    return held ? held.power : born.sum ? Math.round((each.power * born.sum) / 100) : each.power;
  };
  /** The row with this figure: its word as born where the figure is the one it was born with. @param {PowerRow} each @param {unknown} power */
  const at = (each, power) => (each.power === power ? each
    : { ...each, power, ...('powerLabel' in each && isNumber(power) ? { powerLabel: powerLabelOf(power) } : {}) });

  const office = born.rows.find((each) => each.by === 'office');
  // an older shape: the government was a word beside the powers already, and the mark is the power's own
  if (!office) return rows.map((each) => { const held = kept(each); return held ? without({ ...each, ...held }, ['at']) : at(each, figure(each)); });
  const crises = born.rows.filter((each) => each.by === 'crisis' && !each.on);
  /** The crisis's councils whose points another figure holds. @type {BornRow[]} */
  const leant = born.rows.filter((each) => each.by === 'crisis' && !!each.on);
  /** @param {BornRow} each @param {unknown} total @returns {number} */
  const leantPoints = (each, total) => (isNumber(total) ? Math.round(total * part(each.part)) : 0);
  const whole = figure(row);
  const points = isNumber(whole);
  const onSeat = leant.filter((each) => each.on === nameOf(row));
  const beside = leant.filter((each) => each.on !== nameOf(row));
  const leaning = onSeat.reduce((sum, each) => sum + leantPoints(each, whole), 0);
  const pressed = (points && crises.length ? Math.round(whole * part(seat.crisis?.part)) : 0) + leaning;
  const bearer = office.on ? rows.find((each) => nameOf(each) === office.on) : null;
  const held = !points ? 0 : bearer ? Number(figure(bearer)) || 0 : born.own ? Math.round(whole * seatPart(seat)) - pressed : whole - pressed;
  const crisisSum = crises.reduce((sum, each) => sum + (isNumber(each.row.power) ? each.row.power : 0), 0);
  let left = pressed - leaning;
  /** @param {BornRow} each @param {number} i @returns {unknown} */
  const crisisFigure = (each, i) => {
    if (!isNumber(each.row.power)) return each.row.power;
    const share = i === crises.length - 1 ? left : Math.round(((pressed - leaning) * each.row.power) / (crisisSum || 1));
    left -= share;
    return share;
  };

  const words = Object.fromEntries(SEAT_WORDS.filter((key) => key in row).map((key) => [key, /** @type {Record<string, unknown>} */ (row)[key]]));
  const name = seat.crisis || seat.standing ? String(standingGovernmentOf(s)?.name) : governmentNameOf(s);
  const parted = rows.flatMap((each) => {
    if (each === bearer) return [];
    if (each !== row) {
      const held = kept(each);
      const stands = held ? without({ ...each, ...held }, ['at']) : at(each, figure(each));
      const taken = beside.filter((council) => council.on === nameOf(each)).reduce((sum, council) => sum + leantPoints(council, figure(each)), 0);
      return [taken && isNumber(stands.power) ? { ...stands, power: stands.power - taken } : stands];
    }
    if (!born.own) return [];
    const own = { ...bornRowOf(row), ...born.own };
    return [points ? at(own, whole - (bearer ? 0 : held) - pressed) : own];
  });
  /** @type {BornRow[]} */
  const back = [
    { ...office, row: { ...(points ? at(office.row, held) : office.row), ...named(office.row, name), isGoverning: true, ...words } },
    ...crises.map((each, i) => ({ ...each, row: at(each.row, crisisFigure(each, i)) })),
    ...leant.map((each) => ({ ...each, row: at(each.row, leantPoints(each, each.on === nameOf(row) ? whole : figure(/** @type {PowerRow} */ (rows.find((r) => nameOf(r) === each.on) || row)))) })),
  ].sort((a, b) => a.at - b.at);
  for (const each of back) parted.splice(Math.max(0, Math.min(parted.length, each.at)), 0, each.row);
  return parted;
}

/** A row's name keys, set to a name. @param {PowerRow} row @param {string} name @returns {PowerRow} */
const named = (row, name) => ({ faction: name, ...('name' in row ? { name } : {}) });

/**
 * THE RECORD A FIGURE IS RECKONED FROM: a folded place with its weighed rows, its quarrels and its governing name as they were born, for
 * a reader that takes the whole settlement. `seat.holder` says whose row the seat's power is there, since the mark is the office's.
 * Every other record is handed back as it is, the same object. No page prints it.
 * @template T @param {T} s @returns {T}
 */
export function weighedRecord(s) {
  const settlement = /** @type {SeatedSettlement | null | undefined} */ (s);
  const seat = seatOf(settlement);
  const born = seat?.from === 'folded' ? seat.born : null;
  const ps = settlement?.powerStructure;
  if (!seat || !born || !ps) return s;
  const factions = weighedRows(settlement);
  const office = nameOf(factions.find((row) => row.isGoverning));
  const { born: _born, ...facts } = seat;
  // under an occupation the town was weighed with its own holder in the seat, and the occupiers among the powers beside it
  const beneath = seat.standing;
  const holder = beneath ? (part(beneath.officePart) < 1 ? beneath.power : null) : born.own ? String(born.own.faction || nameOf(markedRowOf(ps))) : null;
  const { governingName: _g, government: _w, ...rest } = ps;
  const quarrels = /** @type {{ conflicts?: unknown[] }} */ (settlement).conflicts;
  return /** @type {T} */ (/** @type {unknown} */ ({
    ...settlement,
    ...(born.townQuarrels?.length ? { conflicts: [...(quarrels || []), ...born.townQuarrels] } : {}),
    powerStructure: {
      ...rest, factions, ...(born.names || { governingName: office, government: office }),
      ...(born.quarrels?.length ? { conflicts: [...(ps.conflicts || []), ...born.quarrels] } : {}),
      seat: { ...facts, ...(beneath ? { kind: beneath.kind } : {}), holder },
    },
  }));
}
