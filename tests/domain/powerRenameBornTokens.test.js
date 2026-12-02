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
 */
import { describe, test, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { applyFactionRenameToSettlement, powerRenameOfAiCopy } from '../../src/domain/factionRename.js';
import { applyPowerRenameToAiData } from '../../src/lib/narrativeMutations.js';
import { wrapEntityRefsInProse } from '../../supabase/functions/generate-narrative/entityRefWrapper.ts';

const HEAVY = 300_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
/** @type {any} */ let town;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-2', customContent: {} });
}, HEAVY);

/** the copy as the server wraps it, holding `thesis`, renamed "Merchant Guilds" -> "Zyx Quorum" @param {string} thesis */
function renamed(thesis) {
  const copy = clone(town);
  copy.thesis = thesis;
  wrapEntityRefsInProse(copy);
  const rec = clone(town);
  applyFactionRenameToSettlement(rec, 'Merchant Guilds', 'Zyx Quorum', { storeKind: true });
  const ai = applyPowerRenameToAiData({ aiSettlement: copy, aiDailyLife: null }, powerRenameOfAiCopy(rec, 'Merchant Guilds', 'Zyx Quorum', { storeKind: true }));
  return { before: copy.thesis, after: /** @type {any} */ (ai.aiSettlement).thesis };
}

describe('124e-19 (3): the born token case', () => {
  test('C dp-town-2: "Stalls at the Merchant guilds (3-8) close at dusk." keeps the house\'s token as the server wrote it', () => {
    expect(town.institutions.map((/** @type {any} */ h) => h.name)).toContain('Merchant guilds (3-8)');
    const { before, after } = renamed('Stalls at the Merchant guilds (3-8) close at dusk.');
    expect(before).toBe('Stalls at the ⟦entity:faction.merchant_guilds|Merchant guilds⟧ (3-8) close at dusk.');
    expect(after).toBe(before);
  });
  test('a token whose words are the power\'s own name, case kept, still moves', () => {
    const { before, after } = renamed('Ask the Merchant Guilds first.');
    expect(before).toBe('Ask the ⟦entity:faction.merchant_guilds|Merchant Guilds⟧ first.');
    expect(after).toBe('Ask the ⟦entity:faction.zyx_quorum|Zyx Quorum⟧ first.');
  });
});
