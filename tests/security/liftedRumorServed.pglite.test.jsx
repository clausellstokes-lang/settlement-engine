/** @vitest-environment jsdom */
/**
 * tests/security/liftedRumorServed.pglite.test.jsx: WHAT A READER IS SERVED OF THE TOWN'S OWN RUMOURS (LIFT 1; N-145).
 *
 * THE GUARANTEE. A rumour of the town's own set that the maker has not lifted is never served to a reader: on the gallery
 * road, the shared map's member road and the party link's road, as the chain serves the row to anon, and on the page each
 * road's record is cut to at rest by the client's own door; with the Reveal switch off and on, and on a narrated share.
 * A lifted rumour is served only as its telling and where it is heard, at the stamp's one site, and only where the one
 * judge (`rumorLiftable`) admits it: never its kind, what is so, its card or its id beyond the share's own address. A
 * rumour lifted and then taken back, once saved and pressed, is served no more. Every address a share stores of a
 * rumour is of one form whatever the rumour's kind.
 *
 * The row is written as the save writes it: the stamp composed from the maker's record and the share's stored overrides.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads, atRestOfRoad } from './servedRecordPglite.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { publicProseOf } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { townRumorsOf } from '../../src/domain/rumors/townRumors.js';
import { townRumorWordsOf, rumorLiftable } from '../../src/domain/rumors/rumorWords.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const SITE = 'town:rumors';
/** The one form of a stored rumour's address, whatever its kind. */
const ADDRESS_FORM = /^card:rumor:rumor\.[1-9]\d*\.[0-9a-f]{8}$/;

const clone = (/** @type {any} */ x) => JSON.parse(JSON.stringify(x));
/** @type {Awaited<ReturnType<typeof servedRoads>>} */ let served;
/** @type {Array<{ seed: string, owner: any }>} */ let TOWNS = [];
beforeAll(async () => {
  const { db } = await chainDb();
  served = await servedRoads(db);
  await loadGenerationLawPayloads();
  // RE-AIMED 2026-12-23 (81215189b0 re-dealt the people's ties): was rr-germanic-town-5, whose refused rumour of a couple is a debt's now, one the judge
  // admits; rr-germanic-town-0 is the first of the family, and the judge refuses two of its six.
  TOWNS = [['rr-germanic-town-0', 'town'], ['rr-germanic-city-2', 'city'], ['rr-germanic-city-0', 'city']].map(([seed, settType]) => ({
    seed, owner: clone(generateSettlementPipeline(birthConfig({ settType, culture: 'germanic' }), null, { seed, customContent: {} })),
  }));
}, PGLITE_BOOT_TIMEOUT_MS * 2);

/** A share's overrides with the given rumours lifted (and the given ones written hidden). */
const liftOf = (/** @type {string[]} */ lifted, /** @type {string[]} */ hidden = []) => writeShareVeil({}, [
  ...lifted.map((id) => ({ address: `card:rumor:${id}`, hidden: false })),
  ...hidden.map((id) => ({ address: `card:rumor:${id}`, hidden: true })),
]);

/**
 * Save the maker's record as the save writes it, share it, press, and read it on every road as anon.
 * @param {any} owner @param {any} overrides @param {{ shareDm?: boolean, narrated?: boolean }} [audience]
 */
async function serve(owner, overrides, { shareDm = false, narrated = false } = {}) {
  const record = { ...clone(owner), publicProse: composePublicProse(clone(owner), { memberOverrides: overrides }) };
  const first = await served.roads(record, [], narrated ? { narrated: record } : {});
  const slug = first.gallery.public_slug;
  await served.q('update public.settlements set gallery_member_overrides = $2::jsonb, gallery_share_dm = $3 where public_slug = $1',
    [slug, JSON.stringify(overrides), shareDm]);
  await served.press(slug);
  const id = (await served.q('select id from public.settlements where public_slug = $1', [slug]))[0].id;
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const map = await served.anon(async () => (await served.q('select public.get_gallery_map($1) as out', [`${slug}-map`]))[0].out);
  const member = (map?.members || []).find((/** @type {any} */ m) => m.old_id === id) || null;
  const link = await served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
  const rows = { gallery, member, link };
  for (const [road, row] of Object.entries(rows)) expect(row, `${road}: a row is served`).toBeTruthy();
  const pages = Object.fromEntries(Object.entries(rows).map(([road, row]) => [road, atRestOfRoad(/** @type {any} */ (road), row)]));
  return { slug, id, rows, pages };
}

/** The maker's rumours of a town, told, with whether the judge admits each. */
function rumorsOf(/** @type {any} */ owner) {
  const words = new Map(townRumorWordsOf(owner).map((w) => [w.id, w]));
  return townRumorsOf(owner).map((r) => ({ r, w: words.get(r.id), liftable: rumorLiftable(owner, r.id) })).filter((x) => x.w);
}

const AUDIENCES = Object.freeze([
  { label: 'Reveal off', shareDm: false, narrated: false },
  { label: 'Reveal on', shareDm: true, narrated: false },
  { label: 'a narrated share', shareDm: false, narrated: true },
]);

describe('a rumour the maker has not lifted is never served; a lifted one only as its telling and where it is heard', () => {
  it('on every road and every page, under every audience: nothing of an unlifted rumour, the lifted ones whole at the one site', async () => {
    /** @type {Set<string>} kinds served over the field (the case is not empty) */
    const kindsServed = new Set();
    const cases = [];
    for (const { seed, owner } of TOWNS) {
      const all = rumorsOf(owner);
      const liftable = all.filter((x) => x.liftable);
      const refused = all.filter((x) => !x.liftable);
      // the maker lifts every liftable rumour but the first, and one the judge refuses: that one is never served
      const kept = liftable.slice(1);
      const lifted = [...kept, ...refused.slice(0, 1)].map((x) => x.r.id);
      const notServed = all.filter((x) => !kept.includes(x));
      const reads = [];
      for (const audience of AUDIENCES) reads.push({ audience, ...(await serve(owner, liftOf(lifted), audience)) });
      cases.push({ seed, all, liftable, refused, kept, notServed, reads });
    }
    const failures = collectSeedFailures(cases, ({ seed, all, liftable, refused, kept, notServed, reads }) => {
      expect(liftable.length, `${seed}: the town holds a liftable rumour`).toBeGreaterThan(0);
      expect(refused.length, `${seed}: the town holds a rumour the judge refuses`).toBeGreaterThan(0);
      for (const { audience, rows, pages } of reads) {
        for (const [road, row] of Object.entries(rows)) {
          const text = JSON.stringify(row);
          for (const { r, w } of notServed) expect(text.includes(w.telling), `${seed} ${audience.label} ${road}: ${r.id} is not served`).toBe(false);
          for (const { r, w } of all.filter((x) => x.w.so)) expect(text.includes(w.so), `${seed} ${audience.label} ${road}: what is so of ${r.id} is not served`).toBe(false);
          for (const m of text.match(/card:rumor:[^"]*/g) || []) expect(m, `${seed} ${road}: a stored address`).toMatch(ADDRESS_FORM);
        }
        for (const [road, page] of Object.entries(pages)) {
          const text = JSON.stringify(page);
          for (const { r, w } of notServed) expect(text.includes(w.telling), `${seed} ${audience.label} ${road} page: ${r.id} is not served`).toBe(false);
          const site = /** @type {any} */ (publicProseOf(page.settlement, SITE));
          expect(Array.isArray(site), `${seed} ${audience.label} ${road} page: the lifted rumours are served at the one site`).toBe(true);
          const want = kept.map(({ w }) => ({ telling: w.telling, heard: w.heard }));
          for (const row of site) {
            expect(Object.keys(row).sort(), `${seed} ${road}: a served rumour is its telling and where it is heard`).toEqual(['heard', 'telling']);
            expect(want, `${seed} ${road}: a served rumour is one the maker lifted, as the maker's page tells it`).toContainEqual(row);
          }
          for (const { r, w } of kept) {
            if (site.some((/** @type {any} */ row) => row.telling === w.telling)) kindsServed.add(r.kind);
          }
        }
      }
    });
    expectNoSeedFailures(failures, 'nothing of an unlifted rumour is served, the lifted ones whole at the one site');
    expect([...kindsServed].sort(), 'a lifted rumour of every kind is served').toEqual(['false', 'half', 'true']);
  }, 600_000);

  it('a share that lifts nothing, or writes its rumours hidden, serves none of them', async () => {
    const { seed, owner } = TOWNS[0];
    const all = rumorsOf(owner);
    for (const overrides of [writeShareVeil({}, []), liftOf([], all.map((x) => x.r.id)), {}]) {
      const { rows, pages } = await serve(owner, overrides);
      for (const [road, row] of Object.entries(rows)) {
        const text = JSON.stringify(row);
        for (const { r, w } of all) expect(text.includes(w.telling), `${seed} ${road}: ${r.id} is not served`).toBe(false);
      }
      for (const [road, page] of Object.entries(pages)) expect(publicProseOf(page.settlement, SITE), `${seed} ${road} page: no site`).toBe(null);
    }
  }, 300_000);

  it('a rumour lifted, then taken back, saved and pressed, is served no more', async () => {
    const { seed, owner } = TOWNS[1];
    const liftable = rumorsOf(owner).filter((x) => x.liftable);
    const ids = liftable.map((x) => x.r.id);
    const before = await serve(owner, liftOf(ids));
    expect(publicProseOf(before.pages.gallery.settlement, SITE), `${seed}: lifted, it is served`).toBeTruthy();
    // taken back: the save stamps again from the share's overrides, and the press sends
    const back = liftOf([], [ids[0]]);
    const record = { ...clone(owner), publicProse: composePublicProse(clone(owner), { memberOverrides: back }) };
    await served.q('update public.settlements set data = $2::jsonb, gallery_member_overrides = $3::jsonb where id = $1',
      [before.id, JSON.stringify(record), JSON.stringify(back)]);
    await served.press(before.slug);
    const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [before.slug]))[0]);
    const text = JSON.stringify(gallery);
    for (const { r, w } of liftable) expect(text.includes(w.telling), `${seed}: ${r.id}, taken back, is not served`).toBe(false);
  }, 300_000);

  it('every address a share stores of a rumour is of one form, whatever its kind', () => {
    /** @type {Record<string, number>} */ const kinds = {};
    for (const { owner } of TOWNS) {
      for (const { r } of rumorsOf(owner).filter((x) => x.liftable)) {
        expect(`card:rumor:${r.id}`, `${r.kind}: the address`).toMatch(ADDRESS_FORM);
        kinds[r.kind] = (kinds[r.kind] || 0) + 1;
      }
    }
    expect(Object.keys(kinds).sort()).toEqual(['false', 'half', 'true']);
  });
});
