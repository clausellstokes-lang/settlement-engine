/** @vitest-environment jsdom */
/**
 * tests/store/powerRenameGuardText.test.jsx — POINT 124e, the fourteenth chair's ruling 124e-19 (1), (2) (READER 124e-2's interim):
 * A NEW NAME MUST BE NEW TO THIS TOWN's TEXT.
 *
 * A rename to N is refused, the record untouched, where any arm the cascade would run for N as an old name at the next rename
 * (`domain/powerNameMatch.js`: the whole word, the said and article forms, the possessive, the lower-case prose form; the token's
 * shown words) hits ANYWHERE in the town's record or the save's AI copy as they stand at the door, outside what the power's own
 * rename to N rewrites. (124e-13's "inside another entity's name" is a part of it, and keeps its carrier sentence.) Held here:
 * a common capitalised word of the town's prose that is no entity's name ("Watch who goes in and out ..."), "The", a word only
 * the save's AI copy holds (through the store's writer, which reads the save's copy); the sentence, as printed, under the
 * library's Edit Names field; a fresh name stays open.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { createAiSlice } from '../../src/store/aiSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withFactionRenamed } from '../../src/components/settlements/helpers.js';
import { applyFactionRenameToSettlement, FACTION_RENAME_SURFACES } from '../../src/domain/factionRename.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import SettlementDetailEditNames from '../../src/components/settlementDetail/SettlementDetailEditNames.jsx';
import { powerNameHeldBy, withoutNamesHeld } from '../../src/domain/powerNameHeld.js';
import { factionCompendium } from '../../src/domain/factions/factionCatalog.js';

const HEAVY = 300_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
const stub = () => ({
  auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
/** THE SENTENCE, as printed (the owner's veto list quotes it) */
const SAID_TEXT = (/** @type {string} */ n) => `“${n}” is already written in this town's text. Choose a different name, so renaming this power never rewrites it.`;
const OWN = 'Town Mayor';
const COPY_ONLY = 'Quillfeather';

/** @type {any} */ let town;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline({ ...birthConfig({ settType: 'town' }), _seatLawVersion: 2 }, null, { seed: 'dp-town-14', customContent: {} });
}, HEAVY);
/** a saved, active town whose AI copy holds a word no other text does @param {any} rec */
function storeWith(rec) {
  const aiSettlement = clone(rec);
  aiSettlement.thesis = `The ${COPY_ONLY} ledgers lie open.`;
  const aiData = { aiSettlement, aiDailyLife: { morning: 'The town wakes.' }, narrativeMode: 'narrated' };
  const st = create(immer((/** @type {any[]} */ ...a) => ({ ...stub(), .../** @type {any} */ (createAiSlice)(...a), .../** @type {any} */ (createSettlementSlice)(...a) })));
  st.setState((/** @type {any} */ s) => {
    s.settlement = clone(rec);
    s.savedSettlements = [{ id: 'save-1', name: rec.name, tier: rec.tier, settlement: clone(rec), aiData: clone(aiData), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' }];
    s.activeSaveId = 'save-1'; s.phase = 'draft'; s.eventLog = []; s.systemState = {};
    s.aiSettlement = clone(aiData.aiSettlement); s.aiDailyLife = clone(aiData.aiDailyLife);
  });
  return st;
}
/** a capitalised word that opens a person's goal and is no entity's name, nor in one @param {any} rec */
function commonWord(rec) {
  const names = [...rec.powerStructure.factions.map((/** @type {any} */ f) => f.faction), ...rec.npcs.map((/** @type {any} */ n) => n.name),
    ...rec.institutions.map((/** @type {any} */ i) => i.name), ...(rec.spatialLayout?.quarters || []).map((/** @type {any} */ q) => q.name), rec.name];
  for (const n of rec.npcs) {
    const w = String(n?.goal?.short ?? '').match(/^[A-Z][a-z]{3,}/)?.[0];
    if (w && !names.some((x) => x.includes(w))) return w;
  }
  return null;
}

describe('124e-19 (1): a new name must be new to this town\'s text', () => {
  it('a common capitalised word of the prose, "The", and a fresh name (open), "Town Mayor" of C dp-town-14', () => {
    const word = commonWord(town);
    expect(word, 'a capitalised word that opens a goal and names nothing').toBeTruthy();
    expect(powerNameHeldBy(town, OWN, word)).toEqual({ kind: 'carried', name: word, carrier: null, of: 'text' });
    // "The" is refused (an entity's name here already carries it, which the door names first)
    expect(powerNameHeldBy(town, OWN, 'The')?.kind).toBe('carried');
    expect(powerNameHeldBy(town, OWN, 'Zyx Quorum')).toBe(null);
  });
  it('a word only the save\'s AI copy holds: open on the record alone, refused by the store\'s writer and the library\'s, the record untouched', async () => {
    expect(powerNameHeldBy(town, OWN, COPY_ONLY)).toBe(null);
    const st = storeWith(town);
    const i = town.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === OWN);
    const before = JSON.stringify(st.getState().settlement);
    const r = await st.getState().renameFaction(i, COPY_ONLY);
    expect(r.refused).toEqual({ kind: 'carried', name: COPY_ONLY, carrier: null, of: 'text' });
    expect(JSON.stringify(st.getState().settlement)).toBe(before);
    const save = st.getState().savedSettlements[0];
    expect(withFactionRenamed(save, true, town.name, OWN, COPY_ONLY)).toBe(save);
  }, HEAVY);
});

describe('124e-20: the door\'s scan reads the cascade\'s own homes (one list)', () => {
  it('every leaf the cascade moves in C dp-town-14, every power renamed, is a declared home (the stored kind aside); the scan builds from that list', () => {
    const homes = new Set(FACTION_RENAME_SURFACES.map((h) => h.path));
    /** @param {unknown} v @param {string} p @param {string} g @param {Array<[string, string, string]>} o @returns {Array<[string, string, string]>} */
    const leaves = (v, p = '', g = '', o = []) => {
      if (typeof v === 'string') o.push([p, g, v]);
      else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${p}[${i}]`, `${g}[]`, o));
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, p ? `${p}.${k}` : k, g ? `${g}.${k}` : k, o);
      return o;
    };
    const born = new Map(leaves(town).map(([p, , v]) => [p, v]));
    /** @type {string[]} */ const undeclared = [];
    let moved = 0;
    for (const f of town.powerStructure.factions) {
      const r = clone(town);
      applyFactionRenameToSettlement(r, f.faction, 'Zyx Quorum', { storeKind: true });
      for (const [p, g, v] of leaves(r)) {
        if (born.get(p) === v) continue;
        moved += 1;
        // the stored kind (124b K3) is written once beside the new name: verdicts, never a name, never read by the door
        if (!homes.has(g) && !g.startsWith('powerStructure.factions[].kind')) undeclared.push(g);
      }
    }
    expect(moved).toBeGreaterThan(20);
    expect([...new Set(undeclared)]).toEqual([]);
    const src = readFileSync(resolve(__dirname, '../../src/domain/powerNameHeld.js'), 'utf8');
    expect(src).toContain("import { FACTION_RENAME_SURFACES, NON_CASCADED_SURFACES } from './factionRename.js';");
    expect(src).toContain('const PROSE_HOMES = new Set(FACTION_RENAME_SURFACES.filter(');
  });
});

describe('124e-19 (1): a KEY home that IS the name (the cascade moves it by equality)', () => {
  it('a person\'s membership naming a power no longer here: renaming a power to that name is refused', () => {
    const rec = clone(town);
    rec.npcs[0].memberships = [...(rec.npcs[0].memberships || []), { power: 'Old Lantern Order' }];
    expect(powerNameHeldBy(town, OWN, 'Old Lantern Order')).toBe(null);
    expect(powerNameHeldBy(rec, OWN, 'Old Lantern Order')).toEqual({ kind: 'carried', name: 'Old Lantern Order', carrier: null, of: 'text' });
  });
});

describe('124e-19 (1): every door reads the save\'s copy', () => {
  it('the staged queue does not admit a word only the copy holds', async () => {
    const st = storeWith(town);
    const i = town.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === OWN);
    expect(await st.getState().queueEdit('rename-faction', { factionIndex: i, newName: COPY_ONLY })).toBe(null);
    expect(await st.getState().queueEdit('rename-faction', { factionIndex: i, newName: 'Zyx Quorum' })).toBeTruthy();
  }, HEAVY);
  it('the event composer offers no catalogue name the copy already holds', () => {
    const all = factionCompendium({ powerStructure: { factions: [] }, npcs: [] }).flatMap((g) => g.options.map((o) => o.name));
    const bare = { powerStructure: { factions: [] }, npcs: [] };
    const copy = { aiSettlement: { thesis: `Ask ${all[0]} first.` } };
    const offered = withoutNamesHeld(factionCompendium(bare), bare, copy).flatMap((g) => g.options.map((o) => o.name));
    expect(offered.includes(all[0])).toBe(false);
    expect(withoutNamesHeld(factionCompendium(bare), bare).flatMap((g) => g.options.map((o) => o.name)).includes(all[0])).toBe(true);
  });
});

describe('124e-19 (2): the sentence, as printed, in the rename\'s own place', () => {
  it('under the library\'s Edit Names field, the save\'s copy read; nothing applied', () => {
    const apply = vi.fn();
    render(<SettlementDetailEditNames settlement={town} aiData={{ aiSettlement: { thesis: `The ${COPY_ONLY} ledgers.` } }} editNamesOpen setEditNamesOpen={() => {}}
      editingName={{ type: 'faction', id: OWN, oldName: OWN }} setEditingName={() => {}}
      editDraft={COPY_ONLY} setEditDraft={() => {}} isCanonLocked={false} handleApplyRename={apply} />);
    fireEvent.click(screen.getByText('Save'));
    expect(apply).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toBe(SAID_TEXT(COPY_ONLY));
    cleanup();
  });
});
