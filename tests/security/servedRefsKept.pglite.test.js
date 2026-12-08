/**
 * tests/security/servedRefsKept.pglite.test.js — A SERVED STRING CARRIES NO REFERENCE TO A THING THE SERVED RECORD DOES NOT
 * KEEP (SERVER-VEIL 10, a guarantee of unit H; the chair's ruling T-38; migration 217).
 *
 * The guarantee: a served string carries no entity or pronoun token (`lib/entityRefTokenizer.js`, its one pattern
 * `ANY_REF_PATTERN`) whose id is not the id of an entity the served record keeps. The root pass rewrites such a token to
 * its display half before the mask (the display half is then masked as text): on the server in
 * `_gallery_sanitize_public_json`'s root (217 :: `_gallery_kept_entity_ids`, `_gallery_entity_slug`,
 * `_gallery_unwrap_unkept_refs`), on the client in `publicSafe.js :: publicVeilPass` (`keptEntityRefs.js`), by ONE rule. A
 * token whose id the served record keeps is served whole, so its link still resolves.
 *
 * Pinned here on the whole chain, through the roads a narrated share is served on (`servedRecordPglite.js`, the row's
 * narrated-share flag on): the gallery dossier and the party link as a visitor, the import as a signed-in reader, and the
 * page's record at rest on both; each served id judged by the client's own index of the served record
 * (`dossier/entityLinks.js :: buildDossierEntityIndex`). The shown twin of each record serves its tokens whole. The twin:
 * the server's pattern is the tokenizer's, character for character; the server's slug is the index's on every code point
 * of every plane (the surrogates aside); the kept ids and the rewrite are equal on both sides over a case set.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chainDb, MIGRATIONS_DIR } from './migrationChainPglite.js';
import { servedRoads, atRestOfRoad } from './servedRecordPglite.js';
import { ANY_REF_PATTERN } from '../../src/lib/entityRefTokenizer.js';
import { buildDossierEntityIndex, slugifyEntity } from '../../src/domain/dossier/entityLinks.js';
import { factionIdFromName } from '../../src/lib/entities.js';
import { toPublicSafe, HIDDEN_POWER_MASK } from '../../src/domain/display/publicSafe.js';
import { keptEntityIdsOf, unwrapUnkeptRefs } from '../../src/domain/display/keptEntityRefs.js';
import { wrapEntityRefsInProse } from '../../supabase/functions/generate-narrative/entityRefWrapper.ts';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const READER = '00000000-0000-0000-0000-0000000217b1';
const clone = (/** @type {any} */ x) => JSON.parse(JSON.stringify(x));

/** Every token in every string value, with its path. @param {unknown} v */
function tokensOf(v, path = '', out = /** @type {{ path: string, id: string, display: string }[]} */ ([])) {
  if (typeof v === 'string') for (const m of v.matchAll(new RegExp(ANY_REF_PATTERN.source, 'g'))) out.push({ path, id: m[2], display: m[3] });
  else if (Array.isArray(v)) v.forEach((x) => tokensOf(x, `${path}[]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) tokensOf(x, path ? `${path}.${k}` : k, out);
  return out;
}
/** The tokens whose id the client's index of `rec` does not resolve. @param {unknown} served @param {any} rec */
const unresolved = (served, rec) => { const idx = buildDossierEntityIndex(rec || {}); return tokensOf(served).filter((t) => !idx.resolve(t.id)); };

/** A town of each shape: a governing council, a person, a neighbour; `hidden` names the powers stamped hidden. */
const TOWN = (/** @type {string} */ name, /** @type {{ faction: string, id?: string }[]} */ powers, /** @type {string[]} */ hidden) => ({
  name, tier: 'town', thesis: `${name} trades in salt and rope.`,
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.' },
    ...powers.map((p) => ({ ...p, category: 'other', power: 20, desc: 'Its presence is not known.', ...(hidden.includes(p.faction) ? { hidden: true } : {}) })),
  ] },
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry' }],
  neighbourNetwork: [{ neighbourName: 'Eastwick', relationshipType: 'trade' }],
});
/** The narration of a record: its thesis names each power and the town's own people, then the narrative server's wrap. */
const NARRATE = (/** @type {any} */ rec, /** @type {string[]} */ names) => {
  const ai = clone(rec);
  ai.thesis = `${ai.thesis} ${names.map((n) => `Talk in the market turns to ${n}.`).join(' ')} Mara Quell trades with Eastwick and the Town Council.`;
  ai.narrativeNotes = { power: names.map((n) => `${n} waits.`).join(' ') };
  return wrapEntityRefsInProse(ai);
};
const HIDING = [
  { name: 'Quayside', powers: [{ faction: 'The Veiled Hand' }], hidden: ['The Veiled Hand'] },
  { name: 'Saltmere', powers: [{ faction: 'Syndicate' }], hidden: ['Syndicate'] }, // its snake form is its name
  { name: 'Rookholm', powers: [{ faction: 'Grey Lantern', id: 'faction.lantern_stable' }, { faction: 'Ashen Circle' }], hidden: ['Grey Lantern', 'Ashen Circle'] },
];

describe('A SERVED STRING CARRIES NO REFERENCE TO A THING THE SERVED RECORD DOES NOT KEEP (SERVER-VEIL 10, unit H)', () => {
  /** @type {Awaited<ReturnType<typeof servedRoads>>} */
  let served;
  beforeAll(async () => {
    served = await servedRoads((await chainDb()).db);
    await served.q('insert into auth.users(id) values ($1) on conflict do nothing', [READER]);
    await served.q('insert into public.profiles(id) values ($1) on conflict do nothing', [READER]);
    await served.q("update public.profiles set tier = 'premium' where id = $1", [READER]); // the import is premium (120)
  }, PGLITE_BOOT_TIMEOUT_MS);

  /** The three served rows of a narrated share and its import as a signed-in reader. @param {any} owner @param {any} narrated */
  async function narratedRoads(owner, narrated) {
    const r = await served.roads(owner, [], { narrated });
    await served.q('update public.settlements set gallery_importable = true where public_slug = $1', [r.gallery.public_slug]);
    await served.db.exec(`set test.uid = '${READER}'`);
    await served.db.exec('set role authenticated');
    let imported;
    try { imported = (await served.q('select * from public.import_gallery_dossier($1)', [r.gallery.public_slug]))[0]; } finally { await served.db.exec('reset role'); await served.db.exec("set test.uid = ''"); }
    const restGallery = atRestOfRoad('gallery', r.gallery);
    const restLink = atRestOfRoad('link', r.link);
    return {
      gallery: r.gallery.data, link: r.link.dossier, imported: imported?.data,
      restGallery: restGallery.settlement, restLink: restLink.settlement, member: r.member,
    };
  }

  it('a narrated hiding record serves no token whose id no kept entity has, on every road and at rest; its shown twin serves every token whole', async () => {
    let unkept = 0; let wholeOnTwins = 0; let tokensOnTwins = 0;
    for (const t of HIDING) {
      const owner = TOWN(t.name, t.powers, t.hidden);
      const narrated = NARRATE(owner, t.hidden);
      const hiddenIds = t.hidden.map((n) => factionIdFromName(n));
      expect(tokensOf(narrated).filter((x) => hiddenIds.includes(x.id)).length).toBeGreaterThan(0); // the plant: the narration links each hidden power
      const roads = await narratedRoads(owner, narrated);
      for (const [road, rec] of Object.entries(roads)) {
        if (road === 'member') continue; // a map's member page serves the owner's record, never the narration
        expect(rec, `${t.name} ${road}`).toBeTruthy();
        const bad = unresolved(rec, rec);
        unkept += bad.length;
        expect(bad, `${t.name} ${road}`).toEqual([]);
        const text = JSON.stringify(rec);
        for (const id of [...hiddenIds, 'faction.lantern_stable']) expect(text.includes(id), `${t.name} ${road} ${id}`).toBe(false);
        for (const n of t.hidden) expect(text.toLowerCase().includes(n.toLowerCase()), `${t.name} ${road} ${n}`).toBe(false);
        expect(rec.thesis, `${t.name} ${road}`).toContain(HIDDEN_POWER_MASK);
        // the kept references stay whole: the council, the person, the neighbour
        expect(tokensOf(rec).map((x) => x.id).sort(), `${t.name} ${road}`).toEqual(['faction.town_council', 'neighbour.eastwick', 'npc_1']);
      }
      // the client's twin serves the same record the server serves
      expect(toPublicSafe(narrated).thesis).toBe(roads.gallery.thesis);
      // the shown twin: the same narration, nothing hidden: every token served whole
      const shown = TOWN(t.name, t.powers, []);
      const shownNarrated = NARRATE(shown, t.hidden);
      const shownRoads = await narratedRoads(shown, shownNarrated);
      for (const [road, rec] of Object.entries(shownRoads)) {
        if (road === 'member') continue;
        expect(rec.thesis, `${t.name} shown ${road}`).toBe(shownNarrated.thesis);
        expect(unresolved(rec, rec), `${t.name} shown ${road}`).toEqual([]);
        tokensOnTwins += tokensOf(shownNarrated.thesis).length; wholeOnTwins += tokensOf(rec.thesis).length;
      }
    }
    expect(unkept).toBe(0);
    expect(wholeOnTwins).toBe(tokensOnTwins);
    expect(tokensOnTwins).toBe(5 * (4 + 4 + 5)); // five roads; four kept or named links each town, five where two powers are named
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('a record that hides nothing serves the display half of a token whose entity it no longer keeps', async () => {
    const owner = TOWN('Brindle', [{ faction: 'Mill Guild' }], []);
    const narrated = NARRATE(owner, ['Mill Guild']);
    narrated.powerStructure.factions = narrated.powerStructure.factions.filter((/** @type {any} */ f) => f.faction !== 'Mill Guild');
    const roads = await narratedRoads(owner, narrated);
    for (const [road, rec] of Object.entries(roads)) {
      if (road === 'member') continue;
      expect(rec.thesis, road).toContain('Talk in the market turns to Mill Guild.');
      expect(JSON.stringify(rec).includes('faction.mill_guild'), road).toBe(false);
      expect(unresolved(rec, rec), road).toEqual([]);
    }
    expect(toPublicSafe(narrated).thesis).toBe(roads.gallery.thesis);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('the server reads a token by the tokenizer\'s own pattern, character for character', () => {
    const text = readFileSync(join(MIGRATIONS_DIR, '217_hidden_power_any_case.sql'), 'utf8');
    const literals = [...text.matchAll(/ref_pattern constant text := '([^']*)';/g)].map((m) => m[1]);
    expect(literals).toEqual([ANY_REF_PATTERN.source]);
  });

  it('the server\'s slug is the index\'s on every code point of every plane (the surrogates aside)', async () => {
    let compared = 0;
    for (let lo = 1; lo <= 0x10ffff; lo += 0x8000) {
      /** @type {string[]} */
      const names = [];
      for (let c = lo; c < lo + 0x8000 && c <= 0x10ffff; c++) if (c < 0xd800 || c > 0xdfff) names.push(`Ab${String.fromCodePoint(c)}9 z`);
      const rows = await served.q('select public._gallery_entity_slug(n) as s from unnest($1::text[]) with ordinality as u(n, ord) order by ord', [names]);
      const bad = names.filter((n, i) => rows[i].s !== slugifyEntity(n));
      expect(bad.slice(0, 5)).toEqual([]);
      compared += names.length;
    }
    expect(compared).toBe(0x10ffff - 0x800);
    for (const n of ['', '-', '---a---', 'x'.repeat(100), `${'-'.repeat(3)}${'y'.repeat(79)}-z`, 'İstanbul', 'KELVIN K', '  The  Hand  ']) {
      expect((await served.q('select public._gallery_entity_slug($1) as s', [n]))[0].s, n).toBe(slugifyEntity(n));
    }
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('the kept ids and the rewrite are one rule on both sides', async () => {
    const records = [
      ...HIDING.map((t) => TOWN(t.name, t.powers, [])),
      { id: 'settle-1', name: 'X', npcs: [{ name: '' , label: 'Old Tom' }, { refId: 'ref_9', name: 'Ann' }, { id: '', name: 'İda' }, { id: 7, name: 'Kelvin K' }, 'not a person', null],
        powerStructure: { factions: [{ faction: '', name: 'Old Shape Guild' }, { label: '!!' }, { faction: 'A  b-C', id: 'faction.stable' }, { faction: 5 }, null] },
        neighbourNetwork: [{ id: 'n-1', neighbourName: 'Ignored' }, { name: 'Far Isle' }, { label: '' }, {}], neighborRelationship: { name: 'Hollow Reach' } },
      { refId: 'r-2', name: 'Y', npcs: {}, powerStructure: { factions: {} }, neighbourNetwork: 'none', neighborRelationship: { name: '' } },
      { name: '' }, {}, { name: 'Zeta Fold', powerStructure: null },
    ];
    for (const rec of records) {
      const sql = (await served.q('select public._gallery_kept_entity_ids($1::jsonb) as k', [JSON.stringify(rec)]))[0].k;
      expect([...sql].sort(), JSON.stringify(rec).slice(0, 60)).toEqual([...keptEntityIdsOf(/** @type {any} */ (rec))].sort());
    }
    const kept = ['a', 'faction.x', 'npc_1'];
    const texts = [
      'plain', '⟦entity:a|A⟧ and ⟦entity:b|B⟧', '⟦entity:b|B⟧⟦pronoun:a|he⟧⟦pronoun:c|she⟧', '⟦entity:|empty id⟧ ⟦entity:b|⟧ ⟦entity:b|B',
      '⟦entity:a⟧ ⟦entity:b|B⟧', '⟦entity:faction.x|X|Y⟧ ⟦other:b|B⟧ ⟦entity:b|line\nbreak⟧', '⟦⟦entity:b|B⟧⟧', '⟦entity:b|B⟧ ⟦entity:b|B⟧ tail',
      '⟦pronoun:npc_1|he⟧ said ⟦entity:faction.y|𝔜 the astral⟧.', '',
    ];
    const rows = await served.q('select public._gallery_unwrap_unkept_refs(t, $2::text[]) as s from unnest($1::text[]) with ordinality as u(t, ord) order by ord', [texts, kept]);
    texts.forEach((t, i) => expect(rows[i].s, t).toBe(unwrapUnkeptRefs(t, new Set(kept))));
    expect(unwrapUnkeptRefs('⟦entity:a|A⟧ and ⟦entity:b|B⟧', new Set(kept))).toBe('⟦entity:a|A⟧ and B');
  }, PGLITE_BOOT_TIMEOUT_MS);
});
