/**
 * tests/ui/renameHidesServed.pglite.test.jsx: A CARD'S HIDE FOLLOWS THE CARD THROUGH EVERY RENAME, UNDER EVERY NAME THE CARD IS SHOWN BY
 * (TOWN SECOND 7, unit 7 (b); the chair's ruling of 22:40 UTC). The check of a Save that renames (`townPages/renameHides.js ::
 * renameSaveCheck`) against eyes the Sharing form's curate screen writes, read on the two public roads of the migration chain: where
 * the check refuses, the row stays as it stood; where it carries, the carried hides hold.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from '../security/migrationChainPglite.js';
import { servedRoads } from '../security/servedRecordPglite.js';
import { galleryPayloadFor, curateModelFor, writeShareVeil, readShareVeil } from '../../src/domain/display/galleryVeil.js';
import { renameSaveCheck } from '../../src/components/townPages/renameHides.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const clone = (x) => JSON.parse(JSON.stringify(x));
const DESC = 'They coil hemp by the quay at dawn.';
const QUARREL = 'A quarrel over the hemp quay tolls.';

/** Saltford: its council rules, a criminal power it hides, and the Rope Guild with a quarrel. */
const TOWN = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
    { faction: 'Thornwood Compact', category: 'criminal', power: 20, hidden: true, desc: 'It keeps its counsel.', goals: ['reach'] },
    { faction: 'Rope Guild', category: 'economic', power: 20, desc: DESC, goals: ['trade'] },
  ] },
  conflicts: [{ parties: ['Rope Guild', 'Town Council'], issue: 'the tolls', stakes: 'the quay', description: QUARREL }],
  institutions: [{ name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.' }],
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry', goal: 'keep the peace' }],
});
/** One rename through the one door: the step as the working copy holds it. */
function step(town, renames) {
  const r = applyTownChange({ id: 's', name: town.name, settlement: town }, { kind: 'rename-powers', renames });
  if (!r.ok) throw new Error(`the door refused: ${r.code}`);
  return { change: { kind: 'rename-powers', renames }, town: { settlement: r.town.settlement } };
}

let served;
/** @type {any} */ let LOYAL; // the town with the Rope Guild renamed "Thornwood Compact Loyalists" through the door
/** @type {string[]} */ let FIELD_EYES; // the curate screen's description eyes of that power's card and its quarrel's card
/** @type {string} */ let CARD_EYE; // the card address the curate screen draws that power under
beforeAll(async () => {
  const { db } = await chainDb();
  served = await servedRoads(db);
  await loadGenerationLawPayloads();
  LOYAL = step(TOWN(), [['Rope Guild', 'Thornwood Compact Loyalists']]).town.settlement;
  const model = curateModelFor(galleryPayloadFor(LOYAL, { shareDm: false }), []);
  const cards = model.sections.flatMap((s) => s.cards);
  const power = cards.find((c) => c.kind === 'faction' && /loyalists/i.test(String(c.name)));
  const quarrel = cards.find((c) => c.kind === 'conflict' && c.eyes.some((e) => e.field === 'description'));
  FIELD_EYES = [power, quarrel].map((c) => c.eyes.find((e) => e.field === 'description').address);
  CARD_EYE = `card:faction:${power.id}`;
}, PGLITE_BOOT_TIMEOUT_MS * 2);

/** The row written as the Save would leave it, read as anon on the gallery road and on the players' link. */
async function serve(rec, overrides) {
  const r = await served.roads(rec, []);
  const slug = r.gallery.public_slug;
  await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const link = await served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
  if (!gallery || !link) throw new Error('a road served no row');
  return [JSON.stringify(gallery), JSON.stringify(link)];
}
/** The row as a Save leaves it: as it stood where the check refuses; renamed, with the carried hides closed, where it does not. */
function saved(before, steps, overrides) {
  const check = renameSaveCheck(overrides, before, steps);
  if (check.refuse !== null) return { refused: true, rec: before, overrides };
  const deltas = [...readShareVeil(overrides).deltas, ...check.close.map((address) => ({ address, hidden: true }))];
  return { refused: false, rec: steps[steps.length - 1].town.settlement, overrides: writeShareVeil(overrides, deltas) };
}

describe('a card\'s hide follows the card through every rename, under every name the card is shown by', () => {
  it('ANCHOR: the two descriptions are served with no eye, and hidden by the curate screen\'s eyes', async () => {
    const open = await serve(LOYAL, writeShareVeil(null, []));
    const shut = await serve(LOYAL, writeShareVeil(null, FIELD_EYES.map((address) => ({ address, hidden: true }))));
    for (const text of [DESC, QUARREL]) for (const r of [0, 1]) expectPresentThenAbsent(open[r], shut[r], text, `road ${r}`);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('P3: the public power renamed clear of the hidden name refuses, and nothing is served', async () => {
    const ov = writeShareVeil(null, FIELD_EYES.map((address) => ({ address, hidden: true })));
    const s = saved(LOYAL, [step(LOYAL, [['Thornwood Compact Loyalists', 'Qx Wardens']])], ov);
    expect(s.refused).toBe(true);
    const open = await serve(s.rec, writeShareVeil(null, []));
    const pages = await serve(s.rec, s.overrides);
    for (const text of [DESC, QUARREL]) for (const r of [0, 1]) expectPresentThenAbsent(open[r], pages[r], text, `P3, road ${r}`);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('P4: the hidden power renamed to a longer piece of the public power\'s name refuses, and nothing is served', async () => {
    const ov = writeShareVeil(null, FIELD_EYES.map((address) => ({ address, hidden: true })));
    const s = saved(LOYAL, [step(LOYAL, [['Thornwood Compact', 'Thornwood Compact Loyal']])], ov);
    expect(s.refused).toBe(true);
    const open = await serve(s.rec, writeShareVeil(null, []));
    const pages = await serve(s.rec, s.overrides);
    for (const text of [DESC, QUARREL]) for (const r of [0, 1]) expectPresentThenAbsent(open[r], pages[r], text, `P4, road ${r}`);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('a card hide written at the id the card is drawn under is carried, and holds on both roads', async () => {
    const ov = writeShareVeil(null, [{ address: CARD_EYE, hidden: true }]);
    const steps = [step(LOYAL, [['Thornwood Compact Loyalists', 'Qx Wardens']])];
    const s = saved(LOYAL, steps, ov);
    expect(s.refused).toBe(false);
    const open = await serve(s.rec, writeShareVeil(null, []));
    const pages = await serve(s.rec, s.overrides);
    for (const r of [0, 1]) expectPresentThenAbsent(open[r], pages[r], DESC, `carried, road ${r}`);
  }, PGLITE_BOOT_TIMEOUT_MS);
});
