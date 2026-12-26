/**
 * linkServed.js: WHAT THE SERVER ANSWERS FOR THE PRIVATE LINK, with the maker's hides laid by the server's own functions: the row written to the
 * migration chain under PGlite, then `preview_shared_page(<id>, 'link')` asked by its maker. An enhancement's players' copy is that answer over the
 * kept copy, in the same shape. Read by tests alone; the file that takes it boots the chain in its own `beforeAll`.
 */
import { savedAs } from './sampleSaved.js';

const MAKER = '00000000-0000-0000-0000-0000000271a0';

/** @param {any} db a chain booted by `chainDb` @returns {Promise<(record: any, hides?: string[], more?: { edits?: any[], shown?: string[] }) => Promise<any>>} the answer's row, for one record and its hides */
export async function linkServer(db) {
  const q = async (/** @type {string} */ sql, /** @type {unknown[]} */ args = []) => (await db.query(sql, args)).rows;
  await q('insert into auth.users(id) values ($1) on conflict do nothing', [MAKER]);
  await q("insert into public.profiles(id, tier) values ($1, 'premium') on conflict (id) do update set tier = 'premium'", [MAKER]);
  let n = 0;
  return async (record, hides = [], { edits = null, shown = [] } = {}) => {
    n += 1;
    const id = `00000000-0000-0000-0000-${String(271_000_000_000 + n).padStart(12, '0')}`;
    const overrides = { $veil: { v: 1, deltas: [...hides.map((address) => ({ address, hidden: true })), ...shown.map((address) => ({ address, hidden: false }))] } };
    await q(`insert into public.settlements(id, user_id, name, tier, data, gallery_member_overrides, unlisted_slug, visibility)
      values ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, 'unlisted')`, [id, MAKER, record.name, record.tier, JSON.stringify(savedAs(record)), JSON.stringify(overrides), `players-${n}`]);
    if (edits) await q('update public.settlements set dossier_edits = $2::jsonb where id = $1', [id, JSON.stringify(edits)]);
    await db.exec(`set test.uid = '${MAKER}'`);
    await db.exec('set role authenticated');
    try {
      const answer = (await q("select public.preview_shared_page($1, 'link') as j", [id]))[0]?.j;
      if (!answer) throw new Error('the server answered nothing for the private link');
      return Array.isArray(answer) ? answer[0] : answer;
    } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
}
