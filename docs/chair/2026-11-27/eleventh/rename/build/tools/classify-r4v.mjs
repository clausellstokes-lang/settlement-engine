// R4 classifier WITH THE VOICES (RENAME-BUILD 4, at the merge of 126b): as classify-r4.mjs, plus ONE class: a moved line that is EXACTLY
// one the voices' plan prints on the owner's screen (VOICES=<dir of voiceset-harness.jsx lines>; VOICE_ARM=main|coup), on the born or the
// renamed record, canonicalised as the moved lines are: 'the voices' power card id (V-8 (5): a unit after 124b)'. Nothing else is widened.
// node classify-r4v.mjs <residual.txt> <run.jsonl...>
// As analyze-r4.mjs (each power's old and new names and their display forms -> one token per position, both sides; Markdown
// escapes undone), then EVERY moved line (paired or not) is put in one ruled class or left as RESIDUAL (printed).
import { createReadStream, writeFileSync } from 'node:fs';
import readline from 'node:readline';
const PSN = await import('/home/user/settlement-engine/src/data/people/powerSentenceName.js');
const formsOf = (n) => { try { return [PSN.powerSentenceName(n), PSN.powerNameWithArticle(n, true), PSN.powerNameWithArticle(n, false)].filter((x) => typeof x === 'string'); } catch { return []; } };
const [OUT, ...FILES] = process.argv.slice(2);
const { readdirSync, readFileSync } = await import('node:fs');
const VOICE = new Map(); const ARM = process.env.VOICE_ARM || 'main';
if (process.env.VOICES) for (const f of readdirSync(process.env.VOICES).filter((x) => x.endsWith('.jsonl'))) { const corpus = /out-(C|V)-/.exec(f)?.[1] || '?';
  for (const l of readFileSync(`${process.env.VOICES}/${f}`, 'utf8').split('\n')) { if (!l) continue; const j = JSON.parse(l); VOICE.set(`${corpus}:${j.seed}`, ARM === 'coup' ? [...(j.coup || []), ...(j.coupRenamed || [])] : [...(j.born || []), ...(j.renamed || [])]); } }
const VOICES_CLASS = "the voices' power card id (V-8 (5): a unit after 124b)";
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const norm = (s) => String(s).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/’/g, "'").replace(/\\([()[\]*_#])/g, '$1');
const slug = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const kebab = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function canonizer(names) {
  const pairs = [];
  names.forEach(([o, n, , fo = formsOf(o), fn = formsOf(n)], i) => { for (const nm of [o, n, ...fo, ...fn]) if (nm && String(nm).replace(/^the\s+/i, '').length > 2) pairs.push([String(nm), `§P${i}§`]); });
  pairs.sort((a, b) => b[0].length - a[0].length);
  return (line) => { let t = norm(line); for (const [nm, tok] of pairs) { const bare = nm.replace(/^the\s+/i, ''); t = t.replace(new RegExp(`(?:the\\s+)?${esc(bare)}`, 'gi'), tok); t = t.split(slug(nm)).join(tok).split(slug(bare)).join(tok).split(kebab(nm)).join(tok).split(kebab(bare)).join(tok); } return t; };
}
// the name's own number and article: a line equal to its pair once number and article are folded
const NUMW = { are: 'is', were: 'was', they: 'it', their: 'its', them: 'it', theirs: 'its', themselves: 'itself', have: 'has', do: 'does', many: '', 'atoddsmany': 'atodds', 'untouchedmany': 'untouched' };
const fold = (s) => s.toLowerCase().replace(/\bthe\s+(?=§p)/g, '').replace(/§p(\d+)§'s?/g, '§p$1§POS').replace(/[a-z]+/g, (w) => (NUMW[w] ?? w).replace(/(?:ies)$/, 'y').replace(/(?:ches|shes|sses|xes)$/, (m) => m.slice(0, -2)).replace(/s$/, '')).replace(/\s+/g, ' ').trim();
const HON = /^(Governor|Military Governor|Elder|Eldest|Head of the Household|Master of the Guild|Guildmaster|Headman|Reeve|Steward)$/;
const HOOKV = /Plot Hooks|Session\/threads/;
const TONIGHT = /Tonight/;
function classOf(side, view, g, c) {
  const line = g ?? c;
  if (/doorId":"faction\./.test(line)) return 'A5 the door id stays on the name';
  if (g != null && c != null && fold(g) === fold(c)) return /\bthe\s+§P\d+§/i.test(c) && !/\bthe\s+§P\d+§/i.test(g) ? 'the doubled article (pre-existing, READER 124b\'s list)' : 'the name itself (its number and article)';
  if (/World\/NPCs|NPC/.test(view) && HON.test(String(line).trim()) && (g == null || c == null || HON.test(String(c).trim()))) return 'A30 the honorific pick (LIMIT until W-10)';
  if (g != null && c != null && /\b(Governor|Elder|Eldest|Head of the Household|Master of the Guild|Guildmaster)\b/.test(g + c) && fold(g.replace(/Military Governor|Governor|Head of the Household|Eldest|Elder|Master of the Guild|Guildmaster/g, 'HON')) === fold(c.replace(/Military Governor|Governor|Head of the Household|Eldest|Elder|Master of the Guild|Guildmaster/g, 'HON'))) return 'A30 the honorific pick (LIMIT until W-10)';
  if (side === 'share' && /Systems\/Power/.test(view) && g != null && c == null && /^↳It (has no one|is no one)/.test(g)) return 'the shared page\'s leaderless line (ruled 05:37)';
  if (HOOKV.test(view) || (/Foundry\/Tonight/.test(view) && /(hook|Hook)/.test(line))) return 'A15 the conflict-hook pick (LIMIT until W-10)';
  if (TONIGHT.test(view)) return 'the Tonight want\'s 18-word cap (the name itself)';
  if (/stake":"atOdds/.test(line)) return 'the name itself (its number and article)';
  return null;
}
const mid = (a, b) => { const A = a.split(/(\s+)/); const B = b.split(/(\s+)/); let i = 0; while (i < A.length && i < B.length && A[i] === B[i]) i++; let j = 0; while (j < A.length - i && j < B.length - i && A[A.length - 1 - j] === B[B.length - 1 - j]) j++; return { same: i + j, of: Math.max(A.length, B.length) }; };
const R = { births: 0, errors: 0, powers: 0, unchanged: 0, owner: { lines: 0, pages: 0 }, share: { lines: 0, pages: 0 }, classes: {}, residual: 0, residualTowns: new Set() };
const res = []; const SIG = {}; const ITEMS = []; const BIRTHS = [];
for (const FILE of FILES) { const corpus = /(?:^|[-/])(?:out-)?(C|V)\d/.exec(FILE.split('/').pop())?.[1] || '?';
  const rl = readline.createInterface({ input: createReadStream(FILE), crlfDelay: Infinity });
  for await (const l of rl) { if (!l) continue; const j = JSON.parse(l); const seed = `${corpus}:${j.seed}`; if (j.skipped) continue; if (j.error) { R.errors++; res.push(`${seed} ERROR ${j.error.slice(0, 200)}`); continue; }
    R.births++; j.names ||= []; if (process.env.ITEMS) BIRTHS.push(JSON.stringify({ seed, size: j.size, bornSha: j.bornSha, names: j.names.map((x) => [x[0], x[1], x[2]]), kinds: j.kinds })); R.powers += j.names.length; R.unchanged += j.names.filter((x) => !x[2]).length; const canon = canonizer(j.names); const vset = new Set((VOICE.get(seed) || []).map(canon));
    for (const side of ['owner', 'share']) { let moved = 0;
      for (const [view, d] of Object.entries(j[side] || {})) { const came = (d.came || []).map(canon); const gone = [];
        for (const g of d.gone || []) { const cg = canon(g); const i = came.indexOf(cg); if (i >= 0) came.splice(i, 1); else gone.push(cg); }
        const stay = new Set(((j.bornNamed?.[side] || {})[view] || []).filter((x) => !(d.gone || []).includes(x)).map(canon));
        const items = [];
        for (const cg of gone) { const fe = came.findIndex((c) => fold(c) === fold(cg)); if (fe >= 0) { items.push([cg, came[fe]]); came.splice(fe, 1); continue; } let best = -1, bs = 0.5; came.forEach((c, k) => { const m = mid(cg, c); if (m.same / m.of > bs) { best = k; bs = m.same / m.of; } }); if (best >= 0) { items.push([cg, came[best]]); came.splice(best, 1); } else items.push([cg, null]); }
        for (const c of came) { if (stay.has(c)) continue; items.push([null, c]); }
        for (const [g, c] of items) { moved++; R[side].lines++; const k = classOf(side, view, g, c) || (side === 'owner' && (g == null || vset.has(g)) && (c == null || vset.has(c)) && (g != null || c != null) ? VOICES_CLASS : null); if (process.env.ITEMS) ITEMS.push(JSON.stringify({ seed, side, view, class: k || 'RESIDUAL', gone: g, came: c })); if (k) { R.classes[k] = (R.classes[k] || 0) + 1; if (process.env.SIGS) { const dw = (a, b) => { const A = (a || '').split(/\s+/), B = (b || '').split(/\s+/); const ca = A.filter((w) => !B.includes(w)), cb = B.filter((w) => !A.includes(w)); return `${ca.join(' ')} -> ${cb.join(' ')}`; }; const s = `${k} | ${g == null || c == null ? (g == null ? 'CAME ' + c : 'GONE ' + g).slice(0, 120) : dw(g, c)}`; SIG[s] = (SIG[s] || 0) + 1; } } else { R.residual++; R.residualTowns.add(seed); res.push(`${seed} ${side} ${view}\n   - ${g}\n   + ${c}`); } }
      }
      if (moved) R[side].pages++;
    }
  }
}
R.residualTowns = R.residualTowns.size;
console.log(JSON.stringify(R, null, 1)); if (process.env.ITEMS) { writeFileSync(process.env.ITEMS, ITEMS.join('\n') + '\n'); writeFileSync(process.env.ITEMS.replace(/\.jsonl$/, '-births.jsonl'), BIRTHS.join('\n') + '\n'); } if (process.env.SIGS) writeFileSync(process.env.SIGS, Object.entries(SIG).sort((a, b) => b[1] - a[1]).map(([s, n]) => `${String(n).padStart(5)} ${s}`).join('\n') + '\n'); writeFileSync(OUT, res.join('\n') + '\n');
