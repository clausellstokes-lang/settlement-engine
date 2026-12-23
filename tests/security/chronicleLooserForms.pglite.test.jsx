/**
 * tests/security/chronicleLooserForms.pglite.test.jsx : THE CHRONICLE CUT'S TWO NAMED FORMS (227's restated _closed_chronicle_cut,
 * and its twin galleryVeil.js :: veilChronicle), by the chair's ruling of 2026-12-21.
 *
 * WHAT IS GUARANTEED: a chronicle line that names a house the maker hides whole is withheld, besides every form the cut read
 * before, by exactly two more forms of the house's name, on the chain and on the twin alike, matched as the cut matches its
 * forms: (i) the house's name with every apostrophe dropped; (ii) the house's slug printed as words. A line naming a house the
 * maker leaves open is served (each case's anchor). Every other form stays outside the cut (a limit, named in the lane's STATE).
 *
 * The town is written to the LOCAL PGlite chain and read as anon on the Gallery and a shared map's member; the twin is read
 * over the same log, uncut.
 */
import { describe, expect, it, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { CARD_KINDS, galleryPayloadFor, projectShareVeil, veilChronicle, writeShareVeil } from '../../src/domain/display/galleryVeil.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const json = (v) => JSON.parse(JSON.stringify(v));
const HIDDEN = "Smuggler's den";
const TOWN = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  institutions: [
    { name: HIDDEN, category: 'criminal', description: 'Cargo moves here by night.' },
    { name: 'Harbour mill', category: 'economy', description: 'The mill grinds by the tide.' },
  ],
});
const OPEN = 'The Harbour mill was damaged.';
/** The two forms, each a line as a writer prints it. */
const FORMS = {
  'the name with every apostrophe dropped': 'The Smugglers den was damaged.',
  'the slug printed as words': 'The Smuggler s den was damaged.',
};
const LOG = [OPEN, ...Object.values(FORMS)].map((t, i) => ({ id: `e${i}`, appliedAt: `2026-01-0${i + 1}T00:00:00.000Z`, narrativeSummary: t }));
const closing = (rec) => {
  const h = galleryPayloadFor(rec, {}).institutions.find((x) => x.name === HIDDEN);
  return writeShareVeil({}, [{ address: `card:institution:${CARD_KINDS.institution.idOf(h)}`, hidden: true }]);
};

/** @type {Record<string, string[]>} each road's served chronicle lines */
const lines = {};
beforeAll(async () => {
  const { db } = await chainDb();
  const served = await servedRoads(db);
  const rec = TOWN();
  const { gallery } = await served.roads(rec, LOG);
  const slug = gallery.public_slug;
  const overrides = closing(rec);
  await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
  const g = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const map = await served.anon(async () => (await served.q('select public.get_gallery_map($1) as out', [`${slug}-map`]))[0].out);
  const member = (map?.members || []).find((m) => m.old_id === g.id);
  if (!g || !member) throw new Error('a road served no row');
  lines.gallery = (g.chronicle || []).map((e) => e.narrativeSummary);
  lines.member = (member.chronicle || []).map((e) => e.narrativeSummary);
  lines.twin = veilChronicle(projectShareVeil(toPublicSafe(json(rec)), overrides), json(LOG)).map((e) => e.narrativeSummary);
}, PGLITE_BOOT_TIMEOUT_MS * 2);

describe('the chronicle cut withholds a hidden house by its two named forms, on the chain and the twin', () => {
  for (const [form, line] of Object.entries(FORMS)) {
    for (const road of ['member', 'twin']) {
      it(`${form}, on the ${road}: the line withheld; a line naming an open house served`, () => {
        expectAbsentWithAnchor(lines[road], line, OPEN, `${form} on the ${road}`);
      });
    }
  }
  // RE-AIMED (CHRONICLE 1, D (the owner's word of 2026-12-23): no shared page serves a chronicle)
  it('on the Gallery: no line at all is served; the map\'s member serves the log', () => {
    expect(lines.gallery).toEqual([]);
    expect(lines.member).toContain(OPEN);
  });
});
