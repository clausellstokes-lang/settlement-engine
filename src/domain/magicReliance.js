/**
 * domain/magicReliance.js — HOW MUCH DOES THIS PLACE RELY ON MAGIC? The one reading.
 *
 * Lane MAGIC (chair ruling 2, 2026-11-03; docs/GENERATION_ROOT_CAUSES_2026-11-02.md,
 * appendix 3, causes 3 and 4). The dossier answered this question three ways: the Magic
 * tab's role lines from the slider alone (a dial at 66 read "integral" in a thorp with no
 * practitioner), its reliance sentence from a flag the defence generator sets only during
 * a siege, famine or plague, and the Overview's badge from that same flag. Five private
 * word lists decided who practises, and none of them read the NPC list, so a Hedge Witch
 * was never counted.
 *
 * THE READING IS DERIVED ONCE, HERE, FROM TWO CENSUSES:
 *   • PRACTITIONERS — live institutions the CATALOGUE says practise
 *     (`isArcaneInstitution`: the declared magic licence first, then the authored tag;
 *     R-BLD-5's one detector, never a name list of this module's own), and NPCs whose
 *     role or title asserts functional magic in the estate's shared vocabulary
 *     (`textAssertsFunctionalMagic`, the leaf the generation world law reads).
 *   • DEPENDENTS — active supply chains that need magic (`chainNeedsMagic`, the very
 *     predicate the chain generator gates on) or that magic is holding up (a chain
 *     carrying a `magicNote`, which only the magic-substitution step writes), and THE FOOD
 *     SUPPLY where the food record's own provision makes up a share of the day's need
 *     (`foodMagicShare`, the one reader the Economics tab's food row and the chain cards'
 *     food notes read: TAIL-DISPLAY-ECON-2, the chair's ruling X10, 2026-11-15).
 *
 * ONE OF FOUR WORDS: none · present · relied-upon · integral.
 *   - none         nobody practises and nothing depends on magic (and always where magic
 *                  does not function at all: `magicWorksAt`).
 *   - present      someone practises; nothing depends on them.
 *   - relied-upon  something depends on magic.
 *   - integral     a practitioner AND a dependent, and the dependence weighs (`relianceWeighs`): a
 *                  share of the food or of the income that would be missed, or the only healing here.
 *                  Neither the number of dependents nor the slider says integral, and the
 *                  siege/famine/plague flag never enters at all.
 *
 * Pure; tolerant of partial records; never throws.
 */
import { isArcaneInstitution } from './arcaneInstitutionIdentity.js';
import { textAssertsFunctionalMagic } from './magicAssertionText.js';
import { withoutCrownTitles } from './seat/seatOffice.js';
import { liveInstitutions } from './institutions/institutionRoster.js';
import { nativeSemanticName } from './content/customContentSemanticAuthority.js';
import { magicLedger } from './magicLedger.js';
import { magicWorksAt } from './worldPulse/magicWorksAt.js';
import { HEALING_INSTITUTION_PATTERN } from './healingLedger.js';

// The world's one "does magic work here" answer, re-exported beside the reading it gates so the
// dossier view model reads both from one leaf.
export { magicWorksAt };

/** The four readings, weakest first. */
export const MAGIC_RELIANCE_READINGS = Object.freeze(['none', 'present', 'relied-upon', 'integral']);

/**
 * The one wording of each reading. Every surface that prints the reading prints this word,
 * so no two tabs can say it differently.
 * @type {Readonly<Record<string, string>>}
 */
export const MAGIC_RELIANCE_WORD = Object.freeze({
  none: 'None',
  present: 'Present',
  'relied-upon': 'Relied upon',
  integral: 'Integral',
});

/**
 * The chain ids the supply-chain generator treats as arcane. Lifted VERBATIM from
 * `generators/computeActiveChains.js`'s no-magic gate, which now reads `chainNeedsMagic`
 * below, so the generator's gate and this census are one predicate.
 */
const ARCANE_CHAIN_IDS = Object.freeze(['alchemy', 'spellcasting', 'magical_goods', 'planar']);

/**
 * Does this supply chain NEED magic to run? The generator's own gate (a chain the
 * generator suppresses where the magic dial reads zero), moved here unchanged.
 * @param {{ id?: unknown, chainId?: unknown, label?: unknown } | null | undefined} chain
 * @returns {boolean}
 */
export function chainNeedsMagic(chain) {
  const id = String(chain?.id ?? chain?.chainId ?? '');
  const label = String(chain?.label ?? '').toLowerCase();
  return ARCANE_CHAIN_IDS.includes(id)
    || label.includes('arcane')
    || label.includes('magic')
    || label.includes('spell');
}

/**
 * Does magic hold this supply line up whole? The stored line status `magically_sustained`, read here, in the magic
 * home, and not by a name test of a reader's own (JOIN CURES 1, unit 2: the supply account's adapter,
 * `supply/supplyTownInputs.js`, read it so).
 * @param {{ status?: unknown } | null | undefined} chain
 * @returns {boolean}
 */
export function chainMagicallySustained(chain) {
  return chain?.status === 'magically_sustained';
}

/**
 * HOW MUCH OF A WORKED-OUT GROUND MAGIC GIVES BACK, ONE READER: the account of goods (`supply/goodsTownInputs.js`), the mark of a mine or a
 * quarry, the scene, the resources and the chains' cards ask here. A line of the ground that carries a magic note is helped by magic; one that magic
 * holds up whole gives in full.
 * @param {unknown} lines `economicState.activeChains` @param {string} key a ground that is worked out
 * @returns {'whole' | 'part' | null} null: no magic is at work on it
 */
export function groundHeldByMagic(lines, key) {
  const lifted = (Array.isArray(lines) ? lines : []).filter((line) => line?.resourceKey === key && line.magicNote);
  if (lifted.length === 0) return null;
  return lifted.some(chainMagicallySustained) ? 'whole' : 'part';
}

/**
 * @typedef {Object} MagicRelianceSource
 * @property {unknown} [institutions]
 * @property {unknown} [npcs]
 * @property {{ activeChains?: unknown } | null} [economicState]
 * @property {{ magicLevel?: string, priorityMagic?: number, magicExists?: boolean } | null} [config]
 */

/**
 * @typedef {Object} MagicReliance
 * @property {'none'|'present'|'relied-upon'|'integral'} reading
 * @property {string} word            the one wording (`MAGIC_RELIANCE_WORD`)
 * @property {boolean} magicWorksHere the world's one answer (`magicWorksAt`); named apart from
 *   DS-DEF-5's `magicWorks` reading so the prose census never mistakes one for the other
 * @property {string[]} practitioners names: institutions first, then people
 * @property {string[]} dependents    chain labels
 */

/** @param {unknown} value @returns {Record<string, unknown>} */
function asRecord(value) {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? /** @type {Record<string, unknown>} */ (value)
    : {};
}

/** @param {unknown} value @returns {string} */
function str(value) {
  return value == null ? '' : String(value).trim();
}

/**
 * The live institutions the catalogue says practise magic.
 * @param {MagicRelianceSource | null | undefined} settlement
 * @returns {Record<string, unknown>[]}
 */
export function practisingInstitutions(settlement) {
  // A DM's custom institution keeps its display name presentation-only: the census reads
  // the native semantic name (empty for custom content) and the record's own authored tags.
  return liveInstitutions(settlement)
    .filter((inst) => isArcaneInstitution({ ...inst, name: nativeSemanticName(inst) }, asRecord(inst).category));
}

/**
 * Is this person a magic practitioner? Their role or title asserts functional magic.
 * @param {unknown} npc
 * @returns {boolean}
 */
export function isPractisingNpc(npc) {
  const person = asRecord(npc);
  // Only a person still at work counts. Read as "not active" rather than as a list of the away
  // statuses, so the test is total over the NpcStatus union by construction.
  const status = str(person.status).toLowerCase();
  if (status && status !== 'active') return false;
  return textAssertsFunctionalMagic(withoutCrownTitles(`${str(person.role)} ${str(person.title)}`)); // a crown's title is no trade (GOVERNMENT ONE 7)
}

/** @param {unknown} name @returns {string} */
const folded = (name) => str(name).toLowerCase().replace(/\u2019/g, "'").replace(/^the /, '');

/**
 * THE PEOPLE WHO PRACTISE AND KEEP NO HOUSE OF MAGIC. One person at one house is one caster: whoever keeps a house the census
 * already names (the card's own `institution.key`) is that house. A card without the link, on a record saved before it was kept, is
 * the house that carries its work in its name ("Wizard", "Wizard's tower").
 * @param {MagicRelianceSource | null | undefined} settlement
 * @returns {Record<string, unknown>[]}
 */
export function practisingPeople(settlement) {
  const houses = practisingInstitutions(settlement).map((inst) => folded(inst.name));
  return (Array.isArray(settlement?.npcs) ? settlement.npcs : []).filter(isPractisingNpc).map(asRecord).filter((npc) => {
    const place = asRecord(npc.institution);
    if (place.kind) return !(place.kind === 'house' && houses.includes(folded(place.key)));
    const work = folded(npc.role) || folded(npc.title);
    return !(work && houses.some((name) => name === work || name.startsWith(`${work}'s `)));
  });
}

/**
 * The practitioner census: institutions by catalogue identity, then the people who keep none of them.
 * @param {MagicRelianceSource | null | undefined} settlement
 * @returns {string[]}
 */
export function magicPractitioners(settlement) {
  const houses = practisingInstitutions(settlement)
    .map((inst) => str(inst.name) || 'an arcane institution');
  return [...houses, ...practisingPeople(settlement).map((npc) => str(npc.name) || str(npc.role) || 'a practitioner')];
}

/**
 * THE FOOD RECORD'S MAGIC SHARE, ONE READER (TAIL-DISPLAY-ECON, the chair's ruling X3; moved here by X10): the share of
 * the day's need the food record's own provision makes up (`economicState.foodSecurity.magicOffset` over `.dailyNeed`,
 * the figures the Economics tab's food row prints); 0 where the record holds none. `display/magicProvisionShown.js`
 * re-exports it for the chain cards' food notes and the Magic tab; the reliance reading below counts it.
 * @param {unknown} record the settlement record
 * @returns {number}
 */
export function foodMagicShare(record) {
  const fs = /** @type {{ economicState?: { foodSecurity?: { magicOffset?: unknown, dailyNeed?: unknown } | null } | null } | null} */ (record)?.economicState?.foodSecurity;
  const magic = Number(fs?.magicOffset), need = Number(fs?.dailyNeed);
  return Number.isFinite(magic) && magic > 0 && Number.isFinite(need) && need > 0 ? magic / need : 0;
}

/** The dependent the food record's provision is, as the census names it (never printed: the dependents are counted). */
export const FOOD_SUPPLY_DEPENDENT = 'Food supply';

/**
 * The dependent census: active chains that need magic or that magic holds up, then the food supply where the food
 * record's own provision feeds the town (`foodMagicShare`, X10: "Reliance on magic: None" beside a food record that
 * holds a provision by magic was false in 52 of the census's 720 towns).
 * @param {MagicRelianceSource | null | undefined} settlement
 * @returns {string[]}
 */
export function magicDependents(settlement) {
  const chains = settlement?.economicState?.activeChains;
  const fed = foodMagicShare(settlement) > 0 ? [FOOD_SUPPLY_DEPENDENT] : [];
  return [...(Array.isArray(chains) ? chains : [])
    .filter((c) => chainNeedsMagic(c) || str(asRecord(c).magicNote) !== '')
    .map((c) => str(asRecord(c).label) || str(asRecord(c).chainId) || 'a supply chain'), ...fed];
}

/**
 * MAGIC IS ABSENT HERE BY THE PLACE'S OWN DIAL (MG-3d; lifted to this leaf by lane RUNG1B-F9
 * unit 2, 2026-11-04, so the Magic tab's envelope and the DS-DEF-9 reliance desk ask one
 * predicate): the world has magic, the settlement carries a magic axis that reads zero, and no
 * live house practises. `magicProfile.js :: deriveMagicProfile` prints "Availability absent"
 * on exactly this answer. A zero dial with an arcane house standing is an authored premise and
 * reads false (MG-LAW-4). A dead-magic world is `magicWorksAt`'s answer, not this one.
 * @param {MagicRelianceSource | null | undefined} settlement
 * @returns {boolean}
 */
export function magicDialAbsent(settlement) {
  if (!settlement || settlement.config?.magicExists === false) return false;
  const ledger = magicLedger(settlement);
  return ledger.present && ledger.magicLevel === 'none' && practisingInstitutions(settlement).length === 0;
}

/** The economy's words for magic's goods and income (the record's export and income names: "Alchemical trade (potions,
 * reagents)", "Potions and elixirs", "Alchemical reagents", "Arcane reagents", "Apothecary & Alchemy", "Arcane Industry",
 * "Spellcasting Services"). */
export const MAGIC_ECONOMY = /alchem|\bmagic|\barcane|enchant|\bspell|potion|elixir|\bscroll/i;

/**
 * HOW MUCH OF THE INCOME COMES BY MAGIC, as a share of one: the income rows whose own words name it (`economicState.incomeSources`).
 * @param {unknown} record the settlement record
 * @returns {number}
 */
export function incomeByMagicShare(record) {
  const rows = /** @type {{ economicState?: { incomeSources?: unknown } | null } | null | undefined} */ (record)?.economicState?.incomeSources;
  return (Array.isArray(rows) ? rows : []).reduce((sum, row) => {
    const { source, percentage } = /** @type {{ source?: unknown, percentage?: unknown }} */ (row ?? {});
    return typeof source === 'string' && MAGIC_ECONOMY.test(source) && Number(percentage) > 0 ? sum + Number(percentage) / 100 : sum;
  }, 0);
}

/** From what share of the food, or of the income, magic is more than one trade among others. */
export const MAGIC_WEIGHS_FROM = 0.15;

/**
 * WHETHER THE PLACE WOULD MISS ITS MAGIC: it makes `MAGIC_WEIGHS_FROM` of the food or of the income, or the healing here needs it and
 * no healer's house stands that works without it. A count of the kinds of thing that lean on magic says nothing of how much they are.
 * @param {MagicRelianceSource | null | undefined} settlement
 * @returns {boolean}
 */
export function relianceWeighs(settlement) {
  if (foodMagicShare(settlement) >= MAGIC_WEIGHS_FROM || incomeByMagicShare(settlement) >= MAGIC_WEIGHS_FROM) return true;
  const chains = settlement?.economicState?.activeChains;
  if (!(Array.isArray(chains) ? chains : []).some((c) => chainNeedsMagic(c) && /heal/i.test(str(asRecord(c).chainId)))) return false;
  const byMagic = new Set(practisingInstitutions(settlement));
  return !liveInstitutions(settlement).some((inst) => !byMagic.has(asRecord(inst)) && inst.category !== 'Religious'
    && HEALING_INSTITUTION_PATTERN.test(nativeSemanticName(inst)));
}

/**
 * THE ONE READING.
 * @param {MagicRelianceSource | null | undefined} settlement
 * @returns {MagicReliance}
 */
export function deriveMagicReliance(settlement) {
  const magicWorksHere = magicWorksAt({ settlement });
  if (!settlement || !magicWorksHere) {
    return { reading: 'none', word: MAGIC_RELIANCE_WORD.none, magicWorksHere, practitioners: [], dependents: [] };
  }
  const practitioners = magicPractitioners(settlement);
  const dependents = magicDependents(settlement);
  /** @type {MagicReliance['reading']} */
  let reading = 'none';
  if (dependents.length > 0) {
    reading = practitioners.length > 0 && relianceWeighs(settlement) ? 'integral' : 'relied-upon';
  } else if (practitioners.length > 0) {
    reading = 'present';
  }
  return { reading, word: MAGIC_RELIANCE_WORD[reading], magicWorksHere, practitioners, dependents };
}
