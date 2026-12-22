/**
 * tests/ui/renameCarryServed.pglite.test.jsx: A QUARREL'S CARD HIDE HOLDS THROUGH A RENAME OF ONE OF ITS PARTIES, on the two
 * public roads of the migration chain, after the maker's press (RENAME 1, label S4).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from '../security/migrationChainPglite.js';
import { servedRoads } from '../security/servedRecordPglite.js';
import { CARD_KINDS, writeShareVeil, readShareVeil } from '../../src/domain/display/galleryVeil.js';
import { renameSaveCheck } from '../../src/components/townPages/renameHides.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const QUARREL = 'A quarrel over the hemp quay tolls.';
const ISSUE = 'the tolls of the hemp quay';

const TOWN = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
    { faction: 'Thornwood Compact', category: 'criminal', power: 20, hidden: true, desc: 'It keeps its counsel.', goals: ['reach'] },
    { faction: 'Rope Guild', category: 'economic', power: 20, desc: 'They coil hemp by the quay at dawn.', goals: ['trade'] },
  ] },
  conflicts: [{ parties: ['Rope Guild', 'Town Council'], issue: ISSUE, stakes: 'the quay', description: QUARREL }],
  institutions: [{ name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.' }],
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry', goal: 'keep the peace' }],
});
function step(town, renames) {
  const r = applyTownChange({ id: 's', name: town.name, settlement: town }, { kind: 'rename-powers', renames });
  if (!r.ok) throw new Error(`the door refused: ${r.code}`);
  return { change: { kind: 'rename-powers', renames }, town: { settlement: r.town.settlement } };
}

let served;
beforeAll(async () => {
  const { db } = await chainDb();
  served = await servedRoads(db);
  await loadGenerationLawPayloads();
}, PGLITE_BOOT_TIMEOUT_MS * 2);

/** The row with these writings, pressed, read as anon on the gallery road and on the players' link. */
async function serve(rec, overrides) {
  const r = await served.roads(rec, []);
  const slug = r.gallery.public_slug;
  await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
  await served.press(slug);
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const link = await served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
  if (!gallery || !link) throw new Error('a road served no row');
  return [JSON.stringify(gallery), JSON.stringify(link)];
}
const eyeOf = (town) => `card:conflict:${CARD_KINDS.conflict.idOf(town.conflicts[0])}`;

describe('a quarrel\'s card hide holds through a rename of one of its parties', () => {
  it('ANCHOR: before the rename the quarrel is served with no eye, and withheld by its card eye', async () => {
    const town = TOWN();
    const open = await serve(town, writeShareVeil(null, []));
    const shut = await serve(town, writeShareVeil(null, [{ address: eyeOf(town), hidden: true }]));
    for (const text of [QUARREL, ISSUE]) for (const r of [0, 1]) expectPresentThenAbsent(open[r], shut[r], text, `road ${r}`);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('after the rename is saved and the page pressed, the quarrel is still withheld on both roads', async () => {
    const town = TOWN();
    const ov = writeShareVeil(null, [{ address: eyeOf(town), hidden: true }]);
    const steps = [step(town, [['Rope Guild', 'Thornwood Compact Loyalists']])];
    const check = renameSaveCheck(ov, town, steps);
    expect(check.refuse).toBe(null);
    const after = steps[0].town.settlement;
    const carried = writeShareVeil(ov, [...readShareVeil(ov).deltas, ...check.close.map((address) => ({ address, hidden: true }))]);
    const open = await serve(after, writeShareVeil(null, []));
    const pages = await serve(after, carried);
    for (const text of [QUARREL, ISSUE]) for (const r of [0, 1]) expectPresentThenAbsent(open[r], pages[r], text, `road ${r}`);
  }, PGLITE_BOOT_TIMEOUT_MS);
});
