/**
 * domain/townEdit/crisisFit.js: THE FIT OF A CRISIS, AND THE CRISES A TOWN HOLDS (TOWN FIT 2, unit F6).
 *
 * `crisisFit(town, type)` answers whether the simulator could have given a saved town that crisis BY ITS RULES and,
 * where not, EVERY reason, each a code with the facts it needs. `crisesHeld(town)` lists the crises the town has, each
 * with what would bring it back if it were removed and the town forged again.
 *
 * Both DRAW NOTHING and change nothing. A CHANCE IS NOT A REASON: the confirm pass (`stressConfirmPass.js`) keeps a
 * drawn crisis with a chance of at least 0.4 whatever houses the town holds, so it never refuses a crisis by rule; and
 * no crisis's chance is nought for any town (`stressGenerator.js :: buildStressContext`: every base above nought, every
 * multiplier above nought). Nothing is excluded: the maker may force any crisis (the forge's own force steps over every
 * reason here), and the page says why.
 */
import { STRESS_TYPE_MAP } from '../../data/stressTypes.js';
import { tierAtLeast } from '../../data/constants.js';
import { renderStressSummary } from '../../generators/stressNarrative.js';
import { MIGRATION_DIRECTION_AT_BIRTH } from '../migrationDirection.js';
import { allowsGeneratedContent, generatedContentTopicsOf, resolveGenerationContentProfile } from '../generationContentProfile.js';

/**
 * @typedef {{ code: string } & Record<string, unknown>} CrisisReason
 * @typedef {{ type: string, fits: boolean, reasons: CrisisReason[] }} CrisisFit
 * @typedef {{ type: string, inCatalogue: boolean, forced: boolean, returns: CrisisReason[] }} HeldCrisis
 */

/** The reason codes of a fit, in the order a fit lists them. */
export const CRISIS_REASON_CODES = Object.freeze([
  'not-in-catalogue', 'already-held', 'needs-size', 'settings-chose', 'count-full', 'theme',
]);

/** The codes of what brings a held crisis back, in the order `crisesHeld` lists them. */
export const CRISIS_RETURN_CODES = Object.freeze(['chosen-in-settings', 'authored-event', 'brought-by-isolation']);

/** The most crises the simulator's own roll gives a town (`stressGenerator.js :: generateStress`, mode 3). */
export const MOST_DRAWN_CRISES = 2;

/** @param {unknown} stress a saved town's `stress` (null, one entry, or a list) @returns {Array<Record<string, any>>} */
const entriesOf = (stress) => (Array.isArray(stress) ? stress : stress && typeof stress === 'object' ? [stress] : [])
  .filter((e) => e && typeof e === 'object');

/**
 * The facts of a saved town the crisis fit reads, gathered once.
 * @param {Record<string, any>} town a saved town record
 */
export function crisisTownFacts(town) {
  const config = (town && typeof town.config === 'object' && town.config) || {};
  const tier = String(town?.tier || config.tier || '');
  const route = String(config.tradeRouteAccess || config.tradeRoute || 'road').toLowerCase();
  const held = entriesOf(town?.stress);
  // What the maker chose in the settings (resolveStress.js :: intendedStressTypes); with the random switch off, the
  // chosen list alone (empty: no crisis at all).
  const chosenOff = config.selectedStressesRandom === false;
  const chosen = [
    ...(Array.isArray(config.intendedStressTypes) ? config.intendedStressTypes : []),
    ...(chosenOff && Array.isArray(config.selectedStresses) ? config.selectedStresses : []),
  ].map(String);
  const authored = (Array.isArray(config.stressorEdits?.added) ? config.stressorEdits.added : [])
    .map((/** @type {any} */ e) => String(e?.type ?? '')).filter(Boolean);
  return {
    config,
    tier,
    route,
    population: typeof town?.population === 'number' ? town.population : null,
    held,
    heldTypes: held.map((e) => String(e.type ?? '')),
    chosen: new Set(chosen),
    choseInSettings: chosenOff || chosen.length > 0,
    authored: new Set(authored),
    // The isolation step adds a famine to an isolated thorp or hamlet (isolationGenerator.js :: applySubsistenceMode).
    subsistence: (tier === 'thorp' || tier === 'hamlet') && route === 'isolated',
  };
}

/** @param {Record<string, any>} entry @param {ReturnType<typeof crisisTownFacts>} facts */
const isForced = (entry, facts) => entry.source === 'forced' || entry.forcedByConfig === true
  || facts.chosen.has(String(entry.type ?? '')) || facts.authored.has(String(entry.type ?? ''));

/**
 * The entries a drawn crisis of this type could carry, one for each way its summary can fall (only the wartime's
 * summary turns on a draw: `stressNarrative.js :: rollStressSummary`). Built without the draw.
 * @param {string} type
 */
function drawnEntries(type) {
  const data = STRESS_TYPE_MAP[/** @type {keyof typeof STRESS_TYPE_MAP} */ (type)];
  const direction = type === 'mass_migration' ? MIGRATION_DIRECTION_AT_BIRTH : undefined;
  const rolls = type === 'wartime' ? [{ profit: true }, { profit: false }] : [null];
  return rolls.map((roll) => ({ type, label: data.label, summary: renderStressSummary(type, '', roll, direction) }));
}

/**
 * Could the simulator have given this town this crisis by its rules? Draws nothing.
 * @param {Record<string, any>} town a saved town record (read, never changed)
 * @param {string} type a crisis's key in the catalogue (`STRESS_TYPE_MAP`)
 * @param {{ rng?: unknown }} [_options] a source of chance is accepted and never asked
 * @returns {CrisisFit}
 */
export function crisisFit(town, type, _options = {}) {
  const key = String(type ?? '');
  if (!Object.hasOwn(STRESS_TYPE_MAP, key)) return { type: key, fits: false, reasons: [{ code: 'not-in-catalogue' }] };
  const data = STRESS_TYPE_MAP[/** @type {keyof typeof STRESS_TYPE_MAP} */ (key)];
  const facts = crisisTownFacts(town);
  /** @type {CrisisReason[]} */
  const reasons = [];

  if (facts.heldTypes.includes(key)) reasons.push({ code: 'already-held' });
  // The one gate of size (generateStress, mode 3: `requiresTier`).
  if (data.requiresTier && !tierAtLeast(facts.tier, data.requiresTier)) {
    reasons.push({ code: 'needs-size', townSize: facts.tier, needs: data.requiresTier });
  }
  // With crises chosen in the settings the roll is not made (generateStress, modes 0 to 2): only the isolation's
  // famine joins them.
  const isolationFamine = key === 'famine' && facts.subsistence;
  if (facts.choseInSettings && !facts.chosen.has(key) && !isolationFamine) {
    reasons.push({ code: 'settings-chose', chosen: [...facts.chosen] });
  }
  // The roll gives two at most (mode 3); the isolation's famine joins beyond them. The maker's own crises are not
  // counted (they are not drawn).
  const drawn = facts.held.filter((e) => !isForced(e, facts)).map((e) => String(e.type ?? '')).filter((t) => t !== key);
  const together = [...drawn, key];
  const counted = facts.subsistence && together.includes('famine') ? together.filter((t) => t !== 'famine') : together;
  if (!facts.choseInSettings && counted.length > MOST_DRAWN_CRISES) {
    reasons.push({ code: 'count-full', held: drawn.length, most: MOST_DRAWN_CRISES });
  }
  // The theme profile, asked as resolveStress asks it of a drawn entry: refused only where every way it can fall is.
  const profile = resolveGenerationContentProfile(facts.config);
  const entries = drawnEntries(key);
  if (entries.every((entry) => !allowsGeneratedContent(profile, entry))) {
    const topics = [...new Set(entries.flatMap((entry) => generatedContentTopicsOf(entry)))];
    reasons.push({ code: 'theme', profile: profile.id, topics });
  }
  return { type: key, fits: reasons.length === 0, reasons };
}

/**
 * The crises a town has, each with what would bring it back if it were removed and the town forged again: the
 * settings that chose it; an event that added it; or, for a famine of an isolated thorp or hamlet, the isolation step,
 * which brings one by a draw. An empty `returns` means nothing of the town's own brings it back. Draws nothing.
 * @param {Record<string, any>} town a saved town record (read, never changed)
 * @returns {HeldCrisis[]}
 */
export function crisesHeld(town) {
  const facts = crisisTownFacts(town);
  return facts.held.map((entry) => {
    const type = String(entry.type ?? '');
    /** @type {CrisisReason[]} */
    const returns = [];
    if (facts.chosen.has(type)) returns.push({ code: 'chosen-in-settings' });
    if (facts.authored.has(type)) returns.push({ code: 'authored-event' });
    if (type === 'famine' && facts.subsistence) returns.push({ code: 'brought-by-isolation', townSize: facts.tier, route: facts.route, byDraw: true });
    return { type, inCatalogue: Object.hasOwn(STRESS_TYPE_MAP, type), forced: isForced(entry, facts), returns };
  });
}
