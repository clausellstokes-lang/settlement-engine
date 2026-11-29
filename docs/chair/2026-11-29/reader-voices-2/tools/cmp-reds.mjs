// node cmp-reds.mjs <tip gate log> <base gate log>... : for each FAIL block (file > test), the assertion's body lines; tip vs base
import { readFileSync } from 'node:fs';
const [TIP, ...BASES] = process.argv.slice(2);
const blocks = (txt) => {
  const out = new Map(); const lines = txt.split('\n'); let cur = null;
  for (const l of lines) {
    const m = l.match(/^ FAIL {2}(tests\/\S+) > (.+)$/);
    if (m) { cur = `${m[1]} > ${m[2].replace(/ \d+ms$/, '')}`; out.set(cur, []); continue; }
    if (/^⎯+/.test(l) || /^ (Test Files|Tests|Start at|Duration)/.test(l) || l.startsWith('[gate-tail]')) { if (/^ (Test Files|Tests)/.test(l)) cur = null; continue; }
    if (cur && l.trim()) out.get(cur).push(l.replace(/\s+$/, ''));
  }
  return out;
};
const tip = blocks(readFileSync(TIP, 'utf8')); const base = new Map();
for (const b of BASES) for (const [k, v] of blocks(readFileSync(b, 'utf8'))) base.set(k, v);
for (const [k, v] of tip) {
  const b = base.get(k);
  if (!b) { console.log('ONLY ON THE TIP:', k); continue; }
  const norm = (ls) => ls.filter((l) => /^[+-] |AssertionError|expected/.test(l.trim()) || /^\s*[+-]\s/.test(l)).map((l) => l.trim());
  const tv = norm(v); const bv = norm(b);
  const onlyTip = tv.filter((l) => !bv.includes(l)); const onlyBase = bv.filter((l) => !tip.get(k).map((x) => x.trim()).includes(l));
  console.log(`${k}\n   body lines tip ${tv.length}, base ${bv.length}; only on the tip ${onlyTip.length}; only on the base ${onlyBase.length}`);
  for (const l of onlyTip.slice(0, 8)) console.log('     TIP  ', l.slice(0, 260));
  for (const l of onlyBase.slice(0, 8)) console.log('     BASE ', l.slice(0, 260));
}
for (const k of base.keys()) if (!tip.has(k)) console.log('ONLY ON THE BASE:', k);
