/**
 * @vitest-environment jsdom
 *
 * readerRecordCarriesNoPowersWants.test.jsx: NO READER'S RECORD CARRIES THE POWERS' WANTS (JOIN CURES 3, unit 3, ruled
 * by the chair of the nineteenth chair, 2026-12-14). `economicState.factionWants` is the maker's own: the maker's page and
 * the stored record keep it, and no page prints it. Every record a reader is handed goes without it, on every road the
 * product builds one by: the share's projection (the Gallery's page, a players' link, a campaign member's page at rest,
 * Reveal DM content marked and unmarked, the narrated copy) and the players' record at rest (a file made for players).
 * The roads are the pattern's own table of states (tests/ui/lookPatternGuard.js :: pagesOf) and the two direct readers;
 * the share's one projection is held on both its branches, a share with the veil's mark and one without.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { pagesOf, FACE_STATES } from '../ui/lookPatternGuard.js';

vi.mock('../../src/lib/supabase.js', async () => (await import('../ui/lookPatternGuard.js')).supabaseStub());

/** Towns whose powers want goods: the look's city, and a metropolis. */
const TOWNS = [{ settType: 'city', seed: 'look-city' }, { settType: 'metropolis', seed: 'jc3-metro-1' }];
const carries = (rec) => !!rec && typeof rec === 'object' && !!rec.economicState && typeof rec.economicState === 'object'
  && Object.prototype.hasOwnProperty.call(rec.economicState, 'factionWants');

let born = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born = TOWNS.map((t) => ({ ...t, whole: generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: t.settType }), null, { seed: t.seed, customContent: {} }) }));
}, 300000);

describe("NO READER'S RECORD CARRIES THE POWERS' WANTS", () => {
  test("the maker's own record keeps the field (each town's powers want goods)", () => {
    for (const t of born) {
      expect(carries(t.whole), `${t.seed}: the stored record keeps the field`).toBe(true);
      expect(t.whole.economicState.factionWants.length, `${t.seed}: its powers want goods`).toBeGreaterThan(0);
    }
  });

  test("every reader's state of the pattern's table, on every face, through the product's own roads", async () => {
    const carrying = []; let pages = 0;
    for (const t of born) {
      for (const p of await pagesOf(t.whole, { vi })) {
        if (!p.players) continue;
        pages++;
        expect(p.record.economicState, `${t.seed} / ${p.state} / ${p.face}: the economy reaches the page`).toBeTruthy();
        if (carries(p.record) || carries(p.projected)) carrying.push(`${t.seed} / ${p.state} / ${p.face}`);
      }
    }
    const readerStates = FACE_STATES.filter((s) => s.players).length;
    expect(readerStates, 'NON-VACUITY: the table holds its reader states').toBeGreaterThan(6);
    expect(pages, 'NON-VACUITY: every reader state gave its faces').toBeGreaterThanOrEqual(readerStates * TOWNS.length);
    expect(carrying).toEqual([]);
  }, 300000);

  test("the share's one projection, on both its branches (with the veil's mark and without), and the full share", () => {
    const carrying = [];
    for (const t of born) {
      const roads = {
        'marked': projectShareVeil(toPublicSafe(t.whole), writeShareVeil({}, [])),
        'unmarked': projectShareVeil(toPublicSafe(t.whole), null),
        'Reveal DM content, marked': projectShareVeil(toPublicSafe(t.whole, { full: true }), writeShareVeil({}, [])),
        'Reveal DM content, unmarked': projectShareVeil(toPublicSafe(t.whole, { full: true }), null),
      };
      for (const [road, rec] of Object.entries(roads)) {
        expect(rec.economicState, `${t.seed} / ${road}: the economy reaches the page`).toBeTruthy();
        if (carries(rec)) carrying.push(`${t.seed} / ${road}`);
      }
    }
    expect(carrying).toEqual([]);
  });

  test("a file made for players and a campaign member's page at rest", () => {
    const carrying = [];
    for (const t of born) {
      const roads = {
        'the players\' record at rest': playersRecordAtRest(t.whole),
        'a campaign member\'s page at rest': atRestDossier({ id: 'x', name: t.whole.name, tier: t.whole.tier, data: t.whole }).settlement,
      };
      for (const [road, rec] of Object.entries(roads)) {
        expect(rec.economicState, `${t.seed} / ${road}: the economy reaches the page`).toBeTruthy();
        if (carries(rec)) carrying.push(`${t.seed} / ${road}`);
      }
    }
    expect(carrying).toEqual([]);
  });
});
