/**
 * tests/security/cardEyeBeforePress.pglite.test.jsx : A CARD'S EYE CLOSED AFTER A RENAME IS SAVED AND BEFORE THE NEXT PRESS HOLDS ON
 * THE SHARED PAGE (the chain's second file after 226; the rename's label S8).
 *
 * WHAT IS GUARANTEED, on the Gallery and on the players' link: the shared page serves the copy the last press took; a card's eye
 * the maker closes at the address the card has in the saved town withholds that card from the copy too, though the press that
 * would carry the rename has not come.
 *
 * The towns are written to the LOCAL PGlite chain, pressed, saved again with a rename, and read as anon.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';
import { CARD_KINDS, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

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

/** A row pressed with the old name, then saved with the new one (no press since), with these eyes. */
async function savedNotPressed(eyesOf) {
  const r = await served.roads(TOWN(OLD), []);
  const slug = r.gallery.public_slug;
  const saved = TOWN(NEW);
  await served.q('update public.settlements set data = $2::jsonb where public_slug = $1', [slug, JSON.stringify(saved)]);
  await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(writeShareVeil({}, eyesOf(saved)))]);
  return slug;
}

const EYES = {
  'the quarrel\'s card': { eyes: (t) => [{ address: `card:conflict:${CARD_KINDS.conflict.idOf(t.conflicts[0])}`, hidden: true }], lines: [QUARREL, ISSUE] },
  'the renamed power\'s card': { eyes: (t) => [{ address: `card:faction:${CARD_KINDS.faction.idOf(t.powerStructure.factions[1])}`, hidden: true }], lines: [GUILD] },
};

describe('a card\'s eye closed between a rename\'s save and the next press holds on the shared page', () => {
  for (const [eye, { eyes, lines }] of Object.entries(EYES)) {
    it(`${eye}: served before its eye is closed, and not served once it is, the press not yet come`, async () => {
      const open = await read(await savedNotPressed(() => []));
      const shut = await read(await savedNotPressed(eyes));
      for (const text of lines) for (const r of [0, 1]) expectPresentThenAbsent(open[r], shut[r], text, `${eye}, road ${r ? 'link' : 'gallery'}`);
      for (const r of [0, 1]) expect(open[r], `${eye}: the copy served is the one the last press took`).toContain(OLD);
    }, PGLITE_BOOT_TIMEOUT_MS);
  }
});

// What is proven here stands beneath the last cut, and is read there (tests/helpers/beneathGmOnly.js says why).
import { vi } from 'vitest';
import { proveBeneath } from '../helpers/beneathGmOnly.js';
proveBeneath();
vi.mock('../../src/domain/display/gmOnly.js', async (original) => (await import('../helpers/beneathGmOnly.js')).beneath(original));
