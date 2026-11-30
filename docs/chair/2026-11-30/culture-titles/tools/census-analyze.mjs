/**
 * CULTURE-TITLES 127 (2026-11-30) — THE CENSUS: every printed title, office and building word of the Christian and English
 * families (and two other nations' words that sit in the culture-neutral base), counted over C and V on the owner's page,
 * the session screen and the players' page, by culture, with the tab that prints it, an example line, and the record fields
 * that hold it (the render files' own attribution). A READER: imports nothing from src/.
 *
 *   node census-analyze.mjs <run dir> > CENSUS-TABLES.txt
 *
 * The words: census.words.mjs. A word is counted once per town per surface (a town "prints" it).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { CENSUS_WORDS } from './census.words.mjs';

const DIR = process.argv[2];
const readJsonl = (prefix) => readdirSync(DIR).filter((f) => f.startsWith(prefix) && f.endsWith('.jsonl'))
  .flatMap((f) => readFileSync(join(DIR, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)));
const owners = readJsonl('owner.');
const players = new Map(readJsonl('player.').map((p) => [`${p.corpus}:${p.seed}`, p]));
const CULTURES = ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek'];

/** Every printed line of a surface, with its place. @returns {Array<[string, string]>} */
const linesOf = (surface) => {
  if (!surface) return [];
  if (Array.isArray(surface)) return surface.map((l) => [typeof l === 'string' ? l : String(l?.[0] ?? l?.text ?? ''), 'session']);
  return Object.entries(surface).flatMap(([tab, ls]) => (Array.isArray(ls) ? ls : []).map((l) => [typeof l === 'string' ? l : String(l?.[0] ?? l?.text ?? ''), tab]));
};

const stat = new Map(); // word → { family, towns: {C-owner:Set,...}, byCulture: Map, tabs: Map, example, fields }
const n = { C: 0, V: 0 }; const nByCulture = new Map();
for (const o of owners) {
  n[o.corpus]++;
  nByCulture.set(o.culture, (nByCulture.get(o.culture) || 0) + 1);
  const p = players.get(`${o.corpus}:${o.seed}`);
  const surfaces = { owner: linesOf(o.owner), session: linesOf(o.session), player: linesOf(p?.player ?? p?.players ?? p?.page) };
  for (const w of CENSUS_WORDS) {
    let s = stat.get(w.word);
    if (!s) { s = { ...w, towns: {}, byCulture: new Map(), tabs: new Map(), example: null }; stat.set(w.word, s); }
    for (const [surf, lines] of Object.entries(surfaces)) {
      let hit = false;
      for (const [line, tab] of lines) {
        w.re.lastIndex = 0;
        if (!w.re.test(line)) continue;
        hit = true;
        if (surf === 'owner') {
          s.tabs.set(tab, (s.tabs.get(tab) || 0) + 1);
          if (!s.example || (s.example.line.length > 160 && line.length < s.example.line.length)) s.example = { line: line.slice(0, 220), tab, seed: `${o.corpus} ${o.seed} (${o.culture})` };
        }
      }
      if (!hit) continue;
      const k = `${o.corpus}-${surf}`;
      (s.towns[k] ||= new Set()).add(o.seed);
      if (surf === 'owner') s.byCulture.set(o.culture, (s.byCulture.get(o.culture) || 0) + 1);
    }
  }
}
const pct = (a, b) => (b ? `${((100 * a) / b).toFixed(1)}%` : '—');
const out = [];
out.push(`# CULTURE-TITLES 127 CENSUS — towns: C ${n.C}, V ${n.V}; player rows ${players.size}`);
out.push(`Towns by culture (C+V): ${CULTURES.map((c) => `${c} ${nByCulture.get(c) || 0}`).join(', ')}; other ${[...nByCulture].filter(([c]) => !CULTURES.includes(c)).map(([c, k]) => `${c} ${k}`).join(', ') || 0}`);
out.push('');
out.push('| family | word | C owner | V owner | C session | V session | C players | V players | cultures (owner, of 11) | top tabs (owner, line hits) |');
out.push('|---|---|---:|---:|---:|---:|---:|---:|---:|---|');
const rows = [...stat.values()].filter((s) => Object.keys(s.towns).length);
rows.sort((a, b) => a.family.localeCompare(b.family) || ((b.towns['C-owner']?.size || 0) + (b.towns['V-owner']?.size || 0)) - ((a.towns['C-owner']?.size || 0) + (a.towns['V-owner']?.size || 0)));
for (const s of rows) {
  const t = (k, c) => pct(s.towns[`${c}-${k}`]?.size || 0, n[c]);
  const tabs = [...s.tabs].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([tab, k]) => `${tab} ${k}`).join('; ');
  out.push(`| ${s.family} | ${s.word} | ${t('owner', 'C')} | ${t('owner', 'V')} | ${t('session', 'C')} | ${t('session', 'V')} | ${t('player', 'C')} | ${t('player', 'V')} | ${s.byCulture.size} | ${tabs} |`);
}
out.push('');
out.push('## By culture (owner page, C+V pooled, share of that culture\'s towns)');
out.push(`| word | ${CULTURES.join(' | ')} |`);
out.push(`|---|${CULTURES.map(() => '---:').join('|')}|`);
for (const s of rows) out.push(`| ${s.word} | ${CULTURES.map((c) => pct(s.byCulture.get(c) || 0, nByCulture.get(c) || 0)).join(' | ')} |`);
out.push('');
out.push('## Examples (owner page; shortest line found)');
for (const s of rows) if (s.example) out.push(`- **${s.word}** — ${s.example.seed} [${s.example.tab}]: "${s.example.line}"`);
out.push('');
out.push('## Families (owner page, share of towns printing ANY word of the family)');
const fams = [...new Set(rows.map((s) => s.family))];
out.push('| family | C owner | V owner | C players | V players |');
out.push('|---|---:|---:|---:|---:|');
for (const f of fams) {
  const u = (k) => new Set(rows.filter((s) => s.family === f).flatMap((s) => [...(s.towns[k] || [])])).size;
  out.push(`| ${f} | ${pct(u('C-owner'), n.C)} | ${pct(u('V-owner'), n.V)} | ${pct(u('C-player'), n.C)} | ${pct(u('V-player'), n.V)} |`);
}
const LEAK = new Set(fams.filter((f) => !/cross-faith|kin honorific|calendar/.test(f)));
const any = (k) => new Set(rows.filter((s) => LEAK.has(s.family)).flatMap((s) => [...(s.towns[k] || [])])).size;
out.push(`| **ANY of ${[...LEAK].join(', ')}** | ${pct(any('C-owner'), n.C)} | ${pct(any('V-owner'), n.V)} | ${pct(any('C-player'), n.C)} | ${pct(any('V-player'), n.V)} |`);
console.log(out.join('\n'));
