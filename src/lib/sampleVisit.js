/**
 * sampleVisit.js: WHAT "Visit <name>" OPENS (the owner, 2026-12-25). Each sample's own settlement, the same one for everybody: its own
 * seed and its own settings. Cnocby is the village the home page and the About page show (components/home/landingFixture.js), forged
 * from that page's own recorded settings, so one name is one place wherever its button stands.
 */
import { fixture } from '../components/home/landingFixture.js';
import { EVERY_SAMPLE, forkConfigFor } from '../data/sampleSettlements.js';
import { idFromSeed } from '../domain/settlementId.js';
import { FORK_PRIORITIES_ROLLED } from './generationIntent.js';
import { migrateSettlementConfig } from './settlementConfigMigration.js';

/**
 * @param {{ id: string, name: string, config: Record<string, any> }} sample
 * @returns {{ seed: string, options: { config: Record<string, any>, forkPriorities?: string } }}
 */
export function visitOf(sample) {
  const mark = { _forkedFromSample: sample.id };
  if (sample.name === fixture.town.name) {
    return { seed: fixture.seed, options: { config: { ...fixture.forge.config, ...mark }, ...(fixture.forge.randomSliderMode === true ? { forkPriorities: FORK_PRIORITIES_ROLLED } : {}) } };
  }
  return { seed: sample.config.seed, options: { config: { ...migrateSettlementConfig(forkConfigFor(sample)), ...mark } } };
}

/**
 * The sample a settlement is, or null: so its Chronicle can say so whichever button opened it and whichever way it was saved. ITS SEED TELLS:
 * a visit's own seed is no other settlement's (the buttons of the home page and of About lay no mark). THE MARK ALONE IS NOT BELIEVED: an
 * older visit wrote it into the form's stored settings, where it outlived that visit; it counts only beside a seed grown from the same
 * sample's, as before 2026-12-25, when each presser had a seed of their own.
 * @param {{ _seed?: unknown, _config?: Record<string, any> | null } | null | undefined} settlement
 */
export function sampleOf(settlement) {
  const seed = String(settlement?._seed ?? '');
  const mark = settlement?._config?._forkedFromSample;
  return EVERY_SAMPLE.find((s) => seed === visitOf(s).seed || (mark === s.id && seed.startsWith(`${s.config.seed}-`))) || null;
}

/**
 * The sample a settlement served to a reader is, or null. No seed is ever served, but the record's own `id` is, and a settlement takes it from its seed
 * at birth (domain/settlementId.js): so a shared copy of a sample is known exactly, and another settlement of the same name and size is not taken for it.
 * @param {{ id?: unknown, name?: unknown } | null | undefined} served
 */
export function sharedSampleOf(served) {
  return EVERY_SAMPLE.find((s) => s.name === served?.name && idFromSeed(visitOf(s).seed) === served?.id) || null;
}

/**
 * THE SAMPLE AS THE VISIT FORGED IT: the same press opens the same settlement again at no cost, so nothing is lost by leaving it unchanged
 * (generate/useLeavingCreate.js asks nothing then). Its text is remembered as one short number in the tab's own storage, so a reload keeps it; one
 * character changed, and it is a settlement like any other.
 */
const VISITED = 'sf:sample-visited';
const textMark = (/** @type {unknown} */ settlement) => {
  const text = JSON.stringify(settlement) ?? '';
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return `${text.length}.${(h >>> 0).toString(36)}`;
};
/** @param {unknown} settlement what the visit has just forged */
export function noteVisited(settlement) {
  try { sessionStorage.setItem(VISITED, textMark(settlement)); } catch { /* the tab does not remember: it is asked about */ }
}
/** Whether what stands is that sample, unchanged. @param {unknown} settlement */
export function visitedAsForged(settlement) {
  try { const mark = sessionStorage.getItem(VISITED); return !!settlement && mark !== null && mark === textMark(settlement); } catch { return false; }
}
