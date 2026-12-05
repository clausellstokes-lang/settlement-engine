// docs/chair/2026-12-04/fifteenth/close2/tools/md5-214.mjs — the net-current md5 of 214's three functions on the whole
// migration chain (PGlite), with their identity arguments. Run from the repository root: node <this file>.
// The figures the join compares against are the security reader's for the seated 214 (the chair names them per join).
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const { chainDb } = await import(pathToFileURL(resolve('tests/security/migrationChainPglite.js')).href);
const { db } = await chainDb();
const { rows } = await db.query(`select proname, md5(prosrc) as src, pg_get_function_identity_arguments(oid) as args
  from pg_proc where proname in ('_gallery_sanitize_public_json', '_gallery_carry_tie_role', '_gallery_apply_member_overrides')
  order by proname`);
for (const r of rows) console.log(`${r.proname} ${r.src} (${r.args})`);
