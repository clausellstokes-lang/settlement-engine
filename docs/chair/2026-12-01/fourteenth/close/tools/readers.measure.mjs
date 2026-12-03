// scratch measure (THE CLOSE, C2): every reader the line's migrations add or change, against what the cure hides.
import { it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
const R = '/home/user/settlement-engine';
const { chainDb } = await import(`${R}/tests/security/migrationChainPglite.js`);
const { generateSettlementPipeline } = await import(`${R}/src/generators/generateSettlementPipeline.js`);
const { EDITABLE_FIELDS, applyUserEdit } = await import(`${R}/src/domain/userEdits.js`);
const { composePublicProse } = await import(`${R}/src/components/new/publicProseCompose.js`);
const { withPublicProse } = await import(`${R}/src/domain/display/publicProse.js`);
const { toPublicSafe } = await import(`${R}/src/domain/display/publicSafe.js`);
const json = (v) => JSON.parse(JSON.stringify(v));
const at = (o, p) => p.split('.').reduce((r, k) => (r == null ? r : r[k]), o);
const put = (o, p, v) => { const ks = p.split('.'); let r = o; for (const k of ks.slice(0, -1)) { if (r[k] == null || typeof r[k] !== 'object') r[k] = {}; r = r[k]; } r[ks.at(-1)] = v; };
const PATHS = { npc: ['npcs'], institution: ['institutions'], faction: ['powerStructure', 'factions'], historicalEvent: ['history', 'historicalEvents'], currentTension: ['history', 'currentTensions'], crisis: ['stress'] };
const entitiesOf = (s, kind) => { if (kind === 'settlement') return [s]; let r = s; for (const g of PATHS[kind] || ['∅']) r = r == null ? r : r[g]; if (kind === 'crisis' && r && typeof r === 'object' && !Array.isArray(r)) return [r]; return Array.isArray(r) ? r.filter(Boolean) : []; };
function plant(born) {
  let n = 0;
  for (const kind of Object.keys(EDITABLE_FIELDS)) for (const e of entitiesOf(born, kind)) for (const p of EDITABLE_FIELDS[kind]) { const v = at(e, p); if (typeof v === 'string' && v) put(e, p, `${v} ⟦O${n++}⟧`); }
  const saved = json(born);
  for (const kind of Object.keys(EDITABLE_FIELDS)) entitiesOf(saved, kind).forEach((e, i) => { for (const p of EDITABLE_FIELDS[kind]) applyUserEdit(e, p, `typed ⟦T${kind}${i}${p}⟧`, { editedAt: '2026-11-30T00:00:00.000Z' }); });
  return json(saved);
}
const originals = (doc) => (JSON.stringify(doc ?? null).match(/⟦O\d+⟧/g) || []).length;
const worded = (doc) => (JSON.stringify(doc ?? null).match(/"_userEdits":\{[^}]*"(value|originalValue|editedAt)"/g) || []).length;
const times = (doc) => (JSON.stringify(doc ?? null).match(/2026-11-30T00:00:00/g) || []).length;
it('readers', async () => {
  const { db } = await chainDb();
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  const as = async (role, uid, fn) => { await db.exec(`set test.uid = '${uid || ''}'`); await db.exec(`set role ${role}`); try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); } };
  const out = [];
  await q("insert into auth.users(id) values ('00000000-0000-0000-0000-000000000399')");
  await q("insert into public.profiles(id) values ('00000000-0000-0000-0000-000000000399') on conflict do nothing");
  await q("update public.profiles set tier = 'premium' where id = '00000000-0000-0000-0000-000000000399'");
  const types = ['town', 'city', 'village', 'metropolis'];
  for (let k = 0; k < 8; k++) {
    const born = json(generateSettlementPipeline({ settType: types[k % 4] }, null, { seed: `close-rd-${k}`, customContent: {} }));
    const saved = plant(born);
    const pp = composePublicProse(saved);
    const rec = withPublicProse(saved, pp ? { v: 'pp-1', blocks: pp.blocks ?? pp } : null);
    const uid = `00000000-0000-0000-0000-0000000003${String(k).padStart(2, '0')}`;
    await q('insert into auth.users(id) values ($1)', [uid]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [uid]);
    const [{ id }] = await q(`insert into public.settlements(user_id, name, tier, data, is_public, public_slug, unlisted_slug, visibility, gallery_importable)
      values ($1, 'T', 'town', $2::jsonb, true, $3, $4, 'unlisted', true) returning id`, [uid, JSON.stringify(rec), `pub-${k}`, `unl-${k}`]);
    let gallery = null; try { gallery = await as('anon', null, async () => (await q('select data from public.get_gallery_dossier($1)', [`pub-${k}`]))[0]?.data); } catch (e) { gallery = { ERR: e.message }; }
    let party = null; try { party = await as('anon', null, async () => (await q('select public.get_unlisted_dossier($1) j', [`unl-${k}`]))[0]?.j); } catch (e) { party = { ERR: e.message }; }
    let imp = null; let impErr = null;
    try { imp = await as('authenticated', '00000000-0000-0000-0000-000000000399', async () => (await q('select * from public.import_gallery_dossier($1)', [`pub-${k}`]))[0]); } catch (e) { impErr = e.message.slice(0, 80); }
    out.push({ k, savedOriginals: originals(rec), storedProseOriginals: originals(rec.publicProse), storedProseWorded: worded(rec.publicProse),
      gallery: [originals(gallery), worded(gallery), times(gallery), originals(gallery?.publicProse)],
      party: [originals(party?.dossier), worded(party?.dossier), times(party?.dossier), originals(party?.dossier?.publicProse), originals(party?.gallery_member_overrides)],
      import: imp ? [originals(imp), worded(imp), times(imp)] : impErr,
      client: [originals(toPublicSafe(rec)), worded(toPublicSafe(rec)), originals(toPublicSafe(rec).publicProse)] });
  }
  writeFileSync('/tmp/claude-0/measure/readers.json', JSON.stringify(out, null, 1));
  expect(out.length).toBe(8);
}, 900000);
