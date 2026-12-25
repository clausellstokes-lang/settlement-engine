/**
 * foundationRowsShown.js: THE FOUNDATIONS, ONE READING FOR THE PAGE AND THE PRINT (row 1501). Each
 * foundation of a settlement with the word the page prints for it, in the page's order (the most
 * strained first). Moved here from the Foundations page (`components/new/tabs/SubstrateTab.jsx`),
 * so that the printed chapter and the Foundry journal, which may not reach the page's own files,
 * print the same rows in the same words.
 *
 * Pure: no draw, no clock, no write.
 * @enforced-by tests/pdf/foundationsChapter.test.jsx
 */
import { activeConditionWords, conditionsSentence } from './conditionWords.js';
import { defenceAsManned } from '../facts/worksManned.js'; // ROUND 2 (6): the defence as the people there are could man it
import { foundationWord, deriveCausalState, variablePolarity } from '../causalState.js';
import { compareCodepoint } from '../deterministicSort.js';
import { offersFoodSurplus } from '../foodSurplus.js';
import { magicRowsGated, deriveMagicRelianceView } from './dossierViewModel.js';
import { foodWordShown } from './foodWordShown.js';
import { foodWordPrinted } from './townText.js';
import { foundationBandShown } from './foundationBandShown.js';
import { foundationRowsWithheld } from './foundationInputShown.js'; // AR-3
import { humanizeToken } from './humanizeEngineTokens.js';
import { statusCase, tokenCase } from './labelCase.js';
import { rulingAuthorityBandShown } from './rulingAuthorityShown.js';

// Labels for the 16 SYSTEM_VARIABLES (the display layer owns its own copy).
const VAR_LABEL = /** @type {Readonly<Record<string, string>>} */ (Object.freeze({
  food_security: 'Food security', // GS-3a (G1 U2, ODQ §934.101): the score reads the food balance and reserves, the chains as a mean (causalState.js :: deriveFoodSecurity); ruling 4's "Food supply chains" retired with the chain sum
  labor_capacity: 'Labour capacity',
  public_legitimacy: 'Public legitimacy',
  ruling_authority: 'Ruling authority',
  faction_power: 'Order among the powers',
  trade_connectivity: 'Trade connectivity',
  healing_capacity: 'Healing capacity',
  defense_readiness: 'Defence readiness',
  criminal_opportunity: 'Criminal opportunity',
  religious_authority: 'Religious authority',
  housing_pressure: 'Housing',
  infrastructure_condition: 'Infrastructure condition',
  magical_stability: 'Magical stability',
  social_trust: 'Social trust',
  economic_capacity: 'Economic capacity',
  law_order: 'Law and order',
}));

/** The band is the model's health signal; it orders the rows. */
const BAND_RANK = /** @type {Readonly<Record<string, number>>} */ (Object.freeze({ collapsed: 0, critical: 1, strained: 2, adequate: 3, surplus: 4 }));

/**
 * The raw score on the higher-is-healthier axis the band is cut from, so that inside one band the
 * most pressured row comes first and high criminal opportunity is never read as healthy.
 * @param {{ key: string, score: number | null }} row @returns {number}
 */
function healthOrientedScore(row) {
  if (typeof row.score !== 'number' || !Number.isFinite(row.score)) return 100;
  return variablePolarity(row.key) === 'lower_is_better' ? 100 - row.score : row.score;
}

/**
 * THE ROWS WHOSE WORD HAS ANOTHER HOME (the chair's rulings: a line that disagrees with another home
 * on the same page reads the home the record bears out). The model's band stays on the row and
 * orders it; a record without such a word keeps the band's.
 *   - Food reads the food record's own word (`foodWordShown.js`), as the Overview prints it;
 *   - Public legitimacy reads the record's stored label, as the Power tab prints it;
 *   - Trade connectivity, under a siege in force, reads the crisis's own label.
 *   - ROUND 1 (D3): Defence readiness reads the readiness badge, the word the Overview and the Defence page print; criminal opportunity
 *     is not Contained beside one ring that decides what crime goes on, or gangs that hold ground (the owner's page alone, for a
 *     house may be withheld from a reader's); no authority is Adequate where the page says that no stable one governs.
 * @param {any} settlement @param {string} key @param {string} [band] the row's band @param {boolean} [reader] @returns {string | null}
 */
function recordWordOf(settlement, key, band = '', reader = false) {
  if (key === 'defense_readiness') {
    const label = defenceAsManned(settlement)?.readiness?.label;
    return typeof label === 'string' && label.trim() ? String(statusCase(label.trim())) : null;
  }
  const good = band === 'adequate' || band === 'surplus';
  if (good && ((key === 'criminal_opportunity' && !reader && crimeHoldsGround(settlement))
    || ((key === 'ruling_authority' || key === 'faction_power') && /no stable governing authority/i.test(String(settlement?.powerStructure?.stability ?? ''))))) {
    return String(tokenCase(foundationWord(key, 'strained')));
  }
  if (key === 'food_security') {
    const shown = foodWordShown(settlement);
    return shown ? String(statusCase(foodWordPrinted(shown.label))) : null;
  }
  if (key === 'public_legitimacy') {
    const label = settlement?.powerStructure?.publicLegitimacy?.label;
    return typeof label === 'string' && label.trim() ? String(statusCase(label.trim())) : null;
  }
  if (key === 'trade_connectivity') {
    const stresses = Array.isArray(settlement?.stress) ? settlement.stress : settlement?.stress ? [settlement.stress] : [];
    const label = stresses.find((/** @type {any} */ x) => x?.type === 'under_siege')?.label;
    return typeof label === 'string' && label.trim() ? String(statusCase(label.trim())) : null;
  }
  return null;
}

/**
 * The band a row prints: never above what the same page says of the same thing.
 * @param {any} settlement @param {string} key @param {string} band the model's band @returns {string}
 */
function bandOf(settlement, key, band) {
  // Food is graded Surplus only where the food record holds one (the chair's ruling, 2026-11-04).
  if (key === 'food_security' && band === 'surplus'
    && !offersFoodSurplus(settlement?.economicState?.foodSecurity?.foodRecord)) return 'adequate';
  // The ruling authority is not printed above what the record says of the same government (X8, 2026-11-14).
  if (key === 'ruling_authority') return rulingAuthorityBandShown(settlement, band);
  return foundationBandShown(settlement, key, band); // BAR3-LABELS L2
}

/**
 * Every foundation the page prints: its label, its word, and the band that orders it.
 *
 * The WORD is polarity-correct: criminal opportunity bands off the inverted score, so at its worst it
 * carries the band "collapsed", which would read as "the crime is gone"; `foundationWord` says it as
 * the trouble it is.
 * @param {any} settlement the record the page is handed
 * @param {boolean} [reader] the page is a reader's: a row prints only where its record carries the row's input (AR-3)
 * @returns {Array<{ key: string, label: string, band: string, score: number | null, word: string }>} empty where nothing was read
 */
export function foundationRowsShown(settlement, reader = false) {
  const model = /** @type {{ variables?: Record<string, { band: string, score?: unknown }>, scores?: Record<string, number> } | null} */ (settlement ? deriveCausalState(settlement) : null);
  if (!model?.variables) return [];
  const withheld = foundationRowsWithheld(settlement, reader);
  // "Magical stability" steps aside where magic does not work (lane MAGIC, chair ruling 1, 2026-11-03).
  return magicRowsGated(settlement, Object.entries(model.variables).filter(([key]) => !withheld.has(key)), ([key]) => key)
    .map(([key, v]) => {
      const band = bandOf(settlement, key, v.band);
      return {
        key,
        label: VAR_LABEL[key] || humanizeToken(key) || 'Recorded condition',
        band,
        score: typeof v.score === 'number' ? v.score : (model.scores?.[key] ?? null),
        word: recordWordOf(settlement, key, band, reader) || String(tokenCase(foundationWord(key, band))),
      };
    })
    // Pressures first: worst band, then worst polarity-oriented score, then by label.
    .sort((a, b) =>
      (BAND_RANK[a.band] ?? 5) - (BAND_RANK[b.band] ?? 5)
      || healthOrientedScore(a) - healthOrientedScore(b)
      || compareCodepoint(a.label, b.label));
}

/** The page's title and the line under it. */
export const FOUNDATIONS_COPY = Object.freeze({ title: 'Foundations', sub: 'What is holding, what is strained' });

/** The lines the page prints under the rows: the reliance on magic, and the conditions counted in. @param {any} settlement @returns {string[]} */
export function foundationNotesOf(settlement) {
  const reliance = deriveMagicRelianceView(settlement);
  const conditions = activeConditionWords(settlement);
  return [reliance.shown ? `Reliance on magic: ${reliance.word}` : '', conditions.length > 0 ? conditionsSentence(conditions) : ''].filter(Boolean);
}

/** One ring decides what crime goes on, or a gang's house stands (ROUND 1, D3). @param {any} settlement @returns {boolean} */
function crimeHoldsGround(settlement) {
  return criminalStructureKeyOf(settlement) === 'organized' || gangHousesOf(liveInstitutions(settlement)) > 0;
}
import { criminalStructureKeyOf } from '../facts/criminalStructureKey.js';
import { gangHousesOf } from '../crimeSignal.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
