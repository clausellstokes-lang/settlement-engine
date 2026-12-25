/**
 * tests/data/sampleSettlements.test.js — Tier 8.2 sample fixtures contract.
 *
 * Pins the sample shape so a future drift can't silently empty the
 * dashboard or strip required fields. Three integrity checks:
 *   1. Every sample has the fields the UI reads (name, teaser, tags, config).
 *   2. Sample configs match the live generator's config shape.
 *   3. A sample is one settlement: its seed is read in one place, and no page forges one.
 *
 * RE-AIMED 2026-12-25 (SAMPLE WORDS I8). OLD the third check was the fork-identity law (REVIEW-P F1, ODQ §934.63): every door that forked a sample had to
 * grow its seed with who was forking, or two visitors were given one settlement. NEW one settlement for everybody is the rule, so the walker at the foot
 * holds the opposite: nothing in src/ grows a sample's seed or hands one to the forge.
 *
 * And, since 2026-09-19 (ODQ §934.30): the trio's third card is CNOCBY, the
 * landing page's own fixture town, asserted against the fixture rather than
 * against literals — plus the one behaviour the swap changed, which is that a
 * save forked from the retired Thornwell still carries `_forkedFromSample:
 * 'sample-thornwell'` in its persisted config and must stay valid.
 */

import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { EVERY_SAMPLE, SAMPLE_SETTLEMENTS, sampleConfigOf } from '../../src/data/sampleSettlements.js';
import { birthOf, sampleOf } from '../../src/lib/sampleVisit.js';
import { codeOnly } from '../helpers/codeOnlySource.js';
import { DEFAULT_CONFIG, isAllowedConfigKey } from '../../src/store/configSlice.js';
// The landing page's frozen town. The third curated sample IS that town (ODQ
// §934.30), so the card's dials are asserted against the fixture rather than
// against literals — a regenerated fixture that moved off village/road/mountain
// reds here instead of quietly leaving the card describing a different place.
import { fixture as landingFixture } from '../../src/components/home/landingFixture.js';

describe('SAMPLE_SETTLEMENTS shape contract', () => {
  it('ships three samples (matches Tier 8.2 spec)', () => {
    expect(SAMPLE_SETTLEMENTS).toHaveLength(3);
  });

  it('every sample has the fields the dashboard renders', () => {
    for (const sample of SAMPLE_SETTLEMENTS) {
      expect(sample.id).toMatch(/^sample-/);
      expect(typeof sample.name).toBe('string');
      expect(sample.name.length).toBeGreaterThan(0);
      expect(['hamlet', 'village', 'town', 'city', 'capital']).toContain(sample.tier);
      expect(typeof sample.terrain).toBe('string');
      expect(typeof sample.teaser).toBe('string');
      expect(sample.teaser.length).toBeGreaterThan(40); // not a stub
      expect(Array.isArray(sample.tags)).toBe(true);
      expect(sample.tags.length).toBeGreaterThanOrEqual(2);
      expect(sample.tags.length).toBeLessThanOrEqual(4);
    }
  });

  it('every sample config matches the live generator config shape', () => {
    // The keys resolveConfig() actually reads. A sample that ships a
    // nested `sliders` object or a `nearbyTerrain` key looks plausible
    // but forks into a generic town — every priority stays at the
    // default 50 — because the engine never reads those keys. This test
    // pins the real shape so that regression can't ship again.
    const PRIORITY_KEYS = [
      'priorityMilitary', 'priorityReligion', 'priorityEconomy',
      'priorityCriminal', 'priorityMagic',
    ];
    // resolveConfig terrain pool + monsterThreat tiers (see
    // src/generators/steps/resolveConfig.js).
    const VALID_TERRAINS = ['plains', 'hills', 'forest', 'riverside', 'coastal', 'mountain', 'desert'];
    const VALID_THREATS  = ['heartland', 'frontier', 'plagued'];

    for (const sample of SAMPLE_SETTLEMENTS) {
      expect(sample.config).toBeDefined();
      expect(sample.config.settType).toBe(sample.tier);
      expect(sample.config.tradeRouteAccess).toBeDefined();

      // Terrain is pinned via terrainOverride (the key resolveConfig
      // reads), not the dead `nearbyTerrain` key.
      expect(sample.config.nearbyTerrain).toBeUndefined();
      expect(VALID_TERRAINS).toContain(sample.config.terrainOverride);

      // Monster threat must be a real tier — a free-text value like
      // 'occasional' falls through resolveConfig's normalisation.
      expect(VALID_THREATS).toContain(sample.config.monsterThreat);

      // Priority weights are flat priority* fields (DEFAULT_CONFIG
      // shape), each a 0-100 int — not a nested `sliders` object.
      expect(sample.config.sliders).toBeUndefined();
      for (const key of PRIORITY_KEYS) {
        expect(DEFAULT_CONFIG).toHaveProperty(key); // key name is real
        expect(typeof sample.config[key]).toBe('number');
        expect(sample.config[key]).toBeGreaterThanOrEqual(0);
        expect(sample.config[key]).toBeLessThanOrEqual(100);
      }

      expect(typeof sample.config.seed).toBe('string');
      expect(sample.config.seed.length).toBeGreaterThan(8);
    }
  });

  // ── ODQ §934.30 item 5 — CNOCBY IS THE THIRD CARD, AND THORNWELL IS GONE ───
  // The owner: "Have Cnocby replace Thornwell in the create page and the
  // library as well." Both surfaces (FoundingWorlds on /create, SampleDashboard
  // in the Library) map this array, so the swap is a data change and this is
  // where it is pinned.
  it('the curated trio offers the landing page its own town, not a stranger', () => {
    const byId = new Map(SAMPLE_SETTLEMENTS.map((s) => [s.id, s]));
    const cnocby = byId.get('sample-cnocby');
    expect(cnocby, 'the landing fixture town is not offered as a curated sample').toBeTruthy();
    // The card names the same place the landing's four artifacts are about.
    expect(cnocby.name).toBe(landingFixture.town.name);
    // …and its dials are that town's RESOLVED config, not a lookalike: the
    // fixture is generated at settType village from a road-reached mountain
    // site, and the card must not drift off it.
    expect(cnocby.tier).toBe(landingFixture.town.tier);
    expect(cnocby.config.settType).toBe(landingFixture.forge.config.settType);
    expect(cnocby.config.customName).toBe(landingFixture.town.name);
    // The eyebrow the landing prints is "<route> <tier> · <terrain>", derived
    // from the same dials — so it anchors all three of them at once.
    expect(cnocby.config.terrainOverride).toBe(cnocby.terrain);
    expect(landingFixture.town.eyebrow)
      .toBe(`${cnocby.config.tradeRouteAccess} ${cnocby.tier} · ${cnocby.terrain}`);

    // THE REMOVAL, anchored on a sibling that travels the same array: Mossgate
    // proves the trio is live and correctly keyed, so "no Thornwell" cannot
    // pass because the array emptied.
    expectAbsentWithAnchor([...byId.keys()], 'sample-thornwell', 'sample-mossgate', 'curated sample ids');
    expectAbsentWithAnchor(SAMPLE_SETTLEMENTS.map((s) => s.name), 'Thornwell', 'Mossgate', 'curated sample names');
  });

  // ⚠ THE BEHAVIOUR CHANGE, STATED AND TRACED. Every visit until 2026-12-25 stamped `_forkedFromSample: <sample id>` into the settlement's
  // config, so saves made before 2026-09-19 carry `'sample-thornwell'` for a sample that no longer exists. One reader looks at the stamp
  // (lib/sampleVisit.js `sampleOf`, beside the seed), and it must answer "no sample" for a retired one rather than fail.
  it('a legacy fork stamp for a retired sample stays admissible (existing saves keep working)', () => {
    expect(isAllowedConfigKey('_forkedFromSample'), 'the fork stamp stopped being an admitted config key').toBe(true);
    // The retired id is not resolvable, and nothing may require that it is.
    expect(SAMPLE_SETTLEMENTS.find((s) => s.id === 'sample-thornwell')).toBeUndefined();
    // Handed a shape it cannot resolve, the config's reader answers an empty bag rather than throwing.
    expect(sampleConfigOf({ id: 'sample-thornwell' })).toEqual({});
    expect(sampleOf({ _seed: 'thornwell-001-anon', _config: { _forkedFromSample: 'sample-thornwell' } })).toBeNull();
  });

  it('sample ids are unique', () => {
    const ids = SAMPLE_SETTLEMENTS.map(s => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('sample seeds are unique (two samples are two settlements)', () => {
    const seeds = SAMPLE_SETTLEMENTS.map(s => s.config.seed);
    expect(new Set(seeds).size).toBe(seeds.length);
  });
});

describe('birthOf(): what a sample is forged from, by the script alone', () => {
  it('is one answer however often it is asked, with the sample\'s mark in its settings and its seed beside them', () => {
    for (const sample of EVERY_SAMPLE) {
      const birth = birthOf(sample);
      expect(birthOf(sample)).toEqual(birth);
      expect(birth.config._forkedFromSample).toBe(sample.id);
      expect(Object.hasOwn(birth.config, 'seed'), sample.id).toBe(false);
      expect(birth.config.customName).toBe(sample.name);
    }
  });
  it('Cnocby is the home page\'s village, its priorities rolled as that one\'s were; the others are their cards\' own', () => {
    for (const sample of SAMPLE_SETTLEMENTS) {
      const home = sample.name === landingFixture.town.name;
      expect([birthOf(sample).seed, birthOf(sample).rolled], sample.id).toEqual(home ? [landingFixture.seed, landingFixture.forge.randomSliderMode] : [sample.config.seed, false]);
    }
    expect(landingFixture.forge.randomSliderMode).toBe(true);
  });
});

/**
 * ⛔ THE WALKER: NO PAGE FORGES A SAMPLE. A source scan rather than a render: it costs nothing, it cannot be satisfied by a mock, and it reds for a door
 * added tomorrow that nobody thought to write a component test for. Three spellings are held: the birth is read by the module that defines it and by the
 * page's own question "is this one of ours" (dossier/useSampleWords.js), and by nothing else; a sample's settings are taken by that module alone; and
 * the words of the old act stand in no code.
 */
describe('no page forges a sample', () => {
  const SRC = resolve(process.cwd(), 'src');
  /** Every .js/.jsx file under src/, its code without its comments. */
  function walk(dir = SRC, out = []) {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) walk(full, out);
      else if (/\.(js|jsx)$/.test(entry)) out.push([relative(process.cwd(), full), codeOnly(readFileSync(full, 'utf-8'))]);
    }
    return out;
  }
  const files = walk();
  const naming = (/** @type {RegExp} */ re, rows = files) => rows.filter(([, code]) => re.test(code)).map(([file]) => file).sort();
  const OLD_ACT = /\b(useSampleFork|forkSample|forkSeedFor|forkConfigFor|forkIdentity|anonForkSalt|GENERATION_INTENT_SAMPLE_FORK|isSampleFork|visitOf)\b/;

  it('the birth and the settings of a sample are read where they are named, and nowhere else', () => {
    expect(naming(/\bbirthOf\b/)).toEqual(['src/components/dossier/useSampleWords.js', 'src/lib/sampleVisit.js']);
    expect(naming(/\bsampleConfigOf\b/)).toEqual(['src/data/sampleSettlements.js', 'src/lib/sampleVisit.js']);
  });
  it('nothing of the old act is left', () => {
    expect(files.length, 'the walk is live').toBeGreaterThan(2000);
    expect(naming(OLD_ACT)).toEqual([]);
  });
  it('guard-the-guard: the scan convicts a door that takes it up again, and not a comment that tells of it', () => {
    const planted = [
      ['src/components/A.jsx', codeOnly("import useSampleFork from '../hooks/useSampleFork.js';\nconst { forkSample } = useSampleFork();")],
      ['src/components/B.jsx', codeOnly('// forkSeedFor grew a seed here until 2026-12-25')],
      ['src/components/C.jsx', codeOnly('generate(birthOf(sample).seed);')],
    ];
    expect(naming(OLD_ACT, planted)).toEqual(['src/components/A.jsx']);
    expect(naming(/\bbirthOf\b/, planted)).toEqual(['src/components/C.jsx']);
  });
});

describe('sampleConfigOf()', () => {
  it('is the sample config minus its seed, for every sample', () => {
    for (const sample of SAMPLE_SETTLEMENTS) {
      const config = sampleConfigOf(sample);
      expect(Object.hasOwn(config, 'seed'), sample.id).toBe(false);
      const { seed: _seed, ...rest } = sample.config;
      expect(config, sample.id).toEqual(rest);
    }
  });

  it('never mutates the frozen sample it reads', () => {
    const sample = SAMPLE_SETTLEMENTS[0];
    const before = JSON.stringify(sample.config);
    sampleConfigOf(sample);
    expect(JSON.stringify(sample.config)).toBe(before);
    expect(typeof sample.config.seed).toBe('string');
  });

  it('answers an empty bag for a malformed sample', () => {
    expect(sampleConfigOf(null)).toEqual({});
    expect(sampleConfigOf({})).toEqual({});
  });
});
