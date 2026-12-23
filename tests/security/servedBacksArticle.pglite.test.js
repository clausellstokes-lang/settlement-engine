/**
 * tests/security/servedBacksArticle.pglite.test.js: A HOUSE'S BACKS LINE THAT NAMES A HIDDEN POWER WITH A LEADING ARTICLE NAMES IT
 * TO NO READER (RENAME 1, label S10, the measure). The line as the maker's own record holds it, read as anon on the gallery road and
 * on the players' link of the migration chain.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { everyRow } from '../helpers/everyRow.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const TOWN = (backs) => ({
  name: 'Orderby', tier: 'village', population: 300, thesis: 'Orderby keeps its grain.',
  institutions: [{ name: 'Granary', category: 'Economy', desc: 'Stores the grain.', backs }],
  powerStructure: { factions: [
    { faction: 'Merchant Council', category: 'merchant', power: 60 },
    { faction: 'Town Council', category: 'government', power: 40, isGoverning: true },
    { faction: 'Quiet Hand', category: 'other', power: 15, hidden: true },
  ] },
  npcs: [],
});
let served;
beforeAll(async () => {
  served = await servedRoads((await chainDb()).db);
  await loadGenerationLawPayloads();
}, PGLITE_BOOT_TIMEOUT_MS);

async function pages(backs) {
  const r = await served.roads(TOWN(backs), []);
  return [JSON.stringify(r.gallery), JSON.stringify(r.link)];
}

describe('a backs line that names a hidden power with a leading article names it to no reader', () => {
  it('ANCHOR: a line of a power that stands openly is served', async () => {
    for (const page of await pages('Merchant Council')) expect(page).toContain('"backs":"Merchant Council"');
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('the line %s: the hidden power\'s name reaches no road', () => everyRow([['The Quiet Hand'], ['the quiet hand'], ['The Quiet Hand +40 · Town Council -40']], async (line) => {
    for (const page of await pages(line)) expectAbsentWithAnchor(page.toLowerCase(), 'quiet hand', '"factions"');
  }), PGLITE_BOOT_TIMEOUT_MS);
});
