#!/usr/bin/env node
/**
 * ENGINE-CURE 3, part 3, step 2: THE COST OF ONE `regenSection` CALL to the REAL engine-generate
 * handler, in this container (Node, not the platform's Deno edge runtime; never the live site).
 *
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/regenCallCost.run.mjs <bodiesDir> [runs=10]
 *
 * The handler is `supabase/functions/engine-generate/index.ts`, bundled by esbuild exactly as
 * `e2e/support/engineFunction.js` bundles it (its two URL imports stubbed; everything else the
 * function's own source and the committed engine bundle), with the service-role double of that
 * file. Two bundles are made in a scratch directory: AS IS, and CAP LIFTED, where the bundler
 * rewrites the one declaration `const MAX_DERIVE_BODY_BYTES = 1024 * 1024;` to 64 MiB IN THE
 * BUNDLE ONLY (the file on disk is read, never written; the run checks its sha256 is unchanged).
 *
 * Each run is ONE fresh Node process (`--child`, run with `--expose-gc`): it loads the bundle and
 * reads the body, collects garbage, RESETS the kernel's peak-resident counter (writes 5 to
 * `/proc/self/clear_refs`; Linux), then times one call (wall time from the Request's making to the
 * reply's last byte read) and reads the peak resident memory DURING the call (`VmHWM` in
 * `/proc/self/status`) and the resident memory just before it (`VmRSS`). Without the reset the
 * bundle's own load peak (about 112 MB here) hides the call. Reported per body: the median and the
 * worst of the runs (time, peak during the call, its rise over the start), the status, the reply.
 */
import { build } from 'esbuild';
import { readFileSync, writeFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const SELF = fileURLToPath(import.meta.url);
const ROOT = resolve(dirname(SELF), '..', '..', '..', '..', '..', '..');
const ENTRY = join(ROOT, 'supabase', 'functions', 'engine-generate', 'index.ts');
const CAP_LINE = 'const MAX_DERIVE_BODY_BYTES = 1024 * 1024;';
const URL_STUBS = {
  'https://deno.land/std@0.177.0/http/server.ts':
    'export function serve() { throw new Error("serve is not used in the measure"); }',
  'https://esm.sh/@supabase/supabase-js@2.108.2':
    'export function createClient() { throw new Error("the measure passes its own adminClient"); }',
};
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

/** The service-role double of e2e/support/engineFunction.js :: adminDouble (anonymous, under the rate). */
function adminDouble() {
  const client = {
    auth: { getUser: async () => ({ data: { user: null }, error: { message: 'no session' } }) },
    from() {
      const q = {
        select: () => q, eq: () => q,
        maybeSingle: async () => ({ data: null, error: null }),
        upsert: async () => ({ error: null }), insert: async () => ({ error: null }),
      };
      return q;
    },
    rpc: async (fn) => (fn === 'account_is_active' ? { data: true, error: null } : { data: true, error: null }),
  };
  return () => client;
}

async function bundle(outfile, lifted) {
  await build({
    entryPoints: [ENTRY], outfile, bundle: true, format: 'esm', platform: 'node', target: 'node20', logLevel: 'silent',
    plugins: [{
      name: 'measure',
      setup(b) {
        b.onResolve({ filter: /^https:\/\// }, (args) => {
          if (!(args.path in URL_STUBS)) throw new Error(`unexpected URL import: ${args.path}`);
          return { path: args.path, namespace: 'deno-url-stub' };
        });
        b.onLoad({ filter: /.*/, namespace: 'deno-url-stub' }, (args) => ({ contents: URL_STUBS[args.path], loader: 'js' }));
        if (lifted) {
          b.onLoad({ filter: /engine-generate[\\/]index\.ts$/ }, (args) => {
            const src = readFileSync(args.path, 'utf8');
            if (src.split(CAP_LINE).length !== 2) throw new Error('the cap declaration is not there exactly once');
            return { contents: src.replace(CAP_LINE, 'const MAX_DERIVE_BODY_BYTES = 64 * 1024 * 1024;'), loader: 'ts' };
          });
        }
      },
    }],
  });
}

/** A field of /proc/self/status, in bytes. */
function procStatus(field) {
  const m = readFileSync('/proc/self/status', 'utf8').match(new RegExp(`^${field}:\\s+(\\d+) kB`, 'm'));
  if (!m) throw new Error(`no ${field} in /proc/self/status`);
  return Number(m[1]) * 1024;
}

async function child(bundlePath, bodyPath) {
  globalThis.Deno ??= /** @type {any} */ ({ env: { get: () => '' } });
  const mod = await import(pathToFileURL(bundlePath).href);
  const peakLoaded = procStatus('VmHWM');
  if (!bodyPath) { process.stdout.write(JSON.stringify({ peakLoaded })); return; }
  const body = readFileSync(bodyPath, 'utf8');
  /** @type {any} */ (globalThis).gc();
  writeFileSync('/proc/self/clear_refs', '5');
  const rssBefore = procStatus('VmRSS');
  const t0 = performance.now();
  const req = new Request('https://measure/engine-generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'user-agent': UA, 'cf-connecting-ip': '203.0.113.9' },
    body,
  });
  const res = await mod.handleEngineGenerate(req, { adminClient: adminDouble() });
  const text = await res.text();
  const ms = performance.now() - t0;
  const peak = procStatus('VmHWM');
  process.stdout.write(JSON.stringify({
    status: res.status, ms, replyBytes: Buffer.byteLength(text), rssBefore, peakLoaded, peak,
    error: res.status === 200 ? null : text.slice(0, 120),
  }));
}

const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const MB = (b) => Math.round(b / 1048576 * 10) / 10;

async function main() {
  const [dir, runsArg] = process.argv.slice(2);
  const runs = Number(runsArg || 10);
  const shaBefore = createHash('sha256').update(readFileSync(ENTRY)).digest('hex');
  const scratch = mkdtempSync(join(tmpdir(), 'regen-cost-'));
  const asIs = join(scratch, 'as-is.mjs');
  const lifted = join(scratch, 'lifted.mjs');
  await bundle(asIs, false);
  await bundle(lifted, true);
  const spawn = (bundlePath, bodyPath) => {
    const r = spawnSync(process.execPath, ['--expose-gc', SELF, '--child', bundlePath, bodyPath ?? ''], { encoding: 'utf8', maxBuffer: 1 << 26 });
    if (r.status !== 0) throw new Error(`child failed: ${r.stderr.slice(0, 400)}`);
    return JSON.parse(r.stdout);
  };
  const base = [1, 2, 3].map(() => spawn(asIs).peakLoaded);
  console.log(JSON.stringify({ loadPeakMB: base.map(MB) }));
  const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  for (const file of files) {
    const bodyBytes = readFileSync(join(dir, file)).length;
    for (const [cap, bundlePath] of [['as is', asIs], ['lifted', lifted]]) {
      const rows = Array.from({ length: runs }, () => spawn(bundlePath, join(dir, file)));
      const ms = rows.map((r) => r.ms);
      const peak = rows.map((r) => r.peak);
      const over = rows.map((r) => r.peak - r.rssBefore);
      console.log(JSON.stringify({
        body: file, bodyBytes, cap, runs,
        status: [...new Set(rows.map((r) => r.status))],
        msMedian: Math.round(median(ms)), msWorst: Math.round(Math.max(...ms)),
        peakMBMedian: MB(median(peak)), peakMBWorst: MB(Math.max(...peak)),
        riseMBMedian: MB(median(over)), riseMBWorst: MB(Math.max(...over)),
        replyBytes: [...new Set(rows.map((r) => r.replyBytes))].sort((a, b) => a - b),
        error: rows.find((r) => r.error)?.error ?? null,
      }));
    }
  }
  rmSync(scratch, { recursive: true, force: true });
  const shaAfter = createHash('sha256').update(readFileSync(ENTRY)).digest('hex');
  console.log(JSON.stringify({ indexTsUnchanged: shaBefore === shaAfter, sha256: shaBefore.slice(0, 16) }));
}

if (process.argv[2] === '--child') child(process.argv[3], process.argv[4] || null);
else main();
