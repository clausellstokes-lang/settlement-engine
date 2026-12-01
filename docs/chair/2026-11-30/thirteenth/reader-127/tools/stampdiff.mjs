// node stampdiff.mjs <dirA> <dirB> <keys...> : every differing stamp leaf of the named towns, A against B (word-level context)
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [A, B, ...KEYS] = process.argv.slice(2);
const flat = (v, p, out) => { if (v && typeof v === 'object') { for (const [k, x] of Object.entries(v)) flat(x, Array.isArray(v) ? `${p}[${k}]` : `${p}.${k}`, out); } else out.set(p, v); return out; };
for (const key of KEYS) {
  const a = JSON.parse(gunzipSync(readFileSync(`${A}/${key}.json.gz`)).toString('utf8')).publicProse;
  const b = JSON.parse(gunzipSync(readFileSync(`${B}/${key}.json.gz`)).toString('utf8')).publicProse;
  const fa = flat(a, '', new Map()); const fb = flat(b, '', new Map());
  for (const k of new Set([...fa.keys(), ...fb.keys()])) {
    const va = fa.get(k); const vb = fb.get(k); if (va === vb) continue;
    const sa = String(va); const sb = String(vb); let i = 0; while (i < sa.length && sa[i] === sb[i]) i++;
    let j = 0; while (j < sa.length - i && j < sb.length - i && sa[sa.length - 1 - j] === sb[sb.length - 1 - j]) j++;
    console.log(`${key} ${k}\n   A: …${sa.slice(Math.max(0, i - 60), sa.length - j + 30)}…\n   B: …${sb.slice(Math.max(0, i - 60), sb.length - j + 30)}…`);
  }
}
