/**
 * sampleVisit.js: THE SAMPLES OF THE SITE, EACH KNOWN BY ITS SEED (the owner, 2026-12-25). A sample is one settlement, the same for everybody: what its own
 * seed and its own settings make. Its record stands in data/samples/ (scripts/sample-records.mjs forges it from `birthOf`), and a "Visit" leads to its page
 * in the Gallery (primitives/VisitSample.jsx); nobody's browser forges one any more. Cnocby is the village the home page and the About page show
 * (components/home/landingFixture.js), forged from that page's own recorded settings, so one name is one place wherever it stands.
 */
import { fixture } from '../components/home/landingFixture.js';
import { EVERY_SAMPLE, sampleConfigOf } from '../data/sampleSettlements.js';
import { idFromSeed } from '../domain/settlementId.js';
import { migrateSettlementConfig } from './settlementConfigMigration.js';

/**
 * What a sample is forged from: its seed, its settings, and whether its priorities are rolled from the seed, as the home page's village's were.
 * @param {{ id: string, name: string, config: Record<string, any> }} sample
 * @returns {{ seed: string, config: Record<string, any>, rolled: boolean }}
 */
export function birthOf(sample) {
  const mark = { _forkedFromSample: sample.id };
  if (sample.name === fixture.town.name) return { seed: fixture.seed, config: { ...fixture.forge.config, ...mark }, rolled: fixture.forge.randomSliderMode === true };
  return { seed: sample.config.seed, config: { ...migrateSettlementConfig(sampleConfigOf(sample)), ...mark }, rolled: false };
}

/**
 * The sample a settlement is, or null: one saved from the record (the staff's press) or from an older visit, which its Chronicle says. ITS SEED TELLS:
 * a sample's own seed is no other settlement's. THE MARK ALONE IS NOT BELIEVED: an
 * older visit wrote it into the form's stored settings, where it outlived that visit; it counts only beside a seed grown from the same
 * sample's, as before 2026-12-25, when each presser had a seed of their own.
 * @param {{ _seed?: unknown, _config?: Record<string, any> | null } | null | undefined} settlement
 */
export function sampleOf(settlement) {
  const seed = String(settlement?._seed ?? '');
  const mark = settlement?._config?._forkedFromSample;
  return EVERY_SAMPLE.find((s) => seed === birthOf(s).seed || (mark === s.id && seed.startsWith(`${s.config.seed}-`))) || null;
}

/**
 * The sample a settlement served to a reader is, or null. No seed is ever served, but the record's own `id` is, and a settlement takes it from its seed
 * at birth (domain/settlementId.js): so a shared copy of a sample is known exactly, and another settlement of the same name and size is not taken for it.
 * @param {{ id?: unknown, name?: unknown } | null | undefined} served
 */
export function sharedSampleOf(served) {
  return EVERY_SAMPLE.find((s) => s.name === served?.name && idFromSeed(birthOf(s).seed) === served?.id) || null;
}
