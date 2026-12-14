/** @vitest-environment jsdom */
/**
 * rulingPowerWordFollowsShare.test.js: ENGINE-CURE 20 (the nineteenth chair's N-107 point 7 (b); ENGINE-CURE CHECK 1's find 1).
 * "HOWEVER IT IS MADE" REACHES THE EVENT'S ROAD: AFTER A CHANGE OF RULING POWER, EVERY POWER'S STORED WORD IS THE BAND OF ITS
 * STORED SHARE (the engine's one band table, `domain/factions/powerBands.js`), THE ONE-DOMINANT RULE AFTER. The transfer
 * (`domain/rulingPower.js :: transferRulingPower`) adds 6 to the winner's share; before this cure it set no word, so the winner
 * stood under its old word (the reader's thirteen targets: 8 off, under both causes). The towns are made as a signed-in person
 * makes them (the store's own generate action, through the create boundary), and the event is applied by the store's own
 * `applyEvent`, every target the composer offers, cause coup and cause election, as the reader walked them. The event's own
 * figures do not move: the winner gains 6, every other kept row keeps its share, the rows are the transfer's. And the two laws
 * of a claim beside its word (powerDescClaimLabel's CLAIMS, read from that file's text; bar5's law1c and law1d) find nothing.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/lib/saves.js', () => ({ saves: { save: vi.fn(() => Promise.resolve('new-save-id')), update: vi.fn(() => Promise.resolve()), delete: vi.fn(() => Promise.resolve()), isConfigured: false } }));
vi.mock('../../../src/lib/gallery.js', () => ({ fetchDossierForImport: vi.fn() }));
vi.mock('../../../src/lib/analytics.js', () => ({ track: vi.fn(), EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from '../../../src/store/settlementSlice.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { powerLabelOf, keepOneDominant } from '../../../src/domain/factions/powerBands.js';
import { AFFORDANCE_MANIFEST } from '../../../src/domain/events/affordanceManifest.js';
import { cardStandingLine } from '../../../src/domain/display/cardStandingRead.js';
import { law1c, law1d } from '../../helpers/pageLaws/law1.mjs';

// powerDescClaimLabel.test.js's own CLAIMS, sliced from its text and evaluated (the law has one home)
const LAW_TEXT = readFileSync(resolve(process.cwd(), 'tests/generators/powerDescClaimLabel.test.js'), 'utf8'); // the repository root (jsdom's import.meta.url is no file URL)
const LAW_AT = LAW_TEXT.indexOf('const CLAIMS = [');
/** @type {RegExp[]} */
const CLAIMS = new Function(`return ${LAW_TEXT.slice(LAW_AT + 'const CLAIMS = '.length, LAW_TEXT.indexOf('];', LAW_AT) + 1)};`)();

/** the reader's towns (ENGINE-CURE CHECK 1, roads.probe.mjs): Germanic, Plains, Road, Civilized threat, its seed */
const SIZES = ['town', 'city', 'metropolis'];
const SEED = 'golden-master-v3';
/** @param {Record<string, unknown>} cfg */
const stubSlice = (cfg) => () => ({
  auth: { user: { id: 'u1' }, tier: 'premium', loading: false }, canCustomizePreGeneration: () => true, config: cfg, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, setCampaignRegionalGraph: () => {}, isTierAllowed: () => true,
  canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
/** @param {Record<string, unknown>} cfg */
const makeStore = (cfg) => create(immer((/** @type {any[]} */ ...a) => ({ ...stubSlice(cfg)(), .../** @type {any} */ (createSettlementSlice)(...a) })));
/** @param {unknown} x */
const clone = (x) => JSON.parse(JSON.stringify(x));
/** @param {any} x */
const idOf = (x) => (typeof x === 'string' ? x : x?.value ?? x?.id ?? x?.name ?? x?.faction);
/** @param {any} s */
const recordTabs = (s) => ({
  'Systems/Power': (s?.powerStructure?.factions || []).map((/** @type {any} */ f) => String(f?.desc || '')),
  'Summary/People': (s?.npcs || []).flatMap((/** @type {any} */ n) => { const st = cardStandingLine(n, s); return [`${n.name} ●`, String(n.structuralPosition || ''), ...(st ? [`Standing ${st}`] : [])]; }),
});

/** @type {Array<{ size: string, cause: string, target: string, before: any, after: any }>} */
const walks = [];
/** @type {Array<{ size: string, target: string, before: any, back: any }>} */
const undone = [];
// claimStanding.js's clergy lines, as the births write them (domain/factions/clergyLines.js)
const CLERGY_AT_MARGINS = 'Clergy are present but operate at the margins of civic life; their moral authority is real but their political leverage is limited.';
const CLERGY_WITH_WEIGHT = 'The faith holds no office in the hall, but its moral authority is real and its word carries political weight here.';
const RANK = /** @type {Record<string, number>} */ ({ Suppressed: 0, Minor: 1, Significant: 2, Strong: 3, Dominant: 4 });
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const size of SIZES) {
    const cfg = { ...DEFAULT_CONFIG, settType: size, culture: 'germanic', terrainOverride: 'plains', tradeRouteAccess: 'road', monsterThreat: 'civilized' };
    const st0 = makeStore(cfg);
    await /** @type {any} */ (st0.getState()).generateSettlement(SEED);
    const town = clone(/** @type {any} */ (st0.getState()).settlement);
    for (const cause of ['coup', 'election']) for (const tg of AFFORDANCE_MANIFEST.CHANGE_RULING_POWER.targetOptions(town) || []) {
      const st = makeStore(cfg);
      st.setState((/** @type {any} */ s) => { s.settlement = clone(town); });
      /** @type {any} */ (st.getState()).applyEvent({ id: `ev-${cause}`, type: 'CHANGE_RULING_POWER', targetId: idOf(tg), payload: { cause }, cause: 'player_action' });
      walks.push({ size, cause, target: idOf(tg), before: town, after: /** @type {any} */ (st.getState()).settlement });
    }
    // UNDO, in canon (the reader's road): the event applied and taken back, every target
    for (const tg of AFFORDANCE_MANIFEST.CHANGE_RULING_POWER.targetOptions(town) || []) {
      const st = makeStore(cfg);
      st.setState((/** @type {any} */ s) => { s.settlement = clone(town); });
      /** @type {any} */ (st.getState()).canonize();
      /** @type {any} */ (st.getState()).applyEvent({ id: 'ev-undo', type: 'CHANGE_RULING_POWER', targetId: idOf(tg), payload: { cause: 'coup' }, cause: 'player_action' });
      /** @type {any} */ (st.getState()).undoLastEvent();
      undone.push({ size, target: idOf(tg), before: town, back: /** @type {any} */ (st.getState()).settlement });
    }
  }
}, 900000);

describe('ENGINE-CURE 20 · after a change of ruling power, the word is the band of the share', () => {
  it('the reader\'s thirteen targets, under both causes, are all walked', () => {
    expect(walks.length).toBe(26);
  });
  it('every power\'s stored word is the band of its stored share, the one-Dominant rule after', () => {
    const off = walks.flatMap((w) => {
      const rows = w.after.powerStructure.factions;
      const want = rows.map((/** @type {any} */ f) => ({ power: f.power, powerLabel: powerLabelOf(f.power) }));
      keepOneDominant(want);
      return rows.filter((/** @type {any} */ f, /** @type {number} */ i) => f.powerLabel !== want[i].powerLabel)
        .map((/** @type {any} */ f) => `${w.size} ${w.cause} ${w.target}: ${f.faction} ${f.power} ${f.powerLabel}`);
    });
    expect(off).toEqual([]);
  });
  it('the event\'s own figures stand: the winner gains 6, every other kept row keeps its share', () => {
    const moved = walks.flatMap((w) => w.before.powerStructure.factions.flatMap((/** @type {any} */ f) => {
      const now = w.after.powerStructure.factions.find((/** @type {any} */ g) => g.faction === f.faction && !g.isGoverning === !f.isGoverning);
      if (!now) return [];
      const want = f.faction === w.target ? f.power + 6 : f.power;
      return now.power === want ? [] : [`${w.size} ${w.cause} ${w.target}: ${f.faction} ${f.power} -> ${now.power}`];
    }));
    expect(moved).toEqual([]);
  });
  it('the two laws of a claim beside its word find nothing', () => {
    const found = walks.flatMap((w) => [
      ...w.after.powerStructure.factions.filter((/** @type {any} */ f) => (f.powerLabel === 'Minor' || f.powerLabel === 'Suppressed') && CLAIMS.some((re) => re.test(String(f.desc))))
        .map((/** @type {any} */ f) => `${w.size} ${w.cause} ${w.target}: ${f.faction} ${f.powerLabel}`),
      ...[...law1c({ record: w.after, tabs: recordTabs(w.after), town: w.target }), ...law1d({ record: w.after, tabs: recordTabs(w.after), town: w.target })]
        .map((x) => `${w.size} ${w.cause} ${w.target}: ${x.law}`),
    ]);
    expect(found).toEqual([]);
  });
  it('the clergy\'s two lines stand by their settler\'s own predicate; the power that took the seat prints neither where its word moved', () => {
    const off = walks.flatMap((w) => {
      const rows = w.after.powerStructure.factions;
      const seat = rows.find((/** @type {any} */ f) => f.isGoverning);
      return rows.filter((/** @type {any} */ f) => !f.isGoverning).flatMap((/** @type {any} */ f) => {
        const desc = String(f.desc || '');
        const was = w.before.powerStructure.factions.find((/** @type {any} */ g) => g.faction === f.faction && !g.isGoverning);
        const weighty = (RANK[f.powerLabel] ?? 0) >= RANK.Significant || Number(f.power || 0) >= Number(seat?.power || 0);
        const tag = `${w.size} ${w.cause} ${w.target}: ${f.faction} ${f.power} ${f.powerLabel}`;
        if (f.faction === w.target && was && was.powerLabel !== f.powerLabel && (desc.includes(CLERGY_AT_MARGINS) || desc.includes(CLERGY_WITH_WEIGHT))) return [`${tag}: a clergy line on the seat's holder`];
        if (desc.includes(CLERGY_AT_MARGINS) && weighty) return [`${tag}: margins beside weight`];
        if (desc.includes(CLERGY_WITH_WEIGHT) && !weighty) return [`${tag}: weight beside none`];
        return [];
      });
    });
    expect(off).toEqual([]);
  });
  it('undo, in canon, restores the roster whole (every target)', () => {
    expect(undone.length).toBe(13);
    const off = undone.filter((u) => JSON.stringify(u.back?.powerStructure?.factions) !== JSON.stringify(u.before.powerStructure.factions)).map((u) => `${u.size} ${u.target}`);
    expect(off).toEqual([]);
  });
});
