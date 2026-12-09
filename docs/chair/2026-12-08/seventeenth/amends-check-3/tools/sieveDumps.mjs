/**
 * AMENDS CHECK 3 (B3): sieve walkPages.mjs's dumps for lines that name or promise a closed thing.
 * Prints each distinct matching line once, with how many states hold it and the first three.
 * usage: node sieveDumps.mjs <walkOutDir> [extraRegex]
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
const KW = new RegExp(process.argv[3] || [
  'realm', 'living world', 'world pulse', '\\bpulse\\b', '\\bclock', 'siege', 'besieg', '\\bwars?\\b', 'at war',
  'pantheon', 'patron', '\\bdeit(y|ies)\\b', 'rumou?r', 'neighbou?r network', 'custom content', 'custom-content',
  'homebrew', 'shared? (a |your )?(maps?|campaigns?|worlds?)', 'sharing', 'world-time', 'world time',
  'keeps? (running|moving|going)', '\\bruns?\\b.{0,30}(forward|while|between)', '\\badvance(s|d? time)?\\b(?!d)',
  'living realm', 'world.map', 'wizard news', 'herald', '\\bticks?\\b', 'simulat', 'between sessions',
].join('|'), 'i');

const seen = new Map();
for (const f of readdirSync(dir).filter((x) => x.endsWith('.txt')).sort()) {
  const id = f.replace(/\.txt$/, '');
  let part = '';
  for (const raw of readFileSync(join(dir, f), 'utf8').split('\n')) {
    if (raw.startsWith('== ')) { part = raw.includes('VISIBLE') ? 'V' : raw.includes('ALL TEXT') ? 'T' : raw.includes('SPOKEN') ? 'S' : 'H'; continue; }
    if (raw.startsWith('##### ')) { continue; }
    const line = raw.replace(/\s+/g, ' ').trim();
    if (!line || !KW.test(line)) continue;
    const key = line.slice(0, 400);
    if (!seen.has(key)) seen.set(key, { parts: new Set(), ids: [] });
    const e = seen.get(key);
    e.parts.add(part);
    if (!e.ids.includes(id)) e.ids.push(id);
  }
}
const rows = [...seen.entries()].sort((a, b) => b[1].ids.length - a[1].ids.length);
for (const [line, e] of rows) {
  process.stdout.write(`[${[...e.parts].sort().join('')}] x${e.ids.length} ${e.ids.slice(0, 3).join(',')} :: ${line}\n`);
}
process.stdout.write(`${rows.length} distinct lines\n`);
