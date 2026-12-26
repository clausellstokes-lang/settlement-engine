/**
 * tests/security/cardEyeEveryDrawnId.pglite.test.jsx : A CARD'S EYE, CLOSED AT THE CARD'S OWN ID, HOLDS UNDER EVERY ID THE
 * READERS' PAGE DRAWS THE CARD BY (the chain's second file after 226; the rename's label S4, its second part, the database's half).
 *
 * WHAT IS GUARANTEED, on the Gallery and on the players' link, with no rename at all: a quarrel whose card eye the maker closed
 * at the card's own id is not served, nor any line of it, whatever id the readers' page draws that card by.
 *
 * The towns are written to the LOCAL PGlite chain, pressed, and read as anon.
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
const STAKES = 'the quay and its cranes';

const TOWN = (party) => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
    { faction: 'Thornwood Compact', category: 'criminal', power: 20, hidden: true, desc: 'It keeps its counsel.', goals: ['reach'] },
    { faction: party, category: 'economic', power: 20, desc: 'They coil hemp by the quay at dawn.', goals: ['trade'] },
  ] },
  conflicts: [{ parties: [party, 'Town Council'], issue: ISSUE, stakes: STAKES, description: QUARREL }],
  institutions: [{ name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.' }],
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry', goal: 'keep the peace' }],
});

let served;
beforeAll(async () => {
  const { db } = await chainDb();
  served = await servedRoads(db);
  await loadGenerationLawPayloads();
}, PGLITE_BOOT_TIMEOUT_MS * 2);

/** The row with these writings, pressed, read as anon: [the Gallery's served record, the players' link's served record]. */
async function serve(rec, overrides) {
  const r = await served.roads(rec, []);
  const slug = r.gallery.public_slug;
  await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
  await served.press(slug);
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const link = await served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
  if (!gallery || !link) throw new Error('a road served no row');
  return [JSON.stringify(gallery.data), JSON.stringify(link.dossier)];
}
const eyeAtOwnId = (town) => `card:conflict:${CARD_KINDS.conflict.idOf(town.conflicts[0])}`;

describe('a card\'s eye closed at its own id holds under every id the page draws the card by', () => {
  for (const party of ['Rope Guild', 'Thornwood Compact Loyalists']) {
    it(`the quarrel of "${party}" and the council: served with no eye, and no line of it served with its eye closed`, async () => {
      const town = TOWN(party);
      const open = await serve(town, writeShareVeil(null, []));
      const shut = await serve(town, writeShareVeil(null, [{ address: eyeAtOwnId(town), hidden: true }]));
      for (const text of [QUARREL, ISSUE, STAKES]) for (const r of [0, 1]) expectPresentThenAbsent(open[r], shut[r], text, `${party}, road ${r ? 'link' : 'gallery'}`);
      for (const r of [0, 1]) expect(JSON.parse(shut[r]).conflicts ?? [], `${party}, road ${r ? 'link' : 'gallery'}: no quarrel card is served`).toEqual([]);
    }, PGLITE_BOOT_TIMEOUT_MS);
  }
});

// What is proven here stands beneath the last cut, and is read there (tests/helpers/beneathGmOnly.js says why).
import { vi } from 'vitest';
import { proveBeneath } from '../helpers/beneathGmOnly.js';
proveBeneath();
vi.mock('../../src/domain/display/gmOnly.js', async (original) => (await import('../helpers/beneathGmOnly.js')).beneath(original));
