/** @vitest-environment jsdom */
/**
 * tests/security/servedPageDoorReads.pglite.test.jsx : THE PAGE'S DOOR, READ BY READ (migration 226).
 *
 * WHAT IS GUARANTEED:
 *   D1  the players' read takes no exemption of the listed read: with the copy's secrets switch on, and on a copy from
 *       before 225 that holds an entry's reveal, a person whose house an eye takes is sent no standing in the powers.
 *   D2  a person on a power's roster is cut as a person of the town is, on the listed read, the players' read and a
 *       shared map's member.
 *   D3  the import read serves what it served: the figures a row is born with still travel there.
 *   D4  a shared map's member is sent no stamped prose of a grouping held back to start with, whether or not its own
 *       copy was pressed under the new rules.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const person = (id, name) => ({
  id, name, role: 'Factor', category: 'economy', personality: 'wry',
  institution: { kind: 'house', key: 'Salt Exchange', title: 'Factor', family: 'Salt Exchange', veiled: false },
  memberships: [{ power: 'Town Council', rank: 1, share: 1, veiled: false }],
});
const TOWN = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [{ faction: 'Town Council', category: 'civic', power: 100, rawPower: 40, isGoverning: true, members: [person('npc_9', 'Ila Roster')] }] },
  institutions: [{ name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.' }],
  npcs: [person('npc_1', 'Mara Quell'), person('npc_2', 'Tob Lark')],
  economicState: { incomeSources: [{ source: 'Salt', percentage: 100, weight: 3 }] },
  publicProse: { v: '1', blocks: { 'defense:criminal': { capture: 'The watch looks away.' }, 'power:desk': { captureReading: 'The council is bought.', seatReading: 'The council sits.' } } },
});
const TIES_CLOSED = [{ address: 'class:npc:ties', hidden: true }];
const READER = '00000000-0000-0000-0000-0000000226b1';
const standing = (people) => (people || []).filter((n) => n && n.memberships != null).map((n) => n.name);
const roster = (rec) => (rec?.powerStructure?.factions || []).flatMap((f) => f.members || []);

let served;
beforeAll(async () => {
  served = await servedRoads((await chainDb()).db);
  await served.q('insert into auth.users(id) values ($1) on conflict do nothing', [READER]);
  await served.q('insert into public.profiles(id) values ($1) on conflict do nothing', [READER]);
  await served.q("update public.profiles set tier = 'premium' where id = $1", [READER]);
}, PGLITE_BOOT_TIMEOUT_MS);

const onLink = (slug) => served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
const listed = (slug) => served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
const member = async (slug) => ((await served.anon(async () => (await served.q('select public.get_gallery_map($1) as out', [`${slug}-map`]))[0].out))?.members || []).find((m) => m.public_slug === slug);
const hide = (slug, overrides) => served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);

describe('226: the page\'s door, read by read', () => {
  it('D1: the players\' read, the copy\'s secrets switch on: a person whose house an eye takes is sent no standing', async () => {
    const slug = (await served.roads(TOWN())).gallery.public_slug;
    await served.q('update public.settlements set gallery_share_dm = true where public_slug = $1', [slug]);
    await served.press(slug);
    expect(standing((await onLink(slug)).dossier.npcs), 'before the hide, the people stand in a power').toEqual(['Mara Quell', 'Tob Lark']);
    await hide(slug, writeShareVeil({}, TIES_CLOSED));
    const link = (await onLink(slug)).dossier;
    expect(link.npcs.filter((n) => n.institution != null), 'the eye takes the house').toEqual([]);
    expect(standing(link.npcs)).toEqual([]);
  });

  it('D1: the players\' read, a copy from before 225 that holds an entry\'s reveal: the same', async () => {
    const slug = (await served.roads(TOWN())).gallery.public_slug;
    const key = galleryMemberKey(TOWN().npcs[0]);
    await hide(slug, { [key]: { revealDm: true }, $veil: { v: 1, deltas: [] } });
    await served.press(slug);
    await served.q(`update public.settlements set shared_copy = shared_copy || '{"before_225": true}'::jsonb where public_slug = $1`, [slug]);
    await hide(slug, { [key]: { revealDm: true }, $veil: { v: 1, deltas: TIES_CLOSED } });
    const link = (await onLink(slug)).dossier;
    expect(link.npcs.filter((n) => n.institution != null), 'the eye takes the house').toEqual([]);
    expect(standing(link.npcs)).toEqual([]);
  });

  it('D2: a person on a power\'s roster whose house an eye takes is sent no standing, on each read', async () => {
    const slug = (await served.roads(TOWN())).gallery.public_slug;
    expect(standing(roster((await listed(slug)).data)), 'before the hide, the roster\'s person stands in a power').toEqual(['Ila Roster']);
    await hide(slug, writeShareVeil({}, TIES_CLOSED));
    for (const [road, rec] of [['listed', (await listed(slug)).data], ['players', (await onLink(slug)).dossier], ['member', (await member(slug)).settlement]]) {
      expect(roster(rec).map((n) => n.name), `${road}: the roster's person is sent`).toEqual(['Ila Roster']);
      expect(roster(rec).filter((n) => n.institution != null), `${road}: the eye takes the house`).toEqual([]);
      expect(standing(roster(rec)), road).toEqual([]);
    }
  });

  it('D4: a shared map\'s member whose own copy was not pressed under the new rules: no stamped prose of a grouping held back to start with', async () => {
    const slug = (await served.roads(TOWN())).gallery.public_slug;
    await served.q(`update public.settlements set shared_copy = (shared_copy - 'pressed') || '{"before_225": true}'::jsonb where public_slug = $1`, [slug]);
    const blocks = (await member(slug)).settlement.publicProse?.blocks;
    expect(blocks?.['power:desk']?.seatReading, 'the member is served stamped prose').toBe('The council sits.');
    expect('defense:criminal' in blocks).toBe(false);
    expect('captureReading' in blocks['power:desk']).toBe(false);
  });

  it('D3: the import read serves the figures a row is born with; the listed read does not', async () => {
    const slug = (await served.roads(TOWN())).gallery.public_slug;
    await served.q('update public.settlements set gallery_importable = true where public_slug = $1', [slug]);
    await served.db.exec('set role authenticated'); await served.db.exec(`set test.uid = '${READER}'`);
    let imported;
    try { imported = (await served.q('select * from public.import_gallery_dossier($1)', [slug]))[0]; } finally { await served.db.exec('reset role'); await served.db.exec("set test.uid = ''"); }
    expect(imported.data.powerStructure.factions[0].rawPower).toBe(40);
    expect(imported.data.economicState.incomeSources[0].weight).toBe(3);
    const page = (await listed(slug)).data;
    expect('rawPower' in page.powerStructure.factions[0]).toBe(false);
    expect('weight' in page.economicState.incomeSources[0]).toBe(false);
  });
});
