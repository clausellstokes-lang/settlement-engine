/**
 * servedSharesAddUp.pglite.test.js: migration 250, public._page_door_cut, on the WHOLE chain: a share that is served is a share of the
 * rows that are served, by the page's own rule, on every road and in an import.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { SERVED_OWNER, servedRoads } from './servedRecordPglite.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { sharesOfPrinted } from '../../src/domain/display/wholeShares.js';
import { withPrintedFigures } from '../../src/domain/display/printedFigures.js';
import { everyRow } from '../helpers/everyRow.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const clone = (v) => JSON.parse(JSON.stringify(v));
const incomes = (rec) => rec?.economicState?.incomeSources ?? [];
const powers = (rec) => rec?.powerStructure?.factions ?? [];
const sum = (list, key) => list.reduce((a, r) => a + r[key], 0);

const TOWNS = [];
let served;
let read;
beforeAll(async () => {
  for (const [i, settType] of ['town', 'city', 'village', 'metropolis', 'town'].entries()) {
    const town = clone(generateSettlementPipeline({ settType }, null, { seed: `shares-${i}`, customContent: {} }));
    for (const r of incomes(town)) delete r.isCriminal;
    for (const f of powers(town)) delete f.hidden;
    incomes(town).at(i % 2 ? 0 : -1).isCriminal = true;
    powers(town).filter((f) => f.isGoverning !== true).at(i % 2 ? 0 : -1).hidden = true;
    TOWNS.push(town);
  }
  served = await servedRoads((await chainDb()).db);
  read = [];
  for (const [i, town] of TOWNS.entries()) {
    const roads = await served.roads(town);
    await served.q('update public.settlements set gallery_importable = true where public_slug = $1', [roads.gallery.public_slug]);
    await served.press(roads.gallery.public_slug);
    await served.db.exec(`set test.uid = '${SERVED_OWNER}'; set role authenticated`);
    const [taken] = await served.q('select data from public.import_gallery_dossier($1)', [roads.gallery.public_slug]);
    await served.db.exec("reset role; set test.uid = ''");
    read.push({ i, town, roads: { listed: roads.gallery.data, member: roads.member.settlement, link: roads.link.dossier, import: taken?.data } });
  }
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await served?.db.close(); });

describe('the shares of a town whose rows are not all served', () => {
  it('an income and a power are held back in each', () => { for (const { town, roads } of read) expect([incomes(town).length - incomes(roads.listed).length, powers(town).length - powers(roads.listed).length], town.name).toEqual([1, 1]); });
  it('%s: the income shares add to 100, and are the numbers the page prints', () => everyRow(['listed', 'member', 'link', 'import'], (road) => {
    for (const { town, roads } of read) {
      const rows = incomes(roads[road]);
      const open = incomes(town).filter((r) => r.isCriminal !== true);
      expect(rows.map((r) => r.source), town.name).toEqual(open.map((r) => r.source));
      expect(sum(rows, 'percentage'), town.name).toBe(100);
      expect(rows.map((r) => r.percentage)).toEqual(sharesOfPrinted(open, 'percentage'));
      expect(incomes(withPrintedFigures(roads[road])).map((r) => r.percentage)).toEqual(rows.map((r) => r.percentage));
    }
  }));
  it("%s: and so are the powers'", () => everyRow(['listed', 'member', 'link', 'import'], (road) => {
    for (const { town, roads } of read) {
      const rows = powers(roads[road]);
      expect(rows.length, town.name).toBeGreaterThan(0);
      expect(sum(rows, 'power'), `${town.name}: ${powers(town).length} powers, ${rows.length} served`).toBe(100);
      expect(powers(withPrintedFigures(roads[road])).map((r) => r.power)).toEqual(rows.map((r) => r.power));
    }
  }));
});

describe('the rule', () => {
  const rule = async (list) => (await served.q("select public._shares_of_printed($1::jsonb, 'p') as r", [JSON.stringify(list)]))[0].r;
  it("is the page's own, row for row", async () => {
    let at = 11;
    const next = (n) => { at = (at * 48271) % 2147483647; return at % n; };
    for (let i = 0; i < 200; i += 1) {
      const list = Array.from({ length: 1 + next(9) }, () => ({ p: i % 4 ? next(60) : next(600) / 10 }));
      const page = sharesOfPrinted(list, 'p');
      const mine = await rule(list);
      if (sum(list, 'p') === 100) expect(mine).toEqual(list); else expect(mine).toEqual(page ? page.map((p) => ({ p })) : list.map(() => ({})));
    }
  });
  it('takes the figures from rows it cannot read', async () => {
    for (const list of [[{ p: 60 }, { q: 1 }], [{ p: 0 }], [{ p: -1 }, { p: 101 }], [{ p: '60' }, { p: 40 }], [{ p: null }]]) expect((await rule(list)).every((r) => !('p' in r))).toBe(true);
    expect(await rule([])).toEqual([]);
  });
});
