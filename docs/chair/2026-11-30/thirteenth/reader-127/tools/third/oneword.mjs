// READER 127 (third seat): ONE OFFICE WORD per woman holder, over every surface of a jsonl render set (surfaces3 and/or harness3).
// node oneword.mjs <holders.json> <jsonl...>
import { readFileSync, createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
const [HOLD, ...FILES] = process.argv.slice(2);
const holders = JSON.parse(readFileSync(HOLD, 'utf8'));
const { OFFICE_WORDS } = await import('/home/user/w-tip/src/data/officeTitles.js');
const WORDS = [...new Set([...OFFICE_WORDS, 'Elder Priestess', 'Regent'])].sort((a, b) => b.length - a.length);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
const RE = new RegExp(`(?<![\\w-])(?:Acting )?(${WORDS.map(esc).join('|')})(?![\\w-])`, 'g');
const DERIVED = /\b(?:Lady (?:Mayor|Marshal|Warden|Protector|Burgomaster|Alderman|Alderwoman)|Headwoman|Alderwoman|Mayoress|Burgomistress|Lady Speaker)\b/;
const byTown = new Map(); for (const h of holders) { if (!byTown.has(h.town)) byTown.set(h.town, []); byTown.get(h.town).push(h); }
const linesOf = (r, s) => { const v = r?.[s]; if (!v || typeof v !== 'object') return []; if (Array.isArray(v)) return v.map(String); return Object.entries(v).flatMap(([t, ls]) => (Array.isArray(ls) ? ls : [ls]).map((x) => `${t} :: ${x}`)); };
const SURF = ['views', 'shareViews', 'dmShareViews', 'pdf', 'pdfvm', 'foundry', 'foundryDraft', 'tonight', 'tonightPlayers', 'grounding', 'voices', 'search', 'session', 'worldBook', 'worldBookPlayer'];
const stat = { holders: 0, rows: 0, errors: 0, linesWithName: 0, officeHits: 0, flagged: [], derived: [], herElsewhere: [], errSamples: [] };
const perSurf = {}; const seenTowns = new Set();
for (const f of FILES) { const rl = createInterface({ input: createReadStream(f), crlfDelay: Infinity }); for await (const l of rl) {
  if (!l.trim()) continue; const r = JSON.parse(l); const town = r.id.replace(/^[a-z]\//, ''); stat.rows++;
  const errs = Object.keys(r).filter((x) => /Err$|^error$/.test(x)); if (errs.length) { stat.errors++; stat.errSamples.push(`${town}: ${errs.map((x) => `${x} ${String(r[x]).slice(0, 120)}`).join(' | ')}`); }
  const hs = byTown.get(town) || []; if (!seenTowns.has(town)) { seenTowns.add(town); stat.holders += hs.length; }
  for (const s of SURF) for (const line0 of linesOf(r, s)) for (const seg of line0.split(/\n|\\n|(?<=[.!?])\s+/)) {
    if (DERIVED.test(seg)) stat.derived.push(`${town} [${s}] ${seg.slice(0, 200)}`);
    for (const h of hs) {
      if (h.office !== 'Elder Priestess' && /Elder Priestess/.test(seg)) stat.herElsewhere.push(`${town} [${s}] ${seg.slice(0, 200)}`);
      if (!seg.includes(h.name)) continue;
      stat.linesWithName++;
      const found = [...seg.matchAll(RE)].map((m) => m[1]);
      if (!found.length) continue;
      stat.officeHits++; perSurf[s] = (perSurf[s] || 0) + 1;
      const other = found.filter((w) => w !== h.office);
      if (other.length) stat.flagged.push(`${town} [${s}] office="${h.office}" found=${JSON.stringify(found)} :: ${seg.slice(0, 220)}`);
    }
  }
} }
console.log(JSON.stringify({ holders: stat.holders, rows: stat.rows, errorRows: stat.errors, linesWithName: stat.linesWithName, linesWithNameAndOffice: stat.officeHits, flagged: stat.flagged.length, derived: stat.derived.length, herElsewhere: stat.herElsewhere.length }));
console.log('per surface (lines with her name and an office word):', JSON.stringify(perSurf));
const fk = {}; for (const f of stat.flagged) { const m = f.match(/office="([^"]+)" found=(\[[^\]]*\])/); const k = `${m[1]} -> ${m[2]}`; fk[k] = (fk[k] || 0) + 1; }
console.log('flag kinds:', JSON.stringify(fk));
for (const f of stat.flagged.slice(0, 25)) console.log('  FLAG', f);
for (const f of stat.derived.slice(0, 10)) console.log('  DERIVED', f);
for (const f of stat.herElsewhere.slice(0, 10)) console.log('  HER-ELSEWHERE', f);
for (const f of stat.errSamples.slice(0, 10)) console.log('  ERR', f);
