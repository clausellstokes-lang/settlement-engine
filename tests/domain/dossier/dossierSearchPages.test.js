/**
 * S4 OF THE LANE SEARCH WORDS (2026-12-25): WHAT THE OTHER PAGES PRINT CAN BE FOUND (src/domain/dossier/dossierSearchPages.js): every rumour,
 * every good of the trade lists with the lists it stands on and its trade route, every group of what defends the settlement, every crisis,
 * and the seat, each under the page that prints it and each with the address it is opened at.
 */
import { beforeAll, describe, it, expect } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { foldSeat } from '../../../src/domain/openSettlement.js';
import { enumerateDossierObjects, rankDossierObjects } from '../../../src/domain/dossier/dossierSearch.js';
import { TRADE_HEADS } from '../../../src/domain/dossier/dossierSearchPages.js';
import { rumourAddressOf, TRADE_PLACE, SEAT_PLACE } from '../../../src/domain/dossier/searchPlaces.js';
import { townRumorWordsOf } from '../../../src/domain/rumors/rumorWords.js';
import { tradeListsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { deriveArmedForces } from '../../../src/domain/display/defenseDisplay.js';
import { composeCrisisPage } from '../../../src/domain/crisis/crisisPage.js';

const PLAN = [['village', 'latin', 'famine'], ['town', 'norse', 'under_siege'], ['city', 'arabic', null], ['metropolis', 'celtic', 'plague_onset'], ['hamlet', 'slavic', null], ['thorp', 'greek', 'indebted']];
let TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = PLAN.map(([settType, culture, stress], i) => foldSeat(generateSettlementPipeline(birthConfig({ settType, culture, ...(stress ? { selectedStresses: [stress], selectedStressesRandom: false } : {}) }), null, { seed: `search-pages-domain-${i}`, customContent: {} })));
}, 120_000);
const hitsOf = (page, q) => rankDossierObjects(page, q).groups.flatMap((g) => g.objects);

describe('S4: each thing of the pages, by its own words', () => {
  it('every rumour is a result of its own under Rumours, found by what is told, and opened at its own address', () => {
    let n = 0;
    for (const t of TOWNS) {
      const page = enumerateDossierObjects(t, {}); const rumours = townRumorWordsOf(t);
      const all = hitsOf(page, 'rumours').filter((o) => o.type === 'rumour');
      expect(all.map((o) => o.raw.id).sort(), t.name).toEqual(rumours.map((r) => r.id).sort());
      expect(new Set(all.map((o) => o.meta.at)).size, `${t.name}: an address each`).toBe(all.length);
      for (const r of rumours) { const hit = hitsOf(page, r.telling).find((o) => o.type === 'rumour' && o.raw.id === r.id); expect(hit?.tab, r.telling).toBe('rumors'); expect(hit.meta.at).toBe(rumourAddressOf(r)); n += 1; }
    }
    expect(n).toBeGreaterThan(10);
  });
  it('every good of the trade lists stands once, by its lists and, where it travels, by the trade route', () => {
    let travels = 0; let stays = 0;
    for (const t of TOWNS) {
      const page = enumerateDossierObjects(t, {}); const goods = page.objects.filter((o) => o.type === 'good'); const lists = tradeListsAsPrinted(t, { audience: 'owner' });
      expect(new Set(goods.map((o) => o.raw.good.toLowerCase())).size).toBe(goods.length);
      const onList = (head) => goods.filter((o) => o.raw.heads.includes(head)).length;
      expect(onList(TRADE_HEADS.local) > 0, t.name).toBe(lists.local.length > 0);
      expect(onList(TRADE_HEADS.imports) > 0, t.name).toBe(!lists.tradeStopped && lists.arriving.length > 0);
      expect(onList(TRADE_HEADS.exports) > 0, t.name).toBe(lists.exports.length > 0);
      const route = String(t.economicState.tradeAccess || 'road').replace(/_/g, ' ');
      for (const o of goods) {
        const moved = o.raw.heads.some((h) => h === TRADE_HEADS.imports || h === TRADE_HEADS.exports);
        expect(o.raw.route, `${t.name}: ${o.raw.good}`).toBe(moved ? route : '');
        if (moved) { travels += 1; expect(o.text, `${t.name}: ${o.raw.good} is found by its trade route`).toContain(route); } else stays += 1;
        expect(o.meta.at).toBe(TRADE_PLACE);
        expect(hitsOf(page, o.names[0]).some((x) => x.key === o.key), `${t.name}: ${o.names[0]}`).toBe(true);
      }
    }
    expect(travels).toBeGreaterThan(5); expect(stays).toBeGreaterThan(5);
  });
  it('salt says what brings it: a settlement that imports it answers with the list and the route', () => {
    const t = { ...TOWNS[0], economicState: { ...TOWNS[0].economicState, primaryImports: ['Salt'], primaryExports: [], tradeAccess: 'road' } };
    const [best] = hitsOf(enumerateDossierObjects(t, {}), 'salt').filter((o) => o.type === 'good');
    expect(best.raw).toMatchObject({ good: 'Salt', heads: ['Imports'], route: 'road' });
  });
  it('a record saved broken takes no family but its own down: the search still stands', () => {
    const t = TOWNS[1];
    for (const broken of [{ economicState: { ...t.economicState, primaryImports: {} } }, { defenseProfile: { ...t.defenseProfile, institutions: { ...t.defenseProfile.institutions, garrison: {} } } }]) {
      const page = enumerateDossierObjects({ ...t, ...broken }, {});
      expect(page.objects.some((o) => o.type === 'seat') && page.objects.some((o) => o.type === 'npc')).toBe(true);
    }
  });
  it('a crisis that runs stands before the past that bears its name', () => {
    const t = { ...TOWNS[1], history: { ...TOWNS[1].history, historicalEvents: [{ name: 'The Siege', type: 'disaster', description: 'Long ago.' }] } };
    const hits = hitsOf(enumerateDossierObjects(t, {}), 'siege');
    expect(hits[0].type).toBe('crisis'); expect(hits.some((o) => o.type === 'event')).toBe(true);
  });
  it('what defends the settlement, by its groups; the crisis, by its name and its cast; the seat, once', () => {
    let forces = 0; let crises = 0;
    for (const t of TOWNS) {
      const page = enumerateDossierObjects(t, {}); const of = (type) => page.objects.filter((o) => o.type === type);
      const groups = Object.values(deriveArmedForces(t)).filter((g) => g.length);
      expect(of('force').map((o) => o.raw.members.length).sort(), t.name).toEqual(groups.map((g) => g.length).sort());
      forces += groups.length;
      for (const o of of('force')) expect(hitsOf(page, o.names[0])[0].key, `${t.name}: ${o.names[0]}`).toBe(o.key);
      const sections = composeCrisisPage(t); expect(of('crisis').length, t.name).toBe(sections.length); crises += sections.length;
      for (const s of sections) expect(hitsOf(page, s.label).some((o) => o.type === 'crisis' && o.id === s.id), `${t.name}: ${s.label}`).toBe(true);
      expect(of('seat').length, t.name).toBe(1); expect(of('seat')[0].meta.at).toBe(SEAT_PLACE);
    }
    expect(forces).toBeGreaterThan(8); expect(crises).toBeGreaterThan(3);
  });
});
