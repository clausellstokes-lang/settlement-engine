// @vitest-environment node
/**
 * CL-3a (the chair's ruling of 2026-12-05 on the owner's word; M1-CULTURE-LEAKS.md S3, narrowed): A HOUSE'S DESCRIPTION
 * CARRIES NO CHURCH WORD IN A TOWN OF THE FIVE CULTURES OUTSIDE THE SIX. The description prints through ONE leaf,
 * `institutionDescShown.js` (the Institutions and Defense tabs on the owner's page and the players' page, and the PDF through
 * `printRecord.js`); there a stored line `institutionDescChurchTwins.js :: DESC_CHURCH_TWIN_SETS` answers by the pools' own
 * identity prints its declared set's answer where the town's culture is not one of `churchWordCultures.js ::
 * CHURCH_WORD_CULTURES` (the owner's page drawn through the door; a reader's page the twin that presumes nothing). The six, a record with no culture, a caller
 * that states no audience and the DM's own words print as stored. Nothing stored moves.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';
import { DESC_CHURCH_TWIN_SETS, poolLineOf, twinIdentityOf, twinPresumingNothing } from '../../../src/domain/display/institutionDescChurchTwins.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { descPrintedBritish } from '../../../src/domain/display/institutionDescBritish.js';
import { DESC_NEEDS } from '../../../src/data/institutionDescNeeds.js';
import * as CATALOG from '../../../src/data/institutionalCatalog.js';
import * as VARIANTS from '../../../src/data/institutionDescVariants.js';
import { FROZEN_WORD_RE } from '../../helpers/cultureTrueWords.js';
import { generateSettlementPipeline, carryLockedRosterThroughGenerate } from '../../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../../src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { createCustomContentSlice } from '../../../src/store/customContentSlice.js';
import { loadSettlementContentRuntimeOptions } from '../../../src/store/settlementContentRuntime.js';
import { activateLatentPantheon } from '../../../src/domain/worldPulse/latentPantheon.js';

const CHURCH = new RegExp(`${FROZEN_WORD_RE.source}|\\b(?:church(?:es)?|parish(?:es|ioners?)?|cathedrals?|sacraments?|tithes?)\\b`, 'i');

/** Every string the description pools hold. */
const POOL = (() => {
  const out = new Set();
  const walk = (/** @type {unknown} */ o, seen = new Set()) => {
    if (typeof o === 'string') { out.add(o); return; }
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o); for (const x of Object.values(o)) walk(x, seen);
  };
  walk(CATALOG); walk(VARIANTS);
  return out;
})();

/** The plain lines that take a refused line's place; since the second reading of the place (2026-12-26) they go through the culture's step too. */
const PLAIN = new Set(DESC_NEEDS.flatMap((row) => row.plain.map((p) => p.text)));

/** A town born as the product births it. */
async function born(culture, seed) {
  const pre = { ...DEFAULT_CONFIG, culture };
  /** @type {any} */ let st;
  const slice = createCustomContentSlice(() => {}, () => st);
  st = { ...slice, activeCampaignId: null, campaigns: [], config: pre, configExplicitFields: {} };
  const config = birthConfig({ _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true, ...pre });
  let b = generateSettlementPipeline(config, null, { seed, ...(await loadSettlementContentRuntimeOptions(st)) });
  b = carryLockedRosterThroughGenerate(null, b, null).settlement;
  try { b = activateLatentPantheon(b); } catch { /* as the reader */ }
  return withPublicProse(b, composePublicProse(b));
}

describe('CL-3a: a house\'s description carries no church word in a town of the five cultures outside the six', () => {
  it('THE TABLE: every identity names a stored line of the pools that carries a church word; every set ends in a twin that presumes nothing; no text of the table is a church word', () => {
    const ids = Object.keys(DESC_CHURCH_TWIN_SETS);
    expect(ids.length, 'anti-vacuity').toBeGreaterThanOrEqual(30);
    for (const id of ids) {
      const line = poolLineOf(id);
      expect(line, `an identity the pools no longer hold: ${id}`).not.toBeNull();
      expect((id.startsWith('plain:') ? PLAIN : POOL).has(/** @type {string} */ (line)), id).toBe(true);
      expect(CHURCH.test(/** @type {string} */ (line)), `a line with no church word: ${line}`).toBe(true);
      expect(twinIdentityOf(/** @type {string} */ (line)), id).toBe(id);
      const set = DESC_CHURCH_TWIN_SETS[id];
      for (const row of set) expect(CHURCH.test(row.text), `a church word in the table: ${row.text}`).toBe(false);
      const last = set[set.length - 1];
      expect(set.length === 1 || (last.twinOf === set[0].text && !last.needs && !last.excludes && !last.crisis), `${id}: a declared set ends in its own undeclared twin`).toBe(true);
    }
  });

  it('THE CENSUS ROW\'S PIN (the chair signed the row, 2026-12-05): the word the institution label seam counts stands in this table\'s source ONLY inside an identity key, exactly 8 times, and no text of the table carries it', () => {
    const WORD = /parish/i; // tests/lint/institutionLabelSeam.census.test.js :: WORD, its own pattern
    const source = readFileSync(new URL('../../../src/domain/display/institutionDescChurchTwins.js', import.meta.url), 'utf8');
    const ids = new Set(Object.keys(DESC_CHURCH_TWIN_SETS));
    const sites = source.split('\n').filter((l) => !/^\s*(?:\/\/|\/\*|\*)/.test(l) && WORD.test(l));
    expect(sites.length, 'the row\'s count is exact').toBe(8);
    for (const l of sites) {
      const key = /^\s*"([^"]+)": Object\.freeze\(\[$/.exec(l);
      expect(key && ids.has(key[1]), `the word outside an identity key: ${l.trim()}`).toBe(true);
    }
    for (const set of Object.values(DESC_CHURCH_TWIN_SETS)) for (const row of set) expect(WORD.test(row.text), row.text).toBe(false);
  });

  it('A READER\'S PAGE READS NO FACT: it prints every identity\'s twin that presumes nothing, where the owner\'s page draws the declared line the town admits', async () => {
    await loadGenerationLawPayloads();
    const town = { ...(await born('mesoamerican', 'm1-mesoamerican-0')), tier: undefined }; // no tier: no pool sibling set re-answers first
    let drawn = 0;
    for (const id of Object.keys(DESC_CHURCH_TWIN_SETS)) {
      const house = { desc: poolLineOf(id) };
      const reader = institutionDescShown(house, town, { audience: 'reader' });
      expect(reader, id).toBe(descPrintedBritish(twinPresumingNothing(id))); // SPELLING 3 (B): the twin, printed in the one spelling (the chair's ruling of 01:49 UTC on 2026-12-20)
      if (institutionDescShown(house, town, { audience: 'owner' }) !== reader) drawn += 1;
    }
    expect(drawn, 'anti-vacuity: the owner\'s page draws a declared line the reader\'s does not').toBeGreaterThan(0);
  }, 120000);

  it('REAL BIRTHS (M1\'s seeds): a Mesoamerican and a South Asian city print no church word in any house\'s description, on either audience; a Germanic one prints its lines as stored, save the great house\'s, which prints no cathedral', async () => {
    await loadGenerationLawPayloads();
    // the births first (async), then EVERY house of every town judged and the failures collected (seedLoopTotality)
    /** @type {Array<[string, any]>} */ const towns = [];
    for (const [culture, seed] of [['mesoamerican', 'm1-mesoamerican-0'], ['south_asian', 'm1-south_asian-27'], ['arabic', 'm1-arabic-1']]) towns.push([seed, await born(culture, seed)]);
    let twinned = 0;
    const failures = collectSeedFailures(towns, ([seed, town]) => {
      for (const inst of town.institutions) {
        for (const audience of /** @type {const} */ (['owner', 'reader'])) {
          const line = institutionDescShown(inst, town, { audience });
          expect(CHURCH.test(line), `${seed} ${inst.name} (${audience}): ${line}`).toBe(false);
        }
        if (twinIdentityOf(String(inst.desc).trim()) !== null) twinned += 1;
        // no audience stated: as stored (the leaf's own law, S-A-4)
        expect(institutionDescShown(inst, town)).toBe(typeof inst.desc === 'string' ? inst.desc.trim() : '');
      }
    });
    expectNoSeedFailures(failures, 'no house of a non-European town prints a church word in its description');
    expect(twinned, 'anti-vacuity: the two cities hold lines of the table').toBeGreaterThan(0);
    const eu = await born('germanic', 'm1-germanic-3');
    const kept = eu.institutions.filter((/** @type {any} */ i) => twinIdentityOf(String(i.desc).trim()) !== null);
    expect(kept.length, 'anti-vacuity: the Germanic town holds lines of the table').toBeGreaterThan(0);
    // SET TO THE NEW TRUTH 2026-12-25 (a slip about the place): the row prints "Great temple" in a Germanic town too, so its line says no cathedral beside it
    for (const inst of kept) {
      const line = institutionDescShown(inst, eu, { audience: 'owner' });
      if (/cathedral/i.test(inst.name)) expect(line, inst.name).not.toMatch(/cathedral/i); // anchored: the next arm reads a church's word on this same town's other houses
      else expect(CHURCH.test(line), inst.name).toBe(true);
    }
    expect(kept.some((/** @type {any} */ i) => /cathedral/i.test(i.name)) && kept.some((/** @type {any} */ i) => !/cathedral/i.test(i.name)), 'both arms are read').toBe(true);
  }, 180000);
});
