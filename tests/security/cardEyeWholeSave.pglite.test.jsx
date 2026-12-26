/**
 * tests/security/cardEyeWholeSave.pglite.test.jsx : S8b, A CARD'S EYE CLOSED AFTER A RENAME IS SAVED AND BEFORE THE NEXT PRESS HOLDS
 * ON THE SHARED PAGE WHATEVER ELSE THE SAME SAVE CHANGES AMONG THE TOWN'S POWERS (the chain's second file, 227; the second
 * reader's finding on S8).
 *
 * WHAT IS GUARANTEED, on the Gallery and on the players' link: a card's eye the maker closes in the saved town withholds that
 * card from the copy the last press took, whatever else the same save changed among cards of its kind; where a read cannot tell
 * which card of the copy it is, it withholds every card of that kind on that read (it fails closed). The rename alone, as
 * cardEyeBeforePress.pglite.test.jsx holds it, is unchanged.
 *
 * The towns are written to the LOCAL PGlite chain, pressed, saved again, and read as anon.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';
import { CARD_KINDS, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { expectPresentThenAbsent, expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const QUARREL = 'A quarrel over the hemp quay tolls.';
const ISSUE = 'the tolls of the hemp quay';
const GUILD = 'They coil hemp by the quay at dawn.';

const TOWN = (guild) => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
    { faction: guild, category: 'economic', power: 40, desc: GUILD, goals: ['trade'] },
  ] },
  conflicts: [{ parties: [guild, 'Town Council'], issue: ISSUE, stakes: 'the quay', description: QUARREL }],
  institutions: [{ name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.' }],
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry', goal: 'keep the peace' }],
});
const OLD = 'Rope Guild';
const NEW = 'Hemp Guild';

let served;
beforeAll(async () => {
  const { db } = await chainDb();
  served = await servedRoads(db);
  await loadGenerationLawPayloads();
}, PGLITE_BOOT_TIMEOUT_MS * 2);

/** [the Gallery's served record, the players' link's served record], as anon. */
async function read(slug) {
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const link = await served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
  if (!gallery || !link) throw new Error('a road served no row');
  return [JSON.stringify(gallery.data), JSON.stringify(link.dossier)];
}

const WARDENS = { faction: 'Salt Wardens', category: 'civic', power: 10, desc: 'They count the barrels.', goals: ['order'] };
const ADDED = (t) => ({ ...t, powerStructure: { factions: [...t.powerStructure.factions, WARDENS] } });
const SWAPPED = (t) => ({ ...t, powerStructure: { factions: [t.powerStructure.factions[1], WARDENS] } });
async function savedNotPressedWith(change, eyesOf) {
  const r = await served.roads(TOWN(OLD), []);
  const slug = r.gallery.public_slug;
  const saved = change(TOWN(NEW));
  await served.q('update public.settlements set data = $2::jsonb where public_slug = $1', [slug, JSON.stringify(saved)]);
  await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(writeShareVeil({}, eyesOf(saved)))]);
  return slug;
}
const eyeGuild = (t) => [{ address: `card:faction:${CARD_KINDS.faction.idOf(t.powerStructure.factions.find((f) => f.faction === NEW))}`, hidden: true }];

describe('S8b: a card\'s eye closed between a save and the next press holds whatever else the save changes', () => {
  it('control: the rename alone, eye closed: the card withheld on both roads, the copy the last press took', async () => {
    const shut = await read(await savedNotPressedWith((t) => t, eyeGuild));
    expect([shut[0].includes(GUILD), shut[1].includes(GUILD), shut[0].includes(OLD)]).toEqual([false, false, true]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  for (const [shape, change] of [['S8b shape A', ADDED], ['S8b shape B', SWAPPED]]) {
    it(`${shape}: the card served before its eye is closed, and withheld on both roads once it is, the press not yet come`, async () => {
      const open = await read(await savedNotPressedWith(change, () => []));
      const shut = await read(await savedNotPressedWith(change, eyeGuild));
      for (const r of [0, 1]) expectPresentThenAbsent(open[r], shut[r], GUILD, `${shape}, road ${r ? 'link' : 'gallery'}`);
      for (const r of [0, 1]) expect(shut[r], `${shape}: the copy served is the one the last press took`).toContain(OLD);
    }, PGLITE_BOOT_TIMEOUT_MS);
  }
  it('S8b with a stored key: the copy\'s card of the same stored id alone is withheld on both roads', async () => {
    const keyed = (t) => ({ ...t, powerStructure: { factions: t.powerStructure.factions.map((f, i) => ({ ...f, id: `power_${i}` })) } });
    const r = await served.roads(keyed(TOWN(OLD)), []);
    const slug = r.gallery.public_slug;
    const saved = ADDED(keyed(TOWN(NEW)));
    await served.q('update public.settlements set data = $2::jsonb, gallery_member_overrides = $3::jsonb where public_slug = $1',
      [slug, JSON.stringify(saved), JSON.stringify(writeShareVeil({}, eyeGuild(saved)))]);
    const shut = await read(slug);
    for (const rd of [0, 1]) {
      expectAbsentWithAnchor(shut[rd], GUILD, COUNCIL, `stored key, road ${rd ? 'link' : 'gallery'}: the closed card`);
      expect(shut[rd], `stored key, road ${rd ? 'link' : 'gallery'}: an open card of the kind stays`).toContain('The council meets weekly.');
    }
  }, PGLITE_BOOT_TIMEOUT_MS);
});

const COUNCIL = 'The council meets weekly.';
const THESIS = 'Saltford trades in salt and rope.';
const KEYED = (t) => ({ ...t, powerStructure: { factions: t.powerStructure.factions.map((f, i) => ({ ...f, id: `power_${i}` })) } });
/** A row pressed, then saved as `saved` with `eyesOf(saved)` and no press since; its two roads read. */
async function pressedThenSaved(pressed, change, eyesOf) {
  const r = await served.roads(pressed, []);
  const slug = r.gallery.public_slug;
  const saved = change(clone(pressed));
  await served.q('update public.settlements set data = $2::jsonb, gallery_member_overrides = $3::jsonb where public_slug = $1',
    [slug, JSON.stringify(saved), JSON.stringify(writeShareVeil({}, eyesOf(saved)))]);
  return read(slug);
}
const clone = (x) => JSON.parse(JSON.stringify(x));
// the save swaps the two powers' names; each card keeps its stored id (where it has one) and its own words
const SWAP = (t) => { const [council, guild] = t.powerStructure.factions; return { ...t, powerStructure: { factions: [{ ...council, faction: OLD }, { ...guild, faction: 'Town Council' }] } }; };
const eyeSecond = (t) => [{ address: `card:faction:${CARD_KINDS.faction.idOf(t.powerStructure.factions[1])}`, hidden: true }];

describe('S8b-1: a closed card found by its stored key first; with none, by its own id only where its kind is unchanged', () => {
  for (const [label, keyed] of [['with stored keys', KEYED], ['WITHOUT stored keys', (t) => t]]) {
    it(`two powers swap names in one save, ${label}: the closed card withheld on both roads`, async () => {
      const shut = await pressedThenSaved(keyed(TOWN(OLD)), SWAP, eyeSecond);
      for (const r of [0, 1]) {
        expect(shut[r], `${label}, road ${r ? 'link' : 'gallery'}: the town is served`).toContain(THESIS);
        expectAbsentWithAnchor(shut[r], GUILD, THESIS, `${label}, road ${r ? 'link' : 'gallery'}: the closed card`);
      }
    }, PGLITE_BOOT_TIMEOUT_MS);
  }
  it('an open card of the kind has its words edited, no rename: the kind withheld until the next press (the ruled cost)', async () => {
    const edit = (t) => ({ ...t, powerStructure: { factions: [{ ...t.powerStructure.factions[0], desc: 'The council meets daily.' }, t.powerStructure.factions[1]] } });
    const shut = await pressedThenSaved(TOWN(OLD), edit, eyeSecond);
    for (const r of [0, 1]) {
      expect(shut[r], `road ${r ? 'link' : 'gallery'}: the town is served`).toContain(THESIS);
      for (const line of [GUILD, COUNCIL]) expectAbsentWithAnchor(shut[r], line, THESIS, `road ${r ? 'link' : 'gallery'}: ${line}`);
    }
  }, PGLITE_BOOT_TIMEOUT_MS);
});

// What is proven here stands beneath the last cut, and is read there (tests/helpers/beneathGmOnly.js says why).
import { vi } from 'vitest';
import { proveBeneath } from '../helpers/beneathGmOnly.js';
proveBeneath();
vi.mock('../../src/domain/display/gmOnly.js', async (original) => (await import('../helpers/beneathGmOnly.js')).beneath(original));
