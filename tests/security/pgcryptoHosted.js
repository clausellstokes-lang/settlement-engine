/**
 * pgcryptoHosted.js: the real pgcrypto for a PGlite test, in the schema the hosted platform keeps it in (as
 * hostedDefaultHarness.js lays it), and 241's line for each function that calls it. Not a `*.test.js` file, so vitest never
 * collects it as a suite.
 */
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const MIG_241 = resolve(process.cwd(), 'supabase', 'migrations', '241_hash_and_seal_find_their_extension.sql');

/** The options of a PGlite that holds the extension. */
export const WITH_PGCRYPTO = Object.freeze({ extensions: Object.freeze({ pgcrypto }) });
export const PGCRYPTO_SQL = 'create schema if not exists extensions; create extension if not exists pgcrypto with schema extensions;';

/** 241's line for each named function, as the migration writes it. */
export function pathLinesOf(...names) {
  const src = readFileSync(MIG_241, 'utf-8');
  return names.map((name) => {
    const m = src.match(new RegExp(`^alter function public\\.${name}\\([^;]*;`, 'm'));
    if (!m) throw new Error(`241 holds no line for ${name}`);
    return m[0];
  }).join('\n');
}
