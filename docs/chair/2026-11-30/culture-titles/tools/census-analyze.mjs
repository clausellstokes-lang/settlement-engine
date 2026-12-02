/**
 * CULTURE-TITLES 127 (2026-11-30) — THE CENSUS: every printed title, office and building word of the Christian and English
 * families (and two other nations' words that sit in the culture-neutral base), counted over C and V on the owner's page,
 * the session screen and the players' page, by culture, with the tab that prints it, the record fields that hold it (the
 * render files' own attribution, size.vocab.mjs :: attribute), and a sample of printed lines for the false-hit read.
 * A READER: imports nothing from src/.
 *
 *   node census-analyze.mjs <run dir> [samples file] [held.jsonl] > CENSUS-TABLES.txt
 *
 * [held.jsonl]: u12-births.mjs's output with ATTRIB=1 on today's tree (the case-blind attribution of the same towns' born
 * records); where given, the "held" columns read it instead of the render files' case-exact attribution.
 *
 * The words: census.words.mjs. A word is counted once per town per surface (a town "prints" it).
 * CULTURE-TITLES 2 (the resuming seat, 2026-11-30): added the players' page by culture, the record-field columns (a word a
 * town's record holds is BORN; a word printed with no field holding it is DISPLAY only) and the samples file (ten owner's
 * lines a word, spread evenly over the towns that print it, plus three from the players' page; the hit's own words
 * windowed, so a false hit shows).
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CENSUS_WORDS } from './census.words.mjs';

const DIR = process.argv[2];
const SAMPLES = process.argv[3] || null;
const HELD = process.argv[4] ? new Map(readFileSync(process.argv[4], 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((j) => [`${j.corpus}:${j.seed}`, j.held || {}])) : null;
const readJsonl = (prefix) => readdirSync(DIR).filter((f) => f.startsWith(prefix) && f.endsWith('.jsonl')).sort()
  .flatMap((f) => readFileSync(join(DIR, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)));
const owners = readJsonl('owner.').sort((a, b) => `${a.corpus}:${a.seed}`.localeCompare(`${b.corpus}:${b.seed}`));
const players = new Map(readJsonl('player.').map((p) => [`${p.corpus}:${p.seed}`, p]));
const CULTURES = ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek'];

/** Every printed line of a surface, with its place. @returns {Array<[string, string]>} */
const linesOf = (surface) => {
  if (!surface) return [];
  if (Array.isArray(surface)) return surface.map((l) => [typeof l === 'string' ? l : String(l?.[0] ?? l?.text ?? ''), 'session']);
  return Object.entries(surface).flatMap(([tab, ls]) => (Array.isArray(ls) ? ls : []).map((l) => [typeof l === 'string' ? l : String(l?.[0] ?? l?.text ?? ''), tab]));
};
/** The hit in its own words: 90 characters each side. */
const windowOf = (line, re) => {
  const g = new RegExp(re.source, re.flags.replace('g', ''));
  const m = g.exec(line);
  if (!m) return line.slice(0, 200);
  const a = Math.max(0, m.index - 90); const b = Math.min(line.length, m.index + m[0].length + 90);
  return `${a ? '…' : ''}${line.slice(a, m.index)}[[${m[0]}]]${line.slice(m.index + m[0].length, b)}${b < line.length ? '…' : ''}`;
};

const stat = new Map();
const n = { C: 0, V: 0 }; const nByCulture = new Map();
let missingPlayers = 0;
for (const o of owners) {
  n[o.corpus]++;
  nByCulture.set(o.culture, (nByCulture.get(o.culture) || 0) + 1);
  const p = players.get(`${o.corpus}:${o.seed}`);
  if (!p) missingPlayers++;
  const surfaces = { owner: linesOf(o.owner), session: linesOf(o.session), player: linesOf(p?.player) };
  const attribBase = o.attrib?.base || {};
  for (const w of CENSUS_WORDS) {
    let s = stat.get(w.word);
    if (!s) {
      s = { ...w, towns: {}, byCulture: new Map(), byCulturePlayer: new Map(), tabs: new Map(), ptabs: new Map(), fields: new Map(), heldTowns: 0, samples: [], psamples: [] };
      stat.set(w.word, s);
    }
    let printedOwner = false;
    for (const [surf, lines] of Object.entries(surfaces)) {
      let hit = false;
      for (let li = 0; li < lines.length; li++) {
        const [line, tab] = lines[li];
        // a "Connection:" line names a face; the line before names its house (the samples show it, to tell the house)
        const ctx = /^Connection:/.test(line) && li > 0 ? ` ⟵ house: "${String(lines[li - 1][0]).slice(0, 70)}"` : '';
        w.re.lastIndex = 0;
        if (!w.re.test(line)) continue;
        if (surf === 'owner') {
          s.tabs.set(tab, (s.tabs.get(tab) || 0) + 1);
          if (!hit) s.samples.push({ town: `${o.corpus} ${o.seed} (${o.culture})`, tab, text: windowOf(line, w.re) + ctx });
        }
        if (surf === 'player') {
          s.ptabs.set(tab, (s.ptabs.get(tab) || 0) + 1);
          if (!hit) s.psamples.push({ town: `${o.corpus} ${o.seed} (${o.culture})`, tab, text: windowOf(line, w.re) + ctx });
        }
        hit = true;
      }
      if (!hit) continue;
      const k = `${o.corpus}-${surf}`;
      (s.towns[k] ||= new Set()).add(o.seed);
      if (surf === 'owner') { s.byCulture.set(o.culture, (s.byCulture.get(o.culture) || 0) + 1); printedOwner = true; }
      if (surf === 'player') s.byCulturePlayer.set(o.culture, (s.byCulturePlayer.get(o.culture) || 0) + 1);
    }
    if (!printedOwner) continue;
    // THE RECORD'S FIELDS: the attribution's words (case-exact) that this census word's regex reads.
    let held = false;
    if (HELD) {
      const h = HELD.get(`${o.corpus}:${o.seed}`)?.[w.word];
      if (h) { held = true; for (const f of Object.keys(h)) s.fields.set(f, (s.fields.get(f) || 0) + 1); }
      if (held) s.heldTowns++;
      continue;
    }
    for (const [aw, fields] of Object.entries(attribBase)) {
      w.re.lastIndex = 0;
      if (!w.re.test(aw)) continue;
      held = true;
      for (const f of Object.keys(fields)) s.fields.set(f, (s.fields.get(f) || 0) + 1);
    }
    if (held) s.heldTowns++;
  }
}
const pct = (a, b) => (b ? `${((100 * a) / b).toFixed(1)}%` : '—');
const out = [];
out.push(`# CULTURE-TITLES 127 CENSUS — towns: C ${n.C}, V ${n.V}; player rows ${players.size} (owner rows with no player row: ${missingPlayers})`);
out.push(`Towns by culture (C+V): ${CULTURES.map((c) => `${c} ${nByCulture.get(c) || 0}`).join(', ')}; other ${[...nByCulture].filter(([c]) => !CULTURES.includes(c)).map(([c, k]) => `${c} ${k}`).join(', ') || 0}`);
out.push('');
out.push('## 1. Share of towns printing the word, by surface and corpus');
out.push(`"held" = of the towns whose OWNER page prints the word, the share whose born RECORD holds it in a string field (${HELD ? 'case-blind: u12-births.mjs ATTRIB=1' : 'the render files\' case-exact attribution: a lower-case form reads as not held'}). Held is necessary for a birth to move, not proof that the PRINTED line comes from the record: a display leaf can print a word the record also holds (section 4 names the fields).`);
out.push('');
out.push('| family | word | C owner | V owner | C session | V session | C players | V players | cultures (owner, of 11) | held in record | top tabs (owner, line hits) |');
out.push('|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|');
const rows = [...stat.values()].filter((s) => Object.keys(s.towns).length);
const ownerTowns = (s) => (s.towns['C-owner']?.size || 0) + (s.towns['V-owner']?.size || 0);
rows.sort((a, b) => a.family.localeCompare(b.family) || ownerTowns(b) - ownerTowns(a));
for (const s of rows) {
  const t = (k, c) => pct(s.towns[`${c}-${k}`]?.size || 0, n[c]);
  const tabs = [...s.tabs].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([tab, k]) => `${tab} ${k}`).join('; ');
  out.push(`| ${s.family} | ${s.word} | ${t('owner', 'C')} | ${t('owner', 'V')} | ${t('session', 'C')} | ${t('session', 'V')} | ${t('player', 'C')} | ${t('player', 'V')} | ${s.byCulture.size} | ${pct(s.heldTowns, ownerTowns(s))} | ${tabs} |`);
}
out.push('');
for (const [title, key] of [['2. By culture, OWNER page (C+V pooled, share of that culture\'s towns)', 'byCulture'], ['3. By culture, PLAYERS\' page (C+V pooled, share of that culture\'s towns)', 'byCulturePlayer']]) {
  out.push(`## ${title}`);
  out.push(`| word | ${CULTURES.join(' | ')} |`);
  out.push(`|---|${CULTURES.map(() => '---:').join('|')}|`);
  for (const s of rows) out.push(`| ${s.word} | ${CULTURES.map((c) => pct(s[key].get(c) || 0, nByCulture.get(c) || 0)).join(' | ')} |`);
  out.push('');
}
out.push('## 4. The record fields that hold the word (owner-printing towns whose record holds it there; top five)');
for (const s of rows) {
  const f = [...s.fields].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, c]) => `${k} ${c}`).join('; ');
  out.push(`- **${s.word}** (held ${s.heldTowns} of ${ownerTowns(s)}): ${f || 'NONE (display only)'}`);
}
out.push('');
out.push('## 5. Players\' page tabs (line hits, top three)');
for (const s of rows) if (s.ptabs.size) out.push(`- **${s.word}**: ${[...s.ptabs].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([tab, k]) => `${tab} ${k}`).join('; ')}`);
out.push('');
out.push('## 6. Families (share of towns printing ANY word of the family)');
const fams = [...new Set(rows.map((s) => s.family))];
out.push('| family | C owner | V owner | C players | V players |');
out.push('|---|---:|---:|---:|---:|');
for (const f of fams) {
  const u = (k) => new Set(rows.filter((s) => s.family === f).flatMap((s) => [...(s.towns[k] || [])])).size;
  out.push(`| ${f} | ${pct(u('C-owner'), n.C)} | ${pct(u('V-owner'), n.V)} | ${pct(u('C-player'), n.C)} | ${pct(u('V-player'), n.V)} |`);
}
const LEAK = new Set(fams.filter((f) => !/cross-faith|kin honorific|calendar/.test(f)));
const any = (k, fam = LEAK) => new Set(rows.filter((s) => fam.has(s.family)).flatMap((s) => [...(s.towns[k] || [])])).size;
out.push(`| **ANY of ${[...LEAK].join(', ')}** | ${pct(any('C-owner'), n.C)} | ${pct(any('V-owner'), n.V)} | ${pct(any('C-player'), n.C)} | ${pct(any('V-player'), n.V)} |`);
const NOCHURCH = new Set([...LEAK].filter((f) => !/the word "church"/.test(f)));
out.push(`| **ANY of the same, without the word "church"** | ${pct(any('C-owner', NOCHURCH), n.C)} | ${pct(any('V-owner', NOCHURCH), n.V)} | ${pct(any('C-player', NOCHURCH), n.C)} | ${pct(any('V-player', NOCHURCH), n.V)} |`);
console.log(out.join('\n'));

if (SAMPLES) {
  const sp = [`# CULTURE-TITLES 127 CENSUS — SAMPLES for the false-hit read: ten owner's-page lines a word, spread evenly over the towns that print it (one line a town, the first), then three from the players' page. The hit is [[bracketed]].`, ''];
  const spread = (arr, k) => (arr.length <= k ? arr : Array.from({ length: k }, (_, i) => arr[Math.floor((i * arr.length) / k)]));
  for (const s of rows) {
    sp.push(`## ${s.word} (${s.family}) — owner towns ${ownerTowns(s)}`);
    for (const x of spread(s.samples, 10)) sp.push(`- ${x.town} [${x.tab}]: ${x.text}`);
    for (const x of spread(s.psamples, 3)) sp.push(`- PLAYERS ${x.town} [${x.tab}]: ${x.text}`);
    sp.push('');
  }
  writeFileSync(SAMPLES, `${sp.join('\n')}\n`);
}
