/**
 * tests/security/incomeMixFollowsPrintedShares.test.js — A STAMPED PLAYERS' PAGE STATES ITS INCOME MIX FROM THE SHARES IT
 * PRINTS (the sixteenth chair's ruling SENTENCE FOLLOWS THE FIGURE, 2026-12-06). The stamp's income-mix rung (DS-ECO-12,
 * `economyStateProse.js :: incomeMixPoolKey`, read off the served record since PDF-CURE D-13b) is the rung of the leading
 * share that same page prints, over 600 births (thorp to metropolis, 100 each). Where the page's shares are re-taken over the
 * rows it prints (FIGURES), the rung follows them; the towns where the shares before the re-take would read another rung are
 * counted, so the arm cannot pass on a sample where nothing moved.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { publicProseOf, withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { applyVeil, defaultVeilFor, resolveVeil } from '../../src/domain/display/galleryVeil.js';
import { incomeMixPoolKey } from '../../src/domain/display/stateProse/economyStateProse.js';
import { DOSSIER_STATE_PROSE_ECONOMY } from '../../src/data/dossierStateProse/economy.generated.js';
import { incomeRowsToday } from '../../src/domain/display/incomesToday.js';

/** The composer says the town's own size where a variant says "town". */
const TIER_WORD = '(?:thorp|hamlet|village|town|city|metropolis)';
/** The income-mix pools' variants, each as a pattern (a slot reads as any words, "town" as the size word): the stamp stores the sentence, not its key. */
const MIX_POOLS = Object.entries(/** @type {any} */ (DOSSIER_STATE_PROSE_ECONOMY)['DS-ECO-12'].pools)
  .filter(([key]) => key.startsWith('INCOME MIX:'))
  .map(([key, variants]) => [key, variants.map((v) => new RegExp(`^${String(v.text).replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[a-z]+\}/g, '.+?').replace(/\btown\b/g, TIER_WORD)}$`))]);
/** @param {unknown} sentence @returns {string[]} every income-mix pool one of whose variants reads as this sentence */
const poolsOf = (sentence) => MIX_POOLS.filter(([, res]) => res.some((re) => re.test(String(sentence)))).map(([key]) => key);

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const PER_TIER = 100;

beforeAll(async () => { await loadGenerationLawPayloads(); }, 600000);

describe('a stamped players\' page states its income mix from the shares it prints', () => {
  test('over 600 births: the stamp\'s income-mix rung is the rung of the leading share the page prints', () => {
    const bad = [];
    let stamped = 0;
    let followed = 0;
    for (const tier of TIERS) {
      for (let i = 0; i < PER_TIER; i += 1) {
        const seed = `figcmp-${tier}-${i}`;
        const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed, customContent: {} });
        const data = withPublicProse(structuredClone(s), composePublicProse(s));
        const page = atRestDossier({ id: seed, public_slug: seed, name: s.name, tier: s.tier, data, gallery_share_dm: false }).settlement;
        const rung = /** @type {any} */ (publicProseOf(page, 'economy:economics'))?.incomeMix;
        const printed = incomeMixPoolKey(incomeRowsToday(page)); // the shares of today, which the page prints (ROUND 2, trade 1)
        if (!rung) { if (printed) bad.push(`${seed}: no rung where the page prints income`); continue; }
        stamped += 1;
        const pools = poolsOf(rung.sentence);
        if (pools.length !== 1 || pools[0] !== printed) bad.push(`${seed}: rung of ${JSON.stringify(pools)} against printed "${printed}"`);
        // the shares before the re-take: the same veil, without the players' figures
        const pub = toPublicSafe(s);
        const before = incomeMixPoolKey(incomeRowsToday(applyVeil(pub, resolveVeil(defaultVeilFor(pub), []))));
        if (before !== printed) followed += 1;
      }
    }
    expect(stamped).toBeGreaterThan(500);
    expect(followed, 'towns whose rung moved with the re-take (the arm bites on them)').toBeGreaterThan(0);
    expect(bad).toEqual([]);
  }, 3600000);
});
