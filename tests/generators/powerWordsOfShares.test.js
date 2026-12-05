/**
 * powerWordsOfShares.test.js — POWER WORDS (the fifteenth chair's ruling P1–P4 of 2026-12-05): A POWER'S STORED WORD IS
 * THE LADDER OF ITS STORED SHARE.
 *
 * A power's standing word (`powerLabel`: Dominant / Strong / Significant / Minor / Suppressed) is written from its share by
 * the one ladder (`domain/factions/powerBands.js :: powerLabelOf`), but at birth the shares are written again after the
 * words (`density/applyDensityLaw.js :: resizePoliticalRoster`, then `:: conserveSeatPower`, the last power write), so the
 * stored word could disagree with the ladder of the stored share. These laws hold on every birth of the 600 below:
 *   1. every row's stored word is the ladder of its stored share, then one Dominant (`keepOneDominant`);
 *   2. the order is never contradicted: a row with a larger share never carries a lower word than a row with a smaller one;
 *   3. a single leader at 35 or more is Dominant;
 *   4. the one function (`powerBands.js :: powerWordsOfShares`) is idempotent, and a birth is its fixed point;
 *   5. a birth saved and reloaded (JSON, then `domain/normalizeSettlement.js :: normalizeSettlement`) is byte-equal.
 * Births: `pw-<size>-<i>`, six sizes, i = 1..100, calm, the app's own config shape.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import * as bands from '../../src/domain/factions/powerBands.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const SEEDS = SIZES.flatMap((size) => Array.from({ length: 100 }, (_, i) => /** @type {[string, string]} */ ([size, `pw-${size}-${i + 1}`])));
const LADDER = ['Suppressed', 'Minor', 'Significant', 'Strong', 'Dominant'];

/** @param {string} size @param {string} seed @returns {any} */
const born = (size, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size, selectedStressesRandom: false, selectedStresses: [], _randomizePriorities: true }), null, { seed, customContent: {} });

/** The word each row's stored share reads: the ladder, then one Dominant (written here from the two exported pieces). */
const wordsOfShares = (/** @type {any[]} */ rows) => {
  const copy = rows.map((f) => ({ power: f.power, powerLabel: bands.powerLabelOf(f.power) }));
  bands.keepOneDominant(copy);
  return copy.map((f) => f.powerLabel);
};

/** @type {Array<{ seed: string, record: any }>} */
const births = [];

describe('POWER WORDS · the stored word is the ladder of the stored share, on 600 births', () => {
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    for (const [size, seed] of SEEDS) births.push({ seed, record: born(size, seed) });
  }, 1800000);

  it('every row\'s stored word is the ladder of its stored share, then one Dominant', () => {
    const wrong = [];
    for (const { seed, record } of births) {
      const rows = record.powerStructure?.factions || [];
      const want = wordsOfShares(rows);
      rows.forEach((f, i) => { if (f.powerLabel !== want[i]) wrong.push(`${seed}: ${f.faction} ${f.power} ${f.powerLabel} (ladder: ${want[i]})`); });
    }
    expect(wrong.length, wrong.slice(0, 20).join('\n')).toBe(0);
    expect(births.length).toBe(600);
  });

  it('the order is never contradicted: a larger share never carries a lower word', () => {
    const contradicted = [];
    for (const { seed, record } of births) {
      const rows = record.powerStructure?.factions || [];
      const hit = rows.some((a) => rows.some((b) => Number(a.power) > Number(b.power) && LADDER.indexOf(a.powerLabel) < LADDER.indexOf(b.powerLabel)));
      if (hit) contradicted.push(seed);
    }
    expect(contradicted, contradicted.slice(0, 20).join(' ')).toEqual([]);
  });

  it('a single leader at 35 or more is Dominant', () => {
    const notDominant = [];
    for (const { seed, record } of births) {
      const rows = [...(record.powerStructure?.factions || [])].sort((a, b) => Number(b.power) - Number(a.power));
      if (rows.length && Number(rows[0].power) >= 35 && !(rows[1] && Number(rows[1].power) === Number(rows[0].power)) && rows[0].powerLabel !== 'Dominant') {
        notDominant.push(`${seed}: ${rows[0].faction} ${rows[0].power} ${rows[0].powerLabel}`);
      }
    }
    expect(notDominant, notDominant.slice(0, 20).join('\n')).toEqual([]);
  });

  it('the one function is idempotent, and every birth is its fixed point', () => {
    expect(typeof bands.powerWordsOfShares).toBe('function');
    const moved = [];
    for (const { seed, record } of births) {
      const rows = JSON.parse(JSON.stringify(record.powerStructure?.factions || []));
      const once = JSON.stringify(bands.powerWordsOfShares(rows));
      const twice = JSON.stringify(bands.powerWordsOfShares(JSON.parse(once)));
      if (once !== twice || once !== JSON.stringify(record.powerStructure?.factions || [])) moved.push(seed);
    }
    expect(moved, moved.slice(0, 20).join(' ')).toEqual([]);
  });

  it('a birth saved and reloaded is byte-equal, and reloaded once more is byte-equal again', () => {
    const differ = [];
    for (const { seed, record } of births) {
      const saved = JSON.stringify(record);
      const loaded = JSON.stringify(normalizeSettlement(JSON.parse(saved)));
      const again = JSON.stringify(normalizeSettlement(JSON.parse(loaded)));
      if (loaded !== saved || again !== loaded) differ.push(seed);
    }
    expect(differ, differ.slice(0, 20).join(' ')).toEqual([]);
  });
});
