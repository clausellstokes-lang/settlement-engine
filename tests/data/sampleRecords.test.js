/**
 * tests/data/sampleRecords.test.js: THE RECORD OF EACH SAMPLE IS THE SETTLEMENT ITS SEED AND SETTINGS MAKE, AS THE SITE STORES IT (SAMPLE WORDS I,
 * 2026-12-25; scripts/sample-records.mjs writes them). When this reds after a change of the forge: `node scripts/sample-records.mjs`, then
 * `node scripts/sample-words.mjs`, and read what was written for the samples again.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { EVERY_SAMPLE } from '../../src/data/sampleSettlements.js';
import { fixture } from '../../src/components/home/landingFixture.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { sampleOf, sharedSampleOf } from '../../src/lib/sampleVisit.js';
import { asFile, forgedAsTheSiteDoes, partsThatDiffer, readRecord, recordFileOf, recordOf } from '../../scripts/sample-records.mjs';
import { buildRegion } from '../../scripts/generate-landing-fixture.mjs';

const EACH = EVERY_SAMPLE.map((s) => /** @type {[string, any]} */ ([s.name, s]));

describe('the records', () => {
  it.each(EACH)('%s: the file is what today\'s forge gives, set as the script sets it', async (_, sample) => {
    const held = readRecord(sample);
    expect(partsThatDiffer(held, recordOf(await forgedAsTheSiteDoes(sample), composePublicProse))).toEqual([]);
    expect(readFileSync(recordFileOf(sample), 'utf8')).toBe(asFile(held));
  }, 60_000);

  it.each(EACH)('%s: the site knows it as its own, by its seed and by the id it is served with', (_, sample) => {
    const held = readRecord(sample);
    expect([held.name, held.tier]).toEqual([sample.name, sample.tier]);
    expect(sampleOf(held)?.id).toBe(sample.id);
    expect(sharedSampleOf(held)?.id).toBe(sample.id);
  });

  it.each(EACH)('%s: the sentences it carries are the ones a save composes once its secrets are shown', (_, sample) => {
    const held = readRecord(sample);
    const { publicProse, ...rest } = held;
    expect(JSON.parse(JSON.stringify(composePublicProse(rest, { memberOverrides: writeShareVeil({}, []) })))).toEqual(publicProse);
  });

  it('a file that is not today\'s is told by the part that moved, and a new build of the same engine is no difference', () => {
    const held = readRecord(EVERY_SAMPLE[0]);
    expect(partsThatDiffer({ ...held, arrivalScene: 'Another.' }, held)).toEqual(['arrivalScene']);
    expect(partsThatDiffer({ ...held, engineVersion: 'another' }, held)).toEqual([]);
    expect(partsThatDiffer(null, held).length).toBeGreaterThan(20);
  });
});

describe('the home page', () => {
  it('shows the same place: the village its fixture is taken from is the record of the sample of that name', () => {
    const sample = EVERY_SAMPLE.find((s) => s.name === fixture.town.name);
    const held = readRecord(/** @type {any} */ (sample));
    const [village] = buildRegion(fixture.seed).saves;
    const { settlement } = JSON.parse(JSON.stringify(village));
    // what only the store's road and a first save lay on it, and nothing a page prints
    const laidOn = ['engineVersion', 'mapEdits', 'publicProse', 'customContentProvenance', 'config', '_config'];
    expect(partsThatDiffer(held, settlement).filter((part) => !laidOn.includes(part))).toEqual([]);
  }, 60_000);
});
