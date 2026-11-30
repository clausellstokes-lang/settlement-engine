#!/usr/bin/env node
/**
 * COLD-READ PILOT, SIZING (2026-11-30): node size-analyze.mjs <run dir> <repo root> > SIZING-TABLES.txt
 * Reads size-run.sh's owner.*.jsonl and player.*.jsonl (C and V, joined by corpus and seed) and prints, C and V side by
 * side, the share of towns and three quoted examples for each family of:
 *   (a) culture leaks: BASE vocabulary (size.vocab.mjs) by culture, and CROSS-CULTURE words (a word of another culture's
 *       row in data/cultureOfficeTitles.js :: CULTURE_OFFICE_TITLES printed in a town whose culture's rows lack it), with
 *       the record fields that hold them (the render files' attribution);
 *   (b) lines that place the party (owner page, session screen, players' page), by family;
 *   (c) DM-facing or tool text on the players' page, by family, plus a discovery list;
 *   (d) owner-vs-players Foundations grade divergence, by row, and its inputs (the causal contributors on each record).
 * A pure function of the run's files and the product's two data tables; prints text.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { BASE_FAMILIES, PARTY_RE } from './size.vocab.mjs';

const [DIR, ROOT] = process.argv.slice(2);
const { CULTURE_OFFICE_TITLES } = await import(join(ROOT, 'src/data/cultureOfficeTitles.js'));
const readJsonl = (pfx) => readdirSync(DIR).filter((f) => f.startsWith(`${pfx}.`) && f.endsWith('.jsonl')).flatMap((f) => readFileSync(join(DIR, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)));
const owners = new Map(readJsonl('owner').map((j) => [`${j.corpus}:${j.seed}`, j]));
const players = new Map(readJsonl('player').map((j) => [`${j.corpus}:${j.seed}`, j]));
const keys = [...owners.keys()].filter((k) => players.has(k)).sort();
const towns = keys.map((k) => ({ o: owners.get(k), p: players.get(k) }));
const CORPORA = ['C', 'V'];
const N = Object.fromEntries(CORPORA.map((c) => [c, towns.filter((t) => t.o.corpus === c).length]));
const pct = (n, d) => (d ? `${(100 * n / d).toFixed(1)}%` : '-');
const linesOf = (views) => Object.entries(views || {}).flatMap(([v, ls]) => ls.map((l) => [v, l]));
const out = []; const P = (...x) => out.push(x.join(' '));
const cut = (s, n = 230) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

P(`# SIZING TABLES — towns joined: C ${N.C}, V ${N.V} (owner rows ${owners.size}, player rows ${players.size})`);

/** Share of towns (by corpus) where pred(town) yields at least one hit; keeps up to 3 examples (distinct texts). */
function share(pred) {
  const r = { C: 0, V: 0, ex: [] };
  for (const t of towns) {
    const hits = pred(t);
    if (hits.length) { r[t.o.corpus]++; for (const h of hits) if (r.ex.length < 3 && !r.ex.some((e) => e.text === h.text)) r.ex.push({ ...h, corpus: t.o.corpus, seed: t.o.seed, culture: t.o.culture, size: t.o.size }); }
  }
  return r;
}
const row = (label, r) => { P(`| ${label} | ${pct(r.C, N.C)} | ${pct(r.V, N.V)} |`); };
const exs = (r) => { for (const e of r.ex) P(`    e.g. ${e.corpus} ${e.seed} (${e.culture}, ${e.size}) [${e.view}] "${cut(e.text)}"`); };

// ── (a) culture leaks ──
P('', '## (a) CULTURE LEAKS');
const CULTS = Object.keys(CULTURE_OFFICE_TITLES);
const byCult = Object.fromEntries(CULTS.map((c) => [c, towns.filter((t) => t.o.culture === c)]));
P('', `Towns by culture (C/V): ${CULTS.map((c) => `${c} ${byCult[c].filter((t) => t.o.corpus === 'C').length}/${byCult[c].filter((t) => t.o.corpus === 'V').length}`).join(', ')}; unknown ${towns.filter((t) => !CULTS.includes(t.o.culture)).length}`);
const famRe = Object.fromEntries(Object.entries(BASE_FAMILIES).map(([f, ws]) => [f, new RegExp(`\\b(${ws.map(esc).join('|')})\\b`)]));
P('', '### (a1) BASE vocabulary on the OWNER page: share of each culture\'s towns printing a word of the family (C+V pooled; n per culture)');
P(`| family | ${CULTS.join(' | ')} |`); P(`|---|${CULTS.map(() => '---:').join('|')}|`);
for (const [f, re] of Object.entries(famRe)) {
  P(`| ${f} | ${CULTS.map((c) => pct(byCult[c].filter((t) => linesOf(t.o.owner).some(([, l]) => re.test(l))).length, byCult[c].length)).join(' | ')} |`);
}
P('', '### (a1) by corpus (all cultures), owner page and players\' page');
P('| family | C owner | V owner | C players | V players |'); P('|---|---:|---:|---:|---:|');
for (const [f, re] of Object.entries(famRe)) {
  const o = share((t) => linesOf(t.o.owner).filter(([, l]) => re.test(l)).map(([view, text]) => ({ view, text })));
  const p = share((t) => linesOf(t.p.player).filter(([, l]) => re.test(l)).map(([view, text]) => ({ view, text })));
  P(`| ${f} | ${pct(o.C, N.C)} | ${pct(o.V, N.V)} | ${pct(p.C, N.C)} | ${pct(p.V, N.V)} |`);
}
P('', '### (a1) the words, by share of towns (owner page), with the record fields that hold them (top 3 by count)');
const wordStats = {};
for (const t of towns) {
  const text = linesOf(t.o.owner).map(([, l]) => l).join('\n');
  for (const ws of Object.values(BASE_FAMILIES)) for (const w of ws) if (new RegExp(`\\b${esc(w)}\\b`).test(text)) { const s = (wordStats[w] ||= { C: 0, V: 0, cults: new Set(), paths: {} }); s[t.o.corpus]++; s.cults.add(t.o.culture); for (const [p, n] of Object.entries(t.o.attrib?.base?.[w.toLowerCase()] || {})) s.paths[p] = (s.paths[p] || 0) + n; }
}
for (const [w, s] of Object.entries(wordStats).sort((a, b) => (b[1].C + b[1].V) - (a[1].C + a[1].V))) {
  const top = Object.entries(s.paths).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([p, n]) => `${p} (${n})`).join('; ');
  P(`- **${w}**: C ${pct(s.C, N.C)}, V ${pct(s.V, N.V)}; in ${s.cults.size} cultures; fields: ${top || '(not a record field: page copy)'}`);
}
for (const [cult, w] of [['east_asian', 'Vicar'], ['arabic', 'Abbot'], ['arabic', 'Alderman'], ['mesoamerican', 'Abbot'], ['south_asian', 'parish'], ['steppe', 'friary']]) {
  const r = share((t) => (t.o.culture === cult ? linesOf(t.o.owner).filter(([, l]) => new RegExp(`\\b${w}\\b`).test(l)).map(([view, text]) => ({ view, text })) : []));
  P(`- ${w} in ${cult} towns: C ${r.C}/${byCult[cult].filter((t) => t.o.corpus === 'C').length}, V ${r.V}/${byCult[cult].filter((t) => t.o.corpus === 'V').length}`); exs(r);
}
// cross-culture: a culture's own office words printed where that culture is not
const wordsOf = (c) => { const s = new Set(); const add = (x) => { if (typeof x === 'string') s.add(x); else if (x && typeof x === 'object') for (const v of Object.values(x)) add(v); }; add(CULTURE_OFFICE_TITLES[c]); return s; };
const OWN = Object.fromEntries(CULTS.map((c) => [c, wordsOf(c)]));
const ALL = new Set(CULTS.flatMap((c) => [...OWN[c]]));
P('', '### (a2) CROSS-CULTURE: a word from another culture\'s rows of CULTURE_OFFICE_TITLES (and in no row of the town\'s own culture), printed on the owner page');
const cross = {};
for (const t of towns) {
  if (!OWN[t.o.culture]) continue;
  const text = linesOf(t.o.owner);
  for (const w of ALL) {
    if (OWN[t.o.culture].has(w) || w.length < 4) continue;
    const re = new RegExp(`(^|[^\\p{L}])${esc(w)}(?![\\p{L}])`, 'u');
    const hit = text.find(([, l]) => re.test(l));
    if (hit) { const k = `${w} (of ${CULTS.filter((c) => OWN[c].has(w)).join('/')})`; const s = (cross[k] ||= { C: 0, V: 0, into: {}, ex: null }); s[t.o.corpus]++; s.into[t.o.culture] = (s.into[t.o.culture] || 0) + 1; s.ex ||= { seed: t.o.seed, corpus: t.o.corpus, culture: t.o.culture, view: hit[0], text: hit[1] }; }
  }
}
const crossRows = Object.entries(cross).sort((a, b) => (b[1].C + b[1].V) - (a[1].C + a[1].V));
P(`${crossRows.length} words leak across cultures; any cross-culture word: C ${pct(towns.filter((t) => t.o.corpus === 'C' && OWN[t.o.culture] && [...ALL].some((w) => !OWN[t.o.culture].has(w) && w.length >= 4 && linesOf(t.o.owner).some(([, l]) => new RegExp(`(^|[^\\p{L}])${esc(w)}(?![\\p{L}])`, 'u').test(l)))).length, N.C)}`);
for (const [k, s] of crossRows.slice(0, 25)) P(`- ${k}: C ${pct(s.C, N.C)}, V ${pct(s.V, N.V)}; into ${Object.entries(s.into).map(([c, n]) => `${c} ${n}`).join(', ')}; e.g. ${s.ex.corpus} ${s.ex.seed} (${s.ex.culture}) [${s.ex.view}] "${cut(s.ex.text, 160)}"`);

// ── (b) party lines ──
P('', '## (b) LINES THAT PLACE THE PARTY (owner page, session screen, players\' page)');
const CAPTION = /^What the players (see|test) first/;
const FAM_B = [
  ['siege hook (stressTypes.js under_siege)', /The players arrive as this decision is being forced/],
  ['succession hook (stressTypes.js succession_void)', /approached the players for support/],
  ['occupation hook (stressTypes.js occupied; crisisHooks.js collaborator fill)', /someone the players will recognise/],
  ['famine hook (stressTypes.js famine and its twin)', /The players can intervene in how this plays out/],
  ['fracture hook (stressTypes.js politically_fractured)', /The players can't avoid taking a side/],
  ['betrayal hook (stressTypes.js recently_betrayed)', /The players know something that could help/],
  ['infiltration hook (stressTypes.js infiltrated)', /The players can notice if they pay attention/],
  ['history hook (historyData.js infiltration fear)', /the players have already met them/],
];
const partyHits = (t, surf) => {
  const src = surf === 'owner' ? linesOf(t.o.owner) : surf === 'session' ? (t.o.session || []).map((l) => ['session', l]) : linesOf(t.p.player);
  return src.filter(([, l]) => { PARTY_RE.lastIndex = 0; return PARTY_RE.test(l) && !CAPTION.test(l); }).map(([view, text]) => ({ view, text }));
};
P('| surface | C | V |'); P('|---|---:|---:|');
for (const surf of ['owner', 'session', 'player']) { const r = share((t) => partyHits(t, surf)); row(`any party-placing line, ${surf}`, r); }
const anyB = share((t) => [...partyHits(t, 'owner'), ...partyHits(t, 'session'), ...partyHits(t, 'player')]);
row('**any surface**', anyB); exs(anyB);
P('', '| family (source) | C | V |'); P('|---|---:|---:|');
for (const [f, re] of FAM_B) { const r = share((t) => [...partyHits(t, 'owner'), ...partyHits(t, 'session')].filter((h) => re.test(h.text))); row(f, r); }
const other = share((t) => [...partyHits(t, 'owner'), ...partyHits(t, 'session'), ...partyHits(t, 'player')].filter((h) => !FAM_B.some(([, re]) => re.test(h.text))));
row('other (none of the above)', other); exs(other);
const capR = share((t) => linesOf(t.o.owner).filter(([, l]) => CAPTION.test(l)).map(([view, text]) => ({ view, text })));
row('(not counted) the DM-facing caption "What the players see/test first"', capR);

// ── (c) DM-facing text on the players' page ──
P('', '## (c) DM-FACING OR TOOL TEXT ON THE PLAYERS\' PAGE (party link, default veil)');
const FAM_C = [
  ['War tab instructions (WarTab.jsx)', /^From here you raise .+ troops/],
  ['"Available at launch" teaser (OutputContainer.jsx)', /^Available at launch/],
  ['"first survey" captions (DefenseTab, MagicTab, ViabilityTab; copy/sectionHelp.js)', /first survey/],
  ['"your campaign" (DefenseTab; copy/sectionHelp.js)', /your campaign/],
  ['"How this was simulated" (PublicSimulationBand / OutputContainer)', /How this was simulated/],
  ['the DM named (any)', /\b(the DM|for the DM|DM-only|DM only|DM's)\b/],
  ['tool chrome (Reroll, Save, Generate, Upgrade, premium, unlock, export)', /\b(Reroll|Save this settlement|Generate|Upgrade|premium|unlock|[Ee]xport)\b/],
  ['siege coherence note (Overview)', /Coherence Notes|reflects pre-siege/],
  ['machine words (simulat-, generat-, engine, seed, score, survey)', /\b(simulat\w*|generat\w*|engine|seed|scores?|surveys?)\b/i],
];
P('| family (source) | C | V |'); P('|---|---:|---:|');
for (const [f, re] of FAM_C) { const r = share((t) => linesOf(t.p.player).filter(([, l]) => re.test(l)).map(([view, text]) => ({ view, text }))); row(f, r); exs(r); }
const anyC = share((t) => linesOf(t.p.player).filter(([, l]) => FAM_C.slice(0, 8).some(([, re]) => re.test(l))).map(([view, text]) => ({ view, text })));
row('**any of the first eight families**', anyC);
P('', '### discovery: the 25 commonest players\'-page lines that speak of the DM, the campaign, the tool or its judging (share of all towns)');
const DISC = /\b(DM|campaign|survey|simulat\w*|generat\w*|judged|re-run|launch|premium|upgrade|unlock|reroll|export|save|your players|your table|tab)\b/i;
const disc = new Map();
for (const t of towns) for (const l of new Set(linesOf(t.p.player).map(([, x]) => x).filter((x) => DISC.test(x)))) disc.set(l, (disc.get(l) || 0) + 1);
for (const [l, n] of [...disc].sort((a, b) => b[1] - a[1]).slice(0, 25)) P(`- ${pct(n, towns.length)} "${cut(l, 200)}"`);

// ── (d) grade divergence ──
P('', '## (d) OWNER-VS-PLAYERS FOUNDATIONS GRADES (Summary/Foundations, printed)');
const LABELS = [...readFileSync(join(ROOT, 'src/components/new/tabs/SubstrateTab.jsx'), 'utf8').matchAll(/^\s+[a-z_]+:\s+'([^']+)'/gm)].map((m) => m[1]).sort((a, b) => b.length - a.length);
const gradesOf = (views) => { const g = {}; for (const l of (views?.['Summary/Foundations'] || [])) for (const lab of LABELS) if (l.startsWith(lab) && l.length > lab.length && /^[A-Z]/.test(l.slice(lab.length))) { g[lab] ||= l.slice(lab.length); break; } return g; };
const div = {}; let anyD = { C: 0, V: 0 }; let compared = { C: 0, V: 0 };
for (const t of towns) {
  const a = gradesOf(t.o.owner); const b = gradesOf(t.p.player);
  if (!Object.keys(a).length || !Object.keys(b).length) continue;
  compared[t.o.corpus]++;
  let any = false;
  for (const lab of Object.keys(a)) if (b[lab] && a[lab] !== b[lab]) { any = true; const s = (div[lab] ||= { C: 0, V: 0, pairs: {} }); s[t.o.corpus]++; const k = `${a[lab]} → ${b[lab]}`; s.pairs[k] = (s.pairs[k] || 0) + 1; }
  if (any) anyD[t.o.corpus]++;
}
P(`Towns with both pages' Foundations printed: C ${compared.C}, V ${compared.V}. **Any row differs: C ${pct(anyD.C, compared.C)}, V ${pct(anyD.V, compared.V)}.**`);
P('| row | C | V | owner → players (count) |'); P('|---|---:|---:|---|');
for (const [lab, s] of Object.entries(div).sort((a, b) => (b[1].C + b[1].V) - (a[1].C + a[1].V))) P(`| ${lab} | ${pct(s.C, compared.C)} | ${pct(s.V, compared.V)} | ${Object.entries(s.pairs).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `${k} (${n})`).join('; ')} |`);
P('', '### the inputs (deriveCausalState on the owner\'s record vs the players\' sanitized record)');
const mech = { npc: { C: 0, V: 0 }, bmc: { C: 0, V: 0 }, scoreDiff: {} };
for (const t of towns) {
  const go = t.p.grades?.owner || {}; const gp = t.p.grades?.players || {};
  const has = (g, k, pfx) => (g[k]?.c || []).some((x) => x.startsWith(pfx));
  if (has(gp, 'social_trust', 'npcs:') && !has(go, 'social_trust', 'npcs:')) mech.npc[t.o.corpus]++;
  if ((go.criminal_opportunity?.c || []).some((x) => x.startsWith('safetyProfile.blackMarketCapture:') && !x.endsWith(':0')) && !has(gp, 'criminal_opportunity', 'safetyProfile.blackMarketCapture:')) mech.bmc[t.o.corpus]++;
  for (const k of Object.keys(go)) if (gp[k] && go[k].s !== gp[k].s) { const s = (mech.scoreDiff[k] ||= { C: 0, V: 0 }); s[t.o.corpus]++; }
}
P(`- social trust: the players' record takes "npcs: -4" ("No one here stands out as a leader people look to.") and the owner's does not: C ${pct(mech.npc.C, N.C)}, V ${pct(mech.npc.V, N.V)}`);
P(`- criminal opportunity: the owner's record reads a non-zero safetyProfile.blackMarketCapture and the players' record has none: C ${pct(mech.bmc.C, N.C)}, V ${pct(mech.bmc.V, N.V)}`);
P(`- causal SCORES that differ between the two records, by variable: ${Object.entries(mech.scoreDiff).sort((a, b) => (b[1].C + b[1].V) - (a[1].C + a[1].V)).map(([k, s]) => `${k} C ${pct(s.C, N.C)} V ${pct(s.V, N.V)}`).join('; ')}`);
console.log(out.join('\n'));
