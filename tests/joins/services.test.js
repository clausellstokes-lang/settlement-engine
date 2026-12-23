/**
 * tests/joins/services.test.js — Wave 3 slice: services lookup precedence,
 * LOCALE_SERVICE_OVERRIDES target integrity, and the defence-services bucket.
 *
 * Join contract under test:
 *   - getServicesForInstitution resolves a dedicated INSTITUTION_SERVICES
 *     entry (exact name, case-insensitive) BEFORE the legacy override table,
 *     so an institution with its own service set always surfaces that set.
 *   - LOCALE_SERVICE_OVERRIDES is fallback-only: every row must point at a
 *     real INSTITUTION_SERVICES key, and no row may shadow a dedicated entry.
 *   - 'Defence services' (Garrison) is employment, not criminal: a lawful,
 *     well-garrisoned settlement keeps its defence service on every seed.
 */
import { describe, it, expect } from 'vitest';
import { setActiveRng, clearActiveRng } from '../../src/kernel/rngContext.js';
import { createPRNG } from '../../src/kernel/prng.js';
import { INSTITUTION_SERVICES } from '../../src/data/institutionServices.js';
import { LOCALE_SERVICE_OVERRIDES } from '../../src/data/servicesData.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { generateAvailableServices } from '../../src/generators/servicesGenerator.js';
import { getInstFlags } from '../../src/generators/priorityHelpers.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { everyRow } from '../helpers/everyRow.js';

const KEYS_LC = new Map(Object.keys(INSTITUTION_SERVICES).map((k) => [k.toLowerCase(), k]));

const SEEDS = Array.from({ length: 25 }, (_, i) => `services-join-${i}`);

/** Run generateAvailableServices under a seeded PRNG (deterministic per seed). */
function servicesWithSeed(seed, tier, institutions, config) {
  setActiveRng(createPRNG(seed));
  try {
    return generateAvailableServices(tier, institutions, {}, config);
  } finally {
    clearActiveRng();
  }
}

/** Flatten all bucket entries into [{name, institution, bucket}]. */
function allEntries(buckets) {
  return Object.entries(buckets).flatMap(([bucket, list]) =>
    list.map((e) => ({ ...e, bucket }))
  );
}

// ── Join harness: override table integrity ──────────────────────────────────

describe('LOCALE_SERVICE_OVERRIDES join integrity', () => {
  it('every override target exists as an INSTITUTION_SERVICES key', () => {
    const dangling = Object.entries(LOCALE_SERVICE_OVERRIDES)
      .filter(([, target]) => !INSTITUTION_SERVICES[target])
      .map(([src, target]) => `${src} -> ${target}`);
    expect(dangling).toEqual([]);
  });

  it('a proxy is not a provider: the twelve former proxy rows are dedicated entries, not redirects', () => {
    // RS-19 (2026-10-30) hid the false attribution on the displays; lane REVIEW-INTAKE unit 2
    // (2026-11-06) made the RECORD true: each former proxy owns its menu (Water source and
    // Sewage system an empty one) and no override row redirects it to another house's.
    const former = [
      'access to external mill', 'common grazing land', 'farmland', 'dwellings (1-8)',
      'dwellings (5-25)', 'dwellings (15-100)', 'housing (75-650 households)',
      'housing (500-4000 households)', 'multiple water sources', 'water source',
      'sewage system', 'massive prison',
    ];
    for (const src of former) {
      expect(LOCALE_SERVICE_OVERRIDES[src], `${src} should have no override row`).toBeUndefined();
      expect(KEYS_LC.has(src), `${src} should have a dedicated INSTITUTION_SERVICES entry`).toBe(true);
    }
    // A prison holds the condemned; it does not try them (the chair's follow-up, 2026-10-30).
    expectAbsentWithAnchor(Object.keys(INSTITUTION_SERVICES['Massive prison']), 'Criminal trials', 'Long-term incarceration', 'a prison holds the condemned');
  });

  it('no override row shadows a dedicated INSTITUTION_SERVICES entry', () => {
    // A dedicated entry wins at lookup time, so a shadowing row is dead
    // weight that silently rots — it must be deleted, not kept around.
    const shadowing = Object.keys(LOCALE_SERVICE_OVERRIDES).filter((src) =>
      KEYS_LC.has(src.toLowerCase())
    );
    expect(shadowing).toEqual([]);
  });

  it('the absurd legacy redirects are gone and dedicated keys serve those institutions', () => {
    // Each of these used to redirect to an unrelated provider (airship docks,
    // inn, mill, blacksmith, alchemist, major port) while its own richer
    // service set sat unreachable.
    const migrated = [
      'teleportation circle', // was -> Airship
      'aqueduct or water system', // was -> Inn/Tavern
      'bakers (5-15)', // was -> Mill
      'carpenter (part-time)', // was -> Blacksmith
      'carpenters (5-15)', // was -> Blacksmith
      'apothecary', // was -> Alchemist
      'shipyard', // was -> Major Port
    ];
    for (const src of migrated) {
      expect(LOCALE_SERVICE_OVERRIDES[src], `${src} should have no override row`).toBeUndefined();
      expect(KEYS_LC.has(src), `${src} should have a dedicated INSTITUTION_SERVICES entry`).toBe(true);
    }
  });
});

// ── Behavior: dedicated entry wins over legacy redirect / fuzzy match ───────

describe('dedicated INSTITUTION_SERVICES entry wins the lookup', () => {
  // tier 'village' + settType village keeps the synthetic town+ informal-crime
  // injection out of the buckets so every surfaced entry traces to the
  // institution under test.
  const CONFIG = { settType: 'village', magicExists: true, priorityCriminal: 8, priorityMilitary: 70 };

  const CASES = [
    // [institution, category, service names that the LEGACY redirect offered]
    ['Teleportation circle', 'Magic', ['Aerial reconnaissance', 'Cargo shipping', 'Passenger transport']],
    ['Aqueduct or water system', 'Infrastructure', ['Lodging', 'Gambling', 'Meals and drink', 'Hiring hall']],
    ['Bakers (5-15)', 'Crafts', ['Sawing timber', 'Grain milling', 'Fulling cloth']],
    ['Carpenters (5-15)', 'Crafts', ['Horseshoeing', 'Weapon creation', 'Tool repair']],
    ['Apothecary', 'Crafts', ['Poisons (discreet)', 'Potions and elixirs']],
    ['Shipyard', 'Economy', ['International shipping', 'Customs brokerage']],
  ];

  it('%s surfaces only its own dedicated services', () => everyRow(CASES, (name, category, legacyNames) => {
    const ownKeys = new Set(Object.keys(INSTITUTION_SERVICES[name]));
    // The legacy roster is the whole content of this case row: an empty one would make
    // every exclusion below vacuous, so its liveness is asserted once, up front.
    expect(legacyNames.length, `${name}: the case row lists no legacy services`).toBeGreaterThan(0);
    const failures = collectSeedFailures(SEEDS, (seed) => {
      const buckets = servicesWithSeed(seed, 'village', [{ name, category }], { ...CONFIG });
      for (const entry of allEntries(buckets)) {
        expect(ownKeys.has(entry.name), `${name} offered foreign service '${entry.name}' (seed ${seed})`).toBe(true);
        // anchored: legacyNames is a literal case row whose non-emptiness is asserted above.
        expect(legacyNames).not.toContain(entry.name);
      }
    });
    expectNoSeedFailures(failures, `${name} surfaces only its own dedicated services`);
  }));
});

// ── Behavior: defence services are not crime-gated ───────────────────────────

describe("Garrison 'Defence services' bucket and crime gate", () => {
  // The fixture holds the walls and gate its service presumes: 'Garrison' alone -> 'Garrison' + 'Town walls' at
  // 9eee701c0 (census-1f unit 1c, site 15: the per-definition service roll resolves through drawDeclared, so
  // "Defence services" — "Patrol, wall-walking, gate duty", declared `needs: ["walls","gate"]` by census-4c unit 5
  // cd17614f4 — is not materialized where the record has no walls or gate). Measured: this file 12/12 green at
  // 9eee701c0^ (1e712616f), the EVERY-seed arm red 25/25 at 9eee701c0. Stone walls carry their gates
  // (defenseFacts.js hasGate). The claim tested — employment, never crime-gated — is unchanged.
  const INSTS = [{ name: 'Garrison', category: 'Defense' }, { name: 'Town walls', category: 'Defense' }];
  const CONFIG = { settType: 'town', priorityCriminal: 8, priorityMilitary: 70, magicExists: true };

  it('the fixture really is a low-crime, well-garrisoned town', () => {
    const flags = getInstFlags(CONFIG, INSTS);
    expect(flags.criminalEffective).toBeLessThan(38);
    expect(flags.militaryEffective).toBeGreaterThan(50);
  });

  it('a low-crime garrisoned town keeps Defence services on EVERY seed, under employment', () => {
    // "EVERY seed" is the claim, so every seed must actually run: a bare loop would
    // report one casualty and leave the rest of the corpus unexercised.
    const failures = collectSeedFailures(SEEDS, (seed) => {
      const buckets = servicesWithSeed(seed, 'town', INSTS, { ...CONFIG });
      const defence = buckets.employment.find((e) => e.name === 'Defence services');
      expect(defence, `Defence services missing on seed ${seed}`).toBeTruthy();
      expect(defence.institution).toBe('Garrison');
      // And it must never surface under the Criminal Services header. This lawful
      // fixture keeps the criminal bucket empty on every seed, so the meaning lives in
      // the SPLIT, and a vanished bucket throws on .map() rather than passing quietly.
      // anchored: the employment side of the same split is asserted three lines up.
      expect(buckets.criminal.map((e) => e.name)).not.toContain('Defence services');
    });
    expectNoSeedFailures(
      failures, 'a low-crime garrisoned town keeps Defence services under employment',
    );
  });

  it('genuinely criminal providers are still crime-gated in lawful settlements', () => {
    // The exemption is provider-scoped, not a removal of the gate: a thieves'
    // guild's illicit services still scale with criminal presence. At
    // criminalEffective ~7 the per-service keep chance is ~10%, so across 25
    // seeds the guild's full catalogue must NOT survive every time.
    const guild = [{ name: "Thieves' guild chapter", category: 'Criminal' }];
    const guildServiceCount = Object.keys(INSTITUTION_SERVICES["Thieves' guild chapter"]).length;
    let keptTotal = 0;
    for (const seed of SEEDS) {
      const buckets = servicesWithSeed(seed, 'town', guild, { ...CONFIG });
      keptTotal += allEntries(buckets).filter((e) => e.institution === "Thieves' guild chapter").length;
    }
    expect(keptTotal).toBeLessThan(guildServiceCount * SEEDS.length);
  });
});
