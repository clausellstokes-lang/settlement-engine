// READER 127-5 (6): the edge grounding bundle's INPUTS as the owner's rebuild would record them (scripts/build-edge-shared.mjs's own
// esbuild options, write:false: nothing is written, no bundle rebuilt), for the line and the tip, against the committed meta.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
const out = {};
for (const t of ['line', 'tip']) {
  const ROOT = `/home/user/${t}`; const req = createRequire(join(ROOT, 'package.json')); const { build } = req('esbuild');
  const r = await build({ entryPoints: [join(ROOT, 'src/domain/aiGrounding.js')], bundle: true, format: 'esm', target: 'es2022', platform: 'neutral', charset: 'utf8', minify: false, sourcemap: false, logLevel: 'silent', external: [], metafile: true, write: false, outfile: '/tmp/never-written.js', absWorkingDir: ROOT });
  out[t] = Object.keys(r.metafile.inputs).sort();
  out[`${t}Meta`] = JSON.parse(readFileSync(join(ROOT, 'supabase/functions/_shared/aiGroundingBundle.meta.json'), 'utf8')).inputs;
}
const diff = (a, b) => a.filter((x) => !b.includes(x));
console.log(JSON.stringify({ lineInputs: out.line.length, tipInputs: out.tip.length, metaInputs: out.tipMeta.length, metaSameAtBoth: JSON.stringify(out.lineMeta) === JSON.stringify(out.tipMeta),
  tipNotLine: diff(out.tip, out.line), lineNotTip: diff(out.line, out.tip), lineNotMeta: diff(out.line, out.lineMeta).length, metaNotLine: diff(out.lineMeta, out.line).length, tipNotMeta: diff(out.tip, out.tipMeta) }, null, 1));
