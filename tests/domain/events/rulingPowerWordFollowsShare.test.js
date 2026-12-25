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
// its rule belongs to the seat law before the grid's: a folded town, whose seat is a mark on a power and whose winner gains 6
vi.mock('../../../src/domain/density/densityCreateBoundary.js', async (importOriginal) => {
  const actual = /** @type {Record<string, any>} */ (await importOriginal());
  return { ...actual, birthConfig: (/** @type {any[]} */ ...a) => ({ ...actual.birthConfig(...a), _seatLawVersion: 2 }) };
});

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
// RE-AIMED 2026-12-22: no faith card of the reader's towns loses its weight line under any target now, so one city more, the first
// of the seeds golden-master-v3-<n> in which a change of power takes a weighty faith's standing down, walks beside them for the way back
const TOWNS = [...SIZES.map((size) => [SEED, size]), [`${SEED}-83`, 'city']]; // RE-KEYED 2026-12-25: -29 -> -83, the first city found by the same search (every faith's card of -29 keeps its line now)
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
const CLERGY_AT_MARGINS = 'The clergy stand at the margins of civic life; people respect them, but they have little say in politics.';
const CLERGY_WITH_WEIGHT = 'The faith holds no office in the hall, but people respect it, and its word counts in politics here.';
const RANK = /** @type {Record<string, number>} */ ({ Suppressed: 0, Minor: 1, Significant: 2, Strong: 3, Dominant: 4 });
/**
 * The players' relabel's rule, written out (ENGINE-CURE 21): floor(w*100/S), the rest by the largest remainder w*100 mod S,
 * a tie to the earlier row; whole numbers summing to 100.
 * @param {number[]} w @returns {number[]}
 */
const largestRemainder = (w) => {
  const S = w.reduce((a, b) => a + b, 0);
  const out = w.map((x) => Math.floor((x * 100) / S));
  const order = w.map((_x, i) => i).sort((a, b) => ((w[b] * 100) % S) - ((w[a] * 100) % S) || a - b);
  let left = 100 - out.reduce((a, b) => a + b, 0);
  for (const i of order) { if (left <= 0) break; out[i] += 1; left -= 1; }
  return out;
};
/**
 * The figures the transfer writes, before any taking to a hundred, in roster order (re-aimed, GOVERNMENT ONE 12: the seat is a mark on
 * a power, and the store's town is folded): the winner gains 6 and takes the office's part of the seat's row, the deposed power keeps
 * its own, every other row keeps its figure; no house is added.
 * @param {{ before: any, target: string }} w @returns {number[]}
 */
const figuresOf = (w) => {
  const { factions: was, seat } = w.before.powerStructure;
  const held = was.find((/** @type {any} */ f) => f.isGoverning);
  const office = held.power * (seat.officePart + (seat.crisis?.part || 0));
  return was.map((/** @type {any} */ f) => (f.faction === w.target ? Math.min(100, f.power + 6) + office : f === held ? f.power - office : f.power));
};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [seed, size] of TOWNS) {
    const cfg = { ...DEFAULT_CONFIG, settType: size, culture: 'germanic', terrainOverride: 'plains', tradeRouteAccess: 'road', monsterThreat: 'civilized' };
    const st0 = makeStore(cfg);
    await /** @type {any} */ (st0.getState()).generateSettlement(seed);
    const town = clone(/** @type {any} */ (st0.getState()).settlement);
    for (const cause of ['coup', 'election']) for (const tg of AFFORDANCE_MANIFEST.CHANGE_RULING_POWER.targetOptions(town) || []) {
      const st = makeStore(cfg);
      st.setState((/** @type {any} */ s) => { s.settlement = clone(town); });
      /** @type {any} */ (st.getState()).applyEvent({ id: `ev-${cause}`, type: 'CHANGE_RULING_POWER', targetId: idOf(tg), payload: { cause }, cause: 'player_action' });
      walks.push({ seed, size, cause, target: idOf(tg), before: town, after: /** @type {any} */ (st.getState()).settlement });
    }
    // UNDO, in canon (the reader's road): the event applied and taken back, every target
    for (const tg of AFFORDANCE_MANIFEST.CHANGE_RULING_POWER.targetOptions(town) || []) {
      const st = makeStore(cfg);
      st.setState((/** @type {any} */ s) => { s.settlement = clone(town); });
      /** @type {any} */ (st.getState()).canonize();
      /** @type {any} */ (st.getState()).applyEvent({ id: 'ev-undo', type: 'CHANGE_RULING_POWER', targetId: idOf(tg), payload: { cause: 'coup' }, cause: 'player_action' });
      /** @type {any} */ (st.getState()).undoLastEvent();
      undone.push({ seed, size, target: idOf(tg), before: town, back: /** @type {any} */ (st.getState()).settlement });
    }
  }
}, 900000);

describe('ENGINE-CURE 20 · after a change of ruling power, the word is the band of the share', () => {
  it('the reader\'s ten targets, under both causes, are all walked', () => {
    expect(walks.filter((w) => w.seed === SEED).length).toBe(24); // TAKEN AGAIN 2026-12-25: was 22; twelve targets stand again, each under both causes, by the powers of today. TAKEN AGAIN 2026-12-23 (RUN 19; 3d53e4737e, what stands where): was 24; eleven targets stand today (12 on 2026-12-22, 10 before)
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
  it('the event\'s own figures stand, taken to a hundred: the winner gains 6, every other row keeps its figure, each row\'s share of that roster by the largest remainder', () => {
    // ENGINE-CURE 21 (N-110 point 7; N-112 point 4): re-aimed by its own predicate. The roster the transfer writes (the seat's
    // mark moved, the winner +6 and the office's part with it, the deposed power left with its own) is taken to a hundred
    // by the players' relabel's rule (`display/printedFigures.js :: sharesOfPrinted`), written here as the arithmetic itself.
    const moved = walks.flatMap((w) => {
      const was = w.before.powerStructure.factions;
      const now = w.after.powerStructure.factions;
      const figures = figuresOf(w);
      const want = largestRemainder(figures);
      return now.flatMap((/** @type {any} */ g, /** @type {number} */ i) => (g.power === want[i] ? [] : [`${w.size} ${w.cause} ${w.target}: ${g.faction} ${figures[i]} -> ${g.power} (want ${want[i]})`]));
    });
    expect(moved).toEqual([]);
  });
  // THE ORDER, AS THE CHAIR RULED IT (04:19 UTC on 2026-12-14): "NONE FALLS BELOW ONE IT STOOD ABOVE", NOT THE STRICT ORDER. Whole
  // shares summing to a hundred may MERGE near figures (19 and 18 of 134 both read 14) and SPLIT equal ones by the rule's own tie,
  // the earlier row first (the seat before the deposed house: 27 and 27 of 133 read 21 and 20). No whole-number rule keeps the
  // strict order; this guard holds the order no rule may break.
  it('ENGINE-CURE 21 · the shares total a hundred; none falls below one it stood above (near shares may merge, equal ones split, the earlier row first); none is added or dropped beyond the event\'s own; no share is nought that was not', () => {
    const off = walks.flatMap((w) => {
      const was = w.before.powerStructure.factions;
      const now = w.after.powerStructure.factions;
      const tag = `${w.size} ${w.cause} ${w.target}`;
      const out = [];
      const total = now.reduce((/** @type {number} */ a, /** @type {any} */ f) => a + f.power, 0);
      if (total !== 100) out.push(`${tag}: total ${total}`);
      // the rows: the transfer keeps every row in its place and adds none
      if (now.length !== was.length) out.push(`${tag}: rows ${was.length} -> ${now.length}`);
      // the figures the transfer writes, before any taking to a hundred, in roster order
      const figures = figuresOf(w);
      for (let i = 0; i < now.length; i += 1) for (let j = 0; j < now.length; j += 1) {
        // i stood above j (or level with it and earlier in the roster): i may not stand below j
        const above = figures[i] > figures[j] || (figures[i] === figures[j] && i < j);
        if (above && now[i].power < now[j].power) out.push(`${tag}: order ${now[i].faction} ${figures[i]}/${now[i].power} below ${now[j].faction} ${figures[j]}/${now[j].power}`);
      }
      now.forEach((/** @type {any} */ g, /** @type {number} */ i) => { if (g.power === 0 && figures[i] !== 0) out.push(`${tag}: ${g.faction} ${figures[i]} -> 0`); });
      return out;
    });
    expect(off).toEqual([]);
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
  // ENGINE-CURE 21 (the chair's ruling of 04:19 UTC): re-aimed to hold the truth BOTH WAYS. The shares taken to a hundred lower words,
  // so beside the settler's predicate on every card, a faith whose card carried a clergy line before keeps one after (unless it
  // took the seat), and a moved word carries the line its new standing reads: a raised word the weight line, a lowered word that
  // leaves it below Significant and below the seat the margins line. The way back is walked, not vacuous.
  it('the clergy\'s two lines stand by their settler\'s own predicate, both ways (a raised word the weight line, a lowered word the margins line); the power that took the seat prints neither where its word moved', () => {
    let wayBack = 0;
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
        const wasDesc = String(was?.desc || '');
        const hadLine = wasDesc.includes(CLERGY_AT_MARGINS) || wasDesc.includes(CLERGY_WITH_WEIGHT);
        const hasLine = desc.includes(CLERGY_AT_MARGINS) || desc.includes(CLERGY_WITH_WEIGHT);
        if (f.faction !== w.target && hadLine && !hasLine) return [`${tag}: the clergy line lost`];
        if (was && wasDesc.includes(CLERGY_WITH_WEIGHT) && desc.includes(CLERGY_AT_MARGINS) && (RANK[f.powerLabel] ?? 0) < (RANK[was.powerLabel] ?? 0)) wayBack += 1;
        return [];
      });
    });
    expect(off).toEqual([]);
    expect(wayBack).toBeGreaterThan(0);
  });
  it('undo, in canon, restores the roster whole (every target)', () => {
    expect(undone.filter((u) => u.seed === SEED).length).toBe(12); // TAKEN AGAIN 2026-12-25: was 11. TAKEN AGAIN 2026-12-23 (RUN 19; 3d53e4737e, what stands where): was 12
    const off = undone.filter((u) => JSON.stringify(u.back?.powerStructure?.factions) !== JSON.stringify(u.before.powerStructure.factions)).map((u) => `${u.size} ${u.target}`);
    expect(off).toEqual([]);
  });
});
