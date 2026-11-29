/**
 * @vitest-environment jsdom
 *
 * tests/security/renameKeepsTheVeil.test.jsx — POINT 124b, unit K4 (the chair's ruling K4, the ruling reader's A5): A RENAME
 * DOES NOT LIFT THE DM's HIDE.
 *
 * The share veil's stored deltas (`card:faction:<id>`, `field:faction:<id>:<field>`, `galleryVeil.js :: CARD_KINDS`) live in
 * the save row's `gallery_member_overrides`, and a power's id is minted from its NAME (`factionIdFromName`). So the DM's
 * rename of a power re-keyed the card, and a hide made before the rename stopped hiding (K4-MEASURE: 900 of 900 C towns).
 * The rename now carries every affected address to the new key, KEEPING the old (a snapshot share still holds the old
 * names), through the app's own two writes (the store's `updateSavedSettlement`; `updateGalleryMetadata`, a no-op here).
 *   (a) the DM's hide of the governing power's description, made before the store's `renameFaction`, still hides on the
 *       shared Power tab as rendered (the served record: `projectShareVeil(toPublicSafe(record, overrides), overrides)`);
 *   (b) the saved overrides hold the new address and still the old one;
 *   (c) a conflict whose parties name the power: its hide is carried too.
 */
import React from 'react';
import { describe, test, expect, beforeAll, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false },
}));

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil, readShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { governingFactionOf } from '../../src/domain/rulingPower.js';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

afterEach(cleanup);
const SIZES = ['thorp', 'village', 'town'];
const NEW = 'The Ashen Compact';
const SECRET = 'They keep the second ledger under the mill floor.';
const HEAVY = 600_000;
/** @param {unknown} v */ const clone = (v) => JSON.parse(JSON.stringify(v));

const stubSlice = () => ({
  auth: { user: null, tier: 'free', loading: false },
  config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true,
  isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
/** The store holding `rec` as the active save, its share overrides `ov`. @param {any} rec @param {any} ov */
function storeWith(rec, ov) {
  const store = create(immer((/** @type {any[]} */ ...a) => ({ ...stubSlice(), .../** @type {any} */ (createSettlementSlice)(...a) })));
  store.setState((/** @type {any} */ s) => {
    s.settlement = clone(rec);
    s.savedSettlements = [{ id: 'save-1', name: rec.name, tier: rec.tier, settlement: clone(rec), gallery_member_overrides: clone(ov),
      campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' }];
    s.activeSaveId = 'save-1'; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null;
  });
  return store;
}
/** The shared Power tab's text, as the public read serves and renders the record. @param {any} rec @param {any} ov */
const sharedPower = (rec, ov) => {
  const pub = projectShareVeil(toPublicSafe(rec, { full: false, memberOverrides: ov }), ov);
  const { container } = render(<PowerTab powerStructure={pub.powerStructure} settlement={pub} narrativeNote={null} publicDossier />);
  // a reader opens the governing power's row: a description prints only in the opened row, one row open at a time
  // (PowerStrata.jsx, the tab's `expandedFaction`)
  const name = String(governingFactionOf(pub)?.faction || governingFactionOf(pub)?.name || '');
  const row = [...container.querySelectorAll('[aria-expanded="false"]')].find((el) => el.getAttribute('aria-label') === `${name} details`);
  if (row) fireEvent.click(row);
  const text = container.textContent || '';
  cleanup();
  return text;
};

/** @type {Array<{ seed: string, rec: any }>} */
const births = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const size of SIZES) {
    const seed = `rename-keeps-the-veil-${size}-0`;
    const rec = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size }), null, { seed, customContent: {} });
    const g = governingFactionOf(rec);
    g.desc = SECRET; // a description no born line holds, so its absence on the page is the hide's alone
    births.push({ seed, rec });
  }
}, HEAVY);

describe('(a) a hide made before a power\'s rename still hides on the shared page as rendered; (b) the overrides carry both keys', () => {
  test('the governing power\'s description, hidden by its address, stays off the shared Power tab after the DM\'s rename', async () => {
    /** @type {string[]} */ const failures = [];
    // seed-loop: collected — the store's rename is awaited, so the helper (synchronous only) cannot hold it: each seed's checks run in a try and push into `failures`, asserted once after the loop
    for (const { seed, rec } of births) try {
      const oldId = CARD_KINDS.faction.idOf(governingFactionOf(rec));
      const hide = `field:faction:${oldId}:description`;
      const ov = writeShareVeil(null, [{ address: hide, hidden: true }]);
      // the description prints on the shared page with no hide, and the hide takes it before the rename
      expectPresentThenAbsent(sharedPower(rec, writeShareVeil(null, [])), sharedPower(rec, ov), SECRET, `${seed}: hidden before`);
      const store = storeWith(rec, ov);
      const g = governingFactionOf(store.getState().settlement);
      await store.getState().renameFaction(store.getState().settlement.powerStructure.factions.indexOf(g), NEW);
      const after = store.getState().settlement;
      const ovAfter = store.getState().savedSettlements[0].gallery_member_overrides;
      expectPresentThenAbsent(sharedPower(after, writeShareVeil(null, [])), sharedPower(after, ovAfter), SECRET, `${seed}: hidden after the rename`);
      const addresses = readShareVeil(ovAfter).deltas.filter((d) => d.hidden).map((d) => d.address);
      const newId = CARD_KINDS.faction.idOf(governingFactionOf(after));
      expect(addresses, `${seed}: the new key`).toContain(`field:faction:${newId}:description`);
      expect(addresses, `${seed}: the old key kept (a snapshot holds the old names)`).toContain(hide);
    } catch (e) { failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message ?? e).split('\n')[0]}`); }
    expect(failures).toEqual([]);
  }, HEAVY);
});

describe('(c) a conflict whose parties name the renamed power: its hide is carried', () => {
  test('the conflict\'s card address follows the parties\' new name', async () => {
    const { rec } = births[births.length - 1];
    const g = governingFactionOf(rec);
    const conflict = { parties: [g.faction || g.name, 'The Millers'], issue: 'the weir', description: 'A quarrel over water.' };
    const town = { ...clone(rec), conflicts: [conflict] };
    const oldId = CARD_KINDS.conflict.idOf(conflict);
    const ov = writeShareVeil(null, [{ address: `card:conflict:${oldId}`, hidden: true }]);
    const store = storeWith(town, ov);
    await store.getState().renameFaction(store.getState().settlement.powerStructure.factions.indexOf(governingFactionOf(store.getState().settlement)), NEW);
    const after = store.getState().settlement;
    const newId = CARD_KINDS.conflict.idOf(after.conflicts[0]);
    // anchored: the rename moved the conflict's parties, so its id moved
    expect(newId).not.toBe(oldId);
    const addresses = readShareVeil(store.getState().savedSettlements[0].gallery_member_overrides).deltas.map((d) => d.address);
    expect(addresses).toContain(`card:conflict:${newId}`);
    expect(addresses).toContain(`card:conflict:${oldId}`);
  }, HEAVY);
});
