/**
 * plainSeed.test.js - WHICH SEEDS A CRASH REPORT NAMES, on both sides: the page (src/lib/errorReporter.js) and the sink
 * (supabase/functions/log-client-error/plainSeed.ts) hold a seed to what it is made of, never to its shape alone, and hold the same.
 */
import { afterEach, expect, test, vi } from 'vitest';
import { plainSeed as onThePage } from '../../src/lib/errorReporter.js';
import { plainSeed as atTheSink } from '../../supabase/functions/log-client-error/plainSeed.ts';
import { generateSeed } from '../../src/kernel/prng.js';
import { EVERY_SAMPLE } from '../../src/data/sampleSettlements.js';
import { birthOf } from '../../src/lib/sampleVisit.js';

afterEach(() => { vi.useRealTimers(); });
/** What both say of a seed; that they say the same is held here. @param {unknown} seed */
const both = (seed) => { const said = onThePage(seed) ?? null; expect(atTheSink(seed), String(seed)).toBe(said); return said; };

test('a seed the site mints, today and at its first day, and the older forms of it', () => {
  // 36 and no more: the rule believes the first 36 mints of one millisecond ("00" and one sign), and a fast machine makes 40 within one (2026-12-25, the join)
  for (let i = 0; i < 36; i += 1) { const seed = generateSeed(); expect(both(seed)).toBe(seed); }
  const moment = Date.UTC(2026, 5, 1).toString(36);
  for (const seed of [`${moment}4k2m9z`, `${moment}001a1b2c3`, `${moment}000a1b2c3d4e5f6g`]) expect(both(seed), seed).toBe(seed);
  vi.useFakeTimers({ now: Date.UTC(2026, 2, 27, 1) });
  const first = generateSeed();
  expect(both(first)).toBe(first);
});

test("a sample's own seed, and no more of a copy's than that", () => {
  const seeds = EVERY_SAMPLE.flatMap((s) => [birthOf(s).seed, s.config.seed]);
  expect(seeds.length).toBeGreaterThan(5);
  for (const seed of seeds) { expect(both(seed), seed).toBe(seed); expect(both(`${seed}-0a1b2c3d4e5f`), seed).toBe(seed); }
});

test('a word that only has the shape of one is none', () => {
  for (const typed of ['greenhill-2024', 'thegreendragon', 'mountainvalley', 'greenhill2024x', 'cnocby-034a', 'cnocby-033ab', 'mountainvalleys24', 'My typed name', 'zzzzzzzz4k2m9z',
    `${Date.UTC(2025, 11, 1).toString(36)}4k2m9z`, `${(Date.now() + 3 * 86_400_000).toString(36)}4k2m9z`, `${Date.now().toString(36)}00-a1b2c3`, '', null, 42, {}]) expect(both(typed), String(typed)).toBeNull();
});
