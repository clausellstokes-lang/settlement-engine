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
 * THE SEAM (the chair's M1 ruling): the readers between the resize and the conserve read the word the page prints, so, judged
 * on the record with the ladder's words:
 *   6. no NPC constraint line (`npcStructure.js :: enrichNPCsWithStructure`, CONSTRAINT_VARIANTS) has needs the record refuses;
 *   7. the crime lines (`safetyProfile.js :: settleCrimeLinesToSignal`) and the coherence seam (`narrativeGenerator.js ::
 *      generateCoherence`: the noble face band, `people/castPowers.js`; the constraint line) receive, by execution, the word the
 *      final stored share reads (the ladder, one Dominant) for every power that survives to the record;
 *   8. a stored theocratic-economy flag stands on the word (`safetyLineTruth.js :: theocraticEconomyStands`), and the crime
 *      lines and the coherence seam are reached only after the words are settled (`steps/assembleSettlement.js`, in order).
 * Births: `pw-<size>-<i>`, six sizes, i = 1..100, calm, the app's own config shape.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';

/** The words each seam reader received on the birth under way (filled by the two wrappers below). @type {Array<[string, Record<string, string>]>} */
let seamReads = [];
const wordsByName = (/** @type {any} */ rows) => Object.fromEntries((Array.isArray(rows) ? rows : []).map((/** @type {any} */ f) => [String(f?.faction), String(f?.powerLabel)]));
vi.mock('../../src/generators/safetyProfile.js', async (orig) => {
  const m = /** @type {any} */ (await orig());
  return { ...m, settleCrimeLinesToSignal: (/** @type {any} */ es, /** @type {any} */ lists) => { seamReads.push(['crime lines', wordsByName(lists?.seats)]); return m.settleCrimeLinesToSignal(es, lists); } };
});
vi.mock('../../src/generators/narrativeGenerator.js', async (orig) => {
  const m = /** @type {any} */ (await orig());
  return { ...m, generateCoherence: (/** @type {any} */ s, /** @type {any[]} */ ...rest) => { seamReads.push(['coherence seam', wordsByName(s?.powerStructure?.factions)]); return m.generateCoherence(s, ...rest); } };
});
import * as bands from '../../src/domain/factions/powerBands.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { readFileSync } from 'node:fs';
import { CONSTRAINT_VARIANTS } from '../../src/data/npcStructureVariants.js';
import { declarationAdmits, declarationOf } from '../../src/domain/facts/factVocabulary.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { theocraticEconomyStands } from '../../src/generators/safetyLineTruth.js';

// the constraint pools' rows, sliced from the writer's file as tests/generators/people/npcConstraintPools.test.js slices them
const WRITER = readFileSync(new URL('../../src/generators/npcStructure.js', import.meta.url), 'utf8');
const cut = (/** @type {string} */ from, /** @type {string} */ to) => { const a = WRITER.indexOf(from); const b = WRITER.indexOf(to, a); if (a < 0 || b < 0) throw new Error(`slice ${from}`); return WRITER.slice(a, b); };
const { T } = await import(/* @vite-ignore */ `data:text/javascript;base64,${Buffer.from([cut('const GOVERNANCE_FRACTURED', 'function getPrimaryCondition'), cut('const T = {};', '// ── Score NPCs'), 'export { T };'].join('\n')).toString('base64')}`);
const esc = (/** @type {string} */ t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const VARIANTS = Object.keys(CONSTRAINT_VARIANTS).flatMap((key) => [{ text: T[key].constraint, ...declarationOf(T[key], { tagged: true }) }, ...CONSTRAINT_VARIANTS[key]]
  .map((row, at) => ({ key, at, row, re: new RegExp(`^${esc(row.text).replace(/\\\{(?:house|export|import)\\\}/g, '(.+)')}$`) }))).filter((r) => r.at > 0);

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

/** The record with every power at the ladder's word (the word the page prints), the rest as stored. @param {any} s */
const withLadderWords = (s) => {
  const rows = s.powerStructure?.factions || [];
  const words = wordsOfShares(rows);
  return { ...s, powerStructure: { ...s.powerStructure, factions: rows.map((f, i) => ({ ...f, powerLabel: words[i] })) } };
};

/** @type {Array<{ seed: string, record: any, seam: Array<[string, Record<string, string>]> }>} */
const births = [];

describe('POWER WORDS · the stored word is the ladder of the stored share, on 600 births', () => {
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    for (const [size, seed] of SEEDS) { seamReads = []; const record = born(size, seed); births.push({ seed, record, seam: seamReads }); }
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

  it('THE SEAM: no NPC constraint line has needs the record, at the ladder\'s words, refuses', () => {
    const refused = [];
    for (const { seed, record } of births) {
      const s = withLadderWords(record);
      const facts = factsOf(s);
      for (const c of s.npcs || []) {
        const p = String(c.activeConstraint || '');
        for (const v of p ? VARIANTS.filter((x) => x.re.test(p)) : []) {
          const verdict = declarationAdmits(declarationOf(v.row), facts, { ctx: { npc: c } });
          if (!verdict.admitted) refused.push(`${seed} ${c.name} ${v.key}#${v.at} (${verdict.refused.join(', ')})`);
        }
      }
    }
    expect(refused, refused.slice(0, 20).join('\n')).toEqual([]);
  });

  it('THE SEAM: the crime lines and the coherence seam (the noble face band, the constraint line) read the word the stored share reads', () => {
    const stale = [];
    let reads = 0;
    for (const { seed, record, seam } of births) {
      const stored = wordsByName(withLadderWords(record).powerStructure.factions); // the word the stored share reads
      for (const [reader, words] of seam) {
        for (const [name, word] of Object.entries(words)) {
          if (!(name in stored)) continue;
          reads += 1;
          if (stored[name] !== word) stale.push(`${seed} ${reader}: ${name} read ${word}, its share reads ${stored[name]}`);
        }
      }
    }
    expect(reads).toBeGreaterThan(1000);
    expect(stale.length, stale.slice(0, 20).join('\n')).toBe(0);
  });

  it('THE SEAM: a stored theocratic-economy flag stands on the ladder\'s words; the crime lines and the coherence seam come after the words', () => {
    const fallen = [];
    for (const { seed, record } of births) {
      const es = record.economicState;
      if (es?.safetyProfile?.flags?.theocraticEconomy === true && !theocraticEconomyStands(es.incomeSources, withLadderWords(record).powerStructure.factions)) fallen.push(seed);
    }
    expect(fallen).toEqual([]);
    const step = readFileSync(new URL('../../src/generators/steps/assembleSettlement.js', import.meta.url), 'utf8');
    const words = step.indexOf('conserveAheadOfReaders(pins, settlement);');
    expect(words, 'the words are settled at the seam').toBeGreaterThan(-1);
    expect(words).toBeLessThan(step.indexOf('settleCrimeLinesToSignal('));
    expect(words).toBeLessThan(step.indexOf('generateCoherence(settlement'));
  });
});
