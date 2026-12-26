/**
 * conflictRulingIssue.test.js — COHERENCE-POWERS-8 (round three #337, HIGH, rr2s-town-calm-rand-1 Summary/Overview): the
 * quarrel's issue printed "A ruling one power refuses to obey" — a word missing. It reads "A ruling that one power
 * refuses to obey". The row keeps its old text as its stable `id`, so the draw's ledger and the quarrel's hook hash
 * (power/conflicts.js :: buildConflictPlotHooks, keyed by the id) move nothing: the same hook is drawn.
 * Measured at 91a3a9623: 23 quarrels on the census's 720 and the reader's twenty print the broken issue; 0 after.
 * Every expected word is a literal.
 */
import { describe, expect, it } from 'vitest';
import { BASE_ISSUES } from '../../src/generators/power/conflictIssues.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

describe('COHERENCE-POWERS-8 #337 · the ruling issue reads whole', () => {
  it('the row reads "A ruling that one power refuses to obey" and keeps its first text as its id', () => {
    const row = BASE_ISSUES.find((r) => r.id === 'A ruling one power refuses to obey');
    expect(row?.issue).toBe('A ruling that one power refuses to obey');
    expect(BASE_ISSUES.some((r) => r.issue === 'A ruling one power refuses to obey')).toBe(false);
  });
  // RE-PICKED BY THE PREMISE (TIES 1, the owner's order of 2026-12-21: forty more causes of quarrel): the pool the pick
  // reads is longer, so rr2s-town-calm-rand-1 draws another cause. rr2s-town-calm-rand-169 is the lowest of 400 that draws
  // this cause with one of its own two hooks (was rr2s-town-calm-rand-1, the Military Council and the Merchant Guilds, the
  // hook "The ruling was given in writing ..."). The claim is the same: the issue reads whole and its own hook is drawn.
  // RE-PICKED AGAIN BY THE PREMISE (TIES 2, the chair's ruling of 06:13 UTC on 2026-12-21: the tie roll's two forced tests
  // lean): the ties of rr2s-town-calm-rand-169 move, and its quarrels with them. rr2s-town-calm-rand-186 is the lowest of 400
  // that draws this cause with one of its own two hooks (was rr2s-town-calm-rand-169, the Arcane Council and the Guard).
  // RE-PICKED ON THE WORDS BASE (the births lane and the ties lane both moved this quarrel): rr2s-town-calm-rand-223 is the
  // lowest of 400 that draws this cause with one of its own two hooks on the merged tree (was rr2s-town-calm-rand-186)
  // RE-PICKED BY THE PREMISE (the owner's word of 2026-12-25: a conflict stems from people at odds, the higher ranked first): the pairs of
  // powers that become a conflict are chosen by their people's places, so rr2s-town-calm-rand-223 draws another. rr2s-town-calm-rand-226
  // is the lowest of 400 that draws this cause with one of its own two hooks (was rr2s-town-calm-rand-223, the Town Council and Religion).
  // RE-PICKED BY THE PREMISE (R1 CRISIS, 2026-12-25: a matter is one that both sides could claim): the pool the pick reads is shorter, so rr2s-town-calm-rand-226
  // draws another cause; rr2s-town-calm-rand-76 is the lowest of 400 that draws this one with one of its own two hooks.
  it('rr2s-town-calm-rand-76 (the app\'s shape): the quarrel names the whole issue, with a hook of its own', async () => {
    await loadGenerationLawPayloads();
    const cfg = birthConfig({ ...DEFAULT_CONFIG, settType: 'town', selectedStressesRandom: false, selectedStresses: [], _randomizePriorities: true });
    const s = /** @type {any} */ (generateSettlementPipeline(cfg, null, { seed: 'rr2s-town-calm-rand-76', customContent: {} }));
    const q = (s.powerStructure?.conflicts || s.conflicts || []).find((c) => /refuses to obey/.test(c.issue));
    expect(q?.issue).toBe('A ruling that one power refuses to obey');
    expect(q?.desc).toBe('The Merchant Council and the Military are in moderate conflict over a ruling that one power refuses to obey. The stakes are authority.'); // NAMES-1 (CN1): the article
    // births (d) re-deal (2026-12-21, the chair's ruling D, on the seed -1 that stood on that lane): the hook hash keys the parties' names too, and the Merchants are
    // born under the simpler name, so the same seed draws another hook (was "The ruling was given in writing, and the copy that
    // was posted is not the one that was signed."); the hook is still keyed by the row's stable id
    expect(q?.plotHooks).toEqual(['The copy of the ruling that was posted is not the one that was signed.']);
  }, 60000);
});
