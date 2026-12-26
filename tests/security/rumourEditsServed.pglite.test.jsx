/** @vitest-environment jsdom */
/**
 * tests/security/rumourEditsServed.pglite.test.jsx: THE MAKER'S CHOICES ON THE TOWN'S RUMOURS ARE SERVED ONLY AS A LIFTED RUMOUR'S
 * WORDS AND WHERE IT IS HEARD (RUMOURS EDIT 1, unit (3); the chair's design, its ruling on the store of 2026-12-21 (conditions (b),
 * (c)) and its ruling Q2 of 22:09 UTC). ADDED by the seat; HELD for READER 2.
 *
 * THE GUARANTEE. The choices are stored under the record's `dmNotes.rumours`. On every road a reader takes (the Gallery share at
 * rest and with the maker's Reveal on, a shared map's member page, the players' link page, an import of the share, the client's
 * public projection and its full mode, the world export in both its forms) nothing of the store is served: no `dmNotes`, no truth
 * the maker wrote, no rumour the maker did not open. A rumour the maker opened (an edited one of the town's, an added one) is served
 * at the lift's one site as its telling and where it is heard, and nothing else. A rumour removed leaves nothing. THE MAKER'S OWN
 * READ of the row (a fresh read on another device) keeps the whole store. Each road's check is shown able to fail: under a plant made
 * for that road (the store on a top-level key; a truth copied into the stamp) it is caught.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads, atRestOfRoad, SERVED_OWNER } from './servedRecordPglite.js'; // the owner every served row belongs to
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { publicProseOf } from '../../src/domain/display/publicProse.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { buildWorldExport } from '../../src/lib/worldExport.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { townRumorsOf, rumorFactsOf, deadWrongDrawOf } from '../../src/domain/rumors/townRumors.js';
import { townRumorWordsOf, rumorLiftable, rumourNamesOf } from '../../src/domain/rumors/rumorWords.js';
import { liveInstitutions } from '../../src/domain/institutions/institutionRoster.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const SITE = 'town:rumors';
const EDITED = 'Zq edited words of the miller.';
const ADDED = 'Zq added words of a wolf.';
const TRUTHS = ['ZQTRUTHONE', 'ZQTRUTHTWO'];
const OWN = 'rumour.own.zq01';
const clone = (/** @type {any} */ x) => JSON.parse(JSON.stringify(x));

/** @type {Awaited<ReturnType<typeof servedRoads>>} */ let served;
/** @type {any} */ let town;
/** @type {string} */ let madeId;
/** @type {string} */ let house;
beforeAll(async () => {
  served = await servedRoads((await chainDb()).db);
  await loadGenerationLawPayloads();
  // RE-KEYED 2026-12-23 from rr-germanic-town-5 (3d53e4737e, what stands where, re-dealt its rumours: the first rumour a maker may open there has no
  // place for a person of the maker's choosing) to the lowest rr-germanic-town-# that shows what the cases are about
  town = clone(generateSettlementPipeline(birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-1', customContent: {} }));
  madeId = /** @type {string} */ (townRumorsOf(town).find((r) => rumorLiftable(town, r.id))?.id);
  house = String(townRumorsOf(town).find((r) => r.place?.name)?.place?.name || '');
  expect([!!madeId, !!house, deadWrongDrawOf(town).length > 1], 'premise: a rumour to open, a house one is heard at, two who may be named').toEqual([true, true, true]);
  expect(applyTownChange({ id: 'r', settlement: clone(town) }, { kind: 'edit-rumours', rumours: { edits: { [madeId]: { words: EDITED, people: { person: deadWrongDrawOf(town)[0] } } } } }).ok,
    'premise: the rumour takes a person of the maker\'s choosing').toBe(true);
}, PGLITE_BOOT_TIMEOUT_MS * 2);

/** The maker's record with the choices stored through the one door. @param {{ added?: boolean }} [o] */
function edited({ added = true } = {}) {
  const out = /** @type {any} */ (applyTownChange({ id: 'r', settlement: clone(town) }, { kind: 'edit-rumours', rumours: {
    edits: { [madeId]: { words: EDITED, truth: TRUTHS[0] } },
    added: added ? [{ id: OWN, words: ADDED, truth: TRUTHS[1], place: house }] : [],
  } }));
  expect(out.ok).toBe(true);
  return out.town.settlement;
}
/** @param {string[]} ids */
const liftOf = (ids) => writeShareVeil({}, ids.map((id) => ({ address: `card:rumor:${id}`, hidden: false })));

/**
 * The record as every road serves it, the stamp composed as the maker's save composes it.
 * @param {any} owner @param {any} overrides @param {{ plantStamp?: boolean }} [o]
 */
async function roads(owner, overrides, { plantStamp = false } = {}) {
  const stamp = composePublicProse(clone(owner), { memberOverrides: overrides });
  if (plantStamp && stamp) stamp.blocks[SITE] = [{ telling: TRUTHS[0], heard: '' }];
  const record = { ...clone(owner), publicProse: stamp };
  const first = await served.roads(record, []);
  const slug = first.gallery.public_slug;
  const out = /** @type {Record<string, any>} */ ({});
  for (const shareDm of [false, true]) {
    await served.q('update public.settlements set gallery_member_overrides = $2::jsonb, gallery_share_dm = $3, gallery_importable = true where public_slug = $1',
      [slug, JSON.stringify(overrides), shareDm]);
    await served.press(slug);
    const tag = shareDm ? 'reveal' : 'rest';
    out[`gallery.${tag}`] = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
    const id = (await served.q('select id from public.settlements where public_slug = $1', [slug]))[0].id;
    const map = await served.anon(async () => (await served.q('select public.get_gallery_map($1) as out', [`${slug}-map`]))[0].out);
    out[`member.${tag}`] = (map?.members || []).find((/** @type {any} */ m) => m.old_id === id) || null;
    out[`link.${tag}`] = await served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
    await served.db.exec(`set test.uid = '${SERVED_OWNER}'`);
    await served.db.exec('set role authenticated');
    try { out[`import.${tag}`] = (await served.q('select * from public.import_gallery_dossier($1)', [slug]))[0]; } finally { await served.db.exec('reset role'); await served.db.exec("set test.uid = ''"); }
  }
  out['client.public'] = toPublicSafe(record);
  out['client.full'] = toPublicSafe(record, { full: true });
  for (const variant of ['player', 'dm']) out[`export.${variant}`] = buildWorldExport({ settlements: [{ id: 'w1', name: record.name, settlement: record }] }, { variant });
  for (const [road, row] of Object.entries(out)) expect(row, `${road}: a row is served`).toBeTruthy();
  const pages = Object.fromEntries(['gallery.rest', 'gallery.reveal', 'link.rest', 'link.reveal'].map((k) => [k, atRestOfRoad(/** @type {any} */ (k.split('.')[0]), out[k])]));
  return { slug, rows: out, pages };
}

/** What a road leaks of the store: `dmNotes`, a truth the maker wrote, or the store's own fields. @param {unknown} row @returns {string[]} */
const leaksOf = (row) => {
  const text = JSON.stringify(row);
  return [...['dmNotes', '"rumours"', ...TRUTHS].filter((t) => text.includes(t))];
};

describe('the maker\'s choices on the rumours, on every road', () => {
  it('nothing opened: no road serves the store, a truth, or a rumour the maker did not open; the maker\'s own read keeps it all', async () => {
    const owner = edited();
    const { slug, rows } = await roads(owner, liftOf([]));
    for (const [road, row] of Object.entries(rows)) {
      expect(leaksOf(row), `${road}: nothing of the store`).toEqual([]);
      const text = JSON.stringify(row);
      expect(text.includes(EDITED) || text.includes(ADDED), `${road}: no rumour not opened`).toBe(false);
    }
    // THE MAKER'S OWN READ (a fresh read on another device reads the row as stored): the stored row holds the whole store; no
    // write of the chain took it out
    const mine = (await served.q('select data from public.settlements where public_slug = $1', [slug]))[0]?.data;
    // THE MAKER'S SIGNATURE (2026-12-26): which texts the maker typed is kept beside them, for the maker alone
    expect(mine?.dmNotes?.rumours?.edits?.[madeId]).toEqual({ words: EDITED, truth: TRUTHS[0], typed: ['words', 'truth'] });
    expect(mine?.dmNotes?.rumours?.added).toEqual([{ id: OWN, words: ADDED, truth: TRUTHS[1], place: house, typed: ['words', 'truth'] }]);
  }, 300_000);

  it('opened: an edited rumour and an added one are served at the one site as their telling and where they are heard, never their truth', async () => {
    const owner = edited();
    expect(rumorLiftable(owner, OWN)).toBe(true);
    const want = townRumorWordsOf(owner).filter((w) => [madeId, OWN].includes(w.id)).map((w) => ({ telling: w.telling, heard: w.heard }));
    expect(want.map((w) => w.telling)).toEqual([EDITED, ADDED]);
    const { rows, pages } = await roads(owner, liftOf([madeId, OWN]));
    for (const [road, row] of Object.entries(rows)) expect(leaksOf(row), `${road}: nothing of the store`).toEqual([]);
    for (const [road, page] of Object.entries(pages)) {
      const site = /** @type {any} */ (publicProseOf(page.settlement, SITE));
      expect(site, `${road} page: the opened rumours, whole, at the one site`).toEqual(want);
    }
  }, 300_000);

  it('removed: an added rumour taken out of the store and its showing leaves nothing on any road', async () => {
    const owner = edited({ added: false });
    const { rows } = await roads(owner, liftOf([madeId]));
    for (const [road, row] of Object.entries(rows)) {
      const text = JSON.stringify(row);
      expect(text.includes(ADDED) || text.includes(OWN) || text.includes(TRUTHS[1]), `${road}: nothing of the removed rumour`).toBe(false);
    }
  }, 300_000);

  // READER 4's cases (the chair's order of 23:3x UTC on 2026-12-21): an added rumour the maker opened is served nowhere where it names
  // one who may not be named, is heard at a house the page withholds, or names one who does not stand on the share's page
  /** An added rumour stored through the one door on a record, opened, on every road. @param {any} base @param {any} a */
  async function openedAdded(base, a) {
    const out = /** @type {any} */ (applyTownChange({ id: 'r', settlement: clone(base) }, { kind: 'edit-rumours', rumours: { added: [{ id: OWN, truth: TRUTHS[1], ...a }] } }));
    expect(out.ok, JSON.stringify(out)).toBe(true);
    const owner = out.town.settlement;
    const telling = String(townRumorWordsOf(owner).find((w) => w.id === OWN)?.telling || '');
    expect(telling, 'the maker\'s own page tells it').not.toBe('');
    const { rows, pages } = await roads(owner, liftOf([OWN]));
    return { owner, rows, pages, on: Object.entries(rows).filter(([, row]) => JSON.stringify(row).includes(JSON.stringify(telling).slice(1, -1))).map(([road]) => road) };
  }

  it('opened, an added rumour naming a person who may not be named is served nowhere, in a line of the pool and in the maker\'s words', async () => {
    const may = deadWrongDrawOf(town);
    const barred = [...rumorFactsOf(town).people.keys()].find((id) => !may.includes(id));
    expect(barred).toBeTruthy();
    for (const a of [{ pool: 'tell.cold-tie', line: 0, people: { person: may[0], other: barred } }, { words: ADDED, people: { person: barred } }]) {
      const { on, rows } = await openedAdded(town, a);
      expect(on, 'served nowhere').toEqual([]);
      for (const [road, row] of Object.entries(rows)) expect(leaksOf(row), road).toEqual([]);
    }
    // THE CASE CAN FAIL: the same words with one who may be named are served at the site
    expect((await openedAdded(town, { words: ADDED, people: { person: may[0] } })).on).toContain('gallery.rest');
  }, 600_000);

  it('opened, an added rumour heard at a house the page withholds is served nowhere', async () => {
    const city = clone(generateSettlementPipeline(birthConfig({ settType: 'city', culture: 'germanic' }), null, { seed: 'rr-germanic-city-2', customContent: {} }));
    const page = new Set((/** @type {any} */ (toPublicSafe(city, {})).institutions || []).map((/** @type {any} */ i) => i.name));
    const crime = liveInstitutions(city).map((/** @type {any} */ i) => String(i.name)).find((n) => /black market/i.test(n));
    const plain = [...page].find((n) => /fish market/i.test(String(n)));
    expect([!!crime, !!plain]).toEqual([true, true]);
    expect((await openedAdded(city, { words: ADDED, place: crime })).on, 'served nowhere').toEqual([]);
    expect((await openedAdded(city, { words: ADDED, place: plain })).on, 'the same words at a house of the page are served').toContain('gallery.rest');
  }, 600_000);

  it('opened, a rumour naming one who does not stand on the share\'s page is served nowhere, in the maker\'s words too (a made-up record)', async () => {
    const may = deadWrongDrawOf(town);
    const made = clone(town);
    // the page holds this person under another key than the rumour's: not on the page, by the rumour's key
    const who = made.npcs.find((/** @type {any} */ n) => n.id === may[0]);
    who.id = `${who.id} `;
    expect(deadWrongDrawOf(made)).toContain(may[0]);
    for (const a of [{ words: ADDED, people: { person: may[0] } }, { pool: 'tell.cold-tie', line: 0, people: { person: may[1], other: may[0] } }]) {
      const { on, owner } = await openedAdded(made, a);
      expect(rumorLiftable(owner, OWN), 'the lift itself admits it').toBe(true);
      expect(rumourNamesOf(owner, OWN)?.people).toContain(may[0]);
      expect(on, 'served nowhere').toEqual([]);
    }
    // an edited rumour in the maker's words, the same
    const out = /** @type {any} */ (applyTownChange({ id: 'r', settlement: clone(made) }, { kind: 'edit-rumours', rumours: { edits: { [madeId]: { words: EDITED, people: { person: may[0] } } } } }));
    expect(out.ok, JSON.stringify(out)).toBe(true);
    const { rows } = await roads(out.town.settlement, liftOf([madeId]));
    for (const [road, row] of Object.entries(rows)) expect(JSON.stringify(row).includes(EDITED), road).toBe(false);
  }, 600_000);

  it('a removed rumour whose showing was left behind: nothing of it is served on any road, the rest as it was', async () => {
    const owner = edited({ added: false });
    const { rows, pages } = await roads(owner, liftOf([madeId, OWN]));
    for (const [road, row] of Object.entries(rows)) {
      const text = JSON.stringify(row);
      expect(text.includes(ADDED) || text.includes(TRUTHS[1]), `${road}: nothing of the removed rumour`).toBe(false);
      expect(leaksOf(row), road).toEqual([]);
    }
    for (const [road, page] of Object.entries(pages)) {
      expect((/** @type {any} */ (publicProseOf(page.settlement, SITE)) || []).map((/** @type {any} */ x) => x.telling), `${road} page`).toEqual([EDITED]);
    }
  }, 300_000);

  it('each road\'s check can fail: under the plant made for it, it is caught', async () => {
    // THE STORE ON A TOP-LEVEL KEY: the roads that serve the record whole (the Gallery with the Reveal on, the client's full mode,
    // the DM export); the other roads cut the record to their own list and are shown able to fail by the plant below
    const planted = { ...edited(), rumourStore: clone(edited().dmNotes) };
    const whole = await roads(planted, liftOf([]));
    for (const road of ['gallery.reveal', 'client.full', 'export.dm']) expect(leaksOf(whole.rows[road]), `${road}: the plant is caught`).not.toEqual([]);
    // A TRUTH COPIED INTO THE STAMP: every road that serves the stamp
    const stamped = await roads(edited(), liftOf([madeId]), { plantStamp: true });
    for (const road of ['gallery.rest', 'member.rest', 'link.rest', 'import.rest', 'client.public', 'export.player']) {
      expect(leaksOf(stamped.rows[road]), `${road}: the plant is caught`).not.toEqual([]);
    }
  }, 300_000);
});
