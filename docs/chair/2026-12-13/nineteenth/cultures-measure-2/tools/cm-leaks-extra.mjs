#!/usr/bin/env node
/**
 * cm-leaks-extra.mjs (CULTURES MEASURE 2; a measure, it changes nothing under src or tests). Families am-leaks.mjs does
 * not count, each a thing of another world in ONE culture's frame only, so the tool counts and the report reads:
 *   herd     the Old World's herd and draft animals (cattle, cows, oxen, sheep, goats, horses, mules, donkeys, wool);
 *            another world's in a Mesoamerican-inspired town, the culture's own in a Steppe or Arabic one;
 *   wheel    carts, wagons, the wheelwright and the carter;
 *   iron     iron, steel, the smith and the smithy;
 *   faith    a living faith's own words (mosque, imam, minaret, the call to prayer, Ramadan, Allah, the Quran, mullah,
 *            dervish, sufi, qadi, the hajj, madrasa; lama, shaman), counted where a profile of the game's own gods prints them;
 *   modern   words of a later age (gunpowder, musket, cannon, pistol, newspaper, factory, the clock tower).
 * Counted as am-leaks.mjs counts: by town, by surface (group/tab, Print/<chapter>), by distinct line with --cluster.
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-2/tools/cm-leaks-extra.mjs <renderDir> --culture=<key> [--families=herd,wheel] [--lines=N] [--prefix=r2]
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, ...flags] = process.argv.slice(2);
const flag = (n, d) => { const f = flags.find((x) => x.startsWith(`--${n}=`)); return f ? f.split('=')[1] : d; };
const CULTURE = flag('culture', 'mesoamerican'); const LINES = Number(flag('lines', '40')); const PREFIX = flag('prefix', null);
const ALL = {
  // `ox` is matched in lower case alone: Ox is a surname of the Mesoamerican-inspired list.
  herd: /\b([Cc]attle|[Cc]ows?|[Oo]xen|ox|[Bb]ull(s|ocks?)?|[Hh]eifers?|[Cc]alf|[Cc]alves|[Ss]heep|[Ee]wes?|[Ll]ambs?|[Gg]oats?|[Hh]orses?|[Mm]ares?|[Ss]tallions?|[Pp]onies|[Pp]ony|[Mm]ules?|[Dd]onkeys?|asses|[Ww]ool(len)?|[Ff]leeces?|[Ss]hepherds?|[Cc]owherds?|[Hh]erdsm[ae]n|[Dd]rovers?)\b/,
  wheel: /\b(carts?|carted|wagons?|waggons?|wheelwrights?|carters?|carriages?|ox-?carts?)\b/i,
  iron: /\b(iron(?!ic)|steel|blacksmiths?|smith(y|ies|s)?|anvils?|forges?)\b/i,
  faith: /\b(mosques?|imams?|minarets?|muezzins?|call to prayer|Ramadan|Allah|Qur'?an|Koran|mullahs?|dervish(es)?|sufis?|qadis?|hajj|madrasas?|lamas?|shamans?)\b/,
  modern: /\b(gunpowder|muskets?|cannons?|pistols?|newspapers?|factor(y|ies)|clock ?towers?)\b/i,
};
const ONLY = flag('families', null)?.split(',') ?? Object.keys(ALL);
const fams = Object.fromEntries(Object.entries(ALL).filter(([k]) => ONLY.includes(k)));
const towns = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8'))).filter((t) => t.culture === CULTURE && (!PREFIX || t.seed.startsWith(PREFIX)));
const mask = (l) => l.replace(/\d+/g, '#').replace(/(?<=\S\s+)[A-Z][\w'’-]*/g, (w) => (/^(The|A|An|I|It|Its|They|Their)$/.test(w) ? w : 'N')).replace(/N( N)+/g, 'N');
const townHit = {}; const tierHit = {}; const bySurface = {}; const byLine = {}; const byWord = {};
for (const t of towns) {
  const seen = new Set();
  for (const [view, lines] of Object.entries(t.views)) for (const line of lines) for (const [fam, re] of Object.entries(fams)) {
    const m = line.match(re); if (!m) continue;
    const s = view.split('/')[0] + '/' + (view.split('/')[1] || '');
    (bySurface[fam] ||= {})[s] = (bySurface[fam][s] || 0) + 1;
    const k = `${fam}|${mask(line)}`; const e = (byLine[k] ||= { fam, word: m[0], line, towns: new Set(), surfaces: new Set(), seed: t.seed, hits: 0 }); e.towns.add(t.seed); e.surfaces.add(s); e.hits += 1;
    const w = (byWord[`${fam}|${m[0].toLowerCase()}`] ||= { towns: new Set(), hits: 0 }); w.towns.add(t.seed); w.hits += 1;
    if (!seen.has(fam)) { seen.add(fam); townHit[fam] = (townHit[fam] || 0) + 1; (tierHit[fam] ||= {})[t.tier] = ((tierHit[fam] ||= {})[t.tier] || 0) + 1; }
  }
}
console.log(`## cm-leaks-extra over ${towns.length} ${CULTURE} dossiers${PREFIX ? ` (seeds ${PREFIX}*)` : ''}\n`);
console.log('| family | towns | by tier | printed lines | distinct lines |'); console.log('|---|---|---|---|---|');
for (const fam of Object.keys(fams)) { const ls = Object.values(byLine).filter((e) => e.fam === fam); console.log(`| ${fam} | ${townHit[fam] || 0} of ${towns.length} | ${JSON.stringify(tierHit[fam] || {})} | ${ls.reduce((n, e) => n + e.hits, 0)} | ${ls.length} |`); }
console.log('\n### by surface, the eight largest\n');
for (const [fam, m] of Object.entries(bySurface)) console.log(`- ${fam}: ${Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([s, n]) => `${s} ${n}`).join('; ')}`);
console.log('\n### by word, towns and lines\n');
console.log(Object.entries(byWord).sort((a, b) => b[1].towns.size - a[1].towns.size).map(([k, w]) => `${k.replace('|', ': ')} ${w.towns.size}/${w.hits}`).join('; '));
console.log('\n### distinct lines, most towns first\n');
console.log('| family | word | towns | surfaces | line (one seed) |'); console.log('|---|---|---|---|---|');
for (const e of Object.values(byLine).sort((a, b) => b.towns.size - a.towns.size).slice(0, LINES)) console.log(`| ${e.fam} | ${e.word} | ${e.towns.size} | ${[...e.surfaces].slice(0, 3).join('; ')} | ${e.line.slice(0, 180).replace(/\|/g, '/')} (${e.seed}) |`);
