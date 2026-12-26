/**
 * beneathGmOnly.js: THE RULES BENEATH THE LAST CUT. A reader is no longer sent what only the GM sees (domain/display/gmOnly.js, migration 274), so a
 * proof that an eye, a veil or a hidden name takes such a thing away would find it gone already and prove nothing. Those rules still decide what
 * a copy shared before the rule changed shows, and what stands beneath the cut on every other road. A file that proves one of them reads the record
 * there: the page's rule lets everything through (`vi.mock`), and the server's is told that no road is a reader's (`proveBeneath`, which the shared
 * chain of migrations asks: tests/security/migrationChainPglite.js). That nothing of the
 * seven kinds comes through the whole road is held by gmOnlyServed, gmOnlyOwnWords and the four gmOnly pages' files.
 */
/** For `vi.mock('<path>/src/domain/display/gmOnly.js', async (original) => (await import('<path>/helpers/beneathGmOnly.js')).beneath(original))`.
 * @param {() => Promise<any>} original */
export async function beneath(original) {
  const same = (/** @type {any} */ v) => v;
  return { ...await original(), isReader: () => false, readerHas: () => true, withReadersWords: same, readersCopy: same, goodForReader: same, headForReader: same, governmentLineForReader: same };
}

const proof = { beneath: false };
/** The chains this file boots are read beneath the last cut. */
export const proveBeneath = () => { proof.beneath = true; };

/** @param {{ exec: (sql: string) => Promise<any>, query: (sql: string) => Promise<{ rows: any[] }> }} db a booted chain @returns {Promise<any>} */
export async function layBeneath(db) {
  if (!proof.beneath || !(await db.query("select to_regproc('public._gm_only_road') is not null as laid")).rows[0].laid) return db;
  await db.exec('create or replace function public._gm_only_road(s public.settlements, road text) returns boolean language sql immutable set search_path = public, pg_temp as $$ select false $$');
  return db;
}
