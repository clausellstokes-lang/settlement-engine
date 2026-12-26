/**
 * domain/magicAtHand.js: HOW MUCH MAGIC IS AT HAND HERE, FOR WHAT AND WHO WORKS IT, ONE READER.
 *
 * Every line, chip and first sentence that says how much magic a settlement has asks here. It reads the houses that stand, the
 * services they sell and the people who practise. The world's setting says only that magic is possible, never that it is here.
 *
 *   castersHere(record)          how many different people or houses work magic: ONE PERSON AT ONE HOUSE IS ONE CASTER
 *   magicAvailabilityOf(record)  the word of the Magic page's Availability (`magicProfile.js` prints it)
 *   magicAtHandOf(record)        that word in four steps, for a drawn line: none, little, some, plenty
 *   clergyWorkMagic(record)      the clergy here heal and ward by prayer
 *   magicServes(record, use)     whether magic is put to one of the four uses here: economic, military, medical, infrastructure
 *
 * Where magic does not work, nothing is at hand. Pure: no randomness, no clock, no write; tolerant of partial records.
 *
 * @enforced-by tests/domain/coherence/round1Magic.test.js
 */
import { nativeSemanticName } from './content/customContentSemanticAuthority.js';
import { keepOf, buysLessMagic } from './facts/keep.js';
import { defenceHoldsArcane, defenceHoldsDivine, economyShowsMagic } from './facts/magic.js';
import { standingDefenseForces } from './institutions/defenseInstitutionBuckets.js';
import { liveInstitutions } from './institutions/institutionRoster.js';
import { chainNeedsMagic, magicDialAbsent, magicPractitioners, practisingInstitutions, practisingPeople } from './magicReliance.js';
import { magicWorksAt } from './worldPulse/magicWorksAt.js';

/** @typedef {import('./magicReliance.js').MagicRelianceSource} MagicSource */
/** @typedef {{ source: string, effect: string, reason: string }} Contributor */

/** @param {unknown} record @returns {MagicSource} */
const sourceOf = (record) => /** @type {MagicSource} */ (/** @type {unknown} */ (record));
/** @param {unknown} inst @returns {string} the house's own name; '' for a house of the maker's making */
const nameOf = (inst) => nativeSemanticName(/** @type {{ name?: string }} */ (inst));

/** A healer's own house, or a house of the faith: its magic heals, and works no trade and no building. */
const HEALING_ONLY = /heal|priest|temple|church|monaster|friary|cathedral|worship|shrine/i;
/** @param {unknown} house a house, or its name @returns {boolean} */
export const healsAlone = (house) => HEALING_ONLY.test(String(/** @type {{ name?: unknown } | null} */ (house)?.name ?? house ?? ''));

/** Whether several people work magic together in a house the census has already named: a guild or a quarter of mages, or an academy. @param {string} name @returns {boolean} */
const holdsMany = (name) => /\bmages\b/i.test(name)
  || /\bacademy\b/i.test(name);
/** The houses that do heavy work, carry people or send word by magic. */
const WORKS_BY_MAGIC = /golem|undead lab|teleport|message network|airship/i;
/** The houses whose magic is no ward: they carry, trade or labour by it. */
const WARDS_NOTHING = /golem|undead lab|teleport|message network|airship|planar|dream parlo|dragon/i;

/** The houses that work magic and are no healers' houses. @param {unknown} record @returns {Record<string, unknown>[]} */
export const arcaneHouses = (record) => practisingInstitutions(sourceOf(record)).filter((inst) => !healsAlone(inst));

/** One person's small magic, a shop, and the houses that carry, trade or labour by magic: no place of learning. */
const NO_LEARNING = /hedge wizard|enchanter|golem|undead lab|teleport|network|airship|planar|dream parlo|dragon/i;
/**
 * Whether a house of learning in magic stands: a wizard's tower, a guild, a quarter or an academy of mages, or a scribe of spells. The line
 * of the learned (DS-GEN-17 LETTERED) calls magic a trained trade.
 * @param {unknown} record @returns {boolean}
 */
export const learnedHouseStands = (record) => arcaneHouses(record).some((inst) => nameOf(inst) !== '' && !NO_LEARNING.test(nameOf(inst)));

/**
 * HOW MANY WORK MAGIC HERE, the healers apart: a guild, a district or an academy is several; any other house is one, with the person
 * who keeps it; a person of no such house is one more.
 * @param {unknown} record @returns {number} 2 or more where there are several
 */
export function castersHere(record) {
  if (!record || !magicWorksAt({ settlement: record })) return 0;
  const houses = arcaneHouses(record).reduce((sum, inst) => sum + (holdsMany(nameOf(inst)) ? 2 : 1), 0);
  return houses + practisingPeople(sourceOf(record)).filter((npc) => !healsAlone(npc?.role)).length;
}

/**
 * WHETHER SOMEBODY WHO IS NO HEALER WORKS MAGIC HERE; undefined on a record that has no people yet and no such house (a birth in
 * progress), where nobody can say.
 * @param {unknown} record @returns {boolean | undefined}
 */
export function casterHere(record) {
  if (castersHere(record) > 0) return true;
  const people = /** @type {{ npcs?: unknown } | null | undefined} */ (record)?.npcs;
  return Array.isArray(people) || !magicWorksAt({ settlement: record }) ? false : undefined;
}

/**
 * Those who can ward a place, detect magic or answer a spell, by name: a golem's workshop or a circle that carries people is named
 * only where nobody else works magic here.
 * @param {unknown} record @returns {string[]}
 */
export function wardersNamed(record) {
  const all = magicPractitioners(sourceOf(record));
  const able = all.filter((name) => !WARDS_NOTHING.test(name) && !healsAlone(name));
  return able.length ? able : all;
}

/** The words of availability, scarcest first. */
export const AVAILABILITY_BANDS = Object.freeze(['absent', 'rare', 'limited', 'moderate', 'common', 'broad', 'pervasive']);
/** What the world's own level gives a place, before its houses are read. @type {Readonly<Record<string, string>>} */
const BY_LEVEL = Object.freeze({ none: 'rare', rare: 'rare', low: 'limited', medium: 'moderate', moderate: 'moderate', common: 'common', high: 'broad', pervasive: 'pervasive' });
/** One person who works magic, not an institution of it. */
const LONE_PRACTITIONER = /hedge wizard|druid circle|healer/i;
/** The institutions that serve a whole town or more by themselves. */
const GREAT_HOUSE_OF_MAGIC = /academy of magic|mages' district|teleportation circle/i;

/** @param {string} band @param {number} by @returns {string} */
const step = (band, by) => AVAILABILITY_BANDS[Math.max(0, Math.min(AVAILABILITY_BANDS.length - 1, AVAILABILITY_BANDS.indexOf(band) + by))];
/** @param {string} band @param {string} most @returns {string} the lower of the two */
const noMoreThan = (band, most) => (AVAILABILITY_BANDS.indexOf(band) > AVAILABILITY_BANDS.indexOf(most) ? most : band);

/**
 * THE WORD OF AVAILABILITY: the world's level, then who works magic here, then what the place can buy.
 * @param {unknown} record @param {Contributor[]} [contributors] what the word was read from, for the profile
 * @returns {string}
 */
export function magicAvailabilityOf(record, contributors = []) {
  const settlement = /** @type {{ config?: { magicLevel?: string }, economicState?: { prosperity?: unknown } }} */ (record ?? {});
  const magic = settlement.config?.magicLevel || 'low';
  const base = BY_LEVEL[magic] || BY_LEVEL.low;
  contributors.push({ source: 'config.magicLevel', effect: 'baseline', reason: `Magic level: ${magic}.` });
  /** @param {string} band COHERENCE-UPKEEP (the chair's ruling 5 of 2026-11-12): magic is bought, and a place that keeps too little to buy it finds it one band less available. A pervasive world does not move: there the magic is in the air, not on the shelf. */
  const buyable = (band) => {
    if (magic === 'pervasive' || !buysLessMagic(keepOf(settlement.economicState?.prosperity))) return band;
    contributors.push({ source: 'economicState.prosperity', effect: 'short_of_coin', reason: 'Too poor to keep magic stocked: one step less available.' });
    return step(band, -1);
  };
  const arcane = practisingInstitutions(sourceOf(record));
  if (arcane.length >= 1) {
    contributors.push({ source: 'institutions', effect: 'arcane_present', reason: `${arcane.length} arcane institution(s) extend public availability.` });
    // One wizard or healer serves few people. A shop, a guild or a tower serves more, a school, a mages' district, a teleportation
    // circle or two institutions together the most.
    const names = arcane.map(nameOf).filter((name) => !LONE_PRACTITIONER.test(name));
    if (names.length === 0) return buyable(noMoreThan(base, 'moderate'));
    return buyable(step(base, names.length >= 2 || names.some((name) => GREAT_HOUSE_OF_MAGIC.test(name)) ? 2 : 1));
  }
  // Nobody here works magic, so what there is comes from outside. A record without institutions doesn't say who lives there.
  if (magic !== 'pervasive' && liveInstitutions(sourceOf(record)).length > 0 && magicPractitioners(sourceOf(record)).length === 0) {
    if (clergyWorkMagic(record)) {
      contributors.push({ source: 'institutions', effect: 'clergy_alone', reason: 'Nobody here works magic but by prayer.' });
      return 'limited';
    }
    contributors.push({ source: 'institutions', effect: 'nobody_practises', reason: 'Nobody here works magic: it has to be brought in.' });
    return 'rare'; // SLIPS (144): Defence says that nobody here works magic, so what there is, is hard to come by
  }
  return buyable(base);
}

/** @param {unknown} record @returns {string} one of `facts/factVocabulary.js :: MAGIC_AT_HAND_WORDS` */
export function magicAtHandOf(record) {
  if (!record || !magicWorksAt({ settlement: record }) || magicDialAbsent(sourceOf(record))) return 'none'; // as the Magic page's own word, Absent
  const word = magicAvailabilityOf(record);
  return ['rare', 'limited'].includes(word) ? 'little' : word === 'moderate' ? 'some' : word === 'absent' ? 'none' : 'plenty';
}

/** A service's own words that say it heals by magic. */
const HEALS_BY_MAGIC = /\b(?:magic\w*|divine|spell\w*)\b/i;
/** A remedy made by magic, on sale. */
const POTIONS = /\bpotions?\b|\belixirs?\b/i;

/** @param {unknown} record @returns {Array<{ bucket: string, name: string, words: string, institution: string }>} the services of the record that no maker wrote */
function servicesOf(record) {
  const all = /** @type {{ availableServices?: Record<string, unknown> } | null | undefined} */ (record)?.availableServices ?? {};
  return Object.entries(all).flatMap(([bucket, rows]) => (Array.isArray(rows) ? rows : [])
    .filter((r) => r && typeof r === 'object' && r.custom !== true && r.source !== 'custom')
    .map((r) => ({ bucket, name: String(r.name ?? ''), words: `${r.name ?? ''} ${r.desc ?? ''}`, institution: String(r.institution ?? '') })));
}

/** The healing services sold here that heal by magic. @param {unknown} record */
const healingByMagic = (record) => servicesOf(record).filter((r) => r.bucket === 'healing' && HEALS_BY_MAGIC.test(r.words));

/**
 * WHETHER THE CLERGY HERE WORK MAGIC: the defence counts a divine tradition among its own (`facts/magic.js :: defenceHoldsDivine`, "the
 * clergy heal and ward by prayer"), a house of the faith sells a healing by magic, or its healing is a trade at work here.
 * @param {unknown} record @returns {boolean}
 */
export function clergyWorkMagic(record) {
  if (!record || !magicWorksAt({ settlement: record })) return false;
  if (defenceHoldsDivine(record) || chainsByMagic(record).some((c) => c.chainId === 'divine_healing')) return true;
  const faith = new Set(liveInstitutions(sourceOf(record)).filter((i) => i.category === 'Religious').map((i) => String(i.name ?? '')));
  return healingByMagic(record).some((r) => faith.has(r.institution));
}

/** The chains at work here that need magic. @param {unknown} record @returns {Array<Record<string, unknown>>} */
function chainsByMagic(record) {
  const lines = /** @type {{ economicState?: { activeChains?: unknown } | null } | null | undefined} */ (record)?.economicState?.activeChains;
  return (Array.isArray(lines) ? lines : []).filter((c) => c && typeof c === 'object' && chainNeedsMagic(c));
}

/** Whether somebody here heals by magic; a potion on sale alone is a remedy, and no healer. @param {unknown} record @returns {boolean} */
export const healersByMagic = (record) => clergyWorkMagic(record) || healingByMagic(record).length > 0
  || healingByMagicIsATrade(record);

/** Whether healing by magic is a trade at work here, or one priest's service. @param {unknown} record @returns {boolean} */
export const healingByMagicIsATrade = (record) => chainsByMagic(record).some((c) => /heal/i.test(String(c.chainId ?? '')));

/**
 * WHETHER MAGIC IS PUT TO A USE HERE.
 *   economic: magic among the exports or the incomes, a chain that needs magic, or somebody who works it for hire;
 *   military: the defence counts mages among its own, or a house of magic stands with it;
 *   medical: a healing by magic on sale, a potion on sale, a chain of healing that needs magic, or clergy who heal by prayer;
 *   infrastructure: a house that labours, carries or sends word by magic.
 * @param {unknown} record @param {string} use @returns {boolean}
 */
export function magicServes(record, use) {
  if (!record || !magicWorksAt({ settlement: record })) return false;
  if (use === 'economic') return economyShowsMagic(record) || chainsByMagic(record).length > 0 || castersHere(record) > 0;
  if (use === 'military') return defenceHoldsArcane(record) || standingDefenseForces(/** @type {{ institutions?: unknown }} */ (record)).magicDef.present;
  if (use === 'medical') return healersByMagic(record) || servicesOf(record).some((r) => POTIONS.test(r.words));
  if (use === 'infrastructure') return practisingInstitutions(sourceOf(record)).some((inst) => WORKS_BY_MAGIC.test(nameOf(inst)));
  return false;
}
