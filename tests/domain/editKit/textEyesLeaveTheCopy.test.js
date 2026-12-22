/**
 * QUILLS 1: THE TEXT OF A CLOSED EYE IS NOWHERE IN THE COPY A READER IS SENT, the shared prose included: each of the nine eyes, over
 * forged settlements of every size, each stamped as a save stamps it. The words are read off the copy with the eye open, so each is
 * known to have been there.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { composePublicProse } from '../../../src/components/new/publicProseCompose.js';
import { withPublicProse } from '../../../src/domain/display/publicProse.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { defaultVeilFor, projectShareVeil, toggleVeilDelta, writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { TEXT_EYES } from '../../../src/domain/editKit/textEyes.js';

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis', 'town', 'city'];
/** @type {any[]} */
let towns = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  towns = TIERS.map((settType, i) => {
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, _randomizePriorities: true }), null, { seed: `closed-text-${i}`, customContent: {} });
    return withPublicProse(s, composePublicProse(s));
  });
}, 240000);

/** The sentences a text is made of (a name, a word of a state and a number are none). @param {unknown} v @returns {string[]} */
const sentencesOf = (v) => (typeof v === 'string' ? (v.trim().split(/\s+/).length > 3 ? [v] : []) : v && typeof v === 'object' ? Object.values(v).flatMap(sentencesOf) : []);

const at = (/** @type {any} */ record, /** @type {readonly string[]} */ path) => path.reduce((o, k) => o?.[k], record);

describe('the nine eyes', () => {
  it('each closed text is nowhere in the copy, letter for letter', () => {
    /** @type {string[]} */
    const left = [];
    let twice = 0;
    const seen = Object.fromEntries(Object.keys(TEXT_EYES).map((eye) => [eye, 0]));
    for (const s of towns) {
      const pub = toPublicSafe(s);
      const defaults = defaultVeilFor(pub);
      const open = projectShareVeil(pub, writeShareVeil({}, []));
      for (const [eye, path] of Object.entries(TEXT_EYES)) {
        // a sentence that stands in two places closes at both with either eye
        const words = sentencesOf(at(open, path));
        if (Object.entries(TEXT_EYES).some(([other, p]) => other !== eye && sentencesOf(at(open, p)).some((w) => words.includes(w)))) twice += 1;
        const sent = JSON.stringify(projectShareVeil(pub, writeShareVeil({}, toggleVeilDelta([], eye, defaults))));
        seen[eye] += words.length;
        for (const w of words) if (sent.includes(JSON.stringify(w).slice(1, -1))) left.push(`${s.name} ${eye}: ${w.slice(0, 60)}`);
      }
      const all = JSON.stringify(projectShareVeil(pub, writeShareVeil({}, Object.keys(TEXT_EYES).reduce((deltas, eye) => toggleVeilDelta(deltas, eye, defaults), []))));
      for (const w of Object.values(TEXT_EYES).flatMap((p) => sentencesOf(at(open, p)))) if (all.includes(JSON.stringify(w).slice(1, -1))) left.push(`${s.name}, all closed: ${w.slice(0, 60)}`);
    }
    expect(Object.entries(seen).filter(([, n]) => n === 0), 'NON-VACUITY: each eye had words to close').toEqual([]);
    expect(twice, 'NON-VACUITY: some settlements have one sentence in two places').toBeGreaterThan(0);
    expect(left).toEqual([]);
  }, 120000);
});
