/**
 * sampleVisit.js: WHAT "Visit <name>" OPENS (the owner, 2026-12-25). Each sample's own settlement, the same one for everybody: its own
 * seed and its own settings. Cnocby is the village the home page and the About page show (components/home/landingFixture.js), forged
 * from that page's own recorded settings, so one name is one place wherever its button stands.
 */
import { fixture } from '../components/home/landingFixture.js';
import { forkConfigFor } from '../data/sampleSettlements.js';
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
