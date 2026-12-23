/**
 * tests/domain/powerRenameCascadeHomes.test.js — POINT 124e U2 (THE CASCADE; the thirteenth chair's ruling 124e-3, A).
 *
 * READER 124b's stale-name census named three homes a power's rename does not reach. Measured (`docs/chair/2026-11-30/
 * power-cascade/U2-MEASURE.md`): two of them are a HOUSE's labels, not the power's homes, and the third is the power's.
 *   (a) `relationships[].tension` names the power through an end's title: the rename reaches it inside the edge's own end
 *       titles only (re-stated by ruling 124e-7 (c), READER 124e's F7); it is not a DM-editable field, so no DM's words move;
 *   (b) `economicState.safetyProfile.criminalInstitutions[]` is the criminal HOUSE's title-cased label ("Thieves' Guild
 *       (Powerful)": the house "Thieves' guild (powerful)"), owned by the institution ledger, and the criminal income row's
 *       `source` ("Thieves' Guild Revenue") is the label a fixed rule derives from those labels: a power's rename leaves both,
 *       and the Defense card's join from the label to its house (`criminalOpMark`) still finds the house;
 *   (c) THE CROSS TEST (the ledger-leak ruling LL-7 (5), as ruled in 124e-3): the criminal power renamed and its card hidden
 *       on the share: its born name stands in the served record ONLY inside a shown house's own label (counted).
 * Every rename is the store's own action, on corpus births (C dp-hamlet-0, C dp-metropolis-59).
 */
import { describe, test, expect, beforeAll } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { isEditablePath } from '../../src/domain/userEdits.js';
import { liveInstitutions } from '../../src/domain/institutions/institutionRoster.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { factionIdFromName } from '../../src/lib/entities.js';

const HEAVY = 600_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
const stubSlice = () => ({
  auth: { user: null, tier: 'free', loading: false },
  config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true,
  isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
/** @param {any} rec */
function storeWith(rec) {
  const store = create(immer((/** @type {any[]} */ ...a) => ({ ...stubSlice(), .../** @type {any} */ (createSettlementSlice)(...a) })));
  store.setState((/** @type {any} */ s) => { s.settlement = clone(rec); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  return store;
}
/** @param {any} rec @param {string} name @param {string} to */
async function rename(rec, name, to) {
  const store = storeWith(rec);
  const i = rec.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === name);
  expect(i, `${name} is a power`).toBeGreaterThanOrEqual(0);
  await store.getState().renameFaction(i, to);
  return clone(store.getState().settlement);
}
/** the string leaves of a record @param {unknown} v @param {string} [p] @param {Array<[string, string]>} [out] @returns {Array<[string, string]>} */
const leaves = (v, p = '', out = []) => {
  if (typeof v === 'string') out.push([p, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${p}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, `${p}.${k}`, out);
  return out;
};
const W = '[\\p{L}\\p{N}\\p{M}_]';
/** @param {string} n */ const wholeWord = (n) => new RegExp(`(?<!${W})${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!${W})`, 'u');

/** @type {any} */ let hamlet; /** @type {any} */ let metro;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  hamlet = generateSettlementPipeline({ ...birthConfig({ settType: 'hamlet' }), _seatLawVersion: 2 }, null, { seed: 'dp-hamlet-6', customContent: {} }); // RE-KEYED 2026-12-23 (RUN 20; the forge's figures set for the opening): was dp-hamlet-0; the lowest plan-C hamlet where the Elder Council stands; // its rule belongs to the seat law before the grid's
  metro = generateSettlementPipeline({ ...birthConfig({ settType: 'metropolis' }), _seatLawVersion: 2 }, null, { seed: 'dp-metropolis-59', customContent: {} });
}, HEAVY);

describe('(a) the relationship tension follows the power', () => {
  // RE-STATED BY RULING 124e-7 (c) (READER 124e's F7): the tension follows only inside the edge's own end titles, the keyed
  // way a power enters a tie's line; the planted sentence that names the power outside any title is a person's line and stays
  test('a tension printing an end\'s title that names the power follows it (at its head and inside); renamed back byte for byte', async () => {
    expect(isEditablePath('relationship', 'tension'), 'the tension is not a DM-editable field').toBe(false);
    const rec = clone(hamlet);
    expect(rec.relationships.length).toBeGreaterThan(1);
    const planted = 'The head of Elder Council favours neither; the head of Elder Council\'s word comes first.';
    rec.relationships[0].npc1Role = 'the head of Elder Council';
    rec.relationships[0].tension = planted;
    const prose = 'Both answer to the Elder Council. The Elder Council favours neither; Elder Council business comes first.';
    rec.relationships[1].tension = prose;
    const after = await rename(rec, 'Elder Council', 'Old Elder Council');
    expect(after.relationships[0].tension).toBe('The head of Old Elder Council favours neither; the head of Old Elder Council\'s word comes first.');
    expect(after.relationships[1].tension, 'no end title holds the power: a person\'s line, left').toBe(prose);
    const other = await rename(rec, 'Elder Council', 'The Ashen Hand');
    expect(other.relationships[0].tension).toBe('The head of The Ashen Hand favours neither; the head of The Ashen Hand\'s word comes first.');
    const back = await rename(after, 'Old Elder Council', 'Elder Council');
    expect(back.relationships[0].tension).toBe(planted);
    expect(back.relationships[1].tension).toBe(prose);
  }, HEAVY);
});

describe('(b) a criminal house\'s labels are the house\'s: a power\'s rename leaves them, and the Defense mark\'s join', () => {
  test('C dp-metropolis-59: "Thieves\' Guild" renamed; criminalInstitutions, the income row and the label-to-house join stand', async () => {
    const sp = metro.economicState.safetyProfile;
    expect(sp.criminalInstitutions).toContain("Thieves' Guild (Powerful)");
    const income = metro.economicState.incomeSources.map((/** @type {any} */ r) => r.source);
    expect(income).toContain("Thieves' Guild Revenue");
    const after = await rename(metro, "Thieves' Guild", 'The Ashen Hand');
    expect(after.powerStructure.factions.some((/** @type {any} */ f) => f.faction === 'The Ashen Hand')).toBe(true);
    expect(after.economicState.safetyProfile.criminalInstitutions).toEqual(sp.criminalInstitutions);
    expect(after.economicState.incomeSources).toEqual(metro.economicState.incomeSources);
    // the Defense card's join (`defenseDisplay.js :: criminalOpMark`): each operation's label finds its house, case folded
    const houses = new Set((liveInstitutions(after) || []).map((/** @type {any} */ h) => String(h.name).trim().toLowerCase()));
    for (const label of after.economicState.safetyProfile.criminalInstitutions) expect(houses.has(String(label).toLowerCase()), label).toBe(true);
  }, HEAVY);
});

describe('(c) THE CROSS TEST: the criminal power renamed and its card hidden on the share', () => {
  test('C dp-metropolis-59: the born name stands in the served record only inside a shown house\'s own label', async () => {
    const after = await rename(metro, "Thieves' Guild", 'The Ashen Hand');
    const overrides = writeShareVeil(null, [{ address: `card:faction:${factionIdFromName('The Ashen Hand')}`, hidden: true }]);
    const served = projectShareVeil(toPublicSafe(after, { full: false, memberOverrides: overrides }), overrides);
    const born = wholeWord("Thieves' Guild");
    const holding = leaves(served).filter(([, t]) => born.test(t)).map(([p, t]) => `${p.replace(/\[\d+\]/g, '[]')}: ${t}`);
    // counted: NO leaf. On the working line before THE CLOSE one leaf held it (the income row the shown houses' labels give);
    // master's ledger-leak cure, merged at THE CLOSE (2026-12-02), withholds EVERY criminal income row at rest (6i, LL-12:
    // the row quotes the black-market share the page already hides), so the share's resting veil now serves the born name
    // nowhere; the house's operation label is withheld by the default veil (the criminal structure block), as before.
    expect(holding).toEqual([]);
    // anchored: the owner's record holds the born name in both house-label homes (the share is what withholds the one)
    expect(leaves(after).filter(([, t]) => born.test(t)).map(([p]) => p.replace(/\[\d+\]/g, '[]'))).toEqual(expect.arrayContaining(['.economicState.incomeSources[].source', '.economicState.safetyProfile.criminalInstitutions[]']));
  }, HEAVY);
});
