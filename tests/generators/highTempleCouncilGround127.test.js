/**
 * highTempleCouncilGround127.test.js — CULTURE-TRUE 127, U6b (the thirteenth chair's ruling 127-12 of 2026-11-30): THE GROUND
 * OF "High Temple Council", BANKED ON ITS PROOF. The presumed-things walker reads the three-word name as a TEMPLE claim
 * (registeredWords.js :: temple, whose fact is the faith reading's `hasChurch`). On C 900 + V 900 eight towns print it, all
 * V cities, and EVERY ONE holds a church (measured: 8 of 8; the 45 towns that hold a renamed government, read whole). This
 * file holds the law on those eight births: wherever the record prints "High Temple Council", the faith reading finds a
 * church standing in the town.
 * ⚠ THE CAVEAT, NAMED NOT HIDDEN: the name is also the religious row's ALTERNATE form (seat/seatTable.js), so a transfer
 * (a DM's event) could install it where no church stands, exactly as "Ecclesiastical Council" could below the walker's
 * floor. The births never do (above); the transfer is the limit.
 * MUTANT: the faith reading's church fact broken (`hasChurch` false) reds the law: the eight towns print the name with no
 * church found.
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

const PLAN_V = 'docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-V.json'; // the census's V corpus
const HTC_CITIES = ['dp-city-2', 'dp-city-20', 'dp-city-35', 'dp-city-46', 'dp-city-69', 'dp-city-128', 'dp-city-134', 'dp-city-136'];

describe('127-12: wherever "High Temple Council" prints, a church stands', () => {
  /** @type {any[]} */ const towns = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const rows = JSON.parse(readFileSync(PLAN_V, 'utf8'));
    for (const seed of HTC_CITIES) {
      const row = rows.find((/** @type {any} */ r) => r.seed === seed);
      towns.push(generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} }));
    }
  });

  test('each of the eight prints the name (anti-vacuity), and each holds a church', () => {
    const prints = towns.map((t) => /High Temple Council/.test(JSON.stringify(t)));
    expect(prints).toEqual(HTC_CITIES.map(() => true));
    expect(towns.filter((t) => factsOf(t).faith?.hasChurch !== true).map((t) => t.name)).toEqual([]);
  });
});
