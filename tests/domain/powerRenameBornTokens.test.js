/**
 * tests/domain/powerRenameBornTokens.test.js — POINT 124e, the fourteenth chair's ruling 124e-19 (3) (READER 124e-2's interim):
 * A TOKEN WHOSE SHOWN WORDS ARE NOT THE POWER's OWN FORM, CASE KEPT, DOES NOT MOVE.
 *
 * The narrative server's wrapper (`generate-narrative/entityRefWrapper.ts`) matches names case-insensitively, so a copy that names
 * a HOUSE whose name carries a power's name case-folded ("Merchant guilds (3-8)" beside the power "Merchant Guilds") makes the
 * house's words the power's token: `⟦entity:faction.merchant_guilds|Merchant guilds⟧ (3-8)`. The power's rename moved that
 * token's id to the new name's, so the page printed a link to the renamed power where the house's name stood ("Zyx Quorum
 * (3-8)"); the line printed "Merchant guilds (3-8)". Held: such a token keeps its id and its words; after the rename it prints
 * what the line prints. A token whose words ARE the power's own form, case kept (its name, its article or said form), moves.
 * A birth now writes "Merchants", whose words no house's name carries case-folded (the chair's ruling of 2026-12-21, O
 * labels): the born token case reads C dp-town-2 as stored before the simpler names (`asStoredBefore`), its power "Merchant
 * Guilds" beside its house "Merchant guilds (3-8)".
 */
import { describe, test, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { applyFactionRenameToSettlement, powerRenameOfAiCopy } from '../../src/domain/factionRename.js';
import { applyPowerRenameToAiData } from '../../src/lib/narrativeMutations.js';
import { wrapEntityRefsInProse } from '../../supabase/functions/generate-narrative/entityRefWrapper.ts';
import { BASE_POWER_RENAMES } from '../../src/data/basePowerNames.js';
import { resolveFactionLabelsAtClose } from '../../src/generators/power/factionLabelClose.js';

const HEAVY = 300_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
/**
 * A town as one stored before the simpler names (the chair's ruling of 2026-12-21, O labels): born now, then each simpler
 * base name written back as the old name the birth wrote for it (BASE_POWER_RENAMES read in reverse; "Nobility" by the
 * town's size; "Military" as the declared label "Military/Guard") through the converged rename cascade
 * (`applyFactionRenameToSettlement`), so every copy of the name and its sentence form reads as the birth wrote it, and the
 * birth's close run as it ran (`resolveFactionLabelsAtClose`: the label kept where a guard stands, its twin "Military
 * Party" where none does).
 * @param {any} rec @returns {any}
 */
const asStoredBefore = (rec) => {
  const back = Object.fromEntries(Object.entries(BASE_POWER_RENAMES)
    .filter(([old]) => old !== 'Military Party' && old !== (rec.tier === 'metropolis' ? 'Noble Families' : 'Noble Houses'))
    .map(([old, now]) => [now, old]));
  const stored = clone(rec);
  for (const now of (stored.powerStructure?.factions || []).map((/** @type {any} */ f) => String(f.faction))) {
    if (Object.hasOwn(back, now)) applyFactionRenameToSettlement(stored, now, back[now]);
  }
  resolveFactionLabelsAtClose(stored);
  return stored;
};
/** @type {any} */ let town;
/** @type {any} C dp-town-2 as stored before the simpler names */ let storedTown;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline({ ...birthConfig({ settType: 'town' }), _seatLawVersion: 2 }, null, { seed: 'dp-town-2', customContent: {} }); // its rule belongs to the seat law before the grid's
  storedTown = asStoredBefore(town);
}, HEAVY);

/** the copy of `of` as the server wraps it, holding `thesis`, its power `P` renamed "Zyx Quorum" @param {any} of @param {string} P @param {string} thesis */
function renamed(of, P, thesis) {
  const copy = clone(of);
  copy.thesis = thesis;
  wrapEntityRefsInProse(copy);
  const rec = clone(of);
  applyFactionRenameToSettlement(rec, P, 'Zyx Quorum', { storeKind: true });
  const ai = applyPowerRenameToAiData({ aiSettlement: copy, aiDailyLife: null }, powerRenameOfAiCopy(rec, P, 'Zyx Quorum', { storeKind: true }));
  return { before: copy.thesis, after: /** @type {any} */ (ai.aiSettlement).thesis };
}

describe('124e-19 (3): the born token case', () => {
  test('C dp-town-2: "Stalls at the Merchant guilds (3-8) close at dusk." keeps the house\'s token as the server wrote it', () => {
    expect(storedTown.institutions.map((/** @type {any} */ h) => h.name)).toContain('Merchant guilds (3-8)');
    expect(storedTown.powerStructure.factions.map((/** @type {any} */ f) => f.faction)).toContain('Merchant Guilds');
    const { before, after } = renamed(storedTown, 'Merchant Guilds', 'Stalls at the Merchant guilds (3-8) close at dusk.');
    expect(before).toBe('Stalls at the ⟦entity:faction.merchant_guilds|Merchant guilds⟧ (3-8) close at dusk.');
    expect(after).toBe(before);
  });
  test('a token whose words are the power\'s own name, case kept, still moves', () => {
    const { before, after } = renamed(town, 'Merchants', 'Ask the Merchants first.');
    expect(before).toBe('Ask the ⟦entity:faction.merchants|Merchants⟧ first.');
    expect(after).toBe('Ask the ⟦entity:faction.zyx_quorum|Zyx Quorum⟧ first.');
  });
});
