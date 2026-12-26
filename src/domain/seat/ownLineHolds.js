/**
 * domain/seat/ownLineHolds.js: DOES A POWER'S OWN LINE HOLD OF THE POWER THAT STANDS THERE? (SLIPS POWER, the second round, 2026-12-25)
 *
 * A power's line says how big it is, how settled, how rich or poor, and whether anybody leads it. It was written from one raw figure, and
 * nothing asked who the power's people are, which institutions they run and what share the power came to hold. Here every such line has its
 * condition, read off the finished record: a line that does not hold gives way to a ready line of the power's kind (`data/powerDescriptionLines.js`),
 * and a sentence that a crisis added says the same without what is not so.
 *
 * TWO READERS, ONE RULE: the birth's end and every change (`generators/power/ownLines.js`), and the page (`dossier/powerStrata.js ::
 * powerDescShownOf`), so that a settlement saved before prints what a new one is born with. Of a line that holds nothing is touched.
 *
 * Pure: no roll, no clock, no write.
 * @enforced-by tests/domain/seat/ownLineHolds.test.js
 */
import { BASE_POWER_RENAMES } from '../../data/basePowerNames.js';
import { backingRowFor } from '../../data/institutionBacking.js';
import { POWER_DESCRIPTION_LINES } from '../../data/powerDescriptionLines.js';
import { fnv1a32 } from '../../kernel/proseHash.js';
import { pickKeyOf } from '../display/pickKey.js';
import { isAnOpeningOfTheForge } from '../../data/powerOpenings.js';
import { CLERGY_AT_MARGINS, CLERGY_WITH_WEIGHT, LABEL_RANK, WORTH_BUYING_WITHIN, oneOfTheThree } from '../factions/clergyLines.js';
import { activeCrisisTypes } from '../facts/crisisKind.js';
import { defenceOf } from '../facts/defence.js';
import { liveInstitutionNames } from '../facts/liveInstitutionNames.js';
import { hasInstitution } from '../facts/institutions.js';
import { isMarketInstitution } from '../facts/market.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { magicPractitioners } from '../magicReliance.js';
import { isCriminalPower } from '../people/allegiance.js';
import { prosperityLabelOf, prosperityRank01 } from '../prosperityRank.js';
import { ruledByTheGrid } from './seatLaw.js';

/** @typedef {Record<string, any>} Rec */
/**
 * What the conditions read. @typedef {{ row: Rec, rows: Rec[], members: Rec[], first: Rec | undefined, houses: (kind: string) => string[], names: string[],
 *   defence: ReturnType<typeof defenceOf>, poor: boolean, thin: boolean, grid: boolean, docks: boolean, towers: boolean, casters: boolean, magicHouses: boolean, crises: string[] }} Ground
 */

/** From this part of the ruler's share a power is told as near it. */
const NEAR_THE_SEAT = 0.85;
/** A power's name as a birth writes it now. @param {string} name */
const nameNow = (name) => /** @type {Record<string, string>} */ (BASE_POWER_RENAMES)[name] ?? name;
const share = (/** @type {Rec | undefined} */ row) => Number(row?.power) || 0;

/**
 * Does a power weigh too much for a line that denies it weight? By its word; by its share where it stands near the ruler; or as one of the
 * three strongest above half of the first, where its own card may say that its support is worth buying. @param {Rec} row @param {Rec[]} rows
 */
export const weighsInPlace = (row, rows) => (LABEL_RANK[String(row.powerLabel)] ?? 0) >= LABEL_RANK.Significant
  || share(row) >= (share(rows.find((r) => r?.isGoverning === true)) || Infinity) * NEAR_THE_SEAT || oneOfTheThree(row, rows);
/** Is one of the two strongest here, or near the ruler: such a power is more than an adviser. @param {Rec} row @param {Rec[]} rows */
const contends = (row, rows) => rows.filter((r) => share(r) > share(row)).length < 2 && weighsInPlace(row, rows);

const FAIR = /\bfairs?\b/i;
/** Its members keep houses here the year round, whatever they trade in. */
const COMPANY = /\bguilds?\b/i;
/** A market or a fair, by the fact's own reader. @param {string} name */
const isAMarket = (name) => !COMPANY.test(name) && (isMarketInstitution({ name }) || FAIR.test(name));
const TOWER = /\btowers?\b/i;
/** A great house of magic (the mages' guild and their district, an academy), by what stands behind it: all of it magic, and the most a house can weigh. */
const GREAT_HOUSE = 3;
const LONG_TRADE = /\binternational trade|\bcaravan masters|\bshipping\b/i;
const LEARNED = /\blibrar|\bschool|\bscrib|\bsage|\bacadem|\bcollege|\bmonaster/i;
const WATCH = /\bwatch\b/i;

/**
 * Every line that claims a size, a standing or means, by the words it opens with (the older words with today's), and what it needs; asked only of a sentence the forge wrote, word for word (`data/powerOpenings.js`).
 * @type {ReadonlyArray<readonly [RegExp, (at: Ground) => boolean]>}
 */
export const CLAIMS = Object.freeze([
  // the ruler's own line, in today's words or the older ones (`seatedRoster.js :: HOLDER_LINES`), on a power that does not rule
  [/^(?:The people who hold land here also hold the seat|Hereditary landowners; the land, the rents|The people who bear arms for the place also run it|Those who bear arms for the place also decide for it|Craftspeople set the rules here|Those who make things here also set the rules|The few who can work magic, which everyone here needs|Magic is what everyone here needs|Religious law is the law here|Religious law governs directly|The ruling class and the merchant class are the same people|The same people who run the black market decide)\b[^.]*\./,
    (/** @type {Ground} */ at) => !at.grid],
  // how big: traders who come and go, where the power's own people keep houses here
  [/^A small group of traders who come on market days; [^.]*\./,
    (/** @type {Ground} */ at) => !at.members.length && at.houses('merchant').every(isAMarket)],
  [/^A few traders; [^.]*\./,
    (/** @type {Ground} */ at) => at.members.length + at.houses('merchant').filter((n) => !isAMarket(n)).length < 3],
  [/^Merchants with local reach; [^.]*\./,
    (/** @type {Ground} */ at) => !at.names.some((n) => LONG_TRADE.test(n))],
  [/^Merchants trade here in number [^.]*\./,
    (/** @type {Ground} */ at) => at.members.length + at.houses('merchant').length > 1],
  [/^Wizard towers and mage guilds hold [^.]*\./,
    (/** @type {Ground} */ at) => at.towers && at.casters],
  // how strong under arms: a small or a makeshift force, where a garrison stands, or where the power weighs
  [/^(?:Undermanned and underfunded|Small for a place of this size|Kept small before the war)\b[^.]*\./,
    (/** @type {Ground} */ at) => !at.defence.garrison && (LABEL_RANK[String(at.row.powerLabel)] ?? 0) < LABEL_RANK.Significant],
  [/^Part-time armed volunteers\b[^.]*\./,
    (/** @type {Ground} */ at) => !at.defence.garrison && !at.defence.mercenary],
  [/^(?:Armed patrol of able-bodied residents|Able-bodied residents who take up arms)\b[^.]*\./,
    (/** @type {Ground} */ at) => !at.defence.garrison],
  // the watch alone, where a garrison stands too and its people come first; and the watch as the defence against whoever comes from outside
  [/^City watch; law enforcement and external defen[cs]e\b[^.]*\./,
    (/** @type {Ground} */ at) => !at.defence.garrison],
  [/^(?:Well-funded )?(?:Town|City) watch; [^.]*\./,
    (/** @type {Ground} */ at) => !at.defence.garrison || !at.first || WATCH.test(houseOf(at.first))],
  // how rich or how poor
  [/^Artisan guilds maintaining standards in a thin economy; [^.]*\./,
    (/** @type {Ground} */ at) => at.thin && !weighsInPlace(at.row, at.rows)],
  [/^Maritime traders and factor houses [^.]*\./,
    (/** @type {Ground} */ at) => !at.poor && at.docks],
  [/^International merchant houses controlling port [^.]*\./,
    (/** @type {Ground} */ at) => at.docks],
  [/^The established merchants fund civic works[^.]*\./,
    (/** @type {Ground} */ at) => !at.poor],
  // how settled
  [/^The faith has a settled place in public life; [^.]*\./,
    (/** @type {Ground} */ at) => at.row.powerLabel !== 'Suppressed' && !at.crises.includes('religious_conversion')],
  // how it stands beside another
  [/^There are clergy here, but the church has little say in how the place is run; organi[sz]ed crime has pushed it aside\./,
    (/** @type {Ground} */ at) => at.rows.filter(isCriminalPower).every((crime) => share(crime) > share(at.row)) && !weighsInPlace(at.row, at.rows)],
  [/^(?:The trades regulate their own production and apprenticeships|Craft guilds regulating production and apprenticeships); a reliable secondary presence in civic life\./,
    (/** @type {Ground} */ at) => at.rows.some((r) => share(r) > share(at.row))],
  // beside the merchants: richer than the landed families, or taking their place, only where the merchants weigh more than they do
  [/^Gentry families with land nearby; [^.]*\./,
    (/** @type {Ground} */ at) => merchantsAbove(at)],
  [/^Old landed families being systematically displaced by merchant wealth; [^.]*\. A dangerous combination of pride and declining power\./,
    (/** @type {Ground} */ at) => merchantsAbove(at)],
  [/^Landed families increasingly outpaced by merchant capital; [^.]*\./,
    (/** @type {Ground} */ at) => merchantsAbove(at)],
  // the first of the trades, and the crime that holds a hall: of a power whose word bears it out, and beside no stronger one than the ruler
  [/^Dominant commercial class\b[^.]*\./,
    (/** @type {Ground} */ at) => counts(at.row) && at.rows.every((r) => r === at.row || r?.isGoverning === true || r?.faction === at.row.faction || share(r) <= share(at.row))],
  [/^Underworld effectively controls [^.]*\./,
    (/** @type {Ground} */ at) => counts(at.row)],
  [/^The \w+ priest is the most educated person for miles; [^.]*\./,
    (/** @type {Ground} */ at) => !at.magicHouses && !at.names.some((n) => LEARNED.test(n))],
  // how little it weighs: the lines beside the birth's own list (`claimStanding.js :: littleSayOf`), and that list for a settlement saved before
  [/^The local clergy serve a real pastoral role; [^.]*\./,
    (/** @type {Ground} */ at) => !weighsInPlace(at.row, at.rows)],
  [/^Minor landed families with limited political reach; [^.]*\./,
    (/** @type {Ground} */ at) => !weighsInPlace(at.row, at.rows)],
  [/^(?:Magical practitioners are|The arcane interest is) consulted but not formally empowered\. [^.]*\./,
    (/** @type {Ground} */ at) => !contends(at.row, at.rows)],
  [/^(?:The traders of the place|Those who make and mend things here|The trades regulate their own production and apprenticeships, but|Merchants with local reach; they trade here)\b[^.]*\./,
    (/** @type {Ground} */ at) => !weighsInPlace(at.row, at.rows)],
]);

/** Is a power's word Significant or more? @param {Rec} row @returns {boolean} */
const counts = (row) => (LABEL_RANK[String(row?.powerLabel)] ?? 0) >= LABEL_RANK.Significant;
/** Do the merchants weigh more than the power that speaks of them? @param {Ground} at @returns {boolean} */
const merchantsAbove = (at) => at.rows.some((r) => nameNow(String(r?.faction)) === 'Merchants' && share(r) > share(at.row));

const houseOf = (/** @type {Rec | undefined} */ person) => (person?.institution?.kind === 'house' ? String(person.institution.key ?? '') : '');
const rankIn = (/** @type {Rec} */ person, /** @type {string} */ power) => (Array.isArray(person?.memberships) ? person.memberships : []).find((/** @type {Rec} */ m) => m?.power === power)?.rank;

/** What the conditions read, each part asked once and only where a line needs it. @param {Rec} s @param {Rec[]} rows @param {Rec} row @returns {Ground} */
function groundOf(s, rows, row) {
  const name = String(row.faction ?? row.name ?? '');
  /** @type {Partial<Ground>} */ const known = {};
  const once = (/** @type {keyof Ground} */ key, /** @type {() => any} */ read) => (key in known ? known[key] : (known[key] = read()));
  return /** @type {Ground} */ ({
    row, rows,
    get members() { return once('members', () => (Array.isArray(s.npcs) ? s.npcs : []).filter((/** @type {Rec} */ n) => rankIn(n, name) !== undefined)); },
    get first() { return this.members.find((n) => rankIn(n, name) === 1); },
    get names() { return once('names', () => liveInstitutionNames(s).map(String)); },
    houses(kind) { return this.names.filter((n) => { const shares = Object.entries(backingRowFor(n)?.shares ?? {}); return shares.length > 0 && shares.every(([k, v]) => k === kind || v < (backingRowFor(n)?.shares?.[kind] ?? 0)); }); },
    get defence() { return once('defence', () => defenceOf(s)); },
    get poor() { return once('poor', () => prosperityRank01(prosperityLabelOf(s.economicState?.prosperity)) < 0.5); },
    /** poor, or a place whose means the record does not say @returns {boolean} */
    get thin() { return this.poor || !prosperityLabelOf(s.economicState?.prosperity); },
    get docks() { return once('docks', () => hasInstitution(s, 'docks')); },
    get towers() { return this.names.some((n) => TOWER.test(n)); },
    /** a great house of magic that is no tower: a guild, an academy, a district @returns {boolean} */
    get casters() { return once('casters', () => this.names.some((n) => { const row = backingRowFor(n); return !!row && row.shares?.arcane === 1 && row.weight >= GREAT_HOUSE; })); },
    get grid() { return once('grid', () => ruledByTheGrid(s)); },
    get magicHouses() { return once('magicHouses', () => magicPractitioners({ institutions: liveInstitutions(s) }).length > 0); },
    get crises() { return once('crises', () => [...activeCrisisTypes(s)]); },
  });
}

/**
 * The line a description opens with, where it does not hold of the power that stands there; null where it holds, or claims nothing.
 * @param {Rec} s the settlement @param {Rec[]} rows its powers @param {Rec} row the power, not the one that rules @returns {string | null}
 */
export function deniedLineOf(s, rows, row) {
  const desc = String(row.desc ?? '');
  for (const [line, holds] of CLAIMS) {
    const said = line.exec(desc)?.[0];
    if (said && isAnOpeningOfTheForge(said) && !holds(groundOf(s, rows, row))) return said;
  }
  return null;
}

/**
 * The sentences inside a description that deny a leader where one stands first of the power. @type {ReadonlyArray<readonly [string, string]>}
 */
export const LEADERLESS = Object.freeze(/** @type {Array<[string, string]>} */ ([
  ['It is growing fast, and with no single leader yet there is nobody to negotiate with.', 'It is growing fast, and those who speak for it do not yet agree on what to ask for.'],
  ['Small groups of people who already knew one another, with nobody over them all.', 'Small groups of people who already knew one another; few of them know who is in the others.'],
]));

/** A description whose power has a first, without the words that it has none. @param {Rec} s @param {Rec} row @param {string} desc @returns {string} */
export function ledAsItIs(s, row, desc) {
  const found = LEADERLESS.find(([was]) => desc.includes(was));
  if (!found || !groundOf(s, [row], row).first) return desc;
  return desc.replace(found[0], () => found[1]);
}

/** "Their support is worth buying" of a third that stands below half of the first. */
const WORTH_BUYING = /Close enough to the two above that their support is worth buying; they play .+? against each other when they can\./;
const AT_THE_TABLE = 'They are always at the table, but cannot set their own terms.';
/** What a power of little weight says in its place (`generators/power/factionStanding.js :: LADDER`). */
const ON_FEW_MATTERS = 'They have a say on only a few matters; on everything else they side with whoever will deal with them that week.';

/**
 * Can the hall settle nothing large without this power: is it at odds with the one that rules, or does it take no orders of it, or has it bought its people? The criminals whom the
 * hall leaves alone or hunts are none of these (`seatState.js`). @param {Rec} s @param {Rec[]} rows @param {Rec} row
 */
function hallHasToAsk(s, rows, row) {
  const seat = rows.find((r) => r?.isGoverning === true)?.faction;
  const ties = s.powerStructure?.factionRelationships;
  return !!seat && Array.isArray(ties) && ties.some((/** @type {Rec} */ t) => Array.isArray(t?.pair) && t.pair.includes(seat) && t.pair.includes(row.faction)
    && (t.type === 'corrupted' || (t.type === 'tense' && t.captureState !== 'equilibrium') || (t.type === 'competitive' && t.captureState !== 'adversarial' && t.captureState !== 'none')));
}
/** A description without the line of a small power, which is not so of this one; where nothing else is said of it, it is at the table. @param {string} desc @returns {string} */
const withoutFewMatters = (desc) => desc.split(ON_FEW_MATTERS).map((part) => part.trim()).filter(Boolean).join(' ') || AT_THE_TABLE;

/** The grid's name of a power -> the kind of its ready lines. */
const KIND_OF_NAME = Object.freeze(/** @type {Record<string, keyof typeof POWER_DESCRIPTION_LINES>} */ ({ Manor: 'Nobility', Gentry: 'Nobility' }));

/** Which ready lines are true of a kind whose people are missing: they say nothing of arms carried or of magic at work. */
export const OF_NOBODY = Object.freeze({ Military: Object.freeze([POWER_DESCRIPTION_LINES.Military[5]]), Arcane: Object.freeze([0, 2, 5].map((i) => POWER_DESCRIPTION_LINES.Arcane[i])) });

/** The ready line a power prints in the place of one that does not hold: from the birth's own table (`ownLines.js :: readyLineOf`), picked by the settlement's id: a public copy carries the id and not the seed. @param {Rec} s @param {Rec} row @returns {string | null} */
function readyLine(s, row) {
  const name = String(row.faction ?? row.name ?? '');
  const now = nameNow(name);
  const { garrison, watch, militia, mercenary } = defenceOf(s);
  const nobody = (now === 'Military' && !garrison && !watch && !militia && !mercenary) || (now === 'Arcane' && !magicPractitioners(s).length);
  const lines = nobody ? OF_NOBODY[/** @type {'Military' | 'Arcane'} */ (now)] : POWER_DESCRIPTION_LINES[KIND_OF_NAME[now] ?? /** @type {keyof typeof POWER_DESCRIPTION_LINES} */ (now)];
  return lines ? lines[fnv1a32(`${pickKeyOf(s, s._seed ?? s.id ?? s.name ?? '')}:${name}`) % lines.length] : null;
}

/**
 * A POWER'S DESCRIPTION AS THE PAGE PRINTS IT, each claim asked of the record in hand. A new birth asked the same, so nothing moves there.
 * What a maker wrote is never handed here (`powerDescShownOf`).
 * @param {unknown} settlement @param {unknown} faction @param {string} desc @returns {string}
 */
export function ownLineShown(settlement, faction, desc) {
  const s = /** @type {Rec} */ (settlement && typeof settlement === 'object' ? settlement : {});
  const row = /** @type {Rec} */ ({ .../** @type {Rec} */ (faction), desc });
  const rows = Array.isArray(s.powerStructure?.factions) ? s.powerStructure.factions : [];
  if (!desc || !rows.length) return desc;
  let out = ledAsItIs(s, row, desc);
  if (row.isGoverning === true || typeof row.power !== 'number') return out;
  if (WORTH_BUYING.test(out) && share(row) * WORTH_BUYING_WITHIN <= Math.max(...rows.map(share))) out = out.replace(WORTH_BUYING, AT_THE_TABLE);
  if (['Minor', 'Suppressed'].includes(String(row.powerLabel))) out = out.replace(AT_THE_TABLE, ON_FEW_MATTERS); // a seat at the table is a power's that counts
  if (out.includes(ON_FEW_MATTERS) && (weighsInPlace(row, rows) || hallHasToAsk(s, rows, row))) out = withoutFewMatters(out); // near the ruler, or one the hall cannot act without
  if (out.startsWith(CLERGY_AT_MARGINS)) return weighsInPlace(row, rows) ? out.replace(CLERGY_AT_MARGINS, CLERGY_WITH_WEIGHT) : out;
  const denied = deniedLineOf(s, rows, { ...row, desc: out });
  const ready = denied ? readyLine(s, row) : null;
  return denied && ready ? ready + out.slice(denied.length) : out;
}
