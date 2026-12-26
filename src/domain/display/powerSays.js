/**
 * domain/display/powerSays.js: WHAT EACH POWER SAYS (2026-12-25). On the page Power every power speaks: a line or two of its
 * own place, one of the settlement as it is today, and one of every other power on the page.
 *
 *   powerSaysOf(settlement, lines, { order })   the name of each power -> its rows, in the order they are printed
 *
 * THE LINES ARE HANDED IN (`data/powerSays/`, one file a speaker), so this module holds no word of theirs and the file that is
 * loaded late is the page's to choose. THE RECORD IS THE ONE THE PAGE IS HANDED, and nothing else is read: a power that is not
 * in it is neither heard nor spoken of.
 *
 * WHO SPEAKS AS WHAT. The kind of a power is its row's (`seat/majorPowers.js :: powerOfRow`, a name from before the simpler
 * names read as the new one); the folk are the elders of a small place and the officials of a larger one; a second group speaks
 * as the kind it was minted of; the occupiers and every other power speak as `general`.
 *
 * WHO RULES AND WHO CAME WITH A CRISIS SEE IT FROM THE INSIDE (`cellsOfToday`): the occupiers speak of the settlement they hold, a power
 * that its crisis raised speaks of that crisis as its own, and the one in the seat has lines of its own where nobody has been chosen
 * to rule or nobody agrees who does.
 *
 * WHICH LINE OF A CELL. By the settlement's own id, which its birth gives it and every copy keeps (never by its seed, which a shared
 * copy does not hold), and by the two that speak and are spoken of: one of the known powers by its kind, since a settlement has one of each, a second group or
 * any other by its name as first given. So the maker's page and a shared one choose alike, and a new name changes no word. It goes
 * through the rendezvous rank (`kernel/proseHash.js`): no draw, no place in a list, so an edit that leaves a cell alone leaves
 * its words alone. NO SENTENCE STANDS TWICE ON A PAGE: the powers are asked in the record's order, a second group after them all,
 * and each takes the first line of its rank that nobody has said. A line that names what this place does not have is passed over
 * (`powerSaysNeeds.js`: the door and the roof of the faithful, where no house of worship stands, and streets in a small place).
 * Where a cell has nothing left, the next cell that is as true is asked (`LOOSER`).
 *
 * A POWER THAT A CRISIS RAISED IS SPOKEN OF AS THAT (`raised`, round 1 of 2026-12-25), as the occupiers are: what is said of any power of more
 * weight, or of less, was not true of those who hold the grain or the debt. Only who did not know it before speaks of it as new (`KNOWN_TO`). AND TWO THAT SHARE A MEMBER ARE NO STRANGERS (`areNoStrangers`).
 *
 * Pure: no randomness, no clock, no write, no import of the generators.
 * @enforced-by tests/domain/display/powerSays.test.js
 */
import { basePowerNameAtBirth } from '../../data/basePowerNames.js';
import { blocOldName } from '../../data/blocNames.js';
import { CRISIS_ROWS, gridPowerOf } from '../../data/governmentGrid.js';
import { rankRendezvous } from '../../kernel/proseHash.js';
import { derivePowerStrata } from '../dossier/powerStrata.js';
import { powerLabelOf } from '../factions/powerBands.js';
import { crisisContainer, crisisOf } from '../facts/crisisKind.js';
import { migrationDirectionOfStress } from '../migrationDirection.js';
import { prosperityLabelOf } from '../prosperityRank.js';
import { powerOfRow } from '../seat/majorPowers.js';
import { stabilityBandOf } from './labelBands.js';
import { mayBeSaidIn, saysTheyAreStrangers } from './powerSaysNeeds.js';
import { burnsItsDead } from './riteOfTheDead.js';
import { andTheHunt } from './powerSaysNeeds.js'; // R2 PERSONS, class 12: a line of its own
import { thorpePrinted } from './thorpePrinted.js';

/** @typedef {Readonly<Record<string, ReadonlyArray<string>>>} Cells */
/** @typedef {Readonly<{ pairs: Readonly<Record<string, Cells>>, rest: Cells, burned?: Readonly<Record<string, string>> }>} SpeakerLines `burned`: a line that speaks of graves -> how it is said where the dead are burned */
/** @typedef {Readonly<Record<string, SpeakerLines>>} PowerLines the speaker -> its lines */
/** @typedef {{ speaker: string, of: string | null, cell: string, situation: string }} SaidFrom where one line was chosen: its speaker's file, the one spoken of in `pairs` (null: a cell of `rest`), its
 *   cell, and the cell that says how things stand (the same, but where that had no line left and a looser one gave its own) */
/** @typedef {{ about: 'self' | 'place' | 'power', of: string, text: string, from: SaidFrom[] }} SaidRow `of`: the power spoken of by the name in the record, or the word for the settlement; `from`: one for each line of the text, in its order */
/** @typedef {{ faction?: unknown, name?: unknown, formerNames?: unknown, contestsNiche?: unknown, of?: unknown, kind?: unknown, category?: unknown }} RosterRow */
/**
 * @typedef {{ id?: unknown, name?: unknown, tier?: unknown, economicState?: { prosperity?: unknown } | null,
 *   npcs?: unknown, powerStructure?: { factions?: unknown, factionRelationships?: unknown, conflicts?: unknown, stability?: unknown, publicLegitimacy?: { label?: unknown } | null } | null }} SaysRecord what is read of a settlement
 */
/** @typedef {{ row: RosterRow, name: string, born: string, kind: string, second: boolean, rules: boolean, power: number, label: string, at: number }} Power `at`: its place in the record */

/** The ten that speak, one file each. */
export const SPEAKERS = Object.freeze(['merchants', 'artisans', 'religion', 'military', 'nobility', 'mages', 'crime', 'elders', 'officials', 'general']);
export const SEATS = Object.freeze(['they', 'we', 'none']);
export const WEIGHTS = Object.freeze(['more', 'less']);
export const TIES = Object.freeze(['friends', 'rivals', 'none']);
export const LABELS = Object.freeze(['dominant', 'strong', 'significant', 'minor', 'suppressed']);
export const STANDINGS = Object.freeze(['backed', 'tolerated', 'doubted']);
export const PLACES = Object.freeze(['poor', 'rich', 'uneasy', 'forced', 'quiet']);
/** The crises of rule itself: whoever holds the seat has lines of its own in them (`crisis.<kind>.rules`). */
export const RULE_CRISES = Object.freeze(['politically_fractured', 'succession_void']);
/** A power that a crisis raised, by the name it was born with -> its cell in the lines of `general`: that crisis from the inside. @type {Readonly<Record<string, string>>} */
export const INSIDE = Object.freeze({
  ...Object.fromEntries(CRISIS_ROWS.rebels.map((name) => [name, 'crisis.insurgency.own'])),
  'Revolt Leadership': 'crisis.slave_revolt.own', 'Grain Holders': 'crisis.famine.own', "Creditor's Representative": 'crisis.indebted.own',
  "Newcomers' Settlement": 'crisis.mass_migration.own', 'New Faith Community': 'crisis.religious_conversion.new',
  'Reform Congregation': 'crisis.religious_conversion.breakaway', 'Underground Old Faith': 'crisis.religious_conversion.old',
});

const SMALL = Object.freeze(['thorp', 'thorpe', 'hamlet', 'village']);
const LARGE = Object.freeze(['city', 'metropolis']);
/** The kinds of tie the record holds (`powerStructure.factionRelationships`), as friends or as rivals. @type {Readonly<Record<string, string>>} */
const TIE_OF = Object.freeze({
  symbiotic: 'friends', dependent: 'friends', subordinate: 'friends', corrupted: 'friends', tense: 'rivals', competitive: 'rivals',
});
/** @type {Readonly<Record<string, string>>} */
const STANDING_OF = Object.freeze({ Endorsed: 'backed', Approved: 'backed', Tolerated: 'tolerated', Contested: 'doubted', 'Legitimacy Crisis': 'doubted' });
/** @type {Readonly<Record<string, string>>} */
const PURSE_OF = Object.freeze({ subsistence: 'poor', struggling: 'poor', poor: 'poor', prosperous: 'rich', wealthy: 'rich' });
const FORCED = Object.freeze(['Ordered', 'Enforced Order', 'Suppressed', 'Rigid']);
const CALM = Object.freeze(['Stable']);
const PURSE_FIRST = Object.freeze(['poor', 'rich', 'uneasy', 'forced']);
const PEACE_FIRST = Object.freeze(['uneasy', 'forced', 'poor', 'rich']);
/** What each kind looks at first. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
const CARES_FOR = Object.freeze({
  merchants: PURSE_FIRST, artisans: PURSE_FIRST, nobility: PURSE_FIRST, general: PURSE_FIRST,
  military: PEACE_FIRST, crime: PEACE_FIRST, elders: PEACE_FIRST, officials: PEACE_FIRST, mages: PEACE_FIRST,
  religion: Object.freeze(['poor', 'uneasy', 'forced', 'rich']),
});

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/** @param {unknown} v @returns {unknown[]} */
const list = (v) => (Array.isArray(v) ? v : []);

/** @param {SaysRecord | null | undefined} settlement @returns {string} */
const sizeOf = (settlement) => str(settlement?.tier).toLowerCase();
/** Whether it is of the three small sizes, by which the small and the large lines are told apart. @param {SaysRecord | null | undefined} settlement @returns {boolean} */
const isSmall = (settlement) => SMALL.includes(sizeOf(settlement));
/** The word a line's `{place}` takes: the size's own, for the page states the size as a fact; a metropolis is a city in speech.
 * @param {SaysRecord | null | undefined} settlement @returns {'thorp' | 'hamlet' | 'village' | 'town' | 'city'} */
export function placeWordOf(settlement) {
  const size = sizeOf(settlement);
  if (size === 'thorpe') return 'thorp';
  return size === 'thorp' || size === 'hamlet' || size === 'village' ? size : LARGE.includes(size) ? 'city' : 'town';
}

/** The category of a row -> the known power of it. @type {Readonly<Record<string, string>>} */
const OF_CATEGORY = Object.freeze({ religious: 'religion', military: 'military', noble: 'nobility', magic: 'mages', criminal: 'crime', government: 'folk', economy: 'merchants' });
/** The kind of a power its maker renamed, where the copy no longer holds its earlier names (a shared one): by what was written on it at the rename (`facts/powerKind.js`). @param {RosterRow | null | undefined} row @returns {string | null} */
function kindKept(row) {
  const kept = /** @type {{ dmFace?: unknown, occupier?: unknown, craftPower?: unknown } | null | undefined} */ (row?.kind);
  if (!kept || typeof kept !== 'object' || list(row?.formerNames).length || row?.of || row?.contestsNiche || kept.occupier || list(kept.dmFace).length) return null;
  return kept.craftPower ? 'artisans' : OF_CATEGORY[str(row?.category)] ?? null;
}

/** The speaker a power is. @param {RosterRow | null | undefined} row @param {boolean} small @returns {string} */
export function speakerOf(row, small) {
  const old = [row?.faction ?? row?.name, ...list(row?.formerNames)].map((name) => basePowerNameAtBirth(String(name ?? '')));
  const power = row?.contestsNiche && row?.of ? gridPowerOf(row.of) : powerOfRow(row) ?? powerOfRow({ faction: old[0], formerNames: old.slice(1) }) ?? kindKept(row);
  if (power === 'folk') return small ? 'elders' : 'officials';
  return power && SPEAKERS.includes(power) ? power : 'general';
}

/** The powers of the record, as this page reads them. @param {SaysRecord} settlement @returns {Power[]} */
function powersOf(settlement) {
  const small = isSmall(settlement);
  return derivePowerStrata(/** @type {Parameters<typeof derivePowerStrata>[0]} */ (settlement)).roster.filter((r) => r.name).map((r, at) => {
    const row = /** @type {RosterRow} */ (r.faction);
    const kind = speakerOf(row, small);
    const second = !!row?.contestsNiche && kind !== 'general';
    const label = str(r.powerLabel).toLowerCase();
    return {
      row, name: r.name, kind, second,
      born: kind === 'general' || second ? str(list(row?.formerNames)[0]) || r.name : kind === 'elders' || kind === 'officials' ? 'folk' : kind,
      rules: r.powerRole === 'ruler', power: Number(r.power) || 0,
      label: LABELS.includes(label) ? label : powerLabelOf(Number(r.power)).toLowerCase(), at,
    };
  });
}

/** How two powers stand to each other: by their tie, else by a quarrel the two are the parties of. @param {SaysRecord | null | undefined} settlement @param {string} a @param {string} b @returns {string} */
export function tieBetween(settlement, a, b) {
  const both = (/** @type {unknown} */ pair) => Array.isArray(pair) && pair.includes(a) && pair.includes(b);
  const ties = /** @type {Array<{ pair?: unknown, type?: unknown } | null>} */ (list(settlement?.powerStructure?.factionRelationships));
  const tie = ties.find((each) => both(each?.pair) && Object.hasOwn(TIE_OF, String(each?.type)));
  if (tie) return TIE_OF[String(tie.type)];
  const quarrels = /** @type {Array<{ parties?: unknown } | null>} */ (list(settlement?.powerStructure?.conflicts));
  return quarrels.some((each) => both(each?.parties)) ? 'rivals' : 'none';
}

/** How the ruler is taken. @param {SaysRecord | null | undefined} settlement @returns {string} */
export function standingOf(settlement) {
  const label = String(settlement?.powerStructure?.publicLegitimacy?.label);
  return Object.hasOwn(STANDING_OF, label) ? STANDING_OF[label] : 'tolerated';
}

/** What a kind sees first of the settlement on a day without a crisis. @param {SaysRecord | null | undefined} settlement @param {string} kind @returns {string} */
export function placeCellOf(settlement, kind) {
  const purse = prosperityLabelOf(settlement?.economicState?.prosperity).toLowerCase();
  const band = stabilityBandOf(str(settlement?.powerStructure?.stability));
  const peace = !band || CALM.includes(band) ? '' : FORCED.includes(band) ? 'forced' : 'uneasy';
  const stands = [Object.hasOwn(PURSE_OF, purse) ? PURSE_OF[purse] : '', peace];
  return CARES_FOR[kind].find((cell) => stands.includes(cell)) ?? 'quiet';
}

/** Whether a power is one that a crisis raised, by the name it was born with, and that crisis is not over: a power can outlast it. @param {Power} p @param {ReadonlyArray<string>} crises the crises of today @returns {boolean} */
const cameWithACrisis = (p, crises) => {
  const inside = p.kind === 'general' ? INSIDE[String(blocOldName(p.born))] : undefined;
  return !!inside && crises.includes(inside.split('.')[1]);
};

/** Who knew a power before its crisis raised it: those of its own kind, or who have its trade. Everybody knew the old faith. @type {Readonly<Record<string, string>>} */
const KNOWN_TO = Object.freeze({
  'Underground Old Faith': 'everybody', 'Loyalist Noble Opposition': 'nobility', "Reform Stewards' Coalition": 'nobility', "Journeymen's League": 'artisans', "Creditor's Representative": 'officials',
});
/** @param {Power} me @param {Power} them @returns {boolean} */
const knewBefore = (me, them) => { const known = KNOWN_TO[String(blocOldName(them.born))]; return known === 'everybody' || known === me.kind; };

/**
 * Whether two powers know each other's people: somebody openly sits in both. Only what every copy of the record shows is asked, so a hidden
 * seat is never told by a line that is missing, and a marriage, which the reader's face does not hold, is not asked.
 * @param {SaysRecord} settlement @param {string} a @param {string} b @returns {boolean}
 */
function areNoStrangers(settlement, a, b) {
  const people = /** @type {Array<{ id?: unknown, memberships?: unknown } | null>} */ (list(settlement.npcs));
  const seatIn = (/** @type {{ memberships?: unknown } | null} */ n, /** @type {string} */ power) => /** @type {Array<{ power?: unknown, rank?: unknown, veiled?: unknown } | null>} */ (list(n?.memberships)).find((m) => m?.power === power && m?.veiled !== true);
  return people.some((n) => seatIn(n, a) && seatIn(n, b));
}

/** The cells a speaker is asked for when it speaks of another power, the truest first. @param {Power} me @param {Power} them @param {SaysRecord} settlement @param {ReadonlyArray<string>} [crises] the crises of today @returns {Array<{ of: string | null, cell: string }>} `of`: the power spoken of in `pairs`, null in `rest` */
export function cellsAbout(me, them, settlement, crises = crisesOf(settlement)) {
  const weight = them.power >= me.power ? 'more' : 'less';
  const pair = (/** @type {string} */ of) => {
    const seat = them.rules ? 'they' : me.rules ? 'we' : 'none';
    const tie = tieBetween(settlement, me.name, them.name);
    // LOOSER: a tie left unsaid is no untruth, and what is said of any power that counts for more, or for less, is true of this one
    return [...[...new Set([tie, 'none'])].map((each) => ({ of, cell: `${seat}.${weight}.${each}` })), ...(of === 'anyone' ? [] : [{ of: null, cell: `other.${weight}` }])];
  };
  if (cameWithACrisis(them, crises) && !knewBefore(me, them)) return [{ of: null, cell: 'raised' }];
  if (me.kind === 'general') return pair('anyone');
  if (me.kind === them.kind) return [{ of: null, cell: me.second && !(them.second && me.at < them.at) ? 'own.second' : 'own.first' }];
  if (powerOfRow(them.row) === 'occupiers') return [{ of: null, cell: 'occupiers' }];
  if (them.kind === 'general') return [{ of: null, cell: `other.${weight}` }];
  return pair(them.kind);
}

/** The crises they speak of, in the record's order. People who leave are none: the lines of a migration are of those who arrive. @param {SaysRecord} settlement @returns {string[]} */
function crisesOf(settlement) {
  const leaving = migrationDirectionOfStress(crisisContainer(settlement)) === 'departures';
  return crisisOf(settlement).kinds.filter((kind) => !(leaving && kind === 'mass_migration'));
}

/** The cells a power is asked for when it speaks of the settlement as it is today, the truest first. @param {Power} me @param {SaysRecord} settlement @param {ReadonlyArray<string>} crises @param {number} turn its place on the page: two crises are taken in turns @returns {string[]} */
export function cellsOfToday(me, settlement, crises, turn) {
  if (powerOfRow(me.row) === 'occupiers') return ['place.occupiers'];
  const today = `place.${placeCellOf(settlement, me.kind)}`;
  const inside = me.kind === 'general' ? INSIDE[String(blocOldName(me.born))] : undefined;
  if (inside && crises.includes(inside.split('.')[1])) return [inside, today];
  const kind = crises[turn % crises.length];
  return kind ? [`crisis.${kind}${me.rules && RULE_CRISES.includes(kind) ? '.rules' : ''}`, today] : [today];
}

/** The rows of every power. @param {SaysRecord | null | undefined} settlement @param {PowerLines} lines @param {{ order?: ReadonlyArray<string>, onAsk?: (kind: string, of: string | null, cell: string, left: number) => void }} [options]
 *   order: the names as the page lists them (the record's own order where none is handed); onAsk: told of each cell asked, and how many of its lines were still unsaid
 * @returns {Map<string, SaidRow[]>} */
export function powerSaysOf(settlement, lines, { order = [], onAsk } = {}) {
  /** @type {Map<string, SaidRow[]>} */
  const out = new Map();
  if (!settlement?.powerStructure || !lines) return out;
  const powers = powersOf(settlement);
  const word = thorpePrinted(String(placeWordOf(settlement))); // as the site prints the smallest size
  const key = str(settlement.id) || str(settlement.name);
  const size = isSmall(settlement) ? 'small' : 'large';
  const standing = standingOf(settlement);
  const mayBeSaid = andTheHunt(settlement, mayBeSaidIn(settlement, size === 'small'));
  const burned = burnsItsDead(settlement);
  const crises = crisesOf(settlement);
  const place = (/** @type {Power} */ p) => { const at = order.indexOf(p.name); return at < 0 ? powers.length + p.at : at; };
  const listed = [...powers].sort((a, b) => place(a) - place(b));
  const shown = [...listed.filter((p) => p.rules), ...listed.filter((p) => !p.rules)];
  /** @type {Set<string>} */
  const said = new Set();

  /** @param {Power} me @param {string} about @param {Array<{ of: string | null, cell: string }>} cells @param {boolean} [known] whether the two are no strangers @returns {{ text: string, from: SaidFrom } | null} */
  const say = (me, about, cells, known = false) => {
    const speaker = Object.hasOwn(lines, me.kind) ? lines[me.kind] : null;
    /** @type {{ text: string, from: SaidFrom } | null} */
    let spare = null;
    for (const { of, cell } of cells) {
      const from = of === null ? speaker?.rest : speaker?.pairs?.[of];
      const pool = from && Object.hasOwn(from, cell) ? from[cell] : [];
      const ranked = rankRendezvous(pool, `${key}::${me.born}::${about}`, (line) => line).filter((line) => mayBeSaid(me.kind, of, line) && !(known && saysTheyAreStrangers(line)))
        .map((line) => (burned && speaker?.burned && Object.hasOwn(speaker.burned, line) ? speaker.burned[line] : line).replaceAll('{place}', word));
      const free = ranked.filter((line) => !said.has(line));
      onAsk?.(me.kind, of, cell, free.length);
      const chosen = { speaker: me.kind, of, cell, situation: cells[0].cell };
      if (free.length) { said.add(free[0]); return { text: free[0], from: chosen }; }
      if (!spare && ranked.length) spare = { text: ranked[0], from: chosen };
    }
    return spare;
  };
  const rest = (/** @type {string[]} */ ...cells) => cells.map((cell) => ({ of: null, cell }));

  for (const me of [...powers.filter((p) => !p.second), ...powers.filter((p) => p.second)]) {
    /** @type {SaidRow[]} */
    const rows = [];
    const add = (/** @type {SaidRow['about']} */ about, /** @type {string} */ of, /** @type {Array<{ text: string, from: SaidFrom } | null>} */ parts) => {
      const saidLines = parts.flatMap((part) => (part ? [part] : []));
      if (saidLines.length) rows.push({ about, of, text: saidLines.map((line) => line.text).join(' '), from: saidLines.map((line) => line.from) });
    };
    add('self', me.name, [
      say(me, 'self', rest(`self.${me.label}.${me.rules ? 'rules' : 'not'}.${size}`)),
      me.rules ? say(me, 'seat', rest(`seat.${standing}`)) : null,
    ]);
    add('place', word, [say(me, 'place', rest(...cellsOfToday(me, settlement, crises, listed.indexOf(me))))]);
    for (const them of shown) {
      if (them === me) continue;
      add('power', them.name, [
        say(me, them.born, cellsAbout(me, them, settlement, crises), areNoStrangers(settlement, me.name, them.name)),
        them.rules ? say(me, 'ruler', rest(`ruler.${standing}`)) : null,
      ]);
    }
    out.set(me.name, rows);
  }
  return out;
}
