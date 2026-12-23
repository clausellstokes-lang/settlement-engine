/**
 * officeTwinRules127.test.js — CULTURE-TRUE 127, THE RULES READ THE LINE'S WORD (the fourteenth chair's ruling 127-33 of
 * 2026-12-01, on READER 127's fourth seat): the mint of her office's form into the stored `role` (127-25 to 127-32) is DROPPED.
 * A kept person in a people reroll is seated by her printed role (`regenerationPreservation.js :: chooseSlot`,
 * `normalize(keeper.role) === normalize(npc.role)`), so V dp-village-126's edited Eadgyth Klein, stored "Elder Priestess", missed
 * the office's own slot and the town held TWO holders of one office on 2 of 5 reroll seeds. Now her `role` and the tie rows that
 * copy it hold the office's BASE word, as the line writes them, so every rule that reads a role reads what it read at the line
 * by construction; her form ("Elder Priestess") is printed by the one print door (`officeHolderForms.js :: officeAsHeld`).
 * Here: (1) on V dp-village-127 and -126, no stored role leaf (`role`, `npc1Role`, `npc2Role`) holds an office's holder form, and
 * her card prints her form through the door; (2) the reader's case: her card, edited (so kept), over five people rerolls: ONE
 * holder of the office each time, and she keeps its slot. RED (2) at 61c58ed56 (the stored "Elder Priestess").
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline, regenNPCsPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { OFFICE_HOLDER_FORMS, officeAsHeld } from '../../src/data/officeHolderForms.js';
import { rosterIdentity } from '../../src/domain/worldPulse/envoyCasting.js';

// RE-KEYED 2026-12-23 (RUN 20; the forge's figures set for the opening): was dp-village-127 below, whose elder
// priesthood no woman holds now; dp-village-16 is the lowest village of the plan where one does (dp-village-126 stays)
// RE-AIMED 2026-12-22 (the grid's law): the same seed's two were Eadgyth Klein and Meinhard Richter
const PLAN_V = 'docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-V.json';
/** every holder form of an office (src's own table) */
const FORMS = new Set(Object.values(OFFICE_HOLDER_FORMS).flatMap((f) => Object.values(f)));
/** an office or any of its holder forms -> the office */
const OFFICE_OF = (/** @type {unknown} */ w) => { for (const [office, f] of Object.entries(OFFICE_HOLDER_FORMS)) if (w === office || Object.values(f).includes(w)) return office; return null; };
/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const rows = JSON.parse(readFileSync(PLAN_V, 'utf8'));
  for (const seed of ['dp-village-16', 'dp-village-126']) {
    const row = rows.find((/** @type {any} */ r) => r.seed === seed);
    // its rule belongs to the seat law before the grid's
    born[seed] = generateSettlementPipeline({ ...birthConfig(row.config), _seatLawVersion: 2 }, null, { seed: row.seed, customContent: {} });
  }
}, 600_000);

describe('127-33: STORED, the base word; PRINTED, her form through the one door', () => {
  for (const seed of ['dp-village-16', 'dp-village-126']) {
    test(`V ${seed}: no stored role leaf holds a holder form; the woman holder prints hers`, () => {
      const t = born[seed];
      // 127-40 N3: and the identity an envoy road writes into the realm's ledger (`envoyCasting.js :: rosterIdentity`,
      // graduated as `identityFacets.role` by `envoyDiplomacy.js`): the line's word, never the door's
      const leaves = [...(t.npcs || []).map((/** @type {any} */ n) => n.role), ...(t.relationships || []).flatMap((/** @type {any} */ r) => [r.npc1Role, r.npc2Role]),
        ...(t.npcs || []).map((/** @type {any} */ n) => rosterIdentity(n).role)];
      expect(leaves.filter((w) => FORMS.has(w)), 'no stored role leaf is a holder form').toEqual([]);
      const holders = (t.npcs || []).filter((/** @type {any} */ n) => OFFICE_OF(n.role) && officeAsHeld(n) !== n.role);
      expect(holders.length, 'anti-vacuity: one woman holder prints her form').toBe(1);
      expect(OFFICE_HOLDER_FORMS[holders[0].role]?.female).toBe(officeAsHeld(holders[0]));
    });
  }
});

describe('127-33: READER 127\'s fourth seat\'s case: a KEPT woman holder in a people reroll keeps the office\'s one slot', () => {
  test('V dp-village-126, Wolfhilt Kessler edited (kept), five reroll seeds: one holder of the office each time, and it is she', () => {
    const t = JSON.parse(JSON.stringify(born['dp-village-126']));
    const her = t.npcs.find((/** @type {any} */ n) => n.name === 'Wolfhilt Kessler');
    expect(officeAsHeld(her), 'anti-vacuity: she prints her form').toBe('Elder Priestess');
    her._authored = true; // a DM's edit keeps her across a reroll (domain/npc/characterEdit.js)
    const out = [];
    for (let k = 0; k < 5; k += 1) {
      const next = regenNPCsPipeline(t, t.config, { seed: `reroll127-${k}` });
      const npcs = next?.npcs || next?.settlement?.npcs || [];
      const office = npcs.filter((/** @type {any} */ n) => OFFICE_OF(n.role) === 'Elder Priest').map((/** @type {any} */ n) => n.name);
      out.push(`${k}: ${office.join(', ')}`);
    }
    expect(out).toEqual([0, 1, 2, 3, 4].map((k) => `${k}: Wolfhilt Kessler`));
  }, 600_000);
});
