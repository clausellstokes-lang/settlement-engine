/**
 * storedHookShown.test.js — SURVEY S-A, print site 2 (the chair's ruling S-A-1): a hook drawn at birth and stored is
 * re-answered on the FINAL record where the collector prints it (the Plot Hooks tab, the PDF, the Tonight sheet, the
 * session sheet); no birth moves. Named towns of `docs/chair/2026-11-27/eleventh/survey/final/MEASURE.md` (B):
 *   C:dp-hamlet-26  "Someone is sabotaging both guilds…" (needs `guild`), drawn while the Merchant Guilds power stood;
 *                   the close renamed it, and the Overview prints "a market, no guild";
 *   V:dp-town-582   (first of the row dp-town-107's config, 2026-12-22) a loyalty hook that needs `population: ≥ middling`, drawn before the population settled below it.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import TOWNS from '../../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../../src/components/new/publicProseCompose.js';
import { collectPlotHooks } from '../../../src/domain/dossier/plotHooks.js';
import { collectPlotHooksShown } from '../../../src/domain/dossier/storedHookShown.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';
import { plotHookText } from '../../../src/lib/proseSeams.js';
import { withStop } from '../../../src/domain/display/townText.js';
import { eventHookBeside } from '../../../src/domain/display/historyBesideItself.js';

/** @param {string} plan @param {string} seed */
const bornTown = (plan, seed, as = seed, laws = {}) => {
  const row = TOWNS.find((t) => t.plan === plan && t.seed === seed);
  const town = generateSettlementPipeline({ ...birthConfig(row.config), ...laws }, null, { seed: as, customContent: {} });
  return withPublicProse(town, composePublicProse(town));
};
const GUILD_HOOK = 'Someone is sabotaging both guilds to destabilize the market for a third party';
// RE-AIMED 2026-12-22: the collector now prints a stored hook with its stop (townText.js :: withStop); the record stores it without
// RE-AIMED 2026-12-25 (slips-power): a hook of an event some years past is told as past (historyBesideItself.js :: eventHookBeside); the record stores it as it was drawn
const GUILD_TOLD = eventHookBeside(GUILD_HOOK, { yearsAgo: 13 });
const GUILD_PRINTED = withStop(GUILD_TOLD);
const LOYALTY_STORED = 'Three guards went missing on night patrol in the same district, and the report calls them deserters.';
const LOYALTY_HOOK = /^Three guards went missing on night patrol in the same district/;
const LOYALTY_IN_TEXT = /Three guards went missing on night patrol in the same district/; // unanchored: for a chapter read as JSON
const texts = (hooks) => hooks.map((h) => h.text);

describe('S-A site 2: a stored hook re-answered on the final record', () => {
  /** @type {any} */ let hamlet; /** @type {any} */ let town; /** @type {string} */ let before = '';
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    // RE-AIMED 2026-12-23 (81215189b0: every major power that something supports stands): the Merchants stand in nearly every place with a market, so no hamlet
    // of 700 born today stores the guild hook beside no guild; the case's hamlet is born under the seat law before
    hamlet = bornTown('C', 'dp-hamlet-26', 'dp-hamlet-26', { _seatLawVersion: 2 });
    // RE-AIMED 2026-12-22 (the grid's law): was dp-town-107, which no longer stores the loyalty hook; dp-town-582 does, under the same row
    town = bornTown('V', 'dp-town-107', 'dp-town-582');
    // RE-AIMED 2026-12-25 (round 2, after, class 3): a birth ends with the line that holds, so none stores the refused one; it is laid as a settlement saved before keeps it
    town.npcs = town.npcs.map((/** @type {any} */ n) => (n.id === 'npc_town_watch' ? { ...n, plotHooks: [LOYALTY_STORED] } : n));
    before = JSON.stringify([hamlet, town]);
  }, 120000);

  it('NOT VACUOUS: each named town stores the hook the final record refuses', () => {
    expect(factsOf(hamlet).guild).toBe(false);
    expect(GUILD_TOLD).toBe('Someone sabotaged both guilds to upset the market for a third party');
    expect(hamlet.history.historicalEvents.flatMap((e) => (e.plotHooks || []).map(plotHookText))).toContain(GUILD_HOOK);
    expect(town.npcs.flatMap((n) => (n.plotHooks || []).map(plotHookText)).some((t) => LOYALTY_HOOK.test(t))).toBe(true);
  });

  it('THE OWNER\'s Plot Hooks: the guild hook is gone (every hook of its pool needs a guild), the loyalty hook takes the next admitted line', () => {
    expect(texts(collectPlotHooksShown(hamlet))).not.toContain(GUILD_PRINTED); // anchored: NOT VACUOUS above stores it, and the ungated collector prints it (the shared-page case)
    const shown = texts(collectPlotHooksShown(town));
    expect(shown.some((t) => LOYALTY_HOOK.test(t))).toBe(false);
    const stored = town.npcs.flatMap((n) => (n.plotHooks || []).map(plotHookText));
    expect(shown.filter((t) => !stored.map(withStop).includes(t)).length).toBeGreaterThan(0); // the next admitted line stands in its place
  });

  it('THE PDF, handed the gated record (S-A-2: printRecordOf on the caller\'s thread), prints the owner\'s hooks; handed the raw record it prints what it is given', () => {
    expect(JSON.stringify(buildViewModel({ settlement: hamlet }).hooks)).toContain(GUILD_TOLD); // handed the raw record, the PDF prints it
    expect(JSON.stringify(buildViewModel({ settlement: town }).hooks)).toMatch(LOYALTY_IN_TEXT);
    expect(JSON.stringify(buildViewModel({ settlement: printRecordOf(hamlet, { audience: 'owner' }) }).hooks)).not.toContain(GUILD_TOLD); // anchored: two lines above, the same chapter of the raw record holds it
    expect(JSON.stringify(buildViewModel({ settlement: printRecordOf(town, { audience: 'owner' }) }).hooks)).not.toMatch(LOYALTY_IN_TEXT); // anchored: two lines above, the same chapter of the raw record holds it
    expect(buildViewModel({ settlement: printRecordOf(hamlet, { audience: 'owner' }) }).hooks.all.map((h) => h.hook)).toEqual(texts(collectPlotHooksShown(hamlet)));
    expect(JSON.stringify(buildViewModel({ settlement: hamlet }).hooks)).toContain(GUILD_TOLD);
  });

  it('THE SHARED PAGE (the collector with no gate) prints every stored hook as stored', () => {
    expect(texts(collectPlotHooks(hamlet))).toContain(GUILD_PRINTED);
  });

  it('every other hook prints as before: only the refused ones move', () => {
    const owner = texts(collectPlotHooksShown(hamlet));
    const asStored = texts(collectPlotHooks(hamlet));
    expect(asStored.filter((t) => t !== GUILD_PRINTED)).toEqual(owner);
  });

  it('NO BIRTH MOVES: the records are untouched by the print', () => {
    expect(JSON.stringify([hamlet, town])).toBe(before);
  });
});
