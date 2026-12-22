/** @vitest-environment jsdom */
/**
 * tests/store/powerRenameGuard.test.jsx — POINT 124e, the fourteenth chair's ruling 124e-10 (3), on the owner's word of
 * 2026-12-02 for the same question about people ("do what you recomend"): THE RENAME's DOOR REFUSES A NAME ANOTHER ENTITY
 * ALREADY GOES BY, and says so in the rename's own place.
 *
 * A power's rename is REFUSED, the record untouched, when the new name is (i) ANOTHER POWER's exact name (until now a silent
 * merge: the two rows then rename as one) or (ii) a PERSON's exact full name (a rename to it and back could rewrite that person
 * in prose). NOT refused: a fresh name, the power's own earlier name put back. (A house's name, open under 124e-10, is refused
 * since 124e-13 (b), with every name the cascade's matcher hits inside another entity's: `powerRenameGuardCarried.test.jsx`.)
 * Held at every authoring door that names a power:
 *   (a) the store's writer (`renameFactionImpl`, the end of the Workbench door's queue): refused with what the name collides with;
 *   (b) the library's writer (`withFactionRenamed`): the save comes back unmoved;
 *   (c) the library's Edit Names row: the sentence is printed under the field and nothing is applied;
 *   (d) the Workbench's rename field: the sentence is printed and nothing is queued;
 *   (e) the event composer's "add a power" list (`EventComposer.jsx`: `factionCompendium` through `withoutNamesHeld`): a name a
 *       person goes by is not offered (another power's already is not); the ADD_FACTION mutator, which REPLAYS stored logs, is
 *       untouched.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { createAiSlice } from '../../src/store/aiSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withFactionRenamed } from '../../src/components/settlements/helpers.js';
import SettlementDetailEditNames from '../../src/components/settlementDetail/SettlementDetailEditNames.jsx';
import { factionCompendium } from '../../src/domain/factions/factionCatalog.js';
import { withoutNamesHeld } from '../../src/domain/powerNameHeld.js';

const HEAVY = 300_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
const stub = () => ({
  auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
/** THE SENTENCES, as printed (the owner's veto list quotes them) */
const SAID_POWER = (/** @type {string} */ n) => `Another power here is already called “${n}”. Choose a different name: powers that share one name would be merged into one.`;
const SAID_PERSON = (/** @type {string} */ n) => `“${n}” is the name of a person here. Choose a different name, so this power is never mistaken for them.`;

/** @type {any} */ let town;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline({ ...birthConfig({ settType: 'town' }), _seatLawVersion: 2 }, null, { seed: 'dp-town-14', customContent: {} });
}, HEAVY);

/** a narrated, saved, active town @param {any} rec */
function storeWith(rec) {
  const aiData = { aiSettlement: clone(rec), aiDailyLife: { morning: 'The town wakes.' }, narrativeMode: 'narrated' };
  const st = create(immer((/** @type {any[]} */ ...a) => ({ ...stub(), .../** @type {any} */ (createAiSlice)(...a), .../** @type {any} */ (createSettlementSlice)(...a) })));
  st.setState((/** @type {any} */ s) => {
    s.settlement = clone(rec);
    s.savedSettlements = [{ id: 'save-1', name: rec.name, tier: rec.tier, settlement: clone(rec), aiData: clone(aiData), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' }];
    s.activeSaveId = 'save-1'; s.phase = 'draft'; s.eventLog = []; s.systemState = {};
  });
  return st;
}
const names = () => town.powerStructure.factions.map((/** @type {any} */ f) => f.faction);

describe('(a) the store\'s writer refuses, the record untouched', () => {
  it('C dp-town-14: "Town Mayor" renamed another power\'s name, then a person\'s full name: both refused', async () => {
    const i = names().indexOf('Town Mayor');
    const other = names().find((/** @type {string} */ n) => n !== 'Town Mayor');
    const person = town.npcs[0].name;
    for (const [to, kind] of [[other, 'power'], [person, 'person']]) {
      const st = storeWith(town);
      const before = JSON.stringify(st.getState().settlement);
      const r = await st.getState().renameFaction(i, to);
      expect(r.changed, to).toBe(false);
      expect(r.refused).toEqual({ kind, name: to });
      expect(JSON.stringify(st.getState().settlement)).toBe(before);
      expect(st.getState().savedSettlements[0].aiData.aiSettlement).toEqual(town);
    }
  }, HEAVY);
  it('not refused: a fresh name, the power\'s own earlier name put back (a house\'s name: refused since 124e-13 (b))', async () => {
    const i = names().indexOf('Town Mayor');
    for (const to of ['Zyx Quorum']) {
      const st = storeWith(town);
      expect((await st.getState().renameFaction(i, to)).changed, to).toBe(true);
      expect((await st.getState().renameFaction(i, 'Town Mayor')).changed, `${to} and back`).toBe(true);
    }
  }, HEAVY);
});

describe('(b) the library\'s writer leaves the save unmoved', () => {
  it('withFactionRenamed: another power\'s name and a person\'s name come back by reference; a fresh name moves', () => {
    const save = { id: 'h', settlement: clone(town) };
    const other = names().find((/** @type {string} */ n) => n !== 'Town Mayor');
    expect(withFactionRenamed(save, true, town.name, 'Town Mayor', other)).toBe(save);
    expect(withFactionRenamed(save, true, town.name, 'Town Mayor', town.npcs[0].name)).toBe(save);
    expect(withFactionRenamed(save, true, town.name, 'Town Mayor', 'Zyx Quorum')).not.toBe(save);
  });
});

describe('(c) the library\'s Edit Names row says it, and applies nothing', () => {
  it('the sentence under the field, the name it collides with in it', () => {
    const other = names().find((/** @type {string} */ n) => n !== 'Town Mayor');
    for (const [draft, said] of [[other, SAID_POWER(other)], [town.npcs[0].name, SAID_PERSON(town.npcs[0].name)]]) {
      const apply = vi.fn();
      render(<SettlementDetailEditNames settlement={town} editNamesOpen setEditNamesOpen={() => {}}
        editingName={{ type: 'faction', id: 'Town Mayor', oldName: 'Town Mayor' }} setEditingName={() => {}}
        editDraft={draft} setEditDraft={() => {}} isCanonLocked={false} handleApplyRename={apply} />);
      fireEvent.click(screen.getByText('Save'));
      expect(apply).not.toHaveBeenCalled();
      expect(screen.getByRole('alert').textContent).toBe(said);
      cleanup();
    }
  });
});

describe('(e) the event composer offers no name a person goes by', () => {
  it('a catalogue power named as a person here is not offered; the rest are', () => {
    const all = factionCompendium({ powerStructure: { factions: [] }, npcs: [] }).flatMap((g) => g.options.map((o) => o.name));
    expect(all.length).toBeGreaterThan(2);
    // the composer's list (EventComposer.jsx builds its groups through withoutNamesHeld)
    const town2 = { powerStructure: { factions: [] }, npcs: [{ name: all[0] }] };
    const held = withoutNamesHeld(factionCompendium(town2), town2).flatMap((g) => g.options.map((o) => o.name));
    expect(held).toEqual(all.slice(1));
    // and the composer builds its list through it (its one door for a new power's name)
    const src = readFileSync(resolve(__dirname, '../../src/components/settlement/EventComposer.jsx'), 'utf8');
    expect(src).toContain('withoutNamesHeld(factionCompendium(settlement, library?.factions || []), settlement, { aiSettlement: aiCopy, aiDailyLife: aiDaily })'); // 124e-19 (1): the copy read too
  });
});

describe('(f) towns stored before the guard stay editable', () => {
  it('two powers already merged under one name, and a power already named as a person: each renames to a fresh name', async () => {
    const merged = clone(town);
    const [a, b] = names();
    merged.powerStructure.factions[1].faction = a; // stored merged: two rows of one name (a rename before the guard)
    const st = storeWith(merged);
    expect((await st.getState().renameFaction(1, 'Zyx Quorum')).changed).toBe(true);
    const asPerson = clone(town);
    asPerson.powerStructure.factions[1].faction = town.npcs[0].name; // stored: a power named as a person
    const st2 = storeWith(asPerson);
    expect((await st2.getState().renameFaction(1, 'Ashen Hand')).changed).toBe(true);
    expect(b).toBeTruthy();
  }, HEAVY);
});
