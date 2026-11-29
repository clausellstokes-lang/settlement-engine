// node sample-read.mjs <C|V> <mod> <rem> : every <mod>th quote of the rendered tip sample not among the moved ones, with its card and signer
import { readFileSync } from 'node:fs';
const [K, MOD = '16', REM = '5'] = process.argv.slice(2);
const lines = readFileSync(`/home/user/rv2/out/read-${K}.txt`, 'utf8').split('\n');
let moved = new Set();
try { const m = JSON.parse(readFileSync(`/home/user/rv2/out/read-${K}.moved.json`, 'utf8')); moved = new Set((Array.isArray(m) ? m : Object.values(m).flat()).map((x) => (typeof x === 'string' ? x : `${x.seed}|${x.k}`))); } catch { /* none */ }
let town = ''; let seed = ''; let i = 0; let n = 0; let shown = 0;
while (i < lines.length) {
  const l = lines[i];
  if (l.startsWith('=== ')) { town = l; seed = l.split(' ')[2]; i += 1; continue; }
  if (/^  \S/.test(l) && lines[i + 1]?.startsWith('     card:')) {
    const k = (l.match(/· (\w+:[^\s]+)/) || [])[1];
    const block = [l]; let j = i + 1;
    while (j < lines.length && lines[j].startsWith('     ')) { block.push(lines[j]); j += 1; }
    const isMoved = moved.has(`${seed}|${k}`);
    if (!isMoved && n % Number(MOD) === Number(REM)) { console.log(town); console.log(block.map((b) => b.slice(0, 520)).join('\n')); console.log(); shown += 1; }
    if (!isMoved) n += 1;
    i = j; continue;
  }
  i += 1;
}
console.log(`${K}: quotes not moved ${n}; shown ${shown}`);
