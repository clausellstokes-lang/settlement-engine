/** @vitest-environment jsdom */
/**
 * tests/store/powerRenameGuardKeys.test.jsx — POINT 124e, the fourteenth chair's ruling 124e-17 (READER 124e-2's third stopper):
 * THE DOOR IS THE NULL SET OF EVERY RULE THAT READS A POWER's NAME AS AN IDENTITY, not only of the text matcher.
 *
 * The census (`docs/chair/2026-11-30/power-cascade-2/results/124e-17/census.md`) lists every function that derives a key, id or
 * slug from a power's name. Their folds, coarsest first: `lib/entities.js :: factionIdFromName` (the dossier's entity index, the
 * narrative's entity tokens, the PDF, the veil, the card doors), `worldPulse/stablePart.js :: stablePart` (the world pulse's
 * faction ids, capped at 80), `worldPulse/npcLadderFactionMembership.js :: ladderFactionKey` (the ladder's keys; the same slug as
 * `traditions/politics.js :: factionOwnerKey`); every other is finer (a lowercase or a whitespace fold). The narrative server's
 * `collectEntityNameRefs` dedupes people's and powers' names in ONE lowercased set, so a power named as a person in another case
 * is given no token.
 *   (2) a new name whose key, by any of those functions (called themselves), equals ANOTHER power's is refused, the record
 *       untouched, with the first sentence naming that power; a person's full name in another case likewise, with the person's
 *       sentence; a house's name in another case stays as the matcher rules it (open);
 *   (3) the power's OWN variants (case, spacing) are allowed where they are new to the town's text (124e-19 (1));
 *   (5) a stored town ALREADY holding two powers of one derived id: loadable, the variant renamable away, and after it both
 *       powers resolve in the dossier's index (no degraded collision) and the copy's tokens of the other power still resolve.
 * A birth now writes the simpler names ("Merchants", no base name of two words) (the chair's ruling of 2026-12-21, O labels):
 * the variant cases of (2) and (3), whose witness is the two-word "Merchant Guilds", read a town as stored before the
 * simpler names (`asStoredBefore`): C dp-town-14 for (2), C dp-town-3 for (3).
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { createAiSlice } from '../../src/store/aiSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { powerNameHeldBy } from '../../src/domain/powerNameHeld.js';
import { factionIdFromName } from '../../src/lib/entities.js';
import { stablePart } from '../../src/domain/worldPulse/stablePart.js';
import { ladderFactionKey } from '../../src/domain/worldPulse/npcLadderFactionMembership.js';
import { factionOwnerKey } from '../../src/domain/traditions/politics.js';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { collectEntityNameRefs } from '../../supabase/functions/generate-narrative/entityRefWrapper.ts';
import { BASE_POWER_RENAMES } from '../../src/data/basePowerNames.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';
import { resolveFactionLabelsAtClose } from '../../src/generators/power/factionLabelClose.js';

const HEAVY = 300_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
const stub = () => ({
  auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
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
/** @type {any} C dp-town-14 as stored before the simpler names */ let storedTown;
/** @type {any} C dp-town-3 as stored before the simpler names ((3)'s witness: a goal writes "the merchant guilds") */ let storedTown2;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline({ ...birthConfig({ settType: 'town' }), _seatLawVersion: 2 }, null, { seed: 'dp-town-14', customContent: {} });
  storedTown = asStoredBefore(town);
  storedTown2 = asStoredBefore(generateSettlementPipeline({ ...birthConfig({ settType: 'town' }), _seatLawVersion: 2 }, null, { seed: 'dp-town-3', customContent: {} }));
}, HEAVY);
/** @param {any} rec */
function storeWith(rec) {
  const st = create(immer((/** @type {any[]} */ ...a) => ({ ...stub(), .../** @type {any} */ (createAiSlice)(...a), .../** @type {any} */ (createSettlementSlice)(...a) })));
  st.setState((/** @type {any} */ s) => {
    s.settlement = clone(rec);
    s.savedSettlements = [{ id: 'save-1', name: rec.name, tier: rec.tier, settlement: clone(rec), aiData: { aiSettlement: clone(rec), aiDailyLife: null, narrativeMode: 'narrated' }, campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' }];
    s.activeSaveId = 'save-1'; s.phase = 'draft'; s.eventLog = []; s.systemState = {};
  });
  return st;
}
const OWN = 'Town Mayor';
const OTHER = 'Merchant Guilds';
const VARIANTS = ['merchant guilds', 'MERCHANT GUILDS', 'Merchant  Guilds', 'Merchant-Guilds', 'Merchant_Guilds', 'Merchant Guilds.', ' merchant   GUILDS '];
const KEYS = [factionIdFromName, stablePart, (/** @type {string} */ n) => ladderFactionKey({ faction: n })];

describe('(2) a name one of the identity rules folds into another power\'s is refused', () => {
  it('the census\'s rules fold each variant into "Merchant Guilds" (the functions themselves)', () => {
    for (const v of VARIANTS) expect(KEYS.some((k) => k(v.trim()) === k(OTHER)), v).toBe(true);
    // factionOwnerKey is ladderFactionKey's fold
    for (const v of VARIANTS) expect(factionOwnerKey({ faction: v.trim() }) === factionOwnerKey({ faction: OTHER }), v).toBe(true);
  });
  it('C dp-town-14 "Town Mayor" renamed to a case, spacing or punctuation variant of "Merchant Guilds": refused, the record untouched', async () => {
    const i = storedTown.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === OWN);
    for (const v of VARIANTS) {
      expect(powerNameHeldBy(storedTown, OWN, v), v).toEqual({ kind: 'power', name: OTHER });
    }
    const st = storeWith(storedTown);
    const before = JSON.stringify(st.getState().settlement);
    const r = await st.getState().renameFaction(i, 'merchant guilds');
    expect(r.refused).toEqual({ kind: 'power', name: OTHER });
    expect(JSON.stringify(st.getState().settlement)).toBe(before);
  }, HEAVY);
  it('a person\'s full name in another case is refused (the narrative server folds people and powers in one lowercased set); a house\'s stays open', () => {
    const person = town.npcs[0].name;
    expect(powerNameHeldBy(town, OWN, person.toLowerCase())).toEqual({ kind: 'person', name: person });
    expect(powerNameHeldBy(town, OWN, person.toUpperCase())).toEqual({ kind: 'person', name: person });
    // why: renamed so by the cascade itself, the server gives the power no token
    const renamed = clone(town);
    renamed.powerStructure.factions.find((/** @type {any} */ f) => f.faction === OWN).faction = person.toLowerCase();
    expect(collectEntityNameRefs(renamed).some((r) => r.id === factionIdFromName(person.toLowerCase()))).toBe(false);
    const house = town.institutions.map((/** @type {any} */ h) => h.name).find((/** @type {string} */ n) => /^[A-Z]/.test(n) && n.toLowerCase() !== n && !town.powerStructure.factions.some((/** @type {any} */ f) => f.faction.toLowerCase() === n.toLowerCase()));
    expect(powerNameHeldBy(town, OWN, house.toLowerCase())).toBe(null);
  });
});

describe('(2) every rule is asked, not one: the world pulse\'s and the ladder\'s slugs stop at 80 characters', () => {
  it('two names alike in their first 80 slugged characters: one power, by stablePart and ladderFactionKey (not by factionIdFromName)', () => {
    const long = 'Merchant Guilds of the Long Northern Shore and the Seven Bridges of the River Ascent Company';
    const rec = clone(town);
    rec.powerStructure.factions.find((/** @type {any} */ f) => f.faction === 'Merchants').faction = long;
    const to = `${long} Two`;
    expect(factionIdFromName(to)).not.toBe(factionIdFromName(long));
    expect(stablePart(to)).toBe(stablePart(long));
    expect(powerNameHeldBy(rec, OWN, to)).toEqual({ kind: 'power', name: long });
  });
});

describe('(3) the power\'s own variants are allowed, where they are new to the town\'s text (124e-19 (1))', () => {
  it('"Merchant Guilds" to "Merchant  Guilds" and to "MERCHANT GUILDS", and back; "merchant guilds" is already written here', async () => {
    // RE-ANCHORED 2026-12-21 (the births re-deal the same seed's goals): C dp-town-3 as stored before the simpler names, the
    // lowest dp-town whose goal writes "the merchant guilds" (C dp-town-14's no longer does)
    // RE-KEYED 2026-12-23 (RUN 25): dp-town-2 to dp-town-3, the lowest whose people write it since the houses of a place were tuned (3d53e4737e)
    const i = storedTown2.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === OTHER);
    for (const v of ['Merchant  Guilds', 'MERCHANT GUILDS']) expect(powerNameHeldBy(storedTown2, OTHER, v), v).toBe(null);
    // re-stated by 124e-19 (1): a person's goal reads "Bring the work at the merchant guilds back ...", which the lower-case
    // name's next rename would move
    expect(powerNameHeldBy(storedTown2, OTHER, 'merchant guilds')).toEqual({ kind: 'carried', name: 'merchant guilds', carrier: null, of: 'text' });
    const st = storeWith(storedTown2);
    expect((await st.getState().renameFaction(i, 'Merchant  Guilds')).changed).toBe(true);
    expect((await st.getState().renameFaction(i, OTHER)).changed).toBe(true);
  }, HEAVY);
});

describe('(5) a stored town already holding two powers of one derived id', () => {
  it('loadable; the variant renames away; then both powers resolve in the dossier\'s index, no degraded collision', async () => {
    const stored = clone(town);
    const j = stored.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === OWN);
    stored.powerStructure.factions[j].faction = 'merchants'; // a rename before the door
    const collided = buildDossierEntityIndex(stored).resolve(factionIdFromName('Merchants'));
    expect(collided?.identity?.state).toBe('degraded_collision');
    const st = storeWith(stored);
    expect((await st.getState().renameFaction(j, 'Zyx Quorum')).changed).toBe(true);
    const index = buildDossierEntityIndex(st.getState().settlement);
    for (const name of ['Merchants', 'Zyx Quorum']) {
      const e = index.resolve(factionIdFromName(name));
      expect(e, name).toBeTruthy();
      expect(e?.identity?.state, name).not.toBe('degraded_collision');
    }
  }, HEAVY);
});
