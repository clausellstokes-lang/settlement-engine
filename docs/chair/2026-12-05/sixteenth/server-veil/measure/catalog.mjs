// node catalog.mjs <out> hosted|nodefaults  (cwd = the tree)
import { writeFileSync } from 'node:fs'; import { join } from 'node:path';
const [out, def] = process.argv.slice(2);
const { bootHostedChain } = await import(join(process.cwd(), 'tests/security/hostedDefaultHarness.js'));
const { db, failures } = await bootHostedChain({ hostedDefaults: def === 'hosted' });
const r = (await db.query(`select p.oid::regprocedure::text f, md5(p.prosrc) h, coalesce(p.proacl::text,'') a, p.prosecdef d, coalesce(p.proconfig::text,'') c
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1`)).rows;
writeFileSync(out, `failures ${failures.length}\n` + r.map((x) => `${x.f}\t${x.h}\t${x.a}\t${x.d}\t${x.c}`).join('\n') + '\n');
