/**
 * tests/security/chronicleSlugFromLabel.pglite.test.jsx : THE SLUG FORM OF A HIDDEN HOUSE WITH NO NAME (227's restated
 * _closed_house_forms; the twin src/domain/display/chronicleHouseForms.js), the second reader's nit on the chronicle's two forms.
 *
 * WHAT IS GUARANTEED: a house the maker hides whole whose name is empty and which has a label is cut by the slug of its label on
 * the chain as on the twin: a chronicle line naming that slug printed as words is withheld on the Gallery, on a shared map's
 * member and by the twin. A line naming a house the maker leaves open is served (each case's anchor).
 *
 * The town is written to the LOCAL PGlite chain and read as anon; the twin is read over the same log, uncut.
 */
import { describe, expect, it, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { CARD_KINDS, galleryPayloadFor, projectShareVeil, veilChronicle, writeShareVeil } from '../../src/domain/display/galleryVeil.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const json = (v) => JSON.parse(JSON.stringify(v));
const LABEL = "Smuggler's den";
const TOWN = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  institutions: [
    { name: '', label: LABEL, category: 'criminal', description: 'Cargo moves here by night.' },
    { name: 'Harbour mill', category: 'economy', description: 'The mill grinds by the tide.' },
  ],
});
const OPEN = 'The Harbour mill was damaged.';
const SLUG_LINE = 'The Smuggler s den was damaged.';
const LOG = [OPEN, SLUG_LINE].map((t, i) => ({ id: `e${i}`, appliedAt: `2026-01-0${i + 1}T00:00:00.000Z`, narrativeSummary: t }));
const closing = (rec) => {
  const h = galleryPayloadFor(rec, {}).institutions.find((x) => x.label === LABEL);
  if (!h) throw new Error('the public payload carries no house with the label');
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

describe('a hidden house with no name and a label: its label\'s slug as words is withheld on the chain as on the twin', () => {
  for (const road of ['member', 'twin']) {
    it(`on the ${road}: the line withheld; a line naming an open house served`, () => {
      expectAbsentWithAnchor(lines[road], SLUG_LINE, OPEN, `the label's slug on the ${road}`);
    });
  }
  // RE-AIMED (CHRONICLE 1, D (the owner's word of 2026-12-23): no shared page serves a chronicle)
  it('on the Gallery: no line at all is served; the map\'s member serves the log', () => {
    expect(lines.gallery).toEqual([]);
    expect(lines.member).toContain(OPEN);
  });
});
