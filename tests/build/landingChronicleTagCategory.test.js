/**
 * tests/build/landingChronicleTagCategory.test.js — A LANDING CHRONICLE TAG
 * NEVER CONTRADICTS ITS OWN EVENT.
 *
 * The landing's realm chronicle prints each beat under a chip ("faith",
 * "war", "trade"). The chip used to be the SLOT's name, and the trade
 * slot's pattern also takes crime beats, so "Thieves and racketeers are working
 * Cnocby's streets in the open." shipped under TRADE (VISIBLE-BUGS item 2,
 * 2026-11-12; seeds lf-001..040: 27 of 120 entries). The tag is now the event's
 * own category (scripts/generate-landing-fixture.mjs :: chronicleTagFor).
 *
 * The categories below are this test's OWN statement of what each chip may sit
 * over, keyed by the event's `impactKind` — not the script's table — so the
 * guard cannot be satisfied by editing the table it guards.
 */
import { describe, it, expect } from 'vitest';
import { analyze, chroniclePicksFor } from '../../scripts/generate-landing-fixture.mjs';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

/** What each landing chip may honestly sit over, by the event's impactKind. */
const CHIP_MAY_SIT_OVER = Object.freeze({
  trade: (k) => /trade|route|blockade|market/.test(k) && !/crime/.test(k),
  crime: (k) => /crime/.test(k),
  faith: (k) => /religio|faith|deity|conversion/.test(k),
  // RE-AIMED (NEW WORDS 2, row 5): the one chip "stressor" is three plain words, each over its own events alone.
  war: (k) => /conflict|wartime|siege/.test(k) && !/raider|betrayal/.test(k),
  raid: (k) => /raider/.test(k),
  betrayal: (k) => /betrayal/.test(k),
});

// lf-033 is the landing's own seed; lf-003 and lf-004 also carry a crime beat
// into the trade slot (red on the slot-tag plant, 2026-11-12); lf-001 and lf-002
// carry none and stay as controls.
const SEEDS = ['lf-033', 'lf-001', 'lf-002', 'lf-003', 'lf-004'];

describe('landing chronicle: each tag agrees with its own event', () => {
  it('no chronicle tag contradicts its event\'s category, on every seed', () => {
    const failures = collectSeedFailures(SEEDS, (seed) => {
      const picks = chroniclePicksFor(analyze(seed).news);
      expect(picks.length, `${seed}: anti-vacuity`).toBeGreaterThan(0);
      const contradictions = picks
        .filter((p) => !(CHIP_MAY_SIT_OVER[p.kind]?.(String(p.entry.impactKind ?? '')) ?? false))
        .map((p) => `${p.kind} over ${p.entry.impactKind}: ${p.entry.summary || p.entry.headline}`);
      expect(contradictions).toEqual([]);
    });
    expectNoSeedFailures(failures, 'every chronicle tag agrees with its own event');
  }, 300_000);
});
